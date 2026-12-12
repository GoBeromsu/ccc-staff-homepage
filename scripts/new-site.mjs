// node scripts/new-site.mjs ../my-homepage
// Only the template is shared. Never start by copying a whole site or profile.
import { lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

const root = realpathSync.native(new URL('../', import.meta.url));
const exists = path => lstatSync(path, { throwIfNoEntry: false }); // includes dangling symlinks

function outsideSource(path) {
  const rel = relative(root, path);
  if (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep)) {
    throw Error('원본 폴더 또는 그 안에는 만들 수 없습니다. 원본 밖의 새 경로를 지정하세요.');
  }
}

function destination(arg) {
  const target = resolve(arg);
  outsideSource(target);
  if (exists(target)) throw Error(`이미 있는 경로입니다. 덮어쓰지 않습니다: ${target}`);
  // Resolve even an indirect link into the template before creating any parent.
  const missing = [];
  let parent = target;
  while (!exists(parent)) {
    missing.unshift(basename(parent));
    parent = dirname(parent);
  }
  const base = realpathSync.native(parent);
  const path = join(base, ...missing);
  outsideSource(path);
  return { base, missing, path };
}

function source(rel) {
  let path = root;
  for (const part of rel.split('/')) {
    path = join(path, part);
    const entry = exists(path);
    if (!entry) throw Error(`필수 원본이 없습니다: ${rel}`);
    if (entry.isSymbolicLink()) throw Error(`원본의 심볼릭 링크는 복사하지 않습니다: ${rel}`);
  }
  return path;
}

function matching(dir, pattern) {
  return readdirSync(source(dir), { withFileTypes: true })
    .filter(f => f.isFile() && !f.name.startsWith('.') && pattern.test(f.name))
    .map(f => `${dir}/${f.name}`);
}

function blankProfile() {
  // Only copy known colour tokens, not custom keys, personal copy or URLs.
  const { theme } = JSON.parse(readFileSync(source('content/profile.json'), 'utf8'));
  function palette(mode) {
    const colors = {};
    for (const key of ['primary', 'fill', 'primaryHover', 'onPrimary', 'tint', 'accent', 'highlight']) {
      const value = theme?.[mode]?.[key];
      if (key === 'fill' && value == null) continue;
      if (typeof value !== 'string' || !/^#[a-f\d]{6}$/i.test(value)) throw Error(`theme.${mode}.${key} 색상을 확인하세요.`);
      colors[key] = value;
    }
    return colors;
  }
  const eyebrow = { ministry: '사역 소개', ccc: 'CCC 소개', calling: '부르심', letter: '기도편지', vine: '기도 동역', support: '후원 안내' };
  return {
    site: {
      name: '', role: '', tagline: '', desc: '', share: '', url: '', photo: null,
      team: '', sign: '', phone: '', email: '', links: [],
      maker: '고범수', makerUrl: 'https://beomsukoh.com', repo: 'https://github.com/GoBeromsu/ccc-staff-homepage'
    },
    theme: { light: palette('light'), dark: palette('dark') },
    ui: {
      more: '자세히', less: '접기', letterNew: '최신', letterText: '기도편지 글로 읽기',
      vineBtn: '기도제목 남기기', cccBtn: 'CCC 소개 보기', homeLabel: 'CCC 홈페이지 바로가기',
      supCopy: '계좌번호 복사', supTel: '전화', supMail: '이메일', cccVision: '비전',
      contactLine: '', readOn: '이어 읽기', sms: '문자', smsBody: '',
      copiedLink: '링크를 복사했어요', copiedAcct: '계좌번호를 복사했어요',
      letterPast: '지난 기도편지', copiedPray: '기도제목을 복사했어요',
      copiedPrompt: '문장을 복사했어요'
    },
    nav: Object.entries(eyebrow).map(([id, label]) => ({ id, label })),
    pageTitle: {
      ministry: '사역 이야기', ccc: '한국대학생선교회 CCC', calling: '부르심 이야기',
      letter: '기도편지와 사역 소식', vine: '기도로 함께하기', support: '사역 후원 안내'
    },
    eyebrow, ministry: null, calling: null, support: null, vine: null, letters: { lead: '' }
  };
}

function template() {
  const paths = new Set([
    'AGENTS.md', 'CLAUDE.md', 'README.md', 'CONTRIBUTING.md', 'LICENSE',
    '.gitignore', '.vercelignore', 'vercel.json',
    'docs/ACCOUNTS.md', 'docs/DESIGN.md', 'docs/MEDIA.md', 'docs/ONBOARDING.md',
    ...matching('docs', /^(?:LETTERS|PROMPTS)\.md$/),
    'onboarding/progress.example.json', ...matching('onboarding', /\.example\.json$/),
    'scripts/build.mjs', ...matching('scripts', /\.mjs$/),
    'content/ccc.json', 'content/prompts.json',
    ...['GSM', 'P2C', 'SHINE', 'SLM', 'VLM'].map(id => `content/departments/${id}.json`),
    'site/index.html', 'site/app.js', 'site/styles.css', 'site/sw.js',
    'site/manifest.webmanifest', 'site/llms.txt', 'site/icon.template.svg',
    'site/img/brand/ccc-logo.webp', 'site/img/ccc/ccc-bg.jpg',
    ...matching('site/img/ccc', /^(?:cccwhy|dept\d+-\d+|hist\d+|strat\d+|tl\d+)\.jpg$/)
  ]);
  // Read everything first: missing inputs must not leave a half-created site.
  const files = new Map();
  for (const rel of paths) {
    const file = source(rel);
    if (!lstatSync(file).isFile()) throw Error(`일반 파일이 아닙니다: ${rel}`);
    files.set(rel, readFileSync(file));
  }
  files.set('README.md', files.get('README.md').toString('utf8').replace(/^.*docs\/preview\.jpg.*(?:\r?\n|$)/gim, ''));
  files.set('content/profile.json', JSON.stringify(blankProfile(), null, 2) + '\n');
  return files;
}

function create({ base, missing, path }, files) {
  const dirs = [], written = [];
  function mkdir(dir) {
    mkdirSync(dir, { mode: 0o700 }); // exclusive, including the destination itself
    dirs.push(dir);
  }
  try {
    for (const part of missing) mkdir(base = join(base, part));
    for (const dir of ['docs', 'onboarding', 'scripts', 'content', 'content/departments', 'letters', 'site', 'site/img', 'site/img/brand', 'site/img/ccc']) {
      mkdir(join(path, dir));
    }
    for (const [rel, data] of files) {
      const file = join(path, rel);
      writeFileSync(file, data, { flag: 'wx' });
      written.push(file);
    }
  } catch (error) {
    // Never recursively remove a path that may also contain someone else's files.
    for (const file of written.reverse()) { try { unlinkSync(file); } catch {} }
    for (const dir of dirs.reverse()) { try { rmdirSync(dir); } catch {} }
    throw error;
  }
  console.log(`새 홈페이지 폴더를 만들었습니다: ${path}\ncontent/profile.json에 본인 정보를 입력하세요.`);
}

try {
  const args = process.argv.slice(2);
  if (args.length !== 1 || !args[0].trim() || args[0].startsWith('-')) throw Error('사용법: node scripts/new-site.mjs ../my-homepage');
  create(destination(args[0]), template());
} catch (error) {
  console.error(`생성 실패: ${error.message}`);
  process.exitCode = 1;
}
