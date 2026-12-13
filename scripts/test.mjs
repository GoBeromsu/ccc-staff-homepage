// node scripts/test.mjs · offline integration tests; only new-site reads the source tree.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const source = realpathSync(join(dirname(fileURLToPath(import.meta.url)), '..'));
const temp = realpathSync(tmpdir());
assert(temp !== source && !temp.startsWith(source + sep), 'OS 임시 폴더가 원본 안에 있습니다.');
const work = mkdtempSync(join(temp, 'ccc-site-test-'));
const site = join(work, 'my site');
const url = 'https://staff.example.org';
const first = '2024-01', second = '2024-02-29';
const secret = 'PRIVATE-ONLY-72df';
const read = file => readFileSync(join(site, file));
const json = file => JSON.parse(read(file).toString());
const write = (file, data) => writeFileSync(join(site, file), data);
const hash = file => createHash('sha256').update(read(file)).digest('hex');
const draft = id => `.private/drafts/${id}`;
const published = id => `letters/${id}`;

// A flat 1200×630 grayscale JPEG. Change just its one-byte COM marker per card.
// This exercises card copying and URL versioning, not Chrome rendering.
function card(id) {
  const data = inflateSync(Buffer.from('eJztybsRQFAYBeHzI7gzAjQh1oFAT+pSgkARHr048is0I9ov3PXuW+XgS5PiI6+qUzFXS0Qnb+oVyrSv4lMpQhrzAQAAAOBXjY8HxDYPeg==', 'base64'));
  data[6] = id;
  return data;
}

function run(tool, args = [], rejection, from = site) {
  const result = spawnSync(process.execPath, [join(from, 'scripts', `${tool}.mjs`), ...args], {
    cwd: from === source ? work : from, encoding: 'utf8', timeout: 30000,
    env: { TMPDIR: work, TEMP: work, TMP: work, ...(process.platform === 'win32' && { SystemRoot: process.env.SystemRoot }) }
  });
  if (result.error) throw result.error;
  const output = result.stdout + result.stderr;
  assert.equal(result.status, rejection ? 1 : 0, `${tool} ${args.join(' ')}\n${output}`);
  if (rejection) assert.match(output, rejection); // a crash is not a successful refusal
  return output;
}

function blank(folder) {
  const files = name => readdirSync(join(folder, name)).sort();
  assert.deepEqual(files('letters'), []);
  assert.deepEqual(files('site').filter(name => /\.(?:ico|png|jpe?g|webp|avif|gif)$/i.test(name)), []);
  assert.deepEqual(files('site/img'), ['brand', 'ccc']);
  assert.deepEqual(files('site/img/brand'), ['ccc-logo.webp']);
  for (const file of files('site/img/ccc')) assert.match(file, /^(ccc-bg|cccwhy|dept\d+-\d+|hist\d+|strat\d+|tl\d+)\.jpg$/);
  for (const file of ['.private', '.vercel', '.git', 'dist', 'qa', 'docs/preview.jpg', 'onboarding/progress.json']) {
    assert(!existsSync(join(folder, file)), `새 사이트에 남은 파일: ${file}`);
  }
  const p = JSON.parse(readFileSync(join(folder, 'content/profile.json'), 'utf8'));
  for (const key of ['name', 'url', 'phone', 'email', 'role', 'tagline', 'desc', 'share', 'team', 'sign']) assert.equal(p.site[key], '');
  assert.deepEqual(p.site.links, []);
  for (const value of [p.site.photo, p.ministry, p.support, p.calling, p.vine]) assert.equal(value, null);
  assert(!JSON.stringify(p).includes(secret));
  return p;
}

function checkPrivate(dir = 'dist') {
  for (const e of readdirSync(join(site, dir), { withFileTypes: true })) {
    const file = join(dir, e.name);
    assert.doesNotMatch(e.name, /^(?:\.private|drafts|letter\.md)$|\.pdf$/i);
    if (e.isDirectory()) checkPrivate(file);
    else {
      const bytes = read(file);
      for (const marker of [secret, 'simjuyeong.vercel.app', 'ju_zero_1115']) {
        assert(!bytes.includes(marker), `공개 결과에 비공개 또는 예시 정보가 남았습니다: ${file}`);
      }
      // Ignore design credits in CSS comments, but check visible CSS content too.
      const content = file.endsWith('.css') ? bytes.toString().replace(/\/\*[\s\S]*?\*\//g, '') : bytes;
      assert(!content.includes('심주영'), `예시 이름이 남았습니다: ${file}`);
    }
  }
}

function build(ids) {
  run('check');
  run('build');
  run('verify'); // local only, no --live
  const items = json('dist/letters.json');
  assert.deepEqual(items.map(item => item.id), ids);
  for (const path of ['/', '/letters/', ...ids.map(id => `/letters/${id}/`)]) {
    const html = read(`dist${path}index.html`).toString();
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [url + path]);
    assert(html.includes(`property="og:url" content="${url + path}"`));
    if (path==='/letters/') assert(html.includes(`property="og:image" content="${url}/archive.jpg?v=`));
  }
  checkPrivate();
  return items;
}

