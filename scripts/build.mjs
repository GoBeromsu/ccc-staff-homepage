// Build: site/ + content/site.json + letters/<YYYY-MM>/ -> dist/
// No dependencies. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const IMG = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const copyDir = (from, to) => {
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(from)) {
    if (f.startsWith('.')) continue;
    const a = join(from, f), b = join(to, f);
    statSync(a).isDirectory() ? copyDir(a, b) : copyFileSync(a, b);
  }
};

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

// Splits the body into sections by "## " headings and renders a tiny Markdown subset.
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

  let intro = '', body2 = '', figs = [], prayers = [], prayTitle = '';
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
    body2 += `<h3>${inline(s.title)}</h3>${blocks(s.lines)}`;
  }
  return { intro, body: body2, figs, prayTitle, prayers };
}

rmSync(DIST, { recursive: true, force: true });
copyDir(join(ROOT, 'site'), DIST);
copyFileSync(join(ROOT, 'content', 'site.json'), join(DIST, 'content.json'));

// Fill {{name}}, {{description}}, {{share}}, {{url}} in the page head and app manifest from content/site.json.
const SITE = JSON.parse(readFileSync(join(ROOT, 'content', 'site.json'), 'utf8')).site;
const attr = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const f of ['index.html', 'manifest.webmanifest']) {
  const p = join(DIST, f);
  writeFileSync(p, readFileSync(p, 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => attr(k === 'description' ? SITE.desc : k === 'url' ? String(SITE.url || '').replace(/\/$/, '') : SITE[k])));
}

const lettersDir = join(ROOT, 'letters');
const letters = [];
for (const id of readdirSync(lettersDir).filter(d => /^\d{4}-\d{2}$/.test(d)).sort().reverse()) {
  const dir = join(lettersDir, id);
  const md = join(dir, 'letter.md');
  const pages = readdirSync(dir).filter(f => IMG.has(extname(f).toLowerCase())).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (!existsSync(md) && !pages.length) continue;
  const [meta, body] = existsSync(md) ? frontmatter(readFileSync(md, 'utf8')) : [{}, ''];
  const [y, m] = id.split('-').map(Number);
  mkdirSync(join(DIST, 'letters', id), { recursive: true });
  pages.forEach(p => copyFileSync(join(dir, p), join(DIST, 'letters', id, p)));
  letters.push({
    id, date: `${y}년 ${m}월`, title: meta.title || `${y}년 ${m}월 기도편지`, label: meta.label || '',
    pages: pages.map(p => `/letters/${id}/${p}`), ...parseLetter(body)
  });
}
writeFileSync(join(DIST, 'letters.json'), JSON.stringify(letters));
console.log(`built ${letters.length} letter(s): ${letters.map(l => `${l.id} (${l.pages.length}p, ${l.prayers.length} prayers)`).join(', ')}`);
