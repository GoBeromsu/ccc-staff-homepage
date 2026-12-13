// Checks a filled-in template before deploying. No dependencies. Run: node scripts/check.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';

import { root as ROOT, library, digest } from './library.mjs';
import { decisions, reviewSupport } from './support.mjs';
let P;
try { P = JSON.parse(readFileSync(join(ROOT, 'content/profile.json'), 'utf8')); }
catch { console.error('content/profile.json 형식을 확인하세요. 번호나 원문을 로그에 복사하지 마세요.'); process.exit(1); }
const CCC = JSON.parse(readFileSync(join(ROOT, 'content/ccc.json'), 'utf8')).ccc;
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);

/* required fields */
const need = (path, v) => { if (typeof v !== 'string' || !v.trim()) err(`profile.json: ${path} 가 비어 있습니다`); };
need('site.name', P.site?.name); need('site.role', P.site?.role); // Do not invent a tagline just to pass validation.
need('site.url', P.site?.url); need('site.desc', P.site?.desc);
need('theme.light.primary', P.theme?.light?.primary);
if (P.calling) {
  need('calling.body',P.calling.body?.trim());
  if (P.calling.verse && !P.calling.verseRef) err('부르심 말씀은 확인된 장절과 함께 넣거나 생략하세요.');
}
if (P.site.photo) need('site.photo.src',P.site.photo.src);
for (const label of [P.support?.onlineText, ...[P.ui?.cccBtn,P.ui?.homeLabel,P.ui?.vineBtn], ...(P.nav||[]).map(n=>n.label)]) {
  if (label && /후원\s*하기|후원\s*사이트|바로가기|사이트\s*열기|문의하기/.test(label)) err('버튼은 행동을 재촉하지 말고 문의·후원 안내처럼 짧게 표시하세요: '+label);
}
const hasContact=!!(P.site.email || P.site.phone || P.site.links?.length);
// A GitHub template copy still contains the live example. A different Git repo must not deploy it.
const owner=process.env.VERCEL_GIT_REPO_OWNER, slug=process.env.VERCEL_GIT_REPO_SLUG;
if (owner && slug && (owner+'/'+slug).toLowerCase()!=='goberomsu/ccc-staff-homepage' && /^https:\/\/simjuyeong\.vercel\.app\/?$/i.test(P.site?.url||''))
  err('예시 운영본을 복제한 저장소입니다. 새 개인 폴더에서 본인 자료만 준비하세요.');
