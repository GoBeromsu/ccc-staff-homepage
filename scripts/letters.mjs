// This command never commits, deploys, sends messages, or edits an existing issue.
import { mkdirSync, existsSync, readFileSync, writeFileSync, copyFileSync, renameSync, constants, mkdtempSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { root,validDate,library,kinds,inspectLetter } from './library.mjs';
const [op='list', id, arg, ...extra] = process.argv.slice(2);
const local = join(root,'.private'), drafts = join(local,'drafts'), published = join(root,'letters');
function main() {
  for (const path of [local,drafts,published]) if (existsSync(path) && !lstatSync(path).isDirectory()) throw Error('작업 경로가 일반 폴더가 아닙니다.');
  const current = library();
  if (op === 'list') {
    const url=JSON.parse(readFileSync(join(root,'content/profile.json'),'utf8')).site.url?.replace(/\/$/,'');
    console.log(`발행 폴더 ${current.length}개 · 아래 주소는 배포 후 확인하세요.`);
    for(const x of current) console.log(`${x.id}  ${x.meta.kind||'기도편지'}  ${x.meta.title||''}  ${x.pages.length}쪽  ${url||''}/letters/${x.id}/`);
    return;
  }
  if (!['new','review','add'].includes(op)||!id||extra.length) throw Error('사용: node scripts/letters.mjs list | new 날짜 [기도편지] | review 날짜 | add 날짜 --approved');
  validDate(id,op!=='add');
  const draft = join(drafts,id), dest = join(published,id);
  if (existsSync(dest)) throw Error(`${id}: 이미 발행 폴더가 있습니다. 덮어쓰지 않았습니다. 수정 요청인지 확인하세요.`);
  if (op==='new') {
    if (existsSync(draft)) throw Error(`${id}: 기존 초안에서 이어서 작업하세요.`);
    if (arg && !kinds.includes(arg)) throw Error('기도편지만 추가할 수 있습니다.');
    mkdirSync(drafts,{recursive:true}); mkdirSync(draft);
    writeFileSync(join(draft,'letter.md'),`---\nkind: ${arg||'기도편지'}\ntitle: \nformat: plain\npreview: text\n---\n`,{flag:'wx'});
    return console.log(`초안: .private/drafts/${id}/ · 제목과 원문, 공개할 이미지만 넣고 review로 확인하세요. 아직 공개되지 않습니다. 검토 후 node scripts/preview.mjs ${id} 로 로컬 미리보기를 만드세요.`);
  }
  if (!existsSync(draft)) throw Error('먼저 new로 초안을 만드세요.');
  const x=inspectLetter(draft,id,true);
  if (!x.meta.title || !x.meta.kind) throw Error('초안 머리말에 title과 kind를 적으세요.');
  if (x.meta.imageOnly !== undefined && x.meta.imageOnly !== 'true') throw Error('imageOnly는 이미지로만 공개하겠다고 지정했을 때만 true로 적으세요.');
  if (x.meta.imageOnly === 'true' && (!x.pages.length || x.body.trim())) throw Error('imageOnly와 실제 이미지·본문 구성이 다릅니다.');
  if (x.pages.length && !x.body.trim() && x.meta.imageOnly !== 'true') throw Error('글 보기가 빠졌습니다. 원문 또는 대조한 전사본을 넣으세요. 본인이 이미지로만 공개하기로 한 경우에만 imageOnly: true를 사용하세요.');
  const duplicate=current.find(y=>y.fingerprint===x.fingerprint || y.contentHash===x.contentHash);
  if (duplicate) throw Error(`${duplicate.id}의 편지와 파일 내용이 같습니다. 중복 발행하지 않았습니다.`);
  console.log(`${id} · ${x.meta.kind} · ${x.meta.title}\n공개할 파일: ${x.input.join(', ')}\n카카오: ${x.meta.cardTitle||x.meta.title} / ${x.meta.summary||'날짜와 종류만'} / ${x.meta.preview==='cover'?'첫 쪽 포함':'글자만'}\n기존 ${current.length}통은 유지합니다.`);
  console.log('읽기 방식: '+[x.pages.length?'편지지':'',x.body.trim()?'글':''].filter(Boolean).join(' + '));
  if (op==='review') return console.log('공개 전 원문·사진·말씀·후원 정보·미리보기 동의를 확인하세요.');
  if (arg!=='--approved') throw Error('본인 공개 승인 후에만 --approved를 사용하세요.');
  const temp=mkdtempSync(join(local,'issue-'));
  for (const name of x.input) copyFileSync(join(draft,name),join(temp,name),constants.COPYFILE_EXCL);
  writeFileSync(join(temp,'original.sha256'),x.fingerprint+'\n',{flag:'wx'});
  if (inspectLetter(temp,id).fingerprint!==x.fingerprint || existsSync(dest)) throw Error('준비 중 파일이 변경됐습니다.');
  mkdirSync(published,{recursive:true});renameSync(temp,dest);
  console.log(`로컬에만 추가했습니다. 다음: node scripts/prepare.mjs ${id}`);
}
try { main(); } catch(e) { console.error(e.message); process.exitCode=1; }
