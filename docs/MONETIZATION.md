# Monetization pack — деплой (рефералы + freemium)

Дата: 2026-11-29  
Сайт: kirillovec.ru  
Репозиторий: github.com/kirillovec/kirillovec

## 1. Рефералы

Файл `referrals/index.html` — UTM, бейджи, CapCut note, GigaChat/Шедеврум.

## 2. Freemium

### Миграция D1

```bash
npx wrangler d1 execute kirillovec-ai-studio --remote --file=migrations/002_user_plan.sql
```

### Worker

- `src/auth.js` — plan + jobLimits/musicLimits для guest/free/pro
- `src/index.js` — capabilities с remaining

Env (опционально):
```
MAX_JOBS_PER_HOUR=20
MAX_JOBS_PRO_PER_HOUR=80
MAX_MUSIC_PER_HOUR=10
MAX_MUSIC_PRO_PER_HOUR=30
```

```bash
npx wrangler deploy
```

### Studio / Account

- `studio/limit-banner.js` + баннер в `studio/index.html`
- блок Pro в `account/index.html`

### Ручная выдача Pro

```sql
UPDATE users SET plan = 'pro', plan_until = datetime('now', '+30 days')
WHERE email = 'user@example.com';
```

Оплата на старте: Boosty / перевод + письмо на kirillovec77@gmail.com.
