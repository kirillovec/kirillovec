(function () {
  "use strict";
  const apiBase = String((window.AI_STUDIO_CONFIG || {}).apiBaseUrl || "").replace(/\/$/, "");
  const $ = (s) => document.querySelector(s);

  async function refreshLimits() {
    const banner = $("#limit-banner");
    const text = $("#limit-banner-text");
    const cta = $("#limit-banner-cta");
    if (!banner || !text) return;
    if (!apiBase) {
      banner.style.display = "flex";
      banner.classList.add("warn");
      text.textContent = "API не настроен — локальные инструменты работают. Pro и кредиты — после поднятия API.";
      if (cta) {
        cta.style.display = "";
        cta.textContent = "Продукты →";
        cta.href = "/products/";
      }
      return;
    }
    try {
      const res = await fetch(apiBase + "/api/v1/capabilities", {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      const plan = data.plan || (data.guest ? "guest" : "free");
      const billing = !data.guest ? await fetch(apiBase + "/api/v1/billing/me", { credentials: "include", cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null) : null;
      const credits = billing?.user?.credits ?? data.credits ?? 0;
      const img = (data.limits && data.limits.image) || {};
      const remaining = typeof img.remaining === "number" ? img.remaining : null;
      const max = img.max;
      const windowSec = img.windowSeconds || 3600;

      banner.style.display = "flex";
      banner.classList.remove("warn", "pro");

      if (plan === "pro" || plan === "pro_plus") {
        banner.classList.add("pro");
        text.innerHTML =
          "<strong>" + (plan === "pro_plus" ? "Pro+" : "Pro") + "</strong> · " + credits + " кредитов · изображения: " +
          (remaining != null ? remaining + " из " + max : "до " + max) +
          " / " +
          (windowSec >= 86400 ? "сутки" : "час");
        if (cta) cta.style.display = "none";
      } else if (plan === "guest") {
        if (remaining != null && remaining <= 0) banner.classList.add("warn");
        text.innerHTML =
          "<strong>Гость</strong> · осталось генераций: " +
          (remaining != null ? remaining : "—") +
          " / " +
          (max || 1) +
          " в сутки. Регистрация поднимает лимит.";
        if (cta) {
          cta.style.display = "";
          cta.textContent = "Создать аккаунт →";
          cta.href = "/account/";
        }
      } else {
        if (remaining != null && remaining <= 3) banner.classList.add("warn");
        text.innerHTML =
          "<strong>Free</strong> · " + credits + " кредитов · осталось: " +
          (remaining != null ? remaining : "—") +
          " / " +
          (max || 20) +
          " в час. <strong>Pro</strong> — 4× лимит и приоритет для обложек.";
        if (cta) {
          cta.style.display = "";
          cta.textContent = "Перейти на Pro →";
          cta.href = "/products/";
        }
      }
    } catch (e) {
      banner.style.display = "flex";
      banner.classList.add("warn");
      text.innerHTML = "<strong>API offline</strong> · локальные Style/Lyrics/шаблоны работают. Оплата Pro — через почту или после поднятия API.";
      if (cta) {
        cta.style.display = "";
        cta.textContent = "Продукты / почта →";
        cta.href = "/products/";
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refreshLimits);
  } else {
    refreshLimits();
  }

  window.addEventListener("kirillovec:job-done", refreshLimits);
  window.refreshStudioLimits = refreshLimits;
})();
