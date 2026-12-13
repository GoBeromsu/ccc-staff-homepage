// Rendered-page QA: opens the built site in Chrome at phone and desktop widths, light and dark,
// and fails on what a person would notice: overflow, tiny text, blurry or broken images, console errors,
// missing alt text, and interactions that do not open.
// Needs Google Chrome and playwright-core:  npm i --no-save --package-lock=false playwright-core
// Usage:  node scripts/build.mjs && node scripts/qa.mjs [url]     (default: serves dist/ itself)
// Writes screen-by-screen screenshots to qa/ so a reviewer (person or a separate agent) can look at them.
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, extname, sep } from 'node:path';
import { createRequire } from 'node:module';

import { root as ROOT, validDate } from './library.mjs';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { console.error('playwright-core 가 없습니다: npm i --no-save --package-lock=false playwright-core'); process.exit(2); }
const CHROME = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);

/* serve dist/ unless a URL is given */
const offline = process.argv.includes('--offline');
const args = process.argv.slice(2).filter(arg=>!['--quick','--offline'].includes(arg));
const draft = args[0]==='--draft' ? args[1] : null;
if (args[0]==='--draft' ? !draft || args.length!==2 : args.length>1 || (args[0] && !/^https?:\/\//.test(args[0]))) throw Error('사용법: node scripts/qa.mjs [--draft 날짜 | URL] [--quick] [--offline]');
if (draft) validDate(draft,true);
let url = draft ? null : args[0], server;
if (offline && url) throw Error('--offline은 로컬 빌드 또는 --draft에서만 사용하세요.');
if (offline) console.log('로컬 전용: 외부 리소스 차단. 실제 웹폰트와 외부 연결은 운영 환경에서 별도 확인하세요.');
if (!url) {
  const base = draft ? join(ROOT,'.private','preview',draft) : ROOT;
  if (draft && (!existsSync(join(base,'.generated')) || readFileSync(join(base,'.generated'),'utf8')!==draft)) throw Error('먼저 node scripts/preview.mjs '+draft+' 를 실행하세요.');
  const DIST = join(base, 'dist');
  if (!existsSync(DIST)) { console.error('먼저 node scripts/build.mjs 를 실행하세요'); process.exit(2); }
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
  server = createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    // Local HTTP has no Vercel optimizer: serve the corresponding original for image preloads.
    if (p === '/_vercel/image') p = new URL(req.url,'http://x').searchParams.get('url') || '/';
    let f = join(DIST, p);
    if (!f.startsWith(DIST+sep) || !existsSync(f)) {res.writeHead(404);res.end();return;}
    if(statSync(f).isDirectory()) f=join(f,'index.html');
    if(!existsSync(f)){res.writeHead(404);res.end();return;}
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
    // Avoid DNS preconnects and the font request only in the test response, never in source or dist.
    if (offline && extname(f)==='.html') return res.end(readFileSync(f,'utf8').replace(/<link [^>]*href="https?:[^>]+>/g,''));
    res.end(readFileSync(f));
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.on('listening', r));
  url = `http://127.0.0.1:${server.address().port}/`;
}
const local = /127\.0\.0\.1|localhost/.test(url);

const OUT = join(ROOT, 'qa'); mkdirSync(OUT, { recursive: true });
const fails = [], warns = [];
const fail = m => fails.push(m), warn = m => warns.push(m);
const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});

async function newPage(context) {
  if (offline) await context.route('**/*',route=>{
    const target = new URL(route.request().url());
    return target.origin === new URL(url).origin ? route.continue() : route.abort();
  });
  return context.newPage();
}
const VIEWS = [
  { tag: 'phone-320', w: 320, h: 640, mobile: true, scheme: 'light' },
  { tag: 'phone-390', w: 390, h: 844, mobile: true, scheme: 'light' },
  { tag: 'phone-390-dark', w: 390, h: 844, mobile: true, scheme: 'dark' },
  { tag: 'desktop-1280', w: 1280, h: 860, mobile: false, scheme: 'light' }
];

for (const v of VIEWS) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 2, isMobile: v.mobile, hasTouch: v.mobile, colorScheme: v.scheme });
  const page = await newPage(ctx);
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && !(local && r.url().includes('/_vercel/image'))) errs.push(`${r.status()} ${r.url()}`); });
  page.on('console', m => { if (m.type() === 'error' && !/_vercel\/image|docs\.google|requestStorageAccess/.test(m.text())) errs.push(m.text()); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.hero-name', { timeout: 15000 });

  if (process.argv.includes('--quick') && (v.tag==='phone-390' || v.tag==='desktop-1280')) {
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:join(OUT,v.tag+'-home.jpg'),type:'jpeg',quality:82,animations:'disabled'});
  }
  // scroll the whole page so lazy images load, then reveal everything
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += Math.round(v.h * 0.8)) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
  await page.waitForTimeout(800);

  const r = await page.evaluate(() => {
    const out = { overflow: document.documentElement.scrollWidth > innerWidth + 1, small: [], fonts: new Set(), imgs: [] };
    for (const el of document.querySelectorAll('body *')) {
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!own) continue;
      const cs = getComputedStyle(el);
      if (el.closest('.vh,[aria-hidden="true"]')) continue;
      out.fonts.add(cs.fontFamily.split(',')[0].replace(/"/g, ''));
      if (parseFloat(cs.fontSize) < 14) out.small.push(`${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 20)}" ${cs.fontSize}`);
    }
    for (const i of document.images) {
      if (!i.offsetParent || i.closest('.sheet-root[hidden],.reader[hidden],[hidden]')) continue;
      const b = i.getBoundingClientRect();
      if (b.width < 40) continue;
      out.imgs.push({ src: i.currentSrc || i.src, alt: i.getAttribute('alt'), decorative: i.getAttribute('alt') === '', nw: i.naturalWidth, nh: i.naturalHeight, w: b.width, h: b.height, ok: i.complete && i.naturalWidth > 0, fit: getComputedStyle(i).objectFit });
    }
    out.fonts = [...out.fonts];
    return out;
  });
  if (r.overflow) fail(`${v.tag}: 가로로 넘칩니다`);
  r.small.forEach(s => fail(`${v.tag}: 14px 미만 글자 ${s}`));
  if (r.fonts.length > 1) fail(`${v.tag}: 글꼴이 여러 개입니다 ${r.fonts.join(', ')}`);
  const dpr = 2;
  for (const im of r.imgs) {
    const name = decodeURIComponent(im.src.split('url=')[1]?.split('&')[0] || im.src.split('/').slice(-2).join('/'));
    if (!im.ok) { fail(`${v.tag}: 이미지가 안 뜹니다 ${name}`); continue; }
    if (im.alt === null) fail(`${v.tag}: alt 속성이 없습니다 ${name}`);
    // the source must cover the displayed box at 2x (object-fit: cover crops, so compare the larger ratio)
    const need = im.fit === 'cover' ? Math.max(im.w / im.nw, im.h / im.nh) : Math.min(im.w / im.nw, im.h / im.nh);
    const scale = need * dpr;
    if (local) { if (scale > 1.6) fail(`${v.tag}: 흐린 이미지(원본이 화면보다 ${scale.toFixed(1)}배 작음) ${name}`); else if (scale > 1.15) warn(`${v.tag}: 조금 작은 이미지(${scale.toFixed(1)}배) ${name}`); }
    if (im.nh && Math.abs(im.nw / im.nh - im.w / im.h) > 0.02 && im.fit !== 'cover' && im.fit !== 'contain') fail(`${v.tag}: 비율이 찌그러졌습니다 ${name}`);
  }
  errs.forEach(e => fail(`${v.tag}: ${e}`));
  // Hero type scale: same rule on every site, decided by viewport width only (docs/DESIGN.md 5).
  const hs = await page.evaluate(() => { const n = document.querySelector('.hero-name'), t = document.querySelector('.hero-tag'); if (!n) return null; const r = document.createRange(); if (t) r.selectNodeContents(t); return { n: parseFloat(getComputedStyle(n).fontSize), t: t ? parseFloat(getComputedStyle(t).fontSize) : 0, lines: t ? new Set([...r.getClientRects()].map(x => Math.round(x.top))).size : 0 }; });
  if (hs) { const c = (a, b, x) => Math.min(Math.max(a, x), b), en = c(52, 96, v.w * .15), et = v.w >= 860 ? 32 : c(20, 26, v.w * .052);
    if (Math.abs(hs.n - en) > .5 || (hs.t && Math.abs(hs.t - et) > .5)) fail(`${v.tag}: 첫 화면 글자 크기가 규칙과 다릅니다 (이름 ${hs.n}/${en.toFixed(1)}, 소개 ${hs.t}/${et.toFixed(1)})`);
    if (v.w >= 860 && hs.lines > 2) fail(`${v.tag}: 한 줄 소개가 ${hs.lines}줄입니다`); }
  if (!process.argv.includes('--quick')) {
    // Screen-by-screen shots, exactly what a visitor sees while scrolling (full-page captures can drop lazy images).
    const sctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1, isMobile: v.mobile, hasTouch: v.mobile, colorScheme: v.scheme });
    const sp = await newPage(sctx);
    await sp.goto(url, { waitUntil: 'networkidle' });
    await sp.evaluate(() => { const d = document.getElementById('dock'); if (d) d.style.visibility = 'hidden'; });
    const SH = await sp.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.round(v.h * 0.9);
    for (let y = 0, n = 0; y < SH; y += step, n++) {
      await sp.evaluate(y => scrollTo(0, y), y);
      await sp.waitForTimeout(450);
      await sp.evaluate(async () => { await Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); }))); document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')); });
      await sp.waitForTimeout(250);
      await sp.screenshot({ path: join(OUT, `${v.tag}-${String(n).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 72 });
    }
    await sctx.close();
  }

  // Compare what the reader sees with the built data. Never log or copy the number to the OS clipboard.
  const data = await page.evaluate(async()=>{
    const { support:s } = await (await fetch('/content.json')).json();
    const row=document.querySelector('#support .acct'), link=document.querySelector('#support .cms-apply');
    return {
      account: s?.acct ? !!row && row.querySelector('small')?.textContent===s.bank && row.querySelector('b')?.textContent.replace(/-/g,'')===s.acct && row.querySelector('button[data-copy]')?.dataset.copy===s.acct : !row,
      online: s?.online ? link?.getAttribute('href')===s.online && document.querySelectorAll('#support .cms a.cms-apply').length===1 : !link,
      noHeroContacts: !document.querySelector('.hero .contact-value,.hero .direct-contacts'),
      start: document.querySelector('.foot-prompts [data-copy]')?.dataset.copy.includes('AGENTS.md')
    };
  });
  for (const [key,ok] of Object.entries(data)) if(!ok) fail(v.tag+': 후원·연락·시작 문구 확인 ('+key+')');
  const account=page.locator('#support .acct');
  if (await account.count()) {
    const toggle=page.locator('#support details:has(.acct) summary');
    await toggle.click();
    if(!await account.getByRole('button',{name:'계좌번호 복사'}).isVisible() || await account.evaluate(el=>el.scrollWidth>el.clientWidth+1))fail(v.tag+': 계좌 표시·복사 버튼 확인');
    await toggle.click();
  }
  // Common interactions on all widths, additional sheet and fold checks on phone.
  const shown=await page.evaluate(()=>document.body.innerText);
  if(/\d+\s*쪽/.test(shown) || await page.getByRole('button',{name:/^공유$/}).filter({hasText:'공유'}).count()) fail(v.tag+': 쪽수 표기나 글자 공유 버튼');
  if ((await page.locator('#letter .all-letters').innerText()).trim() !== '편지함') fail(v.tag+': 편지함 명칭 확인');
  if (await page.locator('.cms .qr,.cms-go').count() || await page.locator('.cms:not(:has(.cms-apply))').count()) fail(v.tag+': CMS 신청 링크 확인');
  if (await page.locator('.foot-prompts [data-copy]').count() !== 1 || !await page.locator('.foot-prompts').getByText('내 홈페이지 만들기',{exact:true}).count()) fail(v.tag+': 홈페이지 만들기만 표시하세요');
  const homeTabs=await page.locator('#tabs a:visible').allTextContents();
  const recent=await page.locator('#letter [data-read]').evaluateAll(ls=>ls.map(l=>l.dataset.read));
  if(!homeTabs.includes('기도편지') || !await page.locator('#letter .all-letters[href="/letters/"]').isVisible()) fail(v.tag+': 상단 메뉴 또는 편지함 누락');
  if(!await page.locator('.community-links a[href^="mailto:gobeumsu@gmail.com?"]').isVisible() || await page.locator('#i-star,.calling-source,.verse-source').count()) fail(v.tag+': 제작 메일 또는 비공개 표시 확인');
  if (v.tag === 'phone-390') {
    const tryOpen = async (sel, opened, label) => {
      const el = page.locator(sel).first();
      if (!(await el.count())) return;
      await el.scrollIntoViewIfNeeded(); await el.click(); await page.waitForTimeout(500);
      if (!(await page.locator(opened).first().isVisible())) fail(`상호작용: ${label} 이(가) 열리지 않습니다`);
      await page.screenshot({ path: join(OUT, `open-${label}.jpg`), type: 'jpeg', quality: 72 });
      await page.goBack(); await page.waitForTimeout(400);
      if (await page.locator(opened).first().isVisible()) fail(`상호작용: 뒤로 가기로 ${label} 이(가) 닫히지 않습니다`);
    };
    await tryOpen('[data-work]', '.sheet-root.on', '사역');
    const fold=page.locator('[data-fold]');
    if(await fold.isVisible()) {
      const before=await page.locator('#calling-body').textContent();
      if ((await fold.innerText()).trim() || !await fold.evaluate(el=>Math.abs(el.getBoundingClientRect().left+el.clientWidth/2-innerWidth/2)<3)) fail(v.tag+': 중앙 아이콘을 확인하세요');
      await fold.click(); if(await fold.getAttribute('aria-expanded')!=='true')fail(v.tag+': 부르심 펼침 실패');
      await fold.click(); if(await fold.getAttribute('aria-expanded')!=='false' || before!==await page.locator('#calling-body').textContent())fail(v.tag+': 원문 또는 접기 상태 확인');
    }
    const rail=page.locator('.message-rail');
    if(v.w>=512 && await rail.isVisible()) {
      await rail.locator('[aria-current]').focus(); await page.keyboard.press('Home');await page.keyboard.press('ArrowDown');
      if(!await rail.locator('.rail-preview').isVisible())fail(v.tag+': 레일 미리보기 실패');
      await page.keyboard.press('Enter');await page.waitForTimeout(950);
      if(!page.url().includes('#'))fail(v.tag+': 레일 이동 실패');
    } else if(v.w<512 && await rail.isVisible()) fail(v.tag+': 좁은 화면에 레일이 표시됩니다');
    const direct=page.locator('#support .contact-value');
    for(const link of await direct.all()) {
      const href=await link.getAttribute('href');
      if(!/^(tel:|mailto:|https:\/\/)/.test(href) || !await page.locator('#dock a').evaluateAll((ls,h)=>ls.some(l=>l.getAttribute('href')===h),href)) fail('직접 연락 경로 확인');
    }
    if(!await page.locator('.work-cover img,.hero.uncropped img').evaluateAll(imgs=>imgs.every(i=>getComputedStyle(i).objectFit==='contain')))fail('사진이 잘립니다');
  }
  // Check the archive as its own page, including restoring the list after closing a letter.
  await page.goto(new URL('/letters/',url).href,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('.archive-header');
  if(await page.locator('.hero,#support,#calling,.foot').count()) fail(`${v.tag}: 편지함에 홈 섹션이 섞였습니다`);
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)) fail(`${v.tag}: 편지함 가로 넘침`);
  const total=await page.locator('.lt-card').count();
  if((await page.locator('#tabs a:visible').allTextContents()).join()!==homeTabs.join())fail(v.tag+': 편지함 상단 메뉴 누락');
  const expected=await page.locator('[data-read]').evaluateAll(ls=>ls.slice(0,3).map(l=>l.dataset.read));
  if(recent.join()!==expected.join())fail(v.tag+': 홈 최신 세 통 불일치');
  if (draft && !total) throw Error('초안 편지함이 비어 있습니다.');
  if(total){
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.lt-card img')].slice(0,3).map(im=>im.decode().catch(()=>{})));});
    await page.waitForTimeout(380);
    await page.screenshot({path:join(OUT,`${v.tag}-archive.jpg`),type:'jpeg',quality:88});
    const ids=await page.locator('.lt-card').evaluateAll(links=>links.map(a=>a.dataset.read));
    if (ids.join()!==ids.slice().sort().reverse().join())fail(v.tag+': 최신순이 아닙니다');
    const first=draft ? page.locator('.lt-card[data-read="'+draft+'"]') : page.locator('.lt-card').first();
    if(!await first.count()) throw Error('검사할 초안이 편지함에 없습니다. 미리보기를 다시 만드세요.');
    const path=await first.getAttribute('href');
    await first.click();await page.waitForSelector('.reader.on');
    if(new URL(page.url()).pathname!==path)fail(`${v.tag}: 주소가 선택한 편지와 다릅니다`);
    await page.locator('.rd-top [data-rd-close]').click();await page.waitForSelector('.reader.on',{state:'hidden'});
    await page.waitForURL(/\/letters\/$/);
    if(total!==await page.locator('.lt-card').count())fail(`${v.tag}: 목록이 복구되지 않았습니다`);
    await page.goForward(); await page.waitForSelector('.reader.on',{timeout:5000});
    await page.keyboard.press('Escape');await page.waitForURL(/\/letters\/$/);
    if(await page.locator('[data-kind],.archive-filter,.issue-kinds').count())fail(v.tag+': 불필요한 편지 분류');
    await page.goto(new URL(path,url).href,{waitUntil:'domcontentloaded'});await page.waitForSelector('.reader.on');
    if(await page.locator('.pg-in img').count() && !await page.locator('.pg-in img').evaluateAll(imgs=>imgs.every(i=>{const u=new URL(i.currentSrc||i.src),own=u.pathname==='/_vercel/image'?u.searchParams.get('url'):u.pathname,full=i.dataset.full||own;return own===full&&full.startsWith('/letters/')&&(!i.srcset||!!i.dataset.full)&&getComputedStyle(i).objectFit==='contain'})))fail(v.tag+': 원본 기도편지 대신 가공본이 표시됩니다');
    const letter=await page.evaluate(async()=>{
      const list=await (await fetch('/letters.json')).json();
      const issue=list.find(l=>location.pathname==='/letters/'+l.id+'/');
      return {both:!!(issue?.hasText && issue.pages.length),text:!!issue?.hasText};
    });
    if (letter.both !== !!await page.locator('.rd-seg:visible').count()) fail(v.tag+': 편지지·글 전환 누락');
    if (letter.text && !await page.locator('#rd-text .letter-prose,#rd-text .prayers,#rd-text .figs').evaluateAll(nodes=>nodes.some(el=>el.textContent.trim()))) fail(v.tag+': 기도편지 글 본문 누락');
    if(await page.locator('.rd-seg:visible').count()) {
      const button=page.locator('[data-rd-view="text"]'); await button.click();
      if(!await page.locator('#rd-text .rd-h').isVisible()) fail(v.tag+': 글로 읽기 실패');
      await page.locator('[data-rd-view="paper"]').click();
    }
    await page.keyboard.press('Escape');await page.waitForSelector('.reader.on',{state:'hidden'});
    if(new URL(page.url()).pathname!=='/letters/')fail(v.tag+': 직접 방문한 편지에서 편지함으로 돌아오지 않았습니다');
  }

  errs.forEach(e => {const msg=`${v.tag}: ${e}`;if(!fails.includes(msg))fail(msg)});
  await ctx.close();
}
await browser.close();
server?.close();

for (const w of warns) console.log('  주의 ·', w);
for (const f of fails) console.log('  실패 ·', f);
console.log(`\n${fails.length ? `실패 ${fails.length}개` : '통과'}, 주의 ${warns.length}개 · 스크린샷: qa/`);
process.exit(fails.length ? 1 : 0);