const sup=P.support;
try { reviewSupport(sup,decisions()).forEach(err); } catch(e) { err(e.message); }
if (sup) {
  const mode = sup.mode || 'details';
  if (!['inquiry','plan','details'].includes(mode)) err('후원: null 또는 inquiry / plan / details를 선택하세요.');
  if ((mode==='inquiry'||sup.inquiry) && !hasContact) err('후원 문의에 쓸 공개 연락처가 없습니다.');
  if (mode==='plan' && (!sup.plan?.text?.trim() || !sup.plan?.period?.trim())) err('후원 계획에는 계획과 기준 기간이 모두 필요합니다.');
  if (mode!=='details' && Object.keys(sup).some(k=>!['mode','lead','plan','inquiry','title'].includes(k))) err('사용하지 않는 계좌·CMS 등 상세 필드를 JSON에 남기지 마세요.');
  if (mode==='inquiry' && sup.plan) err('문의 전용에서는 계획을 빼세요.');
  if (mode==='details' && !sup.regText && !sup.online && !sup.acct && !sup.inquiry) err('후원 상세 내역이 없습니다. 필요 없으면 support: null로 두세요.');
  if (['acct','bank','lumpTitle','lumpText'].some(k=>Object.hasOwn(sup,k))) {
    if (typeof sup.acct!=='string' || !/^\d+$/.test(sup.acct)) err('계좌번호는 앞의 0을 유지한 숫자 문자열로 입력하세요. 기호 없이 원본과 다시 대조하세요.');
    if (typeof sup.bank!=='string' || !/\S\s+\S/.test(sup.bank.trim())) err('support.bank에 은행과 예금주를 함께 적으세요. 계좌만 표시할 수 없습니다.');
  }
  if ((sup.cms || sup.cmsTitle || sup.onlineText) && !sup.online) err('CMS 안내에는 신청 주소가 필요합니다. 제외한다면 관련 필드도 빼세요.');
  if (sup.cms && /<img\b|QR\s*코드/i.test(sup.cms)) err('CMS에는 QR 없이 온라인 신청 링크만 둡니다.');
  if ((sup.regTitle || sup.regPhone) && !sup.regText?.trim()) err('정기후원 안내 본문이 비었습니다. 제외한다면 제목과 번호도 빼세요.');
  if (sup.online && !/^https:\/\//.test(sup.online)) err('후원 주소는 https://로 시작해야 합니다.');
}
if (P.site.name !== '심주영' && (P.site.url?.includes('simjuyeong.vercel.app') || P.site.links?.some(l=>l.url?.includes('ju_zero_1115')))) err('예시 주소 또는 연락처를 개인 주소로 바꾸세요.');
if (P.site.url && !/^https:\/\/[a-z0-9.-]+\/?$/i.test(P.site.url)) err('site.url은 경로 없는 공개 HTTPS 주소입니다.');
// Guard against accidentally replacing the template with a stand-alone landing page.
for (const [file, markers] of Object.entries({
  'site/index.html': ['id="app"', 'id="dock"', 'data-mode-toggle', 'id="tabs"', 'pretendardvariable-dynamic-subset.min.css'],
  'site/app.js': ['openReader(', 'openSheet(', 'prayerTools', 'foot-prompts', 'paintMode('],
  'site/styles.css': ['.hero-photo', '.dock', '.sec-ccc']
})) {
  const source = readFileSync(join(ROOT, file), 'utf8');
  for (const marker of markers) if (!source.includes(marker)) err(file + ': 원본 기능 누락 ' + marker);
}
if (P.site?.url && !/^https:\/\//.test(P.site.url)) err('site.url 은 https:// 로 시작해야 합니다');
if (P.site?.repo && P.site?.name && JSON.stringify(P).includes('심주영') && P.site.name !== '심주영') err('예시 간사(심주영)의 내용이 profile.json 에 남아 있습니다');

/* image sizes (JPEG / PNG / WebP headers) */
function size(file) {
  const b = readFileSync(file);
  if (b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  if (b.toString('ascii', 8, 12) === 'WEBP' && b.toString('ascii', 12, 16) === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  return null;
}
const img = (rel, minW, label) => {
  const f = join(ROOT, 'site', rel);
  if (!existsSync(f)) return err(`${label}: site/${rel} 파일이 없습니다`);
  const s = size(f);
  if (s && minW && s.w < minW) warn(`${label}: site/${rel} 가로 ${s.w}px — 화면에서 흐릴 수 있습니다 (권장 ${minW}px 이상, 작은 사진을 키우지 마세요)`);
  return s;
};
const ph = P.site?.photo;
if (ph?.src) { const s = img(ph.src, 700, '프로필 사진'); if (s && (s.w !== ph.width || s.h !== ph.height)) err(`site.photo 의 width/height(${ph.width}x${ph.height})가 실제 크기(${s.w}x${s.h})와 다릅니다`); }
for (const page of P.ministry?.book || []) img(page.src,700,'사역 소개서');
if (P.ministry?.logo) img(P.ministry.logo, 0, '부서 로고');
(P.ministry?.works || []).forEach(w => (w.photos || []).forEach((p, i) => img(p, i === 0 ? 700 : 900, `사역 "${w.t}"`)));
if (P.ministry?.works?.some(w => !w.photos?.length)) err('사역 카드에는 사진이 한 장 이상 있어야 합니다 (ministry.works[].photos)');
img('img/ccc/ccc-bg.jpg', 0, 'CCC 배경');


/* media hygiene: location data, file weight, alt text */
// Reads the JPEG APP1 Exif block and walks IFD0 for the GPS pointer tag (0x8825).
function hasGps(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) return false;
  let i = 2;
  while (i + 4 < b.length && b[i] === 0xff) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m === 0xe1 && b.toString('ascii', i + 4, i + 8) === 'Exif') {
      const t = i + 10, le = b.toString('ascii', t, t + 2) === 'II';
      const u16 = o => le ? b.readUInt16LE(o) : b.readUInt16BE(o), u32 = o => le ? b.readUInt32LE(o) : b.readUInt32BE(o);
      const ifd = t + u32(t + 4), n = u16(ifd);
      for (let k = 0; k < n; k++) if (u16(ifd + 2 + k * 12) === 0x8825) return true;
      return false;
    }
    if (m === 0xda) break;
    i += 2 + len;
  }
  return false;
}
const walk = d => existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]) : [];
const media = [...walk(join(ROOT, 'site/img')), ...walk(join(ROOT, 'letters'))].filter(f => ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(f).toLowerCase()));
for (const f of media) {
  const b = readFileSync(f), rel = f.slice(ROOT.length).replaceAll('\\','/');
  if (hasGps(b)) err(`${rel}: 위치정보(GPS)가 있습니다. 발행을 멈추고 공개 가능한 원본을 요청하세요.`);
  const kb = b.length / 1024;
  if (rel.startsWith('letters/') && !rel.endsWith('/og.jpg')) {
    if (kb > 5120) warn(rel+': 큰 원본입니다. 임의로 압축하지 마세요.');
    continue;
  }
  if (kb > 2048) err(`${rel}: ${Math.round(kb)}KB — 2MB를 넘습니다. 본인이 제공한 공개용 파일을 확인하세요.`);
  else if (kb > 900) warn(`${rel}: ${Math.round(kb)}KB — 조금 무겁습니다`);
}
if (P.site?.photo && !P.site.photo.alt) err('site.photo.alt 가 비어 있습니다 (예: "홍길동 간사")');

