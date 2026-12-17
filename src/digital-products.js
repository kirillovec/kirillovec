/** Paid digital downloads. ZIP files are generated on demand; no public bucket is required. */
const PACKS = {
  pack_release: {
    "README.md": "# Релизный пакет\n\nНабор для подготовки музыкального релиза: позиционирование, тексты, описания и чек-листы.\n",
    "release-checklist.md": "# Чек-лист релиза\n\n- [ ] Название и концепция\n- [ ] Финальный мастер и обложка\n- [ ] Метаданные и авторство\n- [ ] Тизер и короткие вертикальные видео\n- [ ] Описание для площадок\n- [ ] Дата публикации и ссылки\n- [ ] Пост-релизная статистика\n",
    "promo-templates.md": "# Промо-шаблоны\n\n## Анонс\nСкоро. Новый релиз — история, которую давно хотелось рассказать. Сохраните дату.\n\n## День релиза\nУже вышло. Слушайте, сохраняйте и делитесь впечатлениями.\n\n## После релиза\nСпасибо каждому, кто включил этот трек. Напишите, какая строка зацепила сильнее всего.\n",
    "metadata-template.md": "# Карточка релиза\n\nНазвание:\nИсполнитель:\nАвторы музыки:\nАвторы текста:\nЖанр:\nЯзык:\nДата релиза:\nКороткое описание:\nСсылки:\n"
  },
  pack_nizko: {
    "README.md": "# НИЗКО — Style Pack\n\nФирменная эстетика: ночной город, сухая подача, меланхолия, низкий бас и честный разговорный рэп.\n",
    "styles.md": "# Styles\n\n## Ночной boom bap\nRussian underground boom bap, dusty vinyl drums, heavy kick, chopped soul sample, deep bass, subtle scratches, raw male spoken rap, dry close-mic vocal, nocturnal mood, no glossy pop hooks.\n\n## Cloud rap\nRussian cloud rap, hazy atmospheric pads, deep 808, sparse percussion, intimate low male vocal, melancholic night drive, restrained autotune, wide reverb tails.\n\n## Сухой разговорный рэп\nMinimal Russian hip hop, dry mono vocal, conversational low register, steady laid-back flow, sparse kick and snare, muted bass, no chorus, no vocal runs.\n",
    "lyrics-structures.md": "# Структуры текста\n\n[Intro — spoken]\n[Verse 1]\n[Verse 2]\n[Outro — spoken]\n\nПиши конкретными деталями, избегай общих фраз. Одна сильная мысль на четыре строки.\n",
    "mix-notes.md": "# Заметки по звучанию\n\n- Вокал близко и сухо, без чрезмерной компрессии.\n- Бочка плотная, но не перекрывает голос.\n- Скретчи использовать как акценты между строками.\n- Сохранять динамику и разборчивость согласных.\n"
  },
  pack_covers: {
    "README.md": "# Обложки — 30 идей\n\n30 направлений для музыкальных обложек. Используй как основу и добавляй название релиза, палитру и формат.\n",
    "prompts.md": Array.from({length:30},(_,i)=>"## Идея "+(i+1)+"\nCinematic underground hip-hop album cover, "+["rainy night city, reflections on asphalt","lonely apartment window, distant lights","minimal dark portrait, dramatic side light","empty highway at blue hour","grainy analog film, urban stairwell","subway platform after midnight"][i%6]+", restrained typography, high contrast, editorial photography, square composition, no logos, no watermark.\n").join("\n")
  },
  pack_covers50: {
    "README.md": "# Обложки 50 — расширенный набор\n\n50 промптов для обложек в разных визуальных направлениях.\n",
    "prompts.md": Array.from({length:50},(_,i)=>"## Обложка "+(i+1)+"\n"+["Minimal monochrome rap cover, brutalist architecture, deep shadows, subtle film grain","Nocturnal cinematic portrait, wet city reflections, muted amber and blue palette","Abstract sound visualization, black background, silver typography, editorial design","Vintage 2000s hip-hop photography, direct flash, raw urban atmosphere","Dreamlike cloud rap cover, fog, soft focus, distant skyline"][i%5]+", premium album artwork, square 1:1, clear negative space for title, no watermark.\n").join("\n")
  },
  pack_release_plus: {
    "README.md": "# Релизный Plus\n\nРасширенный набор для независимого артиста: кампания, контент-план и тексты.\n",
    "campaign-plan.md": "# Кампания на 14 дней\n\nДень -7: тизер обложки.\nДень -5: короткий фрагмент.\nДень -3: история создания.\nДень -1: напоминание и ссылка на пресейв.\nДень 0: публикация релиза и основной пост.\nДень +2: видео с сильной строкой.\nДень +4: ответы слушателям.\nДень +7: альтернативный фрагмент.\nДень +14: итоги и следующий анонс.\n",
    "social-copy.md": "# Тексты для соцсетей\n\n## История трека\nЭтот трек начался с одной мысли, которая не отпускала. Я оставил в нём всё как было — без лишнего глянца.\n\n## Короткий тизер\nОдна история. Несколько минут. Скоро.\n\n## Спасибо слушателям\nСпасибо за каждое прослушивание, сохранение и сообщение. Это действительно важно.\n",
    "press-release.md": "# Пресс-релиз\n\n[Имя артиста] выпускает [название] — [краткое описание идеи и звучания]. В основе релиза — [тема]. Музыкально работа сочетает [жанры/инструменты] и [особенности вокала].\n"
  }
};

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function u16(n) { return [n & 255, (n >>> 8) & 255]; }
function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
function join(parts) {
  const size = parts.reduce((n, p) => n + p.length, 0), out = new Uint8Array(size);
  let offset = 0;
  for (const p of parts) { out.set(p, offset); offset += p.length; }
  return out;
}
export function zipForProduct(product) {
  const files = PACKS[product];
  if (!files) return null;
  const encoder = new TextEncoder(), local = [], central = [];
  let offset = 0;
  const date = new Date(), dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const dosDate = ((Math.max(1980, date.getFullYear()) - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  for (const [name, content] of Object.entries(files)) {
    const filename = encoder.encode(name), data = encoder.encode(content), crc = crc32(data);
    const localHeader = new Uint8Array([
      ...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(dosTime), ...u16(dosDate),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(filename.length), ...u16(0)
    ]);
    local.push(localHeader, filename, data);
    const centralHeader = new Uint8Array([
      ...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(dosTime), ...u16(dosDate),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(filename.length), ...u16(0), ...u16(0),
      ...u16(0), ...u16(0), ...u32(0), ...u32(offset)
    ]);
    central.push(centralHeader, filename);
    offset += localHeader.length + filename.length + data.length;
  }
  const centralBytes = join(central);
  const end = new Uint8Array([
    ...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(Object.keys(files).length), ...u16(Object.keys(files).length),
    ...u32(centralBytes.length), ...u32(offset), ...u16(0)
  ]);
  return join([...local, centralBytes, end]);
}
export function productFileName(product) {
  return ({pack_release:"release-pack",pack_nizko:"nizko-style-pack",pack_covers:"covers-30",pack_covers50:"covers-50",pack_release_plus:"release-plus"})[product] || "digital-pack";
}
