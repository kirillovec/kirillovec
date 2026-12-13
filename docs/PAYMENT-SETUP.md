# Автооплата Pro и цифровых продуктов

Дата: 2026-12-13  
Статус: **ручная оплата сейчас**, автооплата в подготовке.

## Текущий поток (работает)

1. Пользователь пишет на **kirillovec77@gmail.com** с темой:
   - `Pro plan kirillovec`
   - `Пакет Релизный 349`
   - `Пакет Обложки 30 249`
   - `Бесплатный пакет kirillovec`
2. Оплата: перевод / Boosty (по договорённости в письме).
3. Активация Pro:
```sql
UPDATE users SET plan = 'pro', plan_until = datetime('now', '+30 days')
WHERE email = 'user@example.com';
```
4. Доставка цифровых пакетов: ответным письмом (архив / ссылка).

Страницы:
- Pro: `/account/#pro`, главная, Studio limit-banner
- Продукты: `/products/`
- Бесплатные примеры: `/packs/`

## Целевой поток: ЮKassa

1. Зарегистрировать магазин в ЮKassa, получить `shopId` + секретный ключ.
2. В Cloudflare Worker добавить env:
   - `YOOKASSA_SHOP_ID`
   - `YOOKASSA_SECRET_KEY`
   - `PAYMENT_RETURN_URL=https://kirillovec.ru/account/?paid=1`
3. Эндпоинты (черновик):
   - `POST /api/v1/payments/create` — создаёт платёж (Pro 299 / пакет 349 / 249), возвращает `confirmation_url`.
   - `POST /api/v1/payments/webhook` — webhook ЮKassa, при `succeeded`:
     - Pro → `UPDATE users SET plan='pro', plan_until=...`
     - product → запись в таблицу orders + email с файлом (или ручная очередь на старте).
4. На `/products/` и в `#pro` заменить mailto на кнопку «Оплатить», которая вызывает create и редиректит на confirmation_url.

### Минимальная схема заказа (D1)

```sql
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  product TEXT NOT NULL, -- 'pro_month' | 'pack_release' | 'pack_covers'
  amount_rub INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | paid | delivered
  yookassa_id TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  paid_at TEXT
);
```

## Boosty (альтернатива)

- Подписка / донаты на Boosty.
- Webhook Boosty (если доступен) или ручная сверка + SQL-активация.
- На старте Boosty — запасной канал, основной CTA = email + будущая ЮKassa.

## Каталог продуктов (P0)

| Код | Название | Цена | Тип |
|-----|----------|------|-----|
| pro_month | Pro 1 мес | 299 ₽ | подписка |
| pack_release | Пакет «Релизный» | 349 ₽ | разовый |
| pack_covers | Пакет «Обложки 30» | 249 ₽ | разовый |
| free_lead | Бесплатный Style+Lyrics | 0 | лид |

Контент платных пакетов хранить локально у владельца до автодоставки; после оплаты — отправка вручную или из Worker (R2 + signed URL).

## Чеклист запуска автооплаты

- [ ] Аккаунт ЮKassa + тестовый магазин
- [ ] Env в Worker
- [ ] Таблица `orders`
- [ ] create + webhook
- [ ] Кнопки на `/products/` и `#pro`
- [ ] Письмо-подтверждение (Resend / Mailgun / ручной ответ на старте)
- [ ] Тест: успех, отмена, повтор webhook
