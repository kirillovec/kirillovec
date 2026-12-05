# План модернизации фронтенда

## Текущее состояние

- Чистая статика (HTML + один большой `studio/app.js` ~1000 строк в IIFE).
- Нет сборщика, нет модулей, нет тестов.
- GitHub Pages + Cloudflare Worker.

## Рекомендуемый путь (лёгкий)

### 1. Модуляризация без сборщика (ES modules)

Разбить `studio/app.js` на:

- `studio/modules/utils.js` — toast, $, helpers
- `studio/modules/mode.js` — setMode, навигация
- `studio/modules/audio.js` — Style Builder, Lyrics, Suno-пакет, ZIP
- `studio/modules/image.js` — генерация, пресеты, история
- `studio/modules/video.js` / `text.js`
- `studio/modules/projects.js` — экспорт ZIP
- `studio/app.js` — точка входа, инициализация

Загрузка:

```html
<script type="module" src="app.js"></script>
```

### 2. Лёгкий SSR / современный стек (опционально)

Варианты по возрастанию сложности:

1. **Оставить статику** + ES modules (рекомендуется на ближайшее время).
2. **Astro** или **11ty** — лёгкий SSG, оставить GitHub Pages.
3. **Vite + React/Svelte** + Cloudflare Pages.
4. **Next.js / Nuxt** на Cloudflare/Vercel (если понадобится серверный рендеринг для SEO/персонализации).

Для текущего проекта достаточно пункта 1 + постепенный переход на Astro при желании.

## Тесты

Минимальный набор:

- Unit: функции сборки Style, формирования Suno-пакета, валидация промпта.
- E2E (Playwright или Cypress): открытие Studio, переключение модов, экспорт ZIP, копирование пакета.

Можно начать с простых Node-скриптов или браузерных тестов в `tests/`.
