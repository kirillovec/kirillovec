/** Server-side wallet, referrals, analytics and admin operations. */
const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
const json = (body, status = 200) => ({ body, status });
const safeInt = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max ? Number(v) : null;

export async function recordEvent(env, event, userId = null, source = null, metadata = {}) {
  try {
    await env.DB.prepare(
      "INSERT INTO analytics_events (id,user_id,event,source,metadata_json,created_at) VALUES (?,?,?,?,?,?)"
    ).bind(uid(), userId, String(event).slice(0, 60), source ? String(source).slice(0, 80) : null, JSON.stringify(metadata).slice(0, 2000), now()).run();
  } catch (e) { console.error("analytics event failed", e.message); }
}

export async function grantCredits(env, userId, amount, reason, referenceType, referenceId) {
  const delta = safeInt(amount, -100000, 100000);
  if (!userId || !delta || !referenceType || !referenceId) return false;
  const inserted = await env.DB.prepare(
    "INSERT OR IGNORE INTO credit_transactions (id,user_id,delta,reason,reference_type,reference_id,created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(uid(), userId, delta, String(reason).slice(0, 120), String(referenceType).slice(0, 40), String(referenceId).slice(0, 120), now()).run();
  if (!inserted?.meta?.changes) return false;
  const updated = delta > 0
    ? await env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").bind(delta, userId).run()
    : await env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ? AND credits >= ?").bind(delta, userId, -delta).run();
  if (!updated?.meta?.changes) {
    await env.DB.prepare("DELETE FROM credit_transactions WHERE user_id = ? AND reference_type = ? AND reference_id = ?").bind(userId, referenceType, referenceId).run();
    return false;
  }
  return true;
}

export async function spendCredits(env, userId, amount, reason, referenceType, referenceId) {
  const cost = safeInt(amount, 1, 100000);
  if (!userId || !cost) return { ok: false, balance: 0 };
  const updated = await env.DB.prepare("UPDATE users SET credits = credits - ? WHERE id = ? AND credits >= ?").bind(cost, userId, cost).run();
  if (!updated?.meta?.changes) {
    const row = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
    return { ok: false, balance: Number(row?.credits || 0) };
  }
  try {
    await env.DB.prepare(
      "INSERT INTO credit_transactions (id,user_id,delta,reason,reference_type,reference_id,created_at) VALUES (?,?,?,?,?,?,?)"
    ).bind(uid(), userId, -cost, String(reason).slice(0, 120), String(referenceType).slice(0, 40), String(referenceId).slice(0, 120), now()).run();
  } catch (e) {
    await env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").bind(cost, userId).run();
    throw e;
  }
  const row = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
  return { ok: true, balance: Number(row?.credits || 0) };
}

export async function ensureDailyCredits(env, userId, plan = "free") {
  if (!userId || plan !== "free") return;
  const day = now().slice(0, 10);
  const grant = await env.DB.prepare(
    "INSERT OR IGNORE INTO daily_credit_grants (user_id,grant_date,amount,created_at) VALUES (?,?,?,?)"
  ).bind(userId, day, 3, now()).run();
  if (grant?.meta?.changes) await grantCredits(env, userId, 3, "Бесплатные ежедневные кредиты", "daily_free", day);
}

function isAdmin(identity, env) {
  const emails = String(env.ADMIN_EMAILS || "").split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
  return !!identity && !identity.guest && (identity.role === "admin" || emails.includes(String(identity.email || "").toLowerCase()));
}

async function audit(env, adminId, action, targetId, details) {
  await env.DB.prepare(
    "INSERT INTO admin_audit_log (id,admin_user_id,action,target_id,details_json,created_at) VALUES (?,?,?,?,?,?)"
  ).bind(uid(), adminId, action, targetId || null, JSON.stringify(details || {}).slice(0, 2000), now()).run();
}

export async function rewardReferral(env, buyerId, orderId) {
  const buyer = await env.DB.prepare("SELECT id,referred_by FROM users WHERE id = ?").bind(buyerId).first();
  if (!buyer?.referred_by) return false;
  const referrer = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(buyer.referred_by).first();
  if (!referrer || referrer.id === buyerId) return false;
  const reward = await env.DB.prepare(
    "INSERT OR IGNORE INTO referral_rewards (id,referrer_id,referred_user_id,order_id,referrer_credits,referred_credits,created_at) VALUES (?,?,?,?,50,25,?)"
  ).bind(uid(), referrer.id, buyerId, orderId, now()).run();
  if (!reward?.meta?.changes) return false;
  await grantCredits(env, referrer.id, 50, "Бонус за приглашённого пользователя", "referral", buyerId);
  await grantCredits(env, buyerId, 25, "Бонус за первую покупку по приглашению", "referral_welcome", buyerId);
  await recordEvent(env, "referral_rewarded", referrer.id, "referral", { order_id: orderId });
  return true;
}

export async function handleMonetization(request, env, path, identity) {
  if (!env.DB) return json({ error: "DB_UNAVAILABLE" }, 503);

  if (path === "/api/v1/billing/me" && request.method === "GET") {
    if (identity.guest) return json({ error: "AUTH_REQUIRED" }, 401);
    const currentPlan = await env.DB.prepare("SELECT plan,plan_until FROM users WHERE id=?").bind(identity.id).first();
    const expired = !!(currentPlan?.plan_until && new Date(currentPlan.plan_until) <= new Date());
    if (expired && currentPlan.plan !== "free") {
      await env.DB.prepare("UPDATE users SET plan='free' WHERE id=? AND plan_until<=?").bind(identity.id, now()).run();
    }
    await ensureDailyCredits(env, identity.id, expired ? "free" : (identity.plan || "free"));
    let user = await env.DB.prepare("SELECT id,email,plan,plan_until,credits,referral_code,created_at FROM users WHERE id = ?").bind(identity.id).first();
    if (user && !user.referral_code) {
      const code = "KIR" + crypto.randomUUID().replace(/-/g, "").slice(0, 9).toUpperCase();
      await env.DB.prepare("UPDATE users SET referral_code=? WHERE id=? AND referral_code IS NULL").bind(code, identity.id).run();
      user = await env.DB.prepare("SELECT id,email,plan,plan_until,credits,referral_code,created_at FROM users WHERE id = ?").bind(identity.id).first();
    }
    const transactions = await env.DB.prepare("SELECT delta,reason,created_at FROM credit_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 30").bind(identity.id).all();
    const orders = await env.DB.prepare("SELECT id,product,amount_rub,status,created_at,paid_at,delivered_at FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 30").bind(identity.id).all();
    const referrals = await env.DB.prepare("SELECT COUNT(*) AS count FROM users WHERE referred_by = ?").bind(identity.id).first();
    const earned = await env.DB.prepare("SELECT COALESCE(SUM(referrer_credits),0) AS credits FROM referral_rewards WHERE referrer_id = ?").bind(identity.id).first();
    return json({ user, transactions: transactions.results || [], orders: orders.results || [], referrals: { count: Number(referrals?.count || 0), earned_credits: Number(earned?.credits || 0), code: user?.referral_code || null } });
  }

  if (path === "/api/v1/referrals/me" && request.method === "GET") {
    if (identity.guest) return json({ error: "AUTH_REQUIRED" }, 401);
    const user = await env.DB.prepare("SELECT referral_code FROM users WHERE id = ?").bind(identity.id).first();
    const referrals = await env.DB.prepare("SELECT COUNT(*) AS count FROM users WHERE referred_by = ?").bind(identity.id).first();
    const rewards = await env.DB.prepare("SELECT COUNT(*) AS count,COALESCE(SUM(referrer_credits),0) AS credits FROM referral_rewards WHERE referrer_id = ?").bind(identity.id).first();
    return json({ code: user?.referral_code || null, url: user?.referral_code ? "https://kirillovec.ru/account/?ref=" + encodeURIComponent(user.referral_code) : null, invited: Number(referrals?.count || 0), rewarded: Number(rewards?.count || 0), credits: Number(rewards?.credits || 0) });
  }

  if (path.startsWith("/api/v1/admin/")) {
    if (!isAdmin(identity, env)) return json({ error: "FORBIDDEN", message: "Доступ только администратору." }, 403);
    if (path === "/api/v1/admin/overview" && request.method === "GET") {
      const [users, paid, pending, revenue, events, plans, wallet] = await Promise.all([
        env.DB.prepare("SELECT COUNT(*) AS n FROM users").first(),
        env.DB.prepare("SELECT COUNT(*) AS n FROM orders WHERE status='paid'").first(),
        env.DB.prepare("SELECT COUNT(*) AS n FROM orders WHERE status IN ('pending','fulfilling','pending_delivery')").first(),
        env.DB.prepare("SELECT COALESCE(SUM(amount_rub),0) AS n FROM orders WHERE status='paid'").first(),
        env.DB.prepare("SELECT event,COUNT(*) AS n FROM analytics_events WHERE created_at >= datetime('now','-30 days') GROUP BY event ORDER BY n DESC").all(),
        env.DB.prepare("SELECT plan,COUNT(*) AS n FROM users GROUP BY plan").all(),
        env.DB.prepare("SELECT COALESCE(SUM(credits),0) AS n FROM users").first()
      ]);
      const [registrations, checkouts, purchases] = await Promise.all([
        env.DB.prepare("SELECT COUNT(DISTINCT user_id) AS n FROM analytics_events WHERE event='registration' AND created_at >= datetime('now','-30 days')").first(),
        env.DB.prepare("SELECT COUNT(*) AS n FROM analytics_events WHERE event='checkout_started' AND created_at >= datetime('now','-30 days')").first(),
        env.DB.prepare("SELECT COUNT(DISTINCT user_id) AS n FROM analytics_events WHERE event='purchase_paid' AND created_at >= datetime('now','-30 days')").first()
      ]);
      const reg = Number(registrations?.n || 0), buy = Number(purchases?.n || 0);
      return json({ users: Number(users?.n || 0), paid_orders: Number(paid?.n || 0), pending_orders: Number(pending?.n || 0), revenue_rub: Number(revenue?.n || 0), credits_outstanding: Number(wallet?.n || 0), plans: plans.results || [], events_30d: events.results || [], conversion_30d: { registrations: reg, checkouts: Number(checkouts?.n || 0), buyers: buy, percent: reg ? Math.round(buy / reg * 1000) / 10 : 0 } });
    }
    if (path === "/api/v1/admin/users" && request.method === "GET") {
      const q = new URL(request.url).searchParams.get("q") || "";
      const rows = await env.DB.prepare("SELECT id,email,display_name,plan,plan_until,credits,email_verified,created_at,role FROM users WHERE email LIKE ? OR id LIKE ? ORDER BY created_at DESC LIMIT 100").bind("%" + q.slice(0, 80) + "%", "%" + q.slice(0, 80) + "%").all();
      return json({ users: rows.results || [] });
    }
    if (path === "/api/v1/admin/orders" && request.method === "GET") {
      const rows = await env.DB.prepare("SELECT id,user_id,email,product,amount_rub,status,yookassa_id,created_at,paid_at,delivered_at FROM orders ORDER BY created_at DESC LIMIT 150").all();
      return json({ orders: rows.results || [] });
    }
    const creditsMatch = path.match(/^\/api\/v1\/admin\/users\/([^/]+)\/credits$/);
    if (creditsMatch && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const amount = safeInt(body.amount, -10000, 10000);
      if (!amount || amount === 0) return json({ error: "INVALID_AMOUNT" }, 400);
      const target = creditsMatch[1];
      const ok = await grantCredits(env, target, amount, String(body.reason || "Корректировка администратора"), "admin_adjustment", uid());
      if (!ok) return json({ error: "USER_NOT_FOUND_OR_INSUFFICIENT_BALANCE" }, 400);
      await audit(env, identity.id, "credits_adjusted", target, { amount, reason: String(body.reason || "").slice(0, 120) });
      return json({ ok: true });
    }
    const planMatch = path.match(/^\/api\/v1\/admin\/users\/([^/]+)\/plan$/);
    if (planMatch && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const plan = String(body.plan || "");
      const days = safeInt(body.days || 30, 1, 3650);
      if (!["free", "pro", "pro_plus"].includes(plan) || !days) return json({ error: "INVALID_PLAN" }, 400);
      const until = plan === "free" ? null : new Date(Date.now() + days * 86400000).toISOString();
      const result = await env.DB.prepare("UPDATE users SET plan=?,plan_until=? WHERE id=?").bind(plan, until, planMatch[1]).run();
      if (!result?.meta?.changes) return json({ error: "USER_NOT_FOUND" }, 404);
      await audit(env, identity.id, "plan_changed", planMatch[1], { plan, days });
      return json({ ok: true });
    }
    return json({ error: "NOT_FOUND" }, 404);
  }

  return null;
}
