# Monetization pack — деплой (рефералы + freemium)

Дата: 2026-12-13 (обновлено по аудиту)  
Сайт: kirillovec.ru  
Репозиторий: github.com/kirillovec/kirillovec

## Текущее состояние

- Freemium работает: guest / free / pro с лимитами в Worker + D1.
- Pro CTA на главной, в аккаунте и в Studio (limit-banner). Тексты усилены под конверсию (акцент на обложки релизов, 4× лимит, приоритет, эксклюзивные пресеты).
- На главной сравнение Free vs Pro с ценой и CTA.
- Оплата на старте ручная: письмо на kirillovec77@gmail.com (приоритет) или Boosty, затем ручная активация plan='pro'.
- Реферальная страница с UTM и бейджами.
- Страница /packs/ — 8 бесплатных пакетов Style + Lyrics + CTA на Pro через email.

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
- блок Pro в `account/index.html` (усиленные тексты пользы, email приоритет)

### Ручная выдача Pro

```sql
UPDATE users SET plan = 'pro', plan_until = datetime('now', '+30 days')
WHERE email = 'user@example.com';
```

Оплата на старте: письмо на kirillovec77@gmail.com (основной способ) или Boosty. Цена-ориентир на старте: от 299 ₽/мес.

## Приоритетный план монетизации (аудит 13.12.2026)

### P0 — сделать в ближайшие дни
1. **Автоматизация оплаты Pro**  
   ЮKassa / CloudPayments / Boosty webhook → авто-активация `plan='pro'`.  
   Ручная схема сильно снижает конверсию.
2. **Цифровые продукты (разовые)**  
   - Премиум-пакеты Style + Lyrics (жанровые наборы, полные структуры).  
   - Наборы промптов обложек / видео-концепций.  
   Цена-ориентир: 149–499 ₽. Продажа через ту же платёжку + автодоставка (ссылка / email).
3. **Email-лид-магнит**  
   Бесплатный пакет за подписку → письма с новыми пресетами + upsell Pro / платных пакетов.

### P1 — усиление конверсии
4. Расширенные тарифы: Pro (299 ₽) + Pro+/Creator (выше лимиты, серверное хранение проектов, эксклюзивные пресеты, приоритетная поддержка).
5. Больше пресетов в Style Builder и на /packs/ (ещё 4–6 бесплатных + эксклюзив только для Pro).
6. Аналитика воронки Free → Pro (Яндекс.Метрика уже есть; события кликов CTA и лимитов).

### P2 — рост
7. Рефералы: заявка в CapCut affiliate, поиск российских AI-сервисов с партнёрками.
8. Пользовательские пресеты / marketplace с ревеню-шером (среднесрочно).
9. PWA + улучшение мобильного UX (локальные инструменты идеальны для offline).

## Технические заметки

- Статика на GitHub Pages; API на Cloudflare Workers + D1.
- Локальные инструменты (ZIP, LRC, MP3-meta, crop) — без серверных лимитов и без VPN-проблем.
- Фокус продукта: AI Creative Studio (Suno-first), портфолио артиста — вторично.
