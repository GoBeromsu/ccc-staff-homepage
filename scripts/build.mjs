// Build: site/ + content/{profile,ccc}.json + letters/<date>/ -> dist/
// No dependencies. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, lstatSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

import { root as ROOT, library, digest } from './library.mjs';
const DIST = join(ROOT, 'dist');
const readJson = p => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

const copyDir = (from, to) => {
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(from)) {
    if (f.startsWith('.') || f.endsWith('.template.svg')) continue;
    const a = join(from, f), b = join(to, f);
    const entry=lstatSync(a);
    if(entry.isDirectory()) copyDir(a,b);
    else if(entry.isFile()) copyFileSync(a,b);
    else throw Error('공개 폴더 안에 링크가 있습니다: '+a);
  }
};

/* ---------- content: personal profile + shared CCC block ---------- */
const profile = readJson('content/profile.json');
const shared = readJson('content/ccc.json');
const content = { ...profile, ...shared };
const SITE = profile.site;
if (!SITE.name?.trim() || !SITE.url?.trim()) throw Error('먼저 본인 이름과 사이트 주소를 채워 주세요.');
const issues = library(); // Validate before replacing any prior build.
if (new Set(issues.map(l=>l.contentHash)).size !== issues.length) throw Error('중복 기도편지 본문 또는 원본입니다.');
const guide = readJson('content/prompts.json');
content.guide = guide;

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
  .replace(/\[(.+?)\]\((https?:\/\/[^\s)"']+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

function parseLetter(body) {
  const sections = [{ title: null, lines: [] }];
  for (const line of body.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+)$/);
    if (h) sections.push({ title: h[1].trim(), lines: [] });
    else sections.at(-1).lines.push(line);
  }
  const blocks = lines => {
    const out = []; let para = [], list = [], olist = [], quote = [];
    const flush = () => {
      if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`), para = [];
      if (list.length) out.push(`<ul>${list.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`), list = [];
      if (olist.length) out.push(`<ol>${olist.map(([n, x]) => `<li value="${n}">${inline(x)}</li>`).join('')}</ol>`), olist = [];
      if (quote.length) out.push(`<blockquote>${quote.map(x => `<p>${inline(x)}</p>`).join('')}</blockquote>`), quote = [];
    };
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) { flush(); continue; }
      const li = l.match(/^[-*]\s+(.+)$/), on = l.match(/^(\d+)[.)]\s+(.+)$/), q = l.match(/^>\s?(.*)$/);
      if (q) { if (!quote.length) flush(); quote.push(q[1]); }
      else if (li) { if (!list.length) flush(); list.push(li[1]); }
      else if (on) { if (!olist.length) flush(); olist.push([on[1], on[2]]); }
      else { if (!para.length) flush(); para.push(l); }
    }
    flush();
    return out.join('');
  };
  const items = lines => lines.map(l => l.trim().match(/^(?:[-*]|\d+[.)])\s+(.+)$/)).filter(Boolean).map(m => m[1]);

  let intro = '', html = '', figs = [], prayers = [], prayTitle = '', prayLead = '';
  for (const s of sections) {
    if (s.title === null) { intro = blocks(s.lines); continue; }
    if (s.title === '숫자') {
      figs = items(s.lines).map(x => { const [v, ...l] = x.split('|'); return { v: v.trim(), l: l.join('|').trim() }; });
      continue;
    }
    const pm = s.title.match(/^기도제목\s*(?::\s*(.+))?$/);
    if (pm) {
      prayTitle = pm[1] || '기도제목';
      prayLead = blocks(s.lines.filter(l => !/^\s*(?:[-*]|\d+[.)])\s+/.test(l)));
      prayers = items(s.lines).map(x => { const m = x.match(/^\*\*(.+?)\*\*\s*(.*)$/); return m ? { t: m[1], d: m[2] } : { t: x, d: '' }; });
      continue;
    }
    html += `<h3>${inline(s.title)}</h3>${blocks(s.lines)}`;
  }
  return { intro, body: html, figs, prayTitle, prayLead, prayers };
}

/* ---------- output ---------- */
rmSync(DIST, { recursive: true, force: true });
copyDir(join(ROOT, 'site'), DIST);
// Original pixel size of every image under site/img, so the page can ask Vercel for the right width and never upscale.
function imgSize(file) {
  const x = readFileSync(file);
  if (x[0] === 0x89 && x[1] === 0x50) return [x.readUInt32BE(16), x.readUInt32BE(20)];
  if (x[0] === 0xff && x[1] === 0xd8) {
    for (let i = 2; i < x.length;) {
      if (x[i] !== 0xff) { i++; continue; }
      const m = x[i + 1], len = x.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [x.readUInt16BE(i + 7), x.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  if (x.toString('ascii', 8, 12) === 'WEBP') {
    const t = x.toString('ascii', 12, 16);
    if (t === 'VP8X') return [1 + x.readUIntLE(24, 3), 1 + x.readUIntLE(27, 3)];
    if (t === 'VP8 ') return [x.readUInt16LE(26) & 0x3fff, x.readUInt16LE(28) & 0x3fff];
    if (t === 'VP8L') { const v = x.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  }
  return null;
}
const walkImg = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkImg(join(d, e.name)) : [join(d, e.name)]);
content.dims = {};
for (const f of walkImg(join(ROOT, 'site/img'))) { const s = /\.(jpe?g|png|webp)$/i.test(f) && imgSize(f); if (s) content.dims[f.slice(join(ROOT, 'site/').length)] = s; }
// Older profiles kept editorial references next to public copy. Never ship those fields.
const privateKey = /^(?:sources?|source(?:File|Name|Page|Path|Url|Note)|[a-z]+Source|credit|provenance)$/i;
const publicJson = JSON.stringify(content, (key, value) => privateKey.test(key) ? undefined : value);
writeFileSync(join(DIST, 'content.json'), publicJson);

// Letters: one folder per letter, named by date: 2026-12 or 2026-12-05. No fixed schedule.
const lettersDir = join(ROOT, 'letters');
const letters = [];
for (const { id, meta, body, pages } of issues) {
  const dir = join(lettersDir, id);
  const [y, m, d] = id.split('-').map(Number);
  const date = `${y}년 ${m}월${d ? ` ${d}일` : ''}`;
  mkdirSync(join(DIST, 'letters', id), { recursive: true });
  pages.forEach(p => copyFileSync(join(dir, p), join(DIST, 'letters', id, p)));
  if (existsSync(join(dir, 'og.jpg'))) copyFileSync(join(dir, 'og.jpg'), join(DIST, 'letters', id, 'og.jpg'));
  const kind = '기도편지';
  const [w,h] = pages.length && imgSize(join(dir,pages[0])) || [990,1400];
  letters.push({ id, y, m, d: d || null, date, kind, title: meta.title || date+' '+kind,
    label: meta.label || '', summary:meta.summary || '', cardTitle:meta.cardTitle || '',
    preview:meta.preview || 'text', ratio:w/h,
    hasText:!!body.trim(), pages:pages.map(p => '/letters/'+id+'/'+p),
    // original pixel widths: the reader never asks the image service for a copy wider than the file
    widths:pages.map(p => (imgSize(join(dir,p)) || [0])[0]), ...(meta.format === 'plain'
      ? {intro:body ? '<div class="original-text">'+esc(body)+'</div>' : '', body:'', figs:[], prayers:[], prayTitle:'', prayLead:''}
      : parseLetter(body)) });
}
writeFileSync(join(DIST, 'letters.json'), JSON.stringify(letters));

// Page head, app manifest and icon get the person's name, links and colours.
const attr = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const url = String(SITE.url || '').replace(/\/$/, '');
const fill = (s, raw = {}) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => k in raw ? raw[k] : attr(k === 'description' ? SITE.desc : k === 'url' ? url : k === 'primary' ? (T.light || {}).primary : SITE[k]));
const homeImage = join(DIST,'og.jpg');
const imageVersion = file => '?v=' + digest(readFileSync(file)).slice(0,12);
const homeCover = '/og.jpg' + (existsSync(homeImage) ? imageVersion(homeImage) : '');
const indexPath = join(DIST,'index.html');
let indexHtml = fill(readFileSync(indexPath,'utf8'), { themeCss });
// Preload the same optimized copy the hero <img> asks for (app.js pic, widths 640/960/1280), never a second original.
{ const src=SITE.photo?.src, raster=src && /^img\//.test(src) && /\.(jpe?g|png|webp|avif)$/i.test(src);
  const v=w=>'/_vercel/image?url='+encodeURIComponent('/'+src)+'&amp;w='+w+'&amp;q=72';
  indexHtml=indexHtml.replace(/<link rel="preload" as="image"[^>]*>/,()=>raster?`<link rel="preload" as="image" href="${v(640)}" imagesrcset="${[640,960,1280].map(w=>v(w)+' '+w+'w').join(', ')}" imagesizes="(min-width:860px) 520px, 100vw" fetchpriority="high">`:''); }
const manifest=join(DIST,'manifest.webmanifest');
const appManifest=JSON.parse(readFileSync(manifest,'utf8'));
Object.assign(appManifest,{name:SITE.name,short_name:SITE.name,description:SITE.desc,theme_color:T.light.primary});
writeFileSync(manifest,JSON.stringify(appManifest,null,2));
const llms=join(DIST,'llms.txt');writeFileSync(llms,fill(readFileSync(llms,'utf8')));
const head = ({title,desc,path,image,alt,article=false,size=[1200,630]}) => {
  let h=indexHtml.replace(/<title>[^<]*<\/title>/,()=>'<title>'+attr(title)+'</title>')
    .replace(/<link rel="canonical"[^>]*>/,()=>'<link rel="canonical" href="'+attr(url+path)+'">');
  const values = {'og:type':article?'article':'website','og:title':title,'og:description':desc,
    'og:url':url+path,'og:image':url+image,'og:image:width':size[0],'og:image:height':size[1],
    'og:image:alt':alt,'og:image:type':/\.png(?:\?|$)/i.test(image)?'image/png':/\.webp(?:\?|$)/i.test(image)?'image/webp':'image/jpeg',
    'twitter:title':title,'twitter:description':desc,'twitter:image':url+image,'twitter:image:alt':alt};
  if (article || path==='/letters/') values.description=desc;
  for (const [key,val] of Object.entries(values)) {
    const tag='<meta '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+attr(val)+'">';
    const re=new RegExp('<meta (?:property|name)="'+key+'" [^>]*>');
    h=re.test(h)?h.replace(re,()=>tag):h.replace('</head>',()=>tag+'\n</head>');
  }
  return h;
};
const homeTitle=SITE.name+' · '+SITE.role;
writeFileSync(indexPath,head({title:homeTitle,desc:SITE.share||SITE.desc,path:'/',image:homeCover,alt:homeTitle}));
const archive=join(DIST,'letters');mkdirSync(archive,{recursive:true});
indexHtml=indexHtml.replace(/<link rel="preload" as="image"[^>]*>/,'');
const archiveTitle=SITE.name+' · 기도편지';
const archiveImage=join(DIST,'archive.jpg');
const archiveCover=existsSync(archiveImage)?'/archive.jpg'+imageVersion(archiveImage):homeCover;
writeFileSync(join(archive,'index.html'),head({title:archiveTitle,desc:SITE.name+' 간사의 기도편지',path:'/letters/',image:archiveCover,alt:archiveTitle}));
for (const L of letters) {
  const title = L.title.includes(SITE.name) ? L.title : L.title+' · '+SITE.name;
  // Never infer public preview copy from a private prayer, personal story or first paragraph.
  const desc=L.summary || SITE.name+' · '+L.date+' '+L.kind;
  const path='/letters/'+L.id+'/';
  const card=join(DIST,'letters',L.id,'og.jpg');
  const image=existsSync(card)?path+'og.jpg'+imageVersion(card):homeCover;
  writeFileSync(join(archive,L.id,'index.html'),head({title,desc,path,image,article:true,
    alt:existsSync(card)?L.date+' · '+(L.cardTitle||L.title):homeTitle}));
}

const iconTpl = join(ROOT, 'site', 'icon.template.svg');
if (existsSync(iconTpl)) writeFileSync(join(DIST, 'icon.svg'), fill(readFileSync(iconTpl, 'utf8')));

console.log(`built ${SITE.name}: ${letters.length} letter(s)${letters.length ? ' — ' + letters.map(l => `${l.id} (${l.pages.length}p, ${l.prayers.length} prayers)`).join(', ') : ''}`);
