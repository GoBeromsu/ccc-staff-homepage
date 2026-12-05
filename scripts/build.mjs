// Build: site/ + content/{profile,ccc}.json + letters/<date>/ -> dist/
// No dependencies. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const IMG = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const readJson = p => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

const copyDir = (from, to) => {
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(from)) {
    if (f.startsWith('.') || f.endsWith('.template.svg')) continue;
    const a = join(from, f), b = join(to, f);
    statSync(a).isDirectory() ? copyDir(a, b) : copyFileSync(a, b);
  }
};

/* ---------- content: personal profile + shared CCC block ---------- */
const profile = readJson('content/profile.json');
const shared = readJson('content/ccc.json');
const content = { ...profile, ...shared };
const SITE = profile.site;

/* ---------- theme tokens -> CSS variables ---------- */
const T = profile.theme || {};
const M = (profile.ministry && profile.ministry.color) || {};
const vars = (t, m) => [
  t.primary && `--me:${t.primary}`, t.primaryHover && `--me-hi:${t.primaryHover}`, (t.fill || t.primary) && `--me-fill:${t.fill || t.primary}`, t.onPrimary && `--on-me:${t.onPrimary}`,
  t.tint && `--me-tint:${t.tint}`, t.accent && `--accent:${t.accent}`, t.highlight && `--light:${t.highlight}`,
  m.base && `--ministry:${m.base}`, m.onBase && `--on-ministry:${m.onBase}`, m.ink && `--ministry-ink:${m.ink}`
].filter(Boolean).join(';');
const darkMinistry = { ink: M.inkDark || M.base };
const themeCss = `:root{${vars(T.light || {}, M)}}` +
  `:root[data-mode=dark]{${vars(T.dark || {}, darkMinistry)}}` +
  `@media (prefers-color-scheme:dark){:root:not([data-mode=light]){${vars(T.dark || {}, darkMinistry)}}}`;

/* ---------- tiny Markdown for letters ---------- */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

function frontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return [{}, src];
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return [meta, src.slice(m[0].length)];
}

function parseLetter(body) {
  const sections = [{ title: null, lines: [] }];
  for (const line of body.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+)$/);
    if (h) sections.push({ title: h[1].trim(), lines: [] });
    else sections.at(-1).lines.push(line);
  }
  const blocks = lines => {
    const out = []; let para = [], list = [];
    const flush = () => {
      if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`), para = [];
      if (list.length) out.push(`<ul>${list.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`), list = [];
    };
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) { flush(); continue; }
      const li = l.match(/^[-*]\s+(.+)$/);
      if (li) { if (para.length) flush(); list.push(li[1]); }
      else { if (list.length) flush(); para.push(l); }
    }
    flush();
    return out.join('');
  };
  const items = lines => lines.map(l => l.trim().match(/^[-*]\s+(.+)$/)).filter(Boolean).map(m => m[1]);

  let intro = '', html = '', figs = [], prayers = [], prayTitle = '';
  for (const s of sections) {
    if (s.title === null) { intro = blocks(s.lines); continue; }
    if (s.title === '숫자') {
      figs = items(s.lines).map(x => { const [v, ...l] = x.split('|'); return { v: v.trim(), l: l.join('|').trim() }; });
      continue;
    }
    const pm = s.title.match(/^기도제목\s*(?::\s*(.+))?$/);
    if (pm) {
      prayTitle = pm[1] || '기도제목';
      prayers = items(s.lines).map(x => { const m = x.match(/^\*\*(.+?)\*\*\s*(.*)$/); return m ? { t: m[1], d: m[2] } : { t: x, d: '' }; });
      continue;
    }
    html += `<h3>${inline(s.title)}</h3>${blocks(s.lines)}`;
  }
  return { intro, body: html, figs, prayTitle, prayers };
}

/* ---------- output ---------- */
rmSync(DIST, { recursive: true, force: true });
copyDir(join(ROOT, 'site'), DIST);
writeFileSync(join(DIST, 'content.json'), JSON.stringify(content));

// Letters: one folder per letter, named by date: 2026-12 or 2026-12-05. No fixed schedule.
const lettersDir = join(ROOT, 'letters');
const letters = [];
if (existsSync(lettersDir)) for (const id of readdirSync(lettersDir).filter(d => /^\d{4}-\d{2}(-\d{2})?$/.test(d)).sort().reverse()) {
  const dir = join(lettersDir, id);
  const md = join(dir, 'letter.md');
  const pages = readdirSync(dir).filter(f => IMG.has(extname(f).toLowerCase())).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (!existsSync(md) && !pages.length) continue;
  const [meta, body] = existsSync(md) ? frontmatter(readFileSync(md, 'utf8')) : [{}, ''];
  const [y, m, d] = id.split('-').map(Number);
  const date = `${y}년 ${m}월${d ? ` ${d}일` : ''}`;
  mkdirSync(join(DIST, 'letters', id), { recursive: true });
  pages.forEach(p => copyFileSync(join(dir, p), join(DIST, 'letters', id, p)));
  letters.push({ id, y, m, d: d || null, date, title: meta.title || `${date} 기도편지`, label: meta.label || '', pages: pages.map(p => `/letters/${id}/${p}`), ...parseLetter(body) });
}
writeFileSync(join(DIST, 'letters.json'), JSON.stringify(letters));

// Page head, app manifest and icon get the person's name, links and colours.
const attr = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const url = String(SITE.url || '').replace(/\/$/, '');
const fill = (s, raw = {}) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => k in raw ? raw[k] : attr(k === 'description' ? SITE.desc : k === 'url' ? url : k === 'primary' ? (T.light || {}).primary : SITE[k]));
for (const f of ['index.html', 'manifest.webmanifest', 'llms.txt']) {
  const p = join(DIST, f);
  if (existsSync(p)) writeFileSync(p, fill(readFileSync(p, 'utf8'), { themeCss }));
}
const iconTpl = join(ROOT, 'site', 'icon.template.svg');
if (existsSync(iconTpl)) writeFileSync(join(DIST, 'icon.svg'), fill(readFileSync(iconTpl, 'utf8')));

console.log(`built ${SITE.name}: ${letters.length} letter(s)${letters.length ? ' — ' + letters.map(l => `${l.id} (${l.pages.length}p, ${l.prayers.length} prayers)`).join(', ') : ''}`);
