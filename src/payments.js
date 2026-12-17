/**
 * Payments + leads for kirillovec AI Studio
 * YooKassa create / webhook + email lead capture
 */
function secret(env, key) {
  const value = typeof env?.[key] === "string" ? env[key] : "";
  return Object.freeze({ present: value.length > 0, reveal() { return value; } });
}
function now() { return new Date().toISOString(); }
function id() { return crypto.randomUUID(); }
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim()) && String(email).length <= 120;
}

export const CATALOG = {
  pro_month: { name: "Pro 1 мес", amount: 299, type: "subscription", days: 30 },
  pro_year: { name: "Pro 1 год", amount: 2490, type: "subscription", days: 365 },
  pro_plus_month: { name: "Pro+ 1 мес", amount: 599, type: "subscription", days: 30 },
  pack_release: { name: "Пакет «Релизный»", amount: 349, type: "product" },
  pack_covers: { name: "Пакет «Обложки 30»", amount: 249, type: "product" },
  pack_nizko: { name: "Пакет «НИЗКО» Style", amount: 399, type: "product" },
  pack_covers50: { name: "Пакет «Обложки 50»", amount: 399, type: "product" },
  pack_release_plus: { name: "Пакет «Релизный Plus»", amount: 549, type: "product" }
};

function basicAuth(shopId, secretKey) {
  return "Basic " + btoa(shopId + ":" + secretKey);
}

export async function createPayment(request, env) {
  const shopId = secret(env, "YOOKASSA_SHOP_ID");
  const secretKey = secret(env, "YOOKASSA_SECRET_KEY");
  if (!shopId.present || !secretKey.present) {
    return { error: "PAYMENT_NOT_CONFIGURED", message: "ЮKassa ещё не подключена. Используй оплату через почту / Boosty.", status: 503 };
  }

  const body = await request.json().catch(() => ({}));
  const productCode = String(body.product || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const item = CATALOG[productCode];
  if (!item) return { error: "INVALID_PRODUCT", message: "Неизвестный продукт.", status: 400 };
  if (!validEmail(email)) return { error: "INVALID_EMAIL", message: "Укажи корректный email.", status: 400 };

  const orderId = id();
  const returnUrl = env.PAYMENT_RETURN_URL || "https://kirillovec.ru/account/?paid=1";

  try {
    await env.DB.prepare(
      "INSERT INTO orders (id, email, product, amount_rub, status, created_at) VALUES (?, ?, ?, ?, 'pending', ?)"
    ).bind(orderId, email, productCode, item.amount, now()).run();
  } catch (e) {
    return { error: "DB_ERROR", message: "Не удалось создать заказ. Нужна миграция 0007_orders.", status: 503 };
  }

  const payload = {
    amount: { value: item.amount.toFixed(2), currency: "RUB" },
    confirmation: { type: "redirect", return_url: returnUrl },
    capture: true,
    description: item.name + " — kirillovec",
    metadata: { order_id: orderId, product: productCode, email },
    receipt: {
      customer: { email },
      items: [{
        description: item.name,
        quantity: "1.00",
        amount: { value: item.amount.toFixed(2), currency: "RUB" },
        vat_code: 1,
        payment_mode: "full_payment",
        payment_subject: item.type === "subscription" ? "service" : "commodity"
      }]
    }
  };

  const yk = await fetch("https://api.yookassa.ru/v3/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotence-Key": orderId,
      Authorization: basicAuth(shopId.reveal(), secretKey.reveal())
    },
    body: JSON.stringify(payload)
  });

  const data = await yk.json().catch(() => ({}));
  if (!yk.ok || !data.confirmation?.confirmation_url) {
    await env.DB.prepare("UPDATE orders SET status = 'failed' WHERE id = ?").bind(orderId).run().catch(() => {});
    return { error: "YOOKASSA_ERROR", message: data.description || "Ошибка создания платежа.", status: 502 };
  }

  await env.DB.prepare("UPDATE orders SET yookassa_id = ? WHERE id = ?").bind(data.id, orderId).run().catch(() => {});

  return {
    ok: true,
    order_id: orderId,
    confirmation_url: data.confirmation.confirmation_url,
    amount: item.amount,
    product: productCode
  };
}

