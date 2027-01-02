# Roadmap — kirillovec AI Studio

Updated: 2027-01-02

## Текущий статус

- [x] **API `api.kirillovec.ru` — DNS резолвится, health ок** (2026-12-29/30/31/01/02). Регистрация, каталог, capabilities работают.
- [ ] **ЮKassa production secrets** (SHOP_ID, SECRET_KEY, VAT/TAX codes) + тестовый платёж. Пока `payments.yookassa: false`.
- [ ] Resend (verification / purchase emails) + sender domain
- [ ] Заполнить ZIP-контент платных пакетов и автодоставку

**Чеклист владельца:** `docs/API-UP-NOW.md`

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
- [x] **Расширен /packs/**: lo-fi, phonk, drill, melodic trap, cloud rap, southern, sad phonk + lead-magnet CTA (2026-12-23)
- [x] **Гайды:** suno-style, release-checklist + обновлён индекс (2026-12-23)
- [x] docs/API-UP-NOW.md — пошаговый подъём DNS/Worker/secrets
- [x] Бесплатный Style+Lyrics lead-magnet CTA на главной + phonk/drill пресеты + Pro баннер в Studio (2026-12-26)
- [x] CI: min-size + placeholder guard for critical files (validate + deploy) — защита от empty-file incident (2026-12-29)
- [x] Уточнён статус на главной: API жив, ЮKassa pending; прямой mailto CTA на годовой Pro (2026-12-31)

## Ближайшие цели (после поднятия API)

- [ ] ЮKassa: ключи → secrets → миграции → авто-активация Pro
- [ ] Автодоставка платных пакетов (email / R2 signed URL)
- [ ] Заполнить ZIP-контент платных пакетов
- [ ] Улучшить мобильный UX
- [ ] Разбить studio/app.js на модули
- [ ] Простые unit/e2e тесты
- [ ] Цели в Яндекс Метрике (регистрация, Pro click, lead)
- [ ] CapCut affiliate: заявка + своя ссылка на /referrals/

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

Предложения — через Issues. Монетизация: docs/MONETIZATION.md, docs/PAYMENT-SETUP.md, docs/API-UP-NOW.md

Проверка 23.12.2026 11:40 CET: API hostname не резолвится. Статика работает. Каталог пакетов и гайды расширены. Ручная оплата через почту доступна.

Проверка 25.12.2026: API hostname по-прежнему не резолвится. Статика работает. Добавлен бесплатный lead-magnet CTA на главной и дополнительные пресеты + Pro-баннер в Studio.

Проверка 26.12.2026: API hostname по-прежнему не резолвится. Статика работает. Восстановлены полноценные index.html и studio/index.html (были placeholder). Добавлен бесплатный lead-magnet CTA на главной и дополнительные пресеты + Pro-баннер в Studio.

Проверка 27.12.2026: API hostname по-прежнему не резолвится (curl не находит host). Статика работает, offline CTA на /products/ и аккаунте на месте. Ручная оплата через kirillovec77@gmail.com доступна. Бесплатный lead-magnet и Pro-баннеры работают.

Проверка 28.12.2026: API hostname по-прежнему не резолвится. Статика работает. Улучшены тексты бесплатного пакета и offline-оплаты на главной. Ручная оплата и lead-magnet доступны.

Проверка 29.12.2026: API hostname резолвится, /health возвращает {ok:true}. Каталог и capabilities доступны. payments.yookassa пока false (секреты не заданы). Регистрация и локальные инструменты работают. Ручная оплата через почту остаётся рекомендованным путём до настройки ЮKassa. CI: добавлен min-size guard.

Проверка 30.12.2026: API /health {ok:true}, каталог продуктов доступен. Статика (главная, /studio/, /products/, /packs/, /referrals/, /account/) работает. Online-оплата ЮKassa ещё не активна (секреты). Рекомендуется ручная активация Pro/пакетов через kirillovec77@gmail.com. Бесплатный lead-magnet и локальные инструменты в порядке. Доступность из РФ — статика через GitHub Pages/Cloudflare в норме.

Проверка 31.12.2026: API /health {ok:true}. Статика (главная, /studio/, /products/, /referrals/, /artist/, /творчество/, /account/) работает. ЮKassa secrets ещё не заданы — payments.yookassa: false. На главной уточнён статус (API жив, оплата pending) и усилен прямой mailto-CTA на годовой Pro (2490 ₽). Ручная активация через почту остаётся основным путём. Качество и доступность в норме.

Проверка 01.01.2027: API /health {ok:true}. Статика (главная, /studio/, /products/, /packs/, /referrals/, /artist/, /творчество/, /account/, /my-day/) работает. ЮKassa secrets ещё не заданы — payments.yookassa: false. Обновлён год на главной (2027). Ручная активация через почту остаётся основным путём. Качество и доступность в норме. Небольшие UX/SEO правки внедрены.

Проверка 02.01.2027: API /health {ok:true}. Статика (главная, /studio/, /products/, /packs/, /referrals/, /artist/, /творчество/, /account/, /my-day/, /guides/) работает. ЮKassa secrets ещё не заданы — payments.yookassa: false. Ручная активация через почту остаётся основным путём. Качество, UX, доступность из РФ в норме. Изменений нет, сайт в порядке.
