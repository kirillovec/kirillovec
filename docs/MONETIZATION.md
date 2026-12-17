# Monetization pack — деплой (рефералы + freemium + ЮKassa)

Дата: 2026-12-17  
Сайт: kirillovec.ru  
Репозиторий: github.com/kirillovec/kirillovec

## Текущее состояние

- Freemium: guest / free / pro, лимиты в Worker + D1.
- Pro CTA: главная, аккаунт, Studio limit-banner, /products/.
- **Страница продуктов:** `/products/` — Pro (мес/год), Pro+, 5+ платных пакетов, email-лид без mailto.
- **Бесплатные пакеты:** `/packs/` (13+ шт., включая стиль «НИЗКО»).
- Оплата: ЮKassa (create + webhook) при наличии env-ключей; иначе ручная (email / Boosty).
- Email-лиды: `POST /api/v1/leads` → D1 + опционально Resend.
- Рефералы: `/referrals/`.

## Каталог

| Код | Продукт | Цена | Тип |
|-----|---------|------|-----|
| pro_month | Pro 1 мес | 299 ₽ | подписка |
| pro_year | Pro 1 год (−30%) | 2490 ₽ | подписка |
| pro_plus_month | Pro+ 1 мес | 599 ₽ | подписка |
| pack_release | Пакет «Релизный» | 349 ₽ | разовый |
| pack_nizko | Пакет «НИЗКО» Style | 399 ₽ | разовый |
| pack_covers | Пакет «Обложки 30» | 249 ₽ | разовый |
| pack_covers50 | Пакет «Обложки 50» | 399 ₽ | разовый |
| pack_release_plus | Пакет «Релизный Plus» | 549 ₽ | разовый |
| free_lead | Бесплатный Style+Lyrics | 0 | лид |

## ЮKassa

См. `docs/PAYMENT-SETUP.md`.

Env Worker:
- `YOOKASSA_SHOP_ID`
- `YOOKASSA_SECRET_KEY`
- `PAYMENT_RETURN_URL=https://kirillovec.ru/account/?paid=1`

Эндпоинты:
- `POST /api/v1/payments/create` `{ product, email }` → `confirmation_url`
- `POST /api/v1/payments/webhook` — активация Pro / отметка заказа
- `GET /api/v1/payments/catalog`
- `POST /api/v1/leads` `{ email, source }`

Миграция: `migrations/0007_orders.sql` (orders + leads).

## P0 — статус

- [x] Страница цифровых продуктов с расширенным каталогом
- [x] Годовая подписка и Pro+
- [x] Пакеты НИЗКО / Обложки 50 / Релизный Plus
- [x] Email-лид через API (без mailto)
- [x] Код create/webhook ЮKassa + CATALOG
- [ ] Ключи ЮKassa в Cloudflare (нужны shopId + secret)
- [ ] Запуск миграции 0007 на D1
- [ ] Автодоставка ZIP через R2 + Resend
- [ ] Formspree как запасной канал (опционально)

## Следующие шаги

1. Зарегистрировать магазин ЮKassa → env → миграция 0007 → тест webhook.
2. Заполнить контент платных ZIP (Релизный, НИЗКО, Обложки).
3. Подать заявки в CapCut / Leonardo / Kling affiliate.
4. Расширить гайды и 2–3 демо-видео.
