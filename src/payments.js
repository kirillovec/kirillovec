/**
 * Authenticated YooKassa checkout, idempotent fulfilment and email delivery.
 */
import { recordEvent, rewardReferral } from "./monetization.js";
import { productFileName, zipForProduct } from "./digital-products.js";

function secret(env, key) {
  const value = typeof env?.[key] === "string" ? env[key] : "";
  return Object.freeze({ present: value.length > 0, reveal() { return value; } });
}
function now() { return new Date().toISOString(); }
function id() { return crypto.randomUUID(); }
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim()) && String(email).length <= 120;
}
function basicAuth(shopId, secretKey) { return "Basic " + btoa(shopId + ":" + secretKey); }

export const CATALOG = {
  pro_month: { name: "Pro 1 мес", amount: 299, type: "subscription", plan: "pro", days: 30, credits: 300 },
  pro_year: { name: "Pro 1 год", amount: 2490, type: "subscription", plan: "pro", days: 365, credits: 3600 },
  pro_plus_month: { name: "Pro+ 1 мес", amount: 599, type: "subscription", plan: "pro_plus", days: 30, credits: 1000 },
  credits_100: { name: "100 кредитов", amount: 99, type: "credits", credits: 100 },
  credits_500: { name: "500 кредитов", amount: 399, type: "credits", credits: 500 },
  pack_release: { name: "Пакет «Релизный»", amount: 349, type: "product" },
  pack_covers: { name: "Пакет «Обложки 30»", amount: 249, type: "product" },
  pack_nizko: { name: "Пакет «НИЗКО» Style", amount: 399, type: "product" },
  pack_covers50: { name: "Пакет «Обложки 50»", amount: 399, type: "product" },
  pack_release_plus: { name: "Пакет «Релизный Plus»", amount: 549, type: "product" }
};

export async function createPayment(request, env, identity) {
  if (!identity || identity.guest) return { error: "AUTH_REQUIRED", message: "Для покупки войди или создай бесплатный аккаунт.", status: 401 };
  const shopId = secret(env, "YOOKASSA_SHOP_ID"), secretKey = secret(env, "YOOKASSA_SECRET_KEY");
  const vatCode = Number(env.YOOKASSA_VAT_CODE);
  const taxSystemCode = Number(env.YOOKASSA_TAX_SYSTEM_CODE);
  const measure = String(env.YOOKASSA_MEASURE || "piece");
  const validMeasures = new Set(["piece","gram","kilogram","ton","centimeter","decimeter","meter","square_centimeter","square_decimeter","square_meter","milliliter","liter","cubic_meter","kilowatt_hour","gigacalorie","day","hour","minute","second","kilobyte","megabyte","gigabyte","terabyte","another"]);
  if (!shopId.present || !secretKey.present || !Number.isInteger(vatCode) || vatCode < 1 || vatCode > 12 ||
      !Number.isInteger(taxSystemCode) || taxSystemCode < 1 || taxSystemCode > 6 || !validMeasures.has(measure))
    return { error: "PAYMENT_NOT_CONFIGURED", message: "Настрой ключи ЮKassa, YOOKASSA_VAT_CODE и YOOKASSA_TAX_SYSTEM_CODE по налоговому режиму продавца.", status: 503 };

  const body = await request.json().catch(() => ({}));
  const productCode = String(body.product || "").trim();
  const item = CATALOG[productCode];
  if (!item) return { error: "INVALID_PRODUCT", message: "Неизвестный продукт.", status: 400 };
  const user = await env.DB.prepare("SELECT id,email FROM users WHERE id = ?").bind(identity.id).first();
  if (!user || !validEmail(user.email)) return { error: "ACCOUNT_REQUIRED", message: "Не удалось определить email аккаунта.", status: 400 };

  const orderId = id(), email = user.email.toLowerCase();
  const returnUrl = env.PAYMENT_RETURN_URL || "https://kirillovec.ru/account/?paid=1";
  try {
    await env.DB.prepare(
      "INSERT INTO orders (id,email,product,amount_rub,status,user_id,created_at) VALUES (?,?,?,?,'pending',?,?)"
    ).bind(orderId, email, productCode, item.amount, user.id, now()).run();
  } catch (e) {
    return { error: "DB_ERROR", message: "Не удалось создать заказ. Проверь миграции D1.", status: 503 };
  }
  await recordEvent(env, "checkout_started", user.id, "products", { product: productCode, amount: item.amount });

  const payload = {
    amount: { value: item.amount.toFixed(2), currency: "RUB" },
    confirmation: { type: "redirect", return_url: returnUrl },
    capture: true,
    description: item.name + " — kirillovec",
    metadata: { order_id: orderId, product: productCode, user_id: user.id },
    receipt: {
      tax_system_code: taxSystemCode,
      customer: { email },
      items: [{
        description: item.name, quantity: "1.00",
        amount: { value: item.amount.toFixed(2), currency: "RUB" },
        vat_code: vatCode, measure, payment_mode: "full_payment",
        payment_subject: item.type === "subscription" || item.type === "credits" ? "service" : "commodity"
      }]
    }
  };
  const yk = await fetch("https://api.yookassa.ru/v3/payments", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotence-Key": orderId, Authorization: basicAuth(shopId.reveal(), secretKey.reveal()) },
    body: JSON.stringify(payload)
  });
  const data = await yk.json().catch(() => ({}));
  if (!yk.ok || !data.confirmation?.confirmation_url) {
    await env.DB.prepare("UPDATE orders SET status='failed' WHERE id=?").bind(orderId).run().catch(() => {});
    return { error: "YOOKASSA_ERROR", message: data.description || "Ошибка создания платежа.", status: 502 };
  }
  await env.DB.prepare("UPDATE orders SET yookassa_id=? WHERE id=?").bind(data.id, orderId).run();
  return { ok: true, order_id: orderId, confirmation_url: data.confirmation.confirmation_url, amount: item.amount, product: productCode };
}

