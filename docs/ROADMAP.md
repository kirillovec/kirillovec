# Roadmap — kirillovec AI Studio

## Сейчас (сделано / в работе)

- [x] Базовая Studio (audio / text / image / video)
- [x] Suno-пакет: Style Builder + Lyrics + настройки + копирование
- [x] Экспорт ZIP проекта (Style + Lyrics + LRC/SRT + cover)
- [x] Браузерный редактор метаданных MP3 + обложка
- [x] Аккаунт + freemium/Pro лимиты
- [x] Cloudflare Worker API + D1
- [x] README, LICENSE, публичный roadmap
- [x] Pro CTA на главной и в аккаунте
- [x] Free vs Pro сравнение на главной (2026-12-07)
- [x] Страница пакетов промптов /packs/ + новые пресеты Style Builder (Drill, Phonk, Sad, Lo-fi, Cloud Rap, Underground Smoke, +1) (2026-12-13)

## Ближайшие цели

- [ ] Разбить `studio/app.js` на модули (audio, image, text, video, projects, utils)
- [ ] Простые unit/e2e тесты на критичные части (Suno-пакет, ZIP, image flow)
- [ ] Улучшить мобильный UX (sticky CTA уже частично есть)
- [ ] Публичные issues и обсуждение фич
- [x] Больше пресетов для Suno Style Builder (частично: Drill, Phonk, Sad, Lo-fi, Cloud Rap, Underground Smoke добавлены)
- [ ] Ещё пресеты и готовые пакеты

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
