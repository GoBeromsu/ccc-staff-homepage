// After node scripts/build.mjs, run one of:
//   node scripts/assets.mjs                       icons, home and all letters
//   node scripts/assets.mjs letters               all letters only
//   node scripts/assets.mjs letters 2026-12-25    one exact folder (YYYY-MM also works)
// Rebuild afterwards to publish. Requires playwright-core and Chrome; no font CDN or server.
import { existsSync, lstatSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE = join(ROOT, 'site');
const DIST = join(ROOT, 'dist');
const LETTERS = join(ROOT, 'letters');
const readJSON = file => JSON.parse(readFileSync(file, 'utf8'));
const text = value => typeof value === 'string' ? value.replace(/\s+/gu, ' ').trim() : '';
const color = (value, fallback) => /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(text(value)) ? text(value) : fallback;
const svgURL = svg => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const kinds = ['기도편지', '사역보고', '기도카드', '소식'];
const types = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp', '.avif': 'avif', '.gif': 'gif', '.svg': 'svg+xml' };

// Resolve only local files. Never interpret a profile value as a URL or raw markup.
function image(dir, src) {
  if (!src || typeof src !== 'string') return null;
  let rel = src.replace(/^\/+/, '');
  if (rel.includes('%') && !existsSync(resolve(dir, rel))) {
    try { rel = decodeURIComponent(rel); } catch { /* literal percent in a filename */ }
  }
  const file = resolve(dir, rel);
  const type = types[extname(file).toLowerCase()];
  if (!type || !file.startsWith(dir + sep) || !existsSync(file) || !realpathSync(file).startsWith(realpathSync(dir) + sep)) {
    console.warn('공개 이미지가 없거나 경로가 잘못되어 생략합니다:', src);
    return null;
  }
  return `data:image/${type};base64,${readFileSync(file).toString('base64')}`;
}

function isDate(id) {
  if (typeof id !== 'string' || !/^\d{4}-\d\d(-\d\d)?$/.test(id)) return false;
  const day = id.length === 7 ? `${id}-01` : id;
  const when = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(+when) && when.toISOString().startsWith(day);
}

function selection(args) {
  const [mode, id] = args;
  if (args.length > 2 || (args.length && mode !== 'letters') || (args.length === 2 && !isDate(id))) {
    throw Error('사용법: node scripts/assets.mjs [letters [YYYY-MM-DD 또는 YYYY-MM]]');
  }
  const file = join(DIST, 'letters.json');
  if (!existsSync(join(DIST, 'icon.svg')) || (mode && !existsSync(file))) throw Error('먼저 node scripts/build.mjs 를 실행하세요.');
  const all = existsSync(file) ? readJSON(file) : [];
  const list = id ? all.filter(letter => letter.id === id) : all;
  if (id && !list.length) throw Error(`해당 날짜의 편지가 없습니다: ${id}`);
  const seen = new Set();
  for (const letter of list) {
    if (!isDate(letter.id) || seen.has(letter.id)) throw Error(`편지 날짜가 잘못됐거나 중복됩니다: ${letter.id}`);
    seen.add(letter.id);
    const dir = join(LETTERS, letter.id);
    const target = lstatSync(join(dir, 'og.jpg'), { throwIfNoEntry: false });
    if (!lstatSync(dir, { throwIfNoEntry: false })?.isDirectory() ||
        (target && (!target.isFile() || target.nlink !== 1))) {
      throw Error(`편지 폴더와 og.jpg 경로를 확인하세요: ${letter.id}`);
    }
  }
  return { onlyLetters: mode === 'letters', list };
}

// Keep the original full-bleed, maskable safe area and three PNG sizes in the ICO.
async function icons(browser, icon) {
  const fullBleed = icon.replace(/rx="[^"]*"/, '');
  async function shot(svg, size, out, pad = 0) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, javaScriptEnabled: false });
    const inner = pad ? svg.replace('<path', `<g transform="translate(${64 * pad} ${64 * pad}) scale(${1 - 2 * pad})"><path`).replace('</svg>', '</g></svg>') : svg;
    await page.setContent(`<body style="margin:0;background:transparent"><img width="${size}" height="${size}" src="${svgURL(inner)}"></body>`);
    const buf = await page.screenshot({ omitBackground: true });
    if (out) writeFileSync(join(SITE, out), buf);
    await page.close();
    return buf;
  }
  await shot(fullBleed, 180, 'apple-touch-icon.png');
  await shot(icon, 192, 'icon-192.png');
  await shot(icon, 512, 'icon-512.png');
  await shot(fullBleed, 512, 'icon-maskable.png', 0.15);
  const icos = [];
  for (const size of [16, 32, 48]) icos.push(await shot(icon, size));
  const head = Buffer.alloc(6 + 16 * icos.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(icos.length, 4);
  let off = head.length;
  icos.forEach((b, i) => { const e = 6 + 16 * i, s = [16, 32, 48][i]; head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(b.length, e + 8); head.writeUInt32LE(off, e + 12); off += b.length; });
  writeFileSync(join(SITE, 'favicon.ico'), Buffer.concat([head, ...icos]));
}

