# Roadmap — kirillovec AI Studio

## Сейчас (сделано / в работе)

- [x] Базовая Studio (audio / text / image / video)
- [x] Suno-пакет: Style Builder + Lyrics + настройки + копирование
- [x] Экспорт ZIP проекта (Style + Lyrics + LRC/SRT + cover)
- [x] Браузерный редактор метаданных MP3 + обложка
- [x] Аккаунт + freemium/Pro лимиты
- [x] Cloudflare Worker API + D1
- [ ] README, LICENSE, публичный roadmap (этот документ)

## Ближайшие цели

- [ ] Разбить `studio/app.js` на модули (audio, image, text, video, projects, utils)
- [ ] Более заметный Pro на главной и в аккаунте
- [ ] Простые unit/e2e тесты на критичные части (Suno-пакет, ZIP, image flow)
- [ ] Улучшить мобильный UX (sticky CTA уже частично есть)
- [ ] Публичные issues и обсуждение фич

## Среднесрочные

- [ ] Лёгкий SSR или современный фронтенд-стек (см. docs/FRONTEND-MODERNIZATION.md)
- [ ] Автоматическая оплата Pro (Boosty webhook / Stripe / ЮKassa)
- [ ] Серверное хранение проектов
- [ ] История генераций по всем модам
- [ ] Шаблоны и пресеты сообщества

## Долгосрочные

- [ ] Собственная генерация музыки (или глубокая интеграция)
- [ ] Коллаборативные проекты
- [ ] Мобильное приложение / PWA
- [ ] Мультиязычность

---

Предложения и баги — через Issues.