export async function handleWebhook(request, env) {
  const shopId = secret(env, "YOOKASSA_SHOP_ID");
  const secretKey = secret(env, "YOOKASSA_SECRET_KEY");
  if (!shopId.present || !secretKey.present) {
    return { error: "PAYMENT_NOT_CONFIGURED", status: 503 };
  }

  const body = await request.json().catch(() => null);
  if (!body || body.event !== "payment.succeeded" || !body.object) {
    return { ok: true, ignored: true };
  }

  const payment = body.object;
  const orderId = String(payment.metadata?.order_id || "");
  if (!orderId || !payment.id) return { ok: true, ignored: true };

  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(orderId).first().catch(() => null);
  if (!order || order.status === "paid") return { ok: true, already: true };

  // Never trust webhook JSON alone: fetch the payment from YooKassa before granting a plan.
  let verified;
  try {
    const check = await fetch("https://api.yookassa.ru/v3/payments/" + encodeURIComponent(payment.id), {
      headers: { Authorization: basicAuth(shopId.reveal(), secretKey.reveal()) }
    });
    if (!check.ok) return { error: "PAYMENT_VERIFY_FAILED", status: 502 };
    verified = await check.json();
  } catch {
    return { error: "PAYMENT_VERIFY_FAILED", status: 502 };
  }

  const expectedAmount = Number(order.amount_rub).toFixed(2);
  if (
    verified.id !== payment.id ||
    verified.status !== "succeeded" ||
    verified.paid !== true ||
    verified.metadata?.order_id !== orderId ||
    verified.amount?.currency !== "RUB" ||
    verified.amount?.value !== expectedAmount
  ) {
    return { error: "PAYMENT_MISMATCH", status: 400 };
  }

  const settled = await env.DB.prepare(
    "UPDATE orders SET status = 'paid', paid_at = ?, yookassa_id = ? WHERE id = ? AND status = 'pending'"
  ).bind(now(), verified.id, orderId).run();
  if (!settled?.meta?.changes) return { ok: true, already: true };

  const item = CATALOG[order.product];
  if (item && item.type === "subscription") {
    const days = item.days || 30;
    try {
      const user = await env.DB.prepare("SELECT id, plan_until FROM users WHERE email = ?").bind(order.email).first();
      if (user) {
        const base = user.plan_until && new Date(user.plan_until) > new Date() ? new Date(user.plan_until) : new Date();
        const until = new Date(base.getTime() + days * 864e5).toISOString();
        await env.DB.prepare("UPDATE users SET plan = ?, plan_until = ? WHERE id = ?").bind("pro", until, user.id).run();
      }
    } catch (e) {
      console.error("plan activate failed", e.message);
    }
  }

  if (item && item.type === "product") {
    console.log("product paid, deliver manually:", orderId, order.product, order.email);
  }

  return { ok: true, order_id: orderId, activated: item?.type === "subscription" };
}

export async function captureLead(request, env) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const source = String(body.source || "free_pack").slice(0, 40);
  if (!validEmail(email)) return { error: "INVALID_EMAIL", message: "Укажи корректный email.", status: 400 };

  try {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO leads (id, email, source, created_at) VALUES (?, ?, ?, ?)"
    ).bind(id(), email, source, now()).run();
  } catch (e) {
    return { error: "DB_ERROR", message: "Нужна миграция 0007_orders (leads).", status: 503 };
  }

  const resend = secret(env, "RESEND_API_KEY");
  if (resend.present) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + resend.reveal(), "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "kirillovec <noreply@kirillovec.ru>",
          to: [email],
          subject: "Бесплатный Style + Lyrics — kirillovec",
          text: "Спасибо!\n\nВот стартовый Style + Lyrics (lo-fi / nocturnal):\n\nStyle:\nlo-fi hip hop, dark piano, atmospheric pads, vinyl crackle, nocturnal, melancholic, introspective, male rap vocals, raw spoken flow, spacey reverb, minimal arrangement, tape saturation\n\nLyrics structure:\n[Verse]\nОкна горят, город не спит,\nЯ сижу и смотрю, как дым уходит в ночь.\n\n[Chorus]\nНизко, тихо, без лишнего шума —\nТолько ты и ночь, и то, что внутри.\n\nБольше бесплатных пакетов: https://kirillovec.ru/packs/\nPro и платные наборы: https://kirillovec.ru/products/\n\n— kirillovec"
        })
      });
    } catch {}
  }

  return { ok: true, message: "Спасибо! Проверь почту — вышлю пакет и иногда новые пресеты." };
}