async function sendMail(env, to, subject, text) {
  const resend = secret(env, "RESEND_API_KEY");
  if (resend.present) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + resend.reveal(), "Content-Type": "application/json" },
        body: JSON.stringify({ from: "kirillovec <noreply@kirillovec.ru>", to: [to], subject, text })
      });
      return r.ok;
    } catch { return false; }
  }
  if (env.EMAIL && typeof env.EMAIL.send === "function") {
    try {
      await env.EMAIL.send({ to, from: { email: "noreply@kirillovec.ru", name: "kirillovec" }, subject, text });
      return true;
    } catch { return false; }
  }
  return false;
}

export async function handleWebhook(request, env) {
  const shopId = secret(env, "YOOKASSA_SHOP_ID"), secretKey = secret(env, "YOOKASSA_SECRET_KEY");
  if (!shopId.present || !secretKey.present) return { error: "PAYMENT_NOT_CONFIGURED", status: 503 };
  const body = await request.json().catch(() => null);
  if (!body || body.event !== "payment.succeeded" || !body.object) return { ok: true, ignored: true };
  const payment = body.object, orderId = String(payment.metadata?.order_id || "");
  if (!orderId || !payment.id) return { ok: true, ignored: true };

  const order = await env.DB.prepare("SELECT * FROM orders WHERE id=?").bind(orderId).first();
  if (!order) return { ok: true, ignored: true };
  if (order.status === "paid") {
    if (order.user_id) await rewardReferral(env, order.user_id, orderId).catch(() => {});
    return { ok: true, already: true };
  }
  let verified;
  try {
    const check = await fetch("https://api.yookassa.ru/v3/payments/" + encodeURIComponent(payment.id), {
      headers: { Authorization: basicAuth(shopId.reveal(), secretKey.reveal()) }
    });
    if (!check.ok) return { error: "PAYMENT_VERIFY_FAILED", status: 502 };
    verified = await check.json();
  } catch { return { error: "PAYMENT_VERIFY_FAILED", status: 502 }; }

  if (verified.id !== payment.id || verified.status !== "succeeded" || verified.paid !== true ||
      verified.metadata?.order_id !== orderId || verified.amount?.currency !== "RUB" ||
      verified.amount?.value !== Number(order.amount_rub).toFixed(2)) {
    return { error: "PAYMENT_MISMATCH", status: 400 };
  }

  if (order.status === "pending") {
    const claim = await env.DB.prepare("UPDATE orders SET status='fulfilling',yookassa_id=? WHERE id=? AND status='pending'").bind(verified.id, orderId).run();
    if (!claim?.meta?.changes) return { ok: true, processing: true };
  } else if (order.status !== "fulfilling") {
    return { ok: true, ignored: true };
  }

  const item = CATALOG[order.product];
  const user = await env.DB.prepare("SELECT id,email,plan_until FROM users WHERE id=? OR email=? LIMIT 1").bind(order.user_id || "", order.email).first();
  if (!item || !user) return { error: "FULFILMENT_ACCOUNT_NOT_FOUND", status: 503 };

  // Unique order_fulfillments plus a D1 batch makes plan/credit grants idempotent.
  const statements = [
    env.DB.prepare("INSERT OR IGNORE INTO order_fulfillments (order_id,kind,created_at) VALUES (?,?,?)").bind(orderId, item.type, now())
  ];
  if (item.type === "subscription") {
    const base = user.plan_until && new Date(user.plan_until) > new Date() ? new Date(user.plan_until) : new Date();
    const until = new Date(base.getTime() + item.days * 86400000).toISOString();
    statements.push(env.DB.prepare("UPDATE users SET plan=?,plan_until=? WHERE id=? AND changes()=1").bind(item.plan, until, user.id));
    statements.push(env.DB.prepare("INSERT OR IGNORE INTO credit_transactions (id,user_id,delta,reason,reference_type,reference_id,created_at) SELECT ?,?,?,?,'order',?,? WHERE changes()=1").bind(id(), user.id, item.credits, "Кредиты тарифа " + item.plan, orderId, now()));
    statements.push(env.DB.prepare("UPDATE users SET credits=credits+? WHERE id=? AND EXISTS (SELECT 1 FROM credit_transactions WHERE user_id=? AND reference_type='order' AND reference_id=?) AND changes()=1").bind(item.credits, user.id, user.id, orderId));
  } else if (item.type === "credits") {
    statements.push(env.DB.prepare("INSERT OR IGNORE INTO credit_transactions (id,user_id,delta,reason,reference_type,reference_id,created_at) SELECT ?,?,?,?,'order',?,? WHERE changes()=1").bind(id(), user.id, item.credits, "Покупка кредитов", orderId, now()));
    statements.push(env.DB.prepare("UPDATE users SET credits=credits+? WHERE id=? AND changes()=1").bind(item.credits, user.id));
  } else {
    const tokenHash = "session-download-" + orderId;
    statements.push(env.DB.prepare("INSERT OR IGNORE INTO product_deliveries (id,order_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)").bind(id(), orderId, tokenHash, new Date(Date.now() + 3650 * 86400000).toISOString(), now()));
  }
  statements.push(env.DB.prepare("UPDATE orders SET status='paid',paid_at=?,delivered_at=? WHERE id=? AND status='fulfilling'").bind(now(), item.type === "product" ? now() : null, orderId));
  try {
    await env.DB.batch(statements);
  } catch (e) {
    console.error("order fulfilment failed", e.message);
    return { error: "FULFILMENT_FAILED", status: 503 };
  }

  await rewardReferral(env, user.id, orderId);
  await recordEvent(env, "purchase_paid", user.id, "yookassa", { product: order.product, amount: order.amount_rub });
  const downloadUrl = item.type === "product" ? "https://api.kirillovec.ru/api/v1/downloads/" + encodeURIComponent(orderId) : null;
  const message = item.type === "product"
    ? "Оплата прошла. Ваш пакет можно скачать после входа в аккаунт: " + downloadUrl
    : item.type === "credits"
      ? "Оплата прошла. На баланс зачислено " + item.credits + " кредитов. Откройте https://kirillovec.ru/account/"
      : "Оплата прошла. Тариф " + item.plan + " активирован до " + (await env.DB.prepare("SELECT plan_until FROM users WHERE id=?").bind(user.id).first())?.plan_until + ".";
  await sendMail(env, user.email, "Оплата прошла — kirillovec", message);
  return { ok: true, order_id: orderId, activated: item.type === "subscription", credits_added: item.credits || 0, download_url: downloadUrl };
}

