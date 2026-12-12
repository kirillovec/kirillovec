# Monetization pack — деплой (рефералы + freemium)

Дата: 2026-12-12 (обновлено)  
Сайт: kirillovec.ru  
Репозиторий: github.com/kirillovec/kirillovec

## Текущее состояние

- Freemium работает: guest / free / pro с лимитами в Worker + D1.
- Pro CTA на главной, в аккаунте и в Studio (limit-banner). Тексты усилены под конверсию (акцент на обложки релизов, 4× лимит, приоритет).
- На главной сравнение Free vs Pro с ценой и CTA.
- Оплата на старте ручная: письмо на kirillovec77@gmail.com (приоритет) или Boosty, затем ручная активация plan='pro'.
- Реферальная страница с UTM и бейджами.
- Страница /packs/ расширена до 7 пакетов (lo-fi, Drill, Melodic, Phonk, Sad/Emo, Cloud Rap/Trap, Underground Smoke) + CTA на Pro через email.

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
- блок Pro в `account/index.html` (усиленные тексты пользы)

### Ручная выдача Pro

```sql
UPDATE users SET plan = 'pro', plan_until = datetime('now', '+30 days')
WHERE email = 'user@example.com';
```

Оплата на старте: письмо на kirillovec77@gmail.com (основной способ) или Boosty. Цена-ориентир на старте: от 299 ₽/мес.

## Ближайшие шаги по монетизации

- Автоматизация оплаты (Boosty webhook / ЮKassa).
- Больше пресетов и шаблонов в Style Builder.
- Цифровые продукты (готовые пакеты промптов / пресеты). Страница /packs/ с бесплатными примерами и CTA на Pro расширена (7 пакетов).
