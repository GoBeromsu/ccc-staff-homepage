// Re-draws PNG icons, favicon.ico and the link-preview image (og.jpg) from content/profile.json,
// and one landscape preview card per letter (letters/<date>/og.jpg).
// Only the letter cards:  node scripts/assets.mjs letters
// Needs Google Chrome and playwright-core:  npm i -D playwright-core   (or: npx -y -p playwright-core node scripts/assets.mjs)
// Run after: node scripts/build.mjs   (uses dist/icon.svg, which build colours with theme.light.primary)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = new URL('..', import.meta.url).pathname;
const SITE = join(ROOT, 'site');
const P = JSON.parse(readFileSync(join(ROOT, 'content/profile.json'), 'utf8'));
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { console.error('playwright-core 가 없습니다. npm i -D playwright-core 후 다시 실행하세요.'); process.exit(1); }
const CHROME = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
if (!existsSync(join(ROOT, 'dist/icon.svg'))) { console.error('먼저 node scripts/build.mjs 를 실행하세요.'); process.exit(1); }

const icon = readFileSync(join(ROOT, 'dist/icon.svg'), 'utf8');
const fullBleed = icon.replace(/rx="[^"]*"/, '');
const b64 = p => readFileSync(join(SITE, p)).toString('base64');
const mime = p => p.endsWith('.png') ? 'image/png' : p.endsWith('.webp') ? 'image/webp' : 'image/jpeg';

const onlyLetters = process.argv[2] === 'letters';
const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
const shot = async (svg, size, out, pad = 0) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const inner = pad ? svg.replace(/<rect[^>]*\/>/, m => m).replace('<path', `<g transform="translate(${64 * pad} ${64 * pad}) scale(${1 - 2 * pad})"><path`).replace('</svg>', '</g></svg>') : svg;
  await page.setContent(`<body style="margin:0;background:transparent">${inner.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body>`);
  const buf = await page.screenshot({ omitBackground: true });
  if (out) writeFileSync(join(SITE, out), buf);
  await page.close();
  return buf;
};
const t = P.theme.light, s = P.site, m = P.ministry || {};
if (!onlyLetters) {
await shot(fullBleed, 180, 'apple-touch-icon.png');
await shot(icon, 192, 'icon-192.png');
await shot(icon, 512, 'icon-512.png');
await shot(fullBleed, 512, 'icon-maskable.png', 0.15);
const icos = [];
for (const s of [16, 32, 48]) icos.push(await shot(icon, s));
const head = Buffer.alloc(6 + 16 * icos.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(icos.length, 4);
let off = head.length;
icos.forEach((b, i) => { const e = 6 + 16 * i, s = [16, 32, 48][i]; head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(b.length, e + 8); head.writeUInt32LE(off, e + 12); off += b.length; });
writeFileSync(join(SITE, 'favicon.ico'), Buffer.concat([head, ...icos]));

// Link preview, 1200x630: name, role, tagline on paper, photo on the right.
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(`<html><head><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"></head>
<body style="margin:0;width:1200px;height:630px;display:grid;grid-template-columns:1fr 470px;background:#FAF9F4;font-family:'Pretendard Variable',sans-serif;color:#2E2622;word-break:keep-all">
<div style="padding:60px 0 56px 72px;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center;gap:14px">${icon.replace('<svg ', '<svg width="46" height="46" ')}
  ${m.logo ? `<span style="background:${m.color?.base || '#eee'};border-radius:999px;padding:10px 16px;display:flex"><img src="data:${mime(m.logo)};base64,${b64(m.logo)}" style="height:18px"></span>` : ''}</div>
  <div style="margin-top:auto;display:flex;align-items:center;gap:10px;font-size:24px;font-weight:600;color:#584F49"><i style="width:11px;height:11px;border-radius:50%;background:${t.primary}"></i>${s.role}</div>
  <div style="font-size:120px;font-weight:800;letter-spacing:-.045em;line-height:1.05;margin-top:12px">${s.name}</div>
  <div style="font-size:38px;font-weight:600;letter-spacing:-.02em;margin-top:18px"><span style="background:linear-gradient(transparent 58%,${t.highlight} 58% 92%,transparent 92%)">${s.tagline}</span></div>
</div>
<div style="background:url(data:${mime(s.photo.src)};base64,${b64(s.photo.src)}) 50% 28%/cover"></div></body></html>`);
await og.waitForTimeout(1500);
writeFileSync(join(SITE, 'og.jpg'), await og.screenshot({ type: 'jpeg', quality: 86 }));
await og.close();
}

// Letter preview, 1200x630. KakaoTalk crops a portrait cover to its middle, so the card shows the whole
// cover small on the right and the title as text. Keep words 60px inside the edges (previews crop a little).
const letters = existsSync(join(ROOT, 'dist/letters.json')) ? JSON.parse(readFileSync(join(ROOT, 'dist/letters.json'), 'utf8')) : [];
const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
for (const L of letters) {
  const cover = L.pages[0] && join(ROOT, L.pages[0].slice(1));
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<html><head><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"></head>
<body style="margin:0;width:1200px;height:630px;display:grid;grid-template-columns:1fr ${cover ? '470px' : '0'};background:#FAF9F4;font-family:'Pretendard Variable',sans-serif;color:#2E2622;word-break:keep-all">
<div style="padding:64px 56px 64px 72px;display:flex;flex-direction:column;min-width:0">
  <div style="display:flex;align-items:center;gap:14px;font-size:26px;font-weight:700;color:#584F49">${icon.replace('<svg ', '<svg width="46" height="46" ')}${esc(s.name)} 기도편지</div>
  <div style="margin-top:auto;display:flex;align-items:center;gap:10px;font-size:26px;font-weight:700;color:${t.accent || t.primary}"><i style="width:11px;height:11px;border-radius:50%;background:${t.primary}"></i>${esc(L.date)}</div>
  <div style="font-size:${L.title.length > 16 ? 62 : 76}px;font-weight:800;letter-spacing:-.04em;line-height:1.22;margin-top:16px;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(L.title)}</div>
</div>
${cover ? `<div style="background:#1B1C13;display:grid;place-items:center"><img src="data:${mime(cover)};base64,${readFileSync(cover).toString('base64')}" style="height:510px;width:auto;border-radius:10px;box-shadow:0 24px 60px -20px rgba(0,0,0,.8)"></div>` : ''}
</body></html>`);
  await page.waitForTimeout(1200);
  writeFileSync(join(ROOT, 'letters', L.id, 'og.jpg'), await page.screenshot({ type: 'jpeg', quality: 86 }));
  await page.close();
}
await browser.close();
console.log(`${onlyLetters ? '' : 'icons, favicon.ico, og.jpg, '}기도편지 미리보기 ${letters.length}개를 다시 만들었습니다. node scripts/build.mjs 로 다시 빌드하세요.`);