/* letters: real dates only, nothing in the future */
try {
  const all=library(), hashes=new Set();
  for (const issue of all) {
    if(hashes.has(issue.contentHash)) err(issue.id+': 동일한 편지 파일이 이미 있습니다.');
    hashes.add(issue.contentHash);
    if (issue.pages.length && !issue.body.trim() && issue.meta.imageOnly!=='true') warn(issue.id+': 기존 이미지 전용 편지입니다. 원문·확인 기록을 임의로 고치지 마세요.');
    if(P.site.name!=='심주영' && (issue.body+JSON.stringify(issue.meta)).includes('심주영')) err(issue.id+': 예시 편지를 확인하세요.');
  }
} catch(e) { err(e.message); }

/* colour contrast (WCAG relative luminance) */
const lum = hex => { const c = hex.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const BG = { light: '#FAF9F4', dark: '#17130F' };
for (const mode of ['light', 'dark']) {
  const t = P.theme?.[mode]; if (!t) { err(`theme.${mode} 가 없습니다`); continue; }
  const r1 = ratio(t.fill || t.primary, t.onPrimary), r2 = ratio(t.accent, BG[mode]);
  if (r1 < 4.5) err(`theme.${mode}: 버튼 글자(onPrimary)와 버튼 바탕(fill, 없으면 primary) 대비 ${r1.toFixed(2)}:1 — 4.5:1 이상이어야 합니다. 브랜드색은 primary에 두고, 조금 진한 fill을 따로 정하세요`);
  if (r2 < 4.5) err(`theme.${mode}: 강조 글자색(accent)과 바탕 대비 ${r2.toFixed(2)}:1 — 4.5:1 이상이어야 합니다`);
}

/* shared CCC block should not be edited per person */
if (!CCC?.motto || !CCC?.depts?.length) err('content/ccc.json 의 CCC 공통 소개가 비어 있습니다. 템플릿 원본에서 되돌리세요');

for (const w of warns) console.log('  주의 ·', w);
for (const e of errors) console.log('  오류 ·', e);
console.log(errors.length ? `\n오류 ${errors.length}개, 주의 ${warns.length}개` : `\n통과 (주의 ${warns.length}개)`);
process.exit(errors.length ? 1 : 0);