export async function handleProductDownload(env, orderId, identity) {
  if (!identity || identity.guest) return { error: "AUTH_REQUIRED", status: 401 };
  const order = await env.DB.prepare("SELECT id,user_id,product,status FROM orders WHERE id=?").bind(orderId).first();
  if (!order || order.user_id !== identity.id || order.status !== "paid") return { error: "NOT_FOUND", status: 404 };
  if (CATALOG[order.product]?.type !== "product") return { error: "NOT_DOWNLOADABLE", status: 400 };
  const zip = zipForProduct(order.product);
  if (!zip) return { error: "FILE_NOT_FOUND", status: 404 };
  await env.DB.prepare("UPDATE product_deliveries SET downloads=downloads+1 WHERE order_id=?").bind(orderId).run();
  return { zip, filename: productFileName(order.product) + ".zip" };
}

export async function captureLead(request, env) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const source = String(body.source || "free_pack").slice(0, 40);
  if (!validEmail(email)) return { error: "INVALID_EMAIL", message: "Укажи корректный email.", status: 400 };
  try {
    await env.DB.prepare("INSERT OR IGNORE INTO leads (id,email,source,created_at) VALUES (?,?,?,?)").bind(id(), email, source, now()).run();
  } catch { return { error: "DB_ERROR", message: "Проверь миграцию orders/leads.", status: 503 }; }
  await sendMail(env, email, "Бесплатный Style + Lyrics — kirillovec",
    "Спасибо!\n\nStyle: lo-fi hip hop, dark piano, atmospheric pads, vinyl crackle, nocturnal, melancholic, male rap vocals, raw spoken flow.\n\nБесплатные пакеты: https://kirillovec.ru/packs/\nPro и платные наборы: https://kirillovec.ru/products/\n");
  return { ok: true, message: "Спасибо! Проверь почту." };
}
