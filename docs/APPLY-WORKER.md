# Применить freemium на Worker

Файлы уже подготовлены в локальном пакете и частично в репо.

## Уже в main

- `referrals/index.html` — UTM, бейджи, CapCut, GigaChat, Шедеврум
- `studio/limit-banner.js`
- `migrations/002_user_plan.sql`
- `docs/MONETIZATION.md`

## Нужно залить вручную (или через Grok-пакет)

Из архива monetization-pack или артефактов:

1. `src/auth.js` — plan + Pro limits + SELECT plan
2. `src/index.js` — capabilities with remaining
3. `studio/index.html` — limit-banner UI
4. `account/index.html` — блок Pro

## Команды

```bash
# 1. Миграция D1
npx wrangler d1 execute kirillovec-ai-studio --remote --file=migrations/002_user_plan.sql

# 2. Скопировать auth.js и index.js из пакета, затем:
npx wrangler deploy

# 3. GitHub Pages подхватит studio/account после push этих HTML
```

## Ручная выдача Pro

```sql
UPDATE users SET plan = 'pro', plan_until = datetime('now', '+30 days')
WHERE email = 'user@example.com';
```
