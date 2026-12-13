// Offline, read-only. No network, no account numbers or letter excerpts in output.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, library } from './library.mjs';
import { methods, configured, decisions, reviewSupport, supportMode } from './support.mjs';

const args = process.argv.slice(2);
const strict = args[0] === '--ready';
function stop(message) {
  console.log('다음: '+message);
  if (strict) process.exitCode = 1;
}
function main() {
  if (args.length && (!strict || args.length !== 1)) throw Error('사용법: node scripts/guide.mjs [--ready]');
  let profile;
  try { profile = JSON.parse(readFileSync(join(root,'content/profile.json'),'utf8')); }
  catch { throw Error('content/profile.json을 읽지 못했습니다. 경로와 JSON 형식부터 확인하세요.'); }
  const {site, support} = profile;
  if (!site) throw Error('site 정보가 없습니다. 원본과 개인 폴더를 먼저 구분하세요.');
  if (/^https:\/\/simjuyeong\.vercel\.app\/?$/i.test(site.url || '')) {
    console.log('예시 운영본 또는 그 복사본입니다. 이곳에 개인 자료를 넣거나 이 폴더를 배포하지 마세요.');
    return stop('기존 홈페이지가 있으면 그 개인 폴더에서 재개하세요. 처음만 원본 밖 새 경로에 node scripts/new-site.mjs ../my-homepage 실행 후 cd ../my-homepage && node scripts/guide.mjs');
  }
  const issues = library();
  const existing = issues.length || existsSync(join(root,'.vercel')) || existsSync(join(root,'.git'));
  console.log(existing ? '기존 작업 흔적이 있습니다. 초기화하지 말고 본인 폴더·주소·배포 연결을 대조하세요.' : '개인 폴더입니다. 기존 홈페이지가 없는지 먼저 확인하세요.');
  for (const [field,question] of [
    ['name','홈페이지에 어떤 이름을 쓸까요?'],
    ['role','현재 소속 사역부나 팀은 어디인가요?'],
    ['desc','공유할 때 보여 줄 소개 문장을 직접 적어 주실 수 있나요?'],
    ['url','원하시는 홈페이지 주소가 있나요? (실제 확보 여부는 배포 전에 따로 확인)']
  ]) if (!site[field]?.trim()) return stop(`이미 답한 자료부터 확인하세요. 없다면 이 질문 하나만: “${question}” → site.${field}`);
  console.log(`공개 설정: ${site.name} · ${site.url} · 발행 폴더 ${issues.length}개 (운영 확인 전)`);
  console.log('편지만 추가할 때: docs/LETTERS.md 1절로 이동. 프로필을 바꾸거나 신규 인터뷰를 반복하지 마세요.');
  const active = configured(support);
  console.log(`후원 ${supportMode(support)}: `+Object.entries(methods).map(([key,label])=>`${label} ${active[key]?'있음':'없음'}`).join(' / '));
  if (!active.account && issues.some(x=>/일시(?:불)?\s*후원|은행[\s:]*[\d-]{8,}/.test(x.body))) {
    console.log('자료 대조: 편지에 일시후원 단서가 있지만 후원란에는 계좌가 없습니다. 후원란을 요청한 경우에만 원본과 공개 범위를 대조하세요. 자동으로 옮기지 마세요.');
  }
  const missing = issues.filter(x=>x.pages.length && !x.body.trim() && x.meta.imageOnly !== 'true');
  if (missing.length) console.log('기존 이미지 전용 편지: '+missing.map(x=>x.id).join(', ')+' · 자동 수정하지 말고 docs/LETTERS.md 5절 확인.');
  const errors = reviewSupport(support,decisions(),true);
  if (errors.length) return stop(errors.join('\n'));
  if (!strict) return stop('자료와 제외 항목을 대조한 뒤 node scripts/guide.mjs --ready 실행.');
  const check = spawnSync(process.execPath,['scripts/check.mjs'],{cwd:root,stdio:'inherit'});
  if (check.status !== 0) throw Error('검사 오류를 먼저 고치세요. 배포하지 마세요.');
  console.log('입력 대조 통과 ≠ 공개 승인. 신규: node scripts/prepare.mjs → node scripts/qa.mjs → 화면·공유 카드·제외 항목·주소를 보여 주고 승인 전 중단. 기존 수정: AGENTS.md의 변경 범위별 검사 사용.');
}
try { main(); } catch(e) { console.error(e.message); process.exitCode=1; }
