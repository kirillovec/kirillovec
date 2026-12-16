# Monetization pack — деплой (рефералы + freemium)

Дата: 2026-12-16 (добавлен 10-й бесплатный пакет Winter City)  
Сайт: kirillovec.ru  
Репозиторий: github.com/kirillovec/kirillovec

## Текущее состояние

- Freemium: guest / free / pro, лимиты в Worker + D1.
- Pro CTA: главная, аккаунт, Studio limit-banner.
- **Страница продуктов:** `/products/` — Pro + 2 платных пакета + лид-магнит.
- **Бесплатные пакеты:** `/packs/` (11 шт., добавлен Rainy Window).
- Оплата: ручная (email / Boosty). Автооплата — см. `docs/PAYMENT-SETUP.md`.
- Рефералы: `/referrals/`.

## Каталог (P0)

| Продукт | Цена | Страница |
|---------|------|----------|
| Pro 1 мес | 299 ₽ | /account/#pro, /products/ |
| Пакет «Релизный» | 349 ₽ | /products/ |
| Пакет «Обложки 30» | 249 ₽ | /products/ |
| Бесплатный Style+Lyrics (лид) | 0 | /products/, /packs/ |

## 1. Рефералы

`referrals/index.html` — UTM, бейджи, CapCut, GigaChat/Шедеврум.

## 2. Freemium

### Миграция D1

```bash
npx wrangler d1 execute kirillovec-ai-studio --remote --file=migrations/002_user_plan.sql
```

### Worker

- `src/auth.js` — plan + limits
- `src/index.js` — capabilities

Env:
```
MAX_JOBS_PER_HOUR=20
MAX_JOBS_PRO_PER_HOUR=80
MAX_MUSIC_PER_HOUR=10
MAX_MUSIC_PRO_PER_HOUR=30
```

### Ручная выдача Pro

```sql
UPDATE users SET plan = 'pro', plan_until = datetime('now', '+30 days')
WHERE email = 'user@example.com';
```

## P0 — статус

- [x] Страница цифровых продуктов `/products/`
- [x] Два платных пакета + Pro в каталоге
- [x] Email-лид-магнит (mailto с темой «Бесплатный пакет»)
- [x] Документ настройки автооплаты `docs/PAYMENT-SETUP.md`
- [ ] ЮKassa shopId + webhook в Worker (нужны ключи магазина)
- [ ] Таблица orders + авто-активация

## Следующие шаги (после ключей ЮKassa)

1. Добавить env и эндпоинты create/webhook по PAYMENT-SETUP.md.
2. Заменить mailto-кнопки на «Оплатить» на `/products/` и в `#pro`.
3. Опционально: Formspree/Getform для лида без открытия почтового клиента.
