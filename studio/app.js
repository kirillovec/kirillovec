(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const promptEl = $("#prompt"), config = window.AI_STUDIO_CONFIG || {};
  const apiBase = String(config.apiBaseUrl || "").replace(/\/$/, "");
  const historyKey = "kirillovec-ai-studio-history-v2";
  let mode = "image", selectedFile = null, history = [];

  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.style.display = "block";
    setTimeout(() => (t.style.display = "none"), 3200);
  }

  function setMode(m) {
    mode = ["image", "audio", "video", "text"].includes(m) ? m : "image";
    ["image", "audio", "video", "text"].forEach((name) => document.body.classList.toggle("mode-" + name, name === mode));
    document.querySelectorAll("[data-mode]").forEach((b) => {
      const on = b.getAttribute("data-mode") === mode;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const labels = { image: "Генерация и редактирование изображений", audio: "Музыка и промпты для Suno", video: "Видео-конструктор", text: "Текстовая мастерская" };
    const caption = $("#mode-caption");
    if (caption) caption.textContent = labels[mode];
    const crumb = $("#crumb-title");
    if (crumb) crumb.textContent = ({ image: "Изображения", audio: "Аудио", video: "Видео", text: "Тексты" })[mode];
    const gen = $("#generate");
    if (gen) gen.textContent = mode === "audio" ? "✦ Создать трек" : "✦ Создать изображение";
    try { window.history.replaceState(null, "", "?mode=" + mode); } catch (_) {}
  }

  // REST of file is large - this is a placeholder test
  console.log("[kirillovec AI Studio] restore test");
})();