function newDraft(id, text, kind = '기도편지', preview = 'text') {
  run('letters', ['new', id, kind]);
  const file = `${draft(id)}/letter.md`;
  const template = read(file).toString();
  assert(template.includes(`kind: ${kind}`) && template.includes('preview: text'));
  write(file, template.replace(/^title:.*$/m, `title: ${kind} ${id}`).replace('preview: text', `preview: ${preview}`) + text + '\n');
}

function refuseDraft(id, reason) {
  run('letters', ['review', id], reason);
  run('letters', ['add', id, '--approved'], reason);
  assert(!existsSync(join(site, published(id))));
}

function test() {
  run('new-site', [site], null, source);
  const profile = blank(site);
  assert.match(run('guide'),/site\.name/);
  run('guide',['--ready'],/site\.name/);
  assert(!existsSync(join(site,'.private')), 'guide는 파일을 만들지 않습니다.');
  assert.match(json('content/prompts.json').start,/AGENTS\.md/);
  assert.deepEqual(json('content/prompts.json').footer.map(x=>x.key),['start']);
  assert.equal(json('vercel.json').buildCommand,'node scripts/check.mjs && node scripts/build.mjs && node scripts/verify.mjs');
  run('new-site', [site], /이미 있는 경로|덮어쓰지/, source);
  Object.assign(profile.site, { role: '간사', tagline: '함께 걷기', desc: '테스트 홈페이지', url: url + '/' });
  const save = () => write('content/profile.json', JSON.stringify(profile));
  save();
  run('check', [], /site\.name/);
  run('build', [], /이름/);
  profile.site.name = '테스트 간사';
  save();
  run('guide',['--ready'],/publicDecisions/);
  mkdirSync(join(site,'.private'));
  const record = support => write('.private/context.json',JSON.stringify({publicDecisions:{support}, privateNote:secret}));
  record('off');
  assert.match(run('guide',['--ready']),/입력 대조 통과/);
  const choices = { regular:'omit', cms:'publish', account:'publish' };
  record(choices);
  profile.support = {mode:'details', online:'https://example.org'};
  save(); run('guide',['--ready'],/일시불 후원.*빠졌습니다/);
  Object.assign(profile.support,{acct:'00000000000000'});
  save(); run('check',[],/은행과 예금주/);
  profile.support.bank='테스트은행 테스트간사';
  save(); const checked=run('guide',['--ready']);
  assert(!checked.includes(profile.support.acct) && !checked.includes(secret));
  record({...choices,account:'omit'});run('check',[],/제외하기로/);
  record({...choices,account:'pending'});run('check',[],/확인 대기\(pending\)/);
  record(choices);profile.support.acct=1234;save();run('check',[],/숫자 문자열/);
  profile.support.acct='00000000000000';profile.support.cms='<p>QR 코드</p>';save();run('check',[],/QR/);
  profile.support=null;record('off');save();
  console.log('통과: 안내는 읽기 전용, 후원 누락·제외·미결정·잘못된 번호·QR 거부, 로그에 번호 없음');
  profile.calling = { body: '  ' };
  save();
  run('check', [], /calling\.body/);
  const head = read('site/index.html').toString();
  write('site/index.html',head.replace('pretendardvariable-dynamic-subset.min.css',''));
  run('check',[],/pretendardvariable/);write('site/index.html',head);
  const testimony = { body: '<p> 부르심  원문</p>\n<p>둘째 문단</p>', verseRef: '요한복음 1:1' };
  profile.calling = testimony;
  save(); run('check');
  profile.calling = {...testimony, source: secret, credit: true, verseSource: secret};
  save(); run('build'); checkPrivate();
  assert.deepEqual(json('dist/content.json').calling, testimony);
  profile.calling = null;
  profile.site.email = 'staff@example.org';
  record('inquiry');
  profile.support = { mode: 'inquiry', acct: secret };
  save();
  run('check', [], /계좌|상세 필드/);
  delete profile.support.acct;
  save();
  run('check');
  profile.site.email = '';
  record('off');
  profile.support = null;
  save();
  write('site/og.jpg', card(0));
  write('site/archive.jpg', card(6));
  build([]);
  const minimal = json('dist/content.json');
  for (const value of [minimal.site.photo, minimal.support, minimal.calling]) assert.equal(value, null);
  assert.doesNotMatch(read('dist/index.html').toString(), /img\/portrait\.jpg/);
  console.log('통과: 새 사이트, 예시 제외, 필수 이름, 부르심 원문과 내부 출처 분리, 문의 전용 후원, 최소 프로필');

  for (const [id, reason] of [['2024-2', /YYYY-MM/], ['2023-02-29', /달력|날짜/]]) {
    run('letters', ['new', id], reason);
    assert(!existsSync(join(site, draft(id))));
  }
  const future = '9999-12-31';
  newDraft(future, secret);
  run('letters', ['review', future]);
  run('letters', ['add', future, '--approved'], /발행일|미래/);
  assert(!existsSync(join(site, published(future))));
  const blocked = '2024-03-01';
  newDraft(blocked, secret);
  const privateFile = `${draft(blocked)}/letter.md`;
  const original = read(privateFile).toString();
  for (const flag of ['status: draft', 'status: private', 'private: true', 'draft: true']) {
    write(privateFile, original.replace('---\n', `---\n${flag}\n`));
    refuseDraft(blocked, /공개 전 상태/);
  }
  write(privateFile, original);
  write(`${draft(blocked)}/original.pdf`, `%PDF-1.4\n${secret}`);
  refuseDraft(blocked, /original\.pdf|원본/);
  const paper='2024-03-02';
  newDraft(paper,''); write(draft(paper)+'/01.jpg',card(7));
  refuseDraft(paper,/글 보기가 빠졌습니다/);
  const paperFile=draft(paper)+'/letter.md';
  write(paperFile,read(paperFile).toString().replace('format: plain','format: plain\nimageOnly: true'));
  assert.match(run('letters',['review',paper]),/읽기 방식: 편지지/);
  write(paperFile,read(paperFile).toString()+'본문'); refuseDraft(paper,/imageOnly/);
  console.log('통과: 본문 누락 차단, 이미지 전용 명시 예외와 모순 검사');
  newDraft(first, '본문 전용 문구');
  assert.match(run('letters', ['review', first]), /글자만/);
  run('letters', ['add', first], /승인/);
  assert.deepEqual(readdirSync(join(site, 'letters')), []);
  build([]);
  console.log('통과: 잘못된 날짜, 미래 발행, 비공개 상태, 원본 PDF, 미승인 발행 거부');

  run('letters', ['add', first, '--approved']);
  const cardPath = `${published(first)}/og.jpg`;
  write(cardPath, card(1));
  const [text] = build([first]);
  assert.equal(text.hasText, true);
  assert.deepEqual(text.pages, []);
  assert.match(text.intro, /본문 전용 문구/);
  const oldHash = hash(`dist/${cardPath}`);
  assert.equal(oldHash, hash(cardPath));
  const oldPage = () => read(`dist/${published(first)}/index.html`).toString();
  const oldImage = `${url}/${cardPath}?v=${oldHash.slice(0, 12)}`;
  assert(oldPage().includes(oldImage));
  assert(!oldPage().includes('본문 전용 문구'), '본문을 공유 설명으로 사용했습니다.');

  const duplicate = '2024-01-02';
  newDraft(duplicate, '교체 예정');
  write(`${draft(duplicate)}/letter.md`, read(`${published(first)}/letter.md`)); // same input, no generated card
  refuseDraft(duplicate, /중복|내용이 같습니다/);
  run('letters', ['new', first], /이미 발행/);
  write(`${draft(first)}/letter.md`, original);
  run('letters', ['add', first, '--approved'], /이미 발행/);

  for (const kind of ['사역보고','소식','기도카드']) run('letters',['new',second,kind],/기도편지/);
  newDraft(second, '두 번째 편지입니다.  \n\n  여백과 **표기** 그대로.', '기도편지', 'cover');
  const page = card(2);
  write(`${draft(second)}/01.jpg`, page);
  assert.match(run('letters', ['review', second]), /01\.jpg/);
  run('letters', ['add', second, '--approved']);
  write(`${published(second)}/og.jpg`, card(3));
  const [image, unchanged] = build([second, first]);
  assert.deepEqual(unchanged, text);
  assert.deepEqual(image.pages, [`/${published(second)}/01.jpg`]);
  assert.equal(image.preview, 'cover');
  assert.equal(image.kind, '기도편지');
  assert(image.intro.includes('두 번째 편지입니다.  \n\n  여백과 **표기** 그대로.'));
  write(published(second)+'/01.jpg',card(5));
  run('build',[],/승인한 원문/);
  write(published(second)+'/01.jpg',page);
  const bodyPath=published(second)+'/letter.md'; const exact=read(bodyPath);
  write(bodyPath,exact+' ');run('check',[],/승인한 원문/);write(bodyPath,exact);
  assert.deepEqual(read(`dist${image.pages[0]}`), page);
  assert.equal(hash(cardPath), oldHash);
  assert.equal(hash(`dist/${cardPath}`), oldHash);
  assert(oldPage().includes(oldImage));
  const list = run('letters', ['list']);
  for (const id of [first, second]) assert(list.includes(`${url}/letters/${id}/`));
  console.log('통과: 두 통 누적, 날짜·해시 중복 거부, 개별 주소와 첫 카드 보존, 비공개 정보 제외');

  // A filled personal site must itself remain a clean template source.
  profile.site.phone = secret;
  save();
  write('site/img/portrait.jpg', card(4));
  write('site/favicon.ico', secret);
  write('site/icon-192.png', secret);
  write('docs/preview.jpg', card(5));
  const another = join(work, 'another');
  run('new-site', [another]);
  blank(another);
  console.log('통과: 개인 사이트에서 재생성할 때도 사진, 연락처, 편지, 작업 폴더 제외');
}

try { test(); }
finally { rmSync(work, { recursive: true, force: true }); }
