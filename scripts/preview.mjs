// Build a local-only copy. The reviewed issue is never added to the real letters/ folder.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root,validDate,inspectLetter } from './library.mjs';

function run(dir, name, ...args) {
  const r=spawnSync(process.execPath,[`scripts/${name}.mjs`,...args],{cwd:dir,encoding:'utf8',env:{...process.env,LOCAL_PREVIEW_ISSUE:id}});
  if (r.status!==0) throw Error(r.stderr || r.stdout || '미리보기를 만들지 못했습니다.');
}
function requireFolder(path) {
  if (!lstatSync(path).isDirectory()) throw Error('일반 폴더만 사용할 수 있습니다: '+path);
}
function copy(from,to) {
  const s=lstatSync(from);
  if(s.isFile()) return copyFileSync(from,to);
  requireFolder(from);mkdirSync(to);
  for(const name of readdirSync(from)) if(!name.startsWith('.')) copy(join(from,name),join(to,name));
}
const [id,...extra]=process.argv.slice(2);
let tmp;
try {
  if(!id||extra.length) throw Error('사용법: node scripts/preview.mjs YYYY-MM-DD');
  validDate(id,true); run(root,'letters','review',id);
  const local=join(root,'.private'), base=join(local,'preview'), target=join(base,id), draft=join(local,'drafts',id);
  requireFolder(local); requireFolder(join(local,'drafts'));
  if(!existsSync(base)) mkdirSync(base,{mode:0o700});
  requireFolder(base);
  if(existsSync(target)) {
    requireFolder(target);
    const marker=join(target,'.generated');
    if(!lstatSync(marker,{throwIfNoEntry:false})?.isFile() || readFileSync(marker,'utf8')!==id) throw Error('기존 미리보기 경로에 다른 자료가 있습니다. 변경하지 않았습니다.');
    requireFolder(join(target,'dist'));
  }
  tmp=mkdtempSync(join(base,'render-'));
  for(const folder of ['scripts','site']) copy(join(root,folder),join(tmp,folder));
  mkdirSync(join(tmp,'content'));
  for (const name of ['profile.json','prompts.json','ccc.json']) copy(join(root,'content',name),join(tmp,'content',name));
  if(existsSync(join(root,'letters')))copy(join(root,'letters'),join(tmp,'letters'));
  else mkdirSync(join(tmp,'letters'));
  mkdirSync(join(tmp,'letters',id));
  for (const name of inspectLetter(draft,id,true).input) copy(join(draft,name),join(tmp,'letters',id,name));
  run(tmp,'check'); run(tmp,'build'); run(tmp,'assets'); run(tmp,'build'); run(tmp,'verify');
  if(!existsSync(target)) {mkdirSync(target,{mode:0o700});writeFileSync(join(target,'.generated'),id,{flag:'wx'});}
  else renameSync(join(target,'dist'),join(tmp,'old-dist'));
  try {renameSync(join(tmp,'dist'),join(target,'dist'));}
  catch (e) {if(existsSync(join(tmp,'old-dist')))renameSync(join(tmp,'old-dist'),join(target,'dist'));throw e;}
  console.log(`로컬 미리보기: .private/preview/${id}/dist/\n해당 폴더만 로컬에서 열어 /letters/${id}/ 와 /letters/${id}/og.jpg 를 확인하세요. 배포·발행하지 않았습니다.`);
} catch(e) { console.error(e.message);process.exitCode=1; }
finally { if(tmp)rmSync(tmp,{recursive:true,force:true}); }
