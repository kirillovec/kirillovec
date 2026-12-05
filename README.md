# kirillovec AI Studio

**kirillovec AI Creative Studio** — единая веб-среда для работы с музыкой (Suno), текстами, изображениями и видео.

Сайт: [https://kirillovec.ru](https://kirillovec.ru)  
Studio: [https://kirillovec.ru/studio/](https://kirillovec.ru/studio/)

## Основные возможности

- **Аудио / Suno**: Style Builder (чипы), Lyrics, параметры Weirdness/Influence, копирование готового пакета, экспорт ZIP (Style + Lyrics + LRC/SRT + cover), подготовка релиза.
- **Тексты**: шаблоны структур песен, стихи, сценарии.
- **Изображения**: генерация и редактирование через Cloudflare Workers AI (FLUX), пресеты обложек, история.
- **Видео**: промпты и концепции для Text-to-Video / Image-to-Video.
- Локальные инструменты без серверных лимитов (экспорт, метаданные MP3, квадратные обложки).
- Аккаунт с freemium/Pro лимитами.

## Архитектура

```
Frontend (GitHub Pages, статика)
    ↓
Cloudflare Worker API (api.kirillovec.ru)
    ↓
D1 (пользователи, лимиты, jobs) + Workers AI (изображения)
```

- Фронтенд полностью статический (HTML/CSS/JS).
- API и авторизация — Cloudflare Workers (`src/`).
- Подробнее: [docs/AI-STUDIO-ARCHITECTURE.md](docs/AI-STUDIO-ARCHITECTURE.md)

## Как запустить локально

```bash
# Просто открой index.html или используй любой статический сервер
npx serve .
# или
python -m http.server 8080
```

Studio: http://localhost:8080/studio/

Для полного функционала нужен задеплоенный API (см. docs/AI-STUDIO-DEPLOYMENT.md).

## Структура репозитория

- `/` — лендинг
- `/studio/` — AI Studio (основной интерфейс)
- `/account/` — регистрация, профиль, Pro
- `/artist/`, `/творчество/` — портфолио
- `src/` — Cloudflare Worker (API)
- `docs/` — документация
- `migrations/` — SQL для D1

## Pro / Монетизация

На старте — ручная активация через Boosty или письмо на kirillovec77@gmail.com.  
Подробнее в [docs/MONETIZATION.md](docs/MONETIZATION.md).

## Лицензия

MIT — см. [LICENSE](LICENSE).

## Roadmap

См. [docs/ROADMAP.md](docs/ROADMAP.md).