// A printed sheet in window light. The four panes echo the mark on the site icon.
// The template is static. All externally supplied text goes through textContent.
const sheet = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:">
<style>
* { box-sizing:border-box }
[hidden] { display:none!important }
body { margin:0; background:#faf9f4; color:#2e2622; overflow:hidden;
  font-family:'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Noto Sans KR','Noto Sans CJK KR','Malgun Gothic',NanumGothic,sans-serif;
  font-weight:700; letter-spacing:-.035em; word-break:keep-all; overflow-wrap:anywhere; text-wrap:balance }
#light { position:absolute; top:0; right:0; color:var(--primary); width:560px; height:630px }
.plain #light { right:-127px; opacity:.66 }
main { position:absolute; inset:66px 76px; display:flex; align-items:center; gap:60px }
section { flex:1; min-width:0; height:100%; display:flex; flex-direction:column }
.plain section { max-width:925px }
header, #meta, #byline, #identity { display:flex; align-items:center }
header { gap:19px; height:62px; flex:none }
#mark { width:58px; height:58px }
#badge { display:flex; padding:11px 18px; border-radius:100px; background:var(--badge) }
#logo { max-width:155px; max-height:28px }
#byline { min-width:0; gap:15px; flex:1 }
#author { flex:none; max-width:48%; font-size:36px; letter-spacing:-.04em; line-height:1.24; font-weight:800 }
#dept { min-width:0; padding-left:15px; border-left:2px solid #2e262237; color:#625952; font-size:23px; line-height:1.24; letter-spacing:-.02em }
article { flex:1; min-height:0; display:flex; flex-direction:column; justify-content:center; align-items:stretch; padding-top:12px }
article > * { flex-shrink:0 }
#identity { align-items:baseline; gap:24px }
#name { min-width:0; font-weight:850; letter-spacing:-.035em; line-height:1.14 }
#role { flex:none; font-size:50px; letter-spacing:-.04em; font-weight:750 }
#team { margin-top:14px; font-weight:650; color:#5e534c; letter-spacing:-.025em; line-height:1.34 }
#tag { margin-top:35px; letter-spacing:-.035em; line-height:1.36 }
#tag span { background:linear-gradient(transparent 67%,var(--highlight) 67% 93%,transparent 93%); -webkit-box-decoration-break:clone }
#meta { gap:19px; margin-bottom:20px; line-height:1.26; font-size:31px; letter-spacing:-.025em }
#kind { flex:none; display:flex; align-items:center; gap:11px; font-weight:800 }
#kind:before { content:''; width:15px; height:15px; background:var(--primary); border-radius:50% }
#date { padding-left:19px; border-left:2px solid #2e26223b; color:#63574f; font-variant-numeric:tabular-nums }
#title { font-weight:820; line-height:1.22; letter-spacing:-.028em }
#summary { margin-top:20px; line-height:1.36; font-weight:600; letter-spacing:-.025em; color:#5e534c }
#mat { display:grid; place-items:center; flex:none; min-width:356px }
#picture { display:block; width:auto; height:auto; max-width:488px; max-height:488px;
  outline:10px solid white; box-shadow:0 2px 4px 11px #4c331012,0 20px 34px 5px #4c33102e }
