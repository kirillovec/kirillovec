# API UP NOW — чеклист (23.12.2026)

Статус проверки: `api.kirillovec.ru` **не резолвится** (DNS fail).  
Код Worker, миграции и ЮKassa — в репозитории. Без DNS + secrets автоматическая выручка не стартует.

## Почему я не могу «просто поднять» API из чата

Нужен доступ в **Cloudflare Dashboard** (зона `kirillovec.ru`) и **GitHub Secrets** репозитория.  
Секреты ЮKassa / Resend нельзя прописать извне — только владелец аккаунта.

## Шаг 1. DNS + Worker Route (обязательно)

В Cloudflare → зона `kirillovec.ru`:

1. DNS: запись **CNAME** или **A/AAAA** для `api` → на Workers (или proxied CNAME на workers.dev / custom domain, как принято в аккаунте).
2. Workers → Routes: `api.kirillovec.ru/*` → Worker `kirillovec-ai-studio-api`.
3. Убедиться, что **Cloudflare Access не закрывает** `/health`, `/api/v1/payments/webhook`, `/api/v1/auth/*`.

Проверка:

```bash
dig +short api.kirillovec.ru
curl -fsS https://api.kirillovec.ru/health
```

Ожидание: DNS отвечает, health → JSON 200.

## Шаг 2. GitHub Secrets

Репозиторий `kirillovec/kirillovec` → Settings → Secrets and variables → Actions:

| Secret | Назначение |
|--------|------------|
| `CLOUDFLARE_API_TOKEN` | Workers Edit + D1 Edit + Zone DNS Read/Write + Workers Routes Read/Write |
| `CLOUDFLARE_ACCOUNT_ID` | 32 hex |
| `D1_DATABASE_ID` | UUID базы `kirillovec-ai-studio` |

Пересоздай токен, если deploy падает на verify.

## Шаг 3. Deploy Worker

Actions → **Deploy AI Studio API** → Run workflow (или push в `src/`).

Workflow: миграции D1 → `wrangler deploy` → smoke `/health`, `/api/v1/auth/me`, catalog.

## Шаг 4. Secrets в Worker (Cloudflare → Worker → Settings → Variables)

**Secrets** (не vars):

- `YOOKASSA_SHOP_ID`
- `YOOKASSA_SECRET_KEY`
- `YOOKASSA_VAT_CODE` (1–12, под твой режим)
- `YOOKASSA_TAX_SYSTEM_CODE` (1–6)
- `RESEND_API_KEY`

**Vars** (уже частично в wrangler.toml):

- `PAYMENT_RETURN_URL=https://kirillovec.ru/account/?paid=1`
- `ALLOWED_ORIGINS=https://kirillovec.ru,https://www.kirillovec.ru`
- `ADMIN_EMAILS=kirillovec77@gmail.com`

## Шаг 5. ЮKassa webhook

В кабинете ЮKassa:

`https://api.kirillovec.ru/api/v1/payments/webhook`

Тестовый платёж 99–299 ₽ → проверить plan/credits, email, download.

## Шаг 6. Resend

- Верифицировать домен отправителя.
- Письма: verification, password reset, purchase, free pack lead.

## Пока API down

- Оплата вручную: mailto на `kirillovec77@gmail.com` (баннеры на `/products/` и `/account/`).
- Бесплатные пакеты: `/packs/` + mailto lead-magnet.
- Каталог расширен (phonk / drill / lo-fi / melodic / cloud).

## После подъёма

1. Снять offline-баннер (или оставить как fallback при ошибке API).
2. Заполнить ZIP-контент платных пакетов.
3. Цели Яндекс.Метрики: registration, Pro click, lead_free_pack.
4. CapCut affiliate: заявка на https://partners.capcut.com → своя ссылка в `/referrals/`.

Подробнее: `docs/MONETIZATION.md`, `docs/PAYMENT-SETUP.md`.
