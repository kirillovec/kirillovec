/**
 * Yandex Metrika — kirillovec.ru
 * Counter: 114683003
 * Goals (создать в кабинете Метрики как JavaScript-событие):
 *   lead_free_pack  — отправка формы бесплатного пакета
 *   pay_click       — клик «Оплатить» (params.product)
 *   pro_cta         — клик на Pro CTA
 *   studio_open     — переход в Studio
 *   register_click  — клик регистрация/вход
 */
(function () {
  var ID = 114683003;
  if (window.__koMetrika) return;
  window.__koMetrika = true;

  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) {
      if (document.scripts[j].src === r) return;
    }
    k = e.createElement(t);
    a = e.getElementsByTagName(t)[0];
    k.async = 1;
    k.src = r;
    a.parentNode.insertBefore(k, a);
  })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=" + ID, "ym");

  function init() {
    if (typeof ym !== "function") return;
    ym(ID, "init", {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      accurateTrackBounce: true,
      trackLinks: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.koGoal = function (name, params) {
    try {
      if (typeof ym === "function") {
        ym(ID, "reachGoal", String(name), params || {});
      }
    } catch (e) {}
  };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-goal]").forEach(function (el) {
      el.addEventListener("click", function () {
        var g = el.getAttribute("data-goal");
        if (g) window.koGoal(g);
      });
    });
  });
})();