</style></head><body>
<svg id="light" viewBox="0 0 560 630" aria-hidden="true">
 <defs><linearGradient id="wash" x1="1" y1="0" x2="0" y2="1">
  <stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity=".045"/>
 </linearGradient></defs>
 <path fill="url(#wash)" d="M42 -258l250 151v271L42 13Z M340 -78L590 73v271L340 193Z M42 65l250 151v271L42 336Z M340 245l250 151v271L340 516Z"/>
</svg>
<main><section>
 <header><img id="mark"><div id="badge"><img id="logo"></div>
  <div id="byline"><div id="author"></div><div id="dept"></div></div>
 </header>
 <article id="home"><div id="identity"><div id="name"></div><div id="role"></div></div>
  <div id="team"></div><div id="tag"><span></span></div>
 </article>
 <article id="letter"><div id="meta"><div id="kind"></div><div id="date"></div></div>
  <div id="title"></div><div id="summary"></div>
 </article>
</section><div id="mat"><img id="picture"></div></main></body></html>`;

// Runs in Chrome, after decoding the actual image and resolving the local Korean font.
async function compose({ icon, logo, primary, highlight, badge, name, role, team, tagline, picture, letter }) {
  const el = id => document.getElementById(id);
  const article = el(letter ? 'letter' : 'home');
  el('home').hidden = !!letter;
  el('letter').hidden = el('byline').hidden = !letter;
  el('badge').hidden = !logo;
  el('mat').hidden = !picture;
  document.body.classList.toggle('plain', !picture);
  for (const [key, value] of Object.entries({ primary, highlight, badge })) document.body.style.setProperty('--' + key, value);
  const put = (id, value) => {
    const block = el(id);
    block.hidden = !value;
    (block.querySelector('span') || block).textContent = value || '';
  };
  if (letter) {
    put('author', [name, role].filter(Boolean).join(' '));
    put('dept', team);
    for (const key of ['kind', 'date', 'title', 'summary']) put(key, letter[key]);
  } else {
    for (const [key, value] of Object.entries({ name, role, team, tag: tagline })) put(key, value);
  }
  await Promise.all(Object.entries({ mark: icon, logo, picture }).map(async ([key, url]) => {
    const img = el(key);
    if (url) { img.src = url; await img.decode(); } else img.removeAttribute('src');
  }));
  await document.fonts.ready;

  // Measure balanced Korean lines rather than guessing by character count. Only shorten
  // at the minimum readable size, using grapheme boundaries even for decomposed Hangul.
  function fit(id, max, min, lines, height = Infinity) {
    const box = el(id);
    if (box.hidden) return;
    const node = box.querySelector('span') || box;
    const check = () => box.scrollWidth <= box.clientWidth + 1 &&
      box.getBoundingClientRect().height <= Math.min(height, parseFloat(getComputedStyle(box).lineHeight) * lines) + 1;
    for (let size = max; size >= min; size--) {
      box.style.fontSize = size + 'px';
      if (check()) return;
    }
    const chars = Array.from(new Intl.Segmenter('ko').segment(node.textContent), part => part.segment);
    let lo = 0, hi = chars.length;
    const truncate = n => { node.textContent = chars.slice(0, n).join('').trimEnd() + '…'; };
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      truncate(mid);
      if (check()) lo = mid; else hi = mid - 1;
    }
    // Leave a complete word before the ellipsis when doing so only costs a few glyphs.
    if (chars[lo] !== ' ') {
      const space = chars.lastIndexOf(' ', lo - 1);
      if (space > 0 && lo - space <= 4) lo = space;
    }
    truncate(lo);
    while (lo > 0 && !check()) truncate(--lo);
  }
  if (letter) {
    fit('author', 36, 24, 1);
    fit('dept', 23, 20, 2);
    fit('date', 31, 24, 1);
    fit('summary', 31, 26, 2);
    const room = article.clientHeight - el('meta').offsetHeight - 52 - (letter.summary ? el('summary').offsetHeight + 20 : 0);
    fit('title', picture ? 80 : 90, 50, 3, room);
  } else {
    fit('name', picture ? 124 : 142, 56, 1);
    fit('team', 32, 24, 2);
    fit('tag', picture ? 39 : 45, 28, 2);
  }
  for (const item of document.querySelectorAll('header,article:not([hidden]) > :not([hidden]),#picture')) {
    const r = item.getBoundingClientRect();
    if (r.width && (r.left < 60 || r.right > 1140 || r.top < 60 || r.bottom > 570)) throw Error(`카드 안전 여백 확인: ${item.id}`);
  }
}

async function main() {
  const { onlyLetters, list } = selection(process.argv.slice(2));
  const { site: s, ministry, theme } = readJSON(join(ROOT, 'content/profile.json'));
  const icon = readFileSync(join(DIST, 'icon.svg'), 'utf8');
  const name = text(s.name);
  let team = text(s.role);
  if (name && team.startsWith(name)) team = team.slice(name.length).trim();
  const role = /^간사(?:$|[\s·|,])/.test(team) || !team ? '간사' : '';
  team = team.slice(role.length).replace(/^[\s·|,]+/, '');
  const common = { name, role, team, icon: svgURL(icon), primary: color(theme?.light?.primary, '#F05848'),
    highlight: color(theme?.light?.highlight, '#EEF530'), badge: color(ministry?.color?.base, '#eee') };
  let chromium;
  try { ({ chromium } = createRequire(import.meta.url)('playwright-core')); }
  catch { throw Error('playwright-core 가 없습니다. npm i -D playwright-core 후 다시 실행하세요.'); }
  const chrome = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
  const browser = await chromium.launch(chrome ? { executablePath: chrome } : {});
  try {
    if (!onlyLetters) await icons(browser, icon);
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, offline: true });
    await page.setContent(sheet);
    const save = async (file, card) => {
      await page.evaluate(compose, { ...common, ...card });
      writeFileSync(file, await page.screenshot({ type: 'jpeg', quality: 92 }));
    };
    if (!onlyLetters) {
      await save(join(SITE, 'og.jpg'), { tagline: text(s.tagline), logo: image(SITE, ministry?.logo),
        picture: image(SITE, s.photo?.src || s.photo) });
      // The stable archive link never republishes a cover or a specific month's prayer.
      await save(join(SITE, 'archive.jpg'), {picture: image(SITE, s.photo?.src || s.photo),
        letter:{kind:'편지함',title:'기도편지와 사역 소식',summary:'날짜별로 편지를 읽고, 함께 기도해 주세요.'}});
    }
    for (const L of list) {
      const dir = join(LETTERS, L.id);
      const first = L.preview === 'text' ? null : L.pages?.[0];
      const src = typeof first === 'string' ? first.replace(/^\//, '') : '';
      const prefix = `letters/${L.id}/`;
      const picture = image(dir, src.startsWith(prefix) ? src.slice(prefix.length) : src);
      const kind = kinds.includes(L.kind) ? L.kind : '기도편지';
      const date = text(L.date) || L.id;
      const title = text(L.cardTitle) || text(L.title) || `${date} ${kind}`;
      const summary = text(L.summary);
      await save(join(dir, 'og.jpg'), { picture, letter: { kind, date, title, summary: summary === title ? '' : summary } });
    }
  } finally { await browser.close(); }
  console.log(`${onlyLetters ? '' : '아이콘, favicon.ico, 홈·편지함 카드, '}편지 미리보기 ${list.length}개를 만들었습니다. node scripts/build.mjs 로 다시 빌드하세요.`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
