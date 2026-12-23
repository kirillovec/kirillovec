# Roadmap — kirillovec AI Studio

Updated: 2026-12-23

## Текущий блокер (критично)

- [ ] **API `api.kirillovec.ru` недоступен** (health → fail). Без него:
  - нет регистрации/логина
  - нет автоматической ЮKassa
  - нет кошелька, рефералов, скачивания платных ZIP
- [ ] **ЮKassa production secrets** (SHOP_ID, SECRET_KEY, VAT/TAX codes) + тестовый платёж
- [ ] Resend (verification / purchase emails) + sender domain
- [ ] Проверить Cloudflare DNS + Worker Routes + что Access не режет публичные API-роуты

См. `docs/MONETIZATION.md` → Important deployment gates.

## Сделано

- [x] Базовая Studio (audio / text / image / video)
- [x] Suno-пакет: Style Builder + Lyrics + настройки + копирование
- [x] Экспорт ZIP проекта (Style + Lyrics + LRC/SRT + cover)
- [x] Браузерный редактор метаданных MP3 + обложка
- [x] Аккаунт + freemium/Pro лимиты (код)
- [x] Cloudflare Worker API + D1 (код)
- [x] Pro CTA на главной и в аккаунте
- [x] Free vs Pro сравнение на главной
- [x] Страница пакетов /packs/ + пресеты
- [x] Страница продуктов /products/ (Pro мес/год, Pro+, пакеты, лид-форма)
- [x] docs/PAYMENT-SETUP.md + код ЮKassa create/webhook
- [x] POST /api/v1/leads + таблица leads
- [x] Пакеты «НИЗКО», «Обложки 50», «Релизный Plus» в каталоге
- [x] Offline-friendly messaging на /account/ и /products/ (2026-12-18)
- [x] Реферальная логика в Worker (награда после первой оплаты)
- [x] Улучшения CTA и выделения годовой экономии на главной и продуктах (2026-12-20)
- [x] **Восстановлены главная и /products/** после случайной замены на placeholder (2026-12-22)
- [x] Явный offline-баннер на /products/ с инструкцией оплаты через почту

## Ближайшие цели (после поднятия API)

- [ ] ЮKassa: ключи → secrets → миграции → авто-активация Pro
- [ ] Автодоставка платных пакетов (email / R2 signed URL)
- [ ] Заполнить ZIP-контент платных пакетов
- [ ] Ещё пресеты и готовые пакеты
- [ ] Улучшить мобильный UX
- [ ] Разбить studio/app.js на модули
- [ ] Простые unit/e2e тесты
- [ ] Цели в Яндекс Метрике (регистрация, Pro click, lead)

## Среднесрочные

- [ ] Серверное хранение проектов
- [ ] История генераций по всем модам
- [ ] Шаблоны сообщества / marketplace
- [ ] Pro+ лимиты отдельно от Pro
- [ ] PWA
- [ ] Discord / Telegram с платными ролями

## Долгосрочные

- [ ] Собственная генерация музыки
- [ ] Коллаборативные проекты
- [ ] Мультиязычность

---

Предложения — через Issues. Монетизация: docs/MONETIZATION.md, docs/PAYMENT-SETUP.md

Проверка 23.12.2026: API api.kirillovec.ru по-прежнему недоступен (health fail). Статический сайт (главная, /studio/, /products/, /account/, /referrals/, /artist/, /творчество/) работает. Offline-баннер и mailto-фолбэки на /products/ и /account/ на месте. Ручная оплата Pro/пакетов через почту доступна.
