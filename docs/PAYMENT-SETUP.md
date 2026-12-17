# Автооплата Pro и цифровых продуктов

Дата: 2026-12-17  
Статус: **код готов**, нужны ключи ЮKassa + миграция D1.

## Текущий поток (работает без ключей)

1. Пользователь на `/products/` нажимает «Оплатить» → API create.
2. Если ключей нет → сообщение «используй Почта / Boosty».
3. Письмо на **kirillovec77@gmail.com** с темой продукта.
4. Ручная активация Pro:
```sql
UPDATE users SET plan = 'pro', plan_until = datetime('now', '+30 days')
WHERE email = 'user@example.com';
```
5. Доставка цифровых пакетов: ответным письмом.

## Целевой поток: ЮKassa

1. Зарегистрировать магазин в ЮKassa, получить `shopId` + секретный ключ.
2. В Cloudflare Worker (Settings → Variables):
   - `YOOKASSA_SHOP_ID`
   - `YOOKASSA_SECRET_KEY`
   - `PAYMENT_RETURN_URL=https://kirillovec.ru/account/?paid=1`
3. Миграция:
```bash
npx wrangler d1 execute kirillovec-ai-studio --remote --file=migrations/0007_orders.sql
```
4. Webhook URL в кабинете ЮKassa: `https://api.kirillovec.ru/api/v1/payments/webhook`
5. Кнопки на `/products/` уже вызывают `POST /api/v1/payments/create`.

### Каталог (см. src/payments.js CATALOG)

| Код | Название | Цена |
|-----|----------|------|
| pro_month | Pro 1 мес | 299 ₽ |
| pro_year | Pro 1 год | 2490 ₽ |
| pro_plus_month | Pro+ 1 мес | 599 ₽ |
| pack_release | Релизный | 349 ₽ |
| pack_nizko | НИЗКО Style | 399 ₽ |
| pack_covers | Обложки 30 | 249 ₽ |
| pack_covers50 | Обложки 50 | 399 ₽ |
| pack_release_plus | Релизный Plus | 549 ₽ |

### Чеклист

- [ ] Аккаунт ЮKassa + тестовый магазин
- [ ] Env в Worker
- [ ] Таблица `orders` + `leads` (0007)
- [ ] create + webhook (уже в коде)
- [ ] Кнопки на `/products/` (готовы)
- [ ] Письмо-подтверждение (Resend)
- [ ] Тест: успех, отмена, повтор webhook
- [ ] ZIP-файлы пакетов в R2 + signed URL

## Boosty

Запасной канал: подписка / донаты. Ручная сверка + SQL-активация.

## Лид-магнит

`POST /api/v1/leads` `{ "email": "...", "source": "free_pack" }`  
Форма на `/products/`. При наличии `RESEND_API_KEY` — автоответ с бесплатным Style+Lyrics.
