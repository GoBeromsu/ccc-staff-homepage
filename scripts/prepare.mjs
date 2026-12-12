// Local preparation only. No credentials, commits or deployment.
import { spawnSync } from 'node:child_process';
import { root,validDate } from './library.mjs';
const [id,...rest]=process.argv.slice(2);
if (rest.length) throw Error('한 번에 한 날짜를 지정하세요.');
if (id) validDate(id);
for (const [tool,...args] of [['check'],['build'],['assets',...(id?['letters',id]:[])],['build'],['verify']]) {
  const r=spawnSync(process.execPath,[`scripts/${tool}.mjs`,...args],{cwd:root,stdio:'inherit'});
  if (r.status !== 0) process.exit(r.status || 1);
}
console.log('로컬 준비 완료. qa와 공개 범위 확인 후 배포하세요. 아직 전송하지 않았습니다.');
