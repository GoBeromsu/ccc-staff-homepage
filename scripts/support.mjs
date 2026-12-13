// Compare method names, never copy financial values into a checklist or a log.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './library.mjs';

export const methods = { regular: '정기후원', cms: 'CMS', account: '일시불 후원' };
export const configured = s => ({ regular: !!s?.regText?.trim(), cms: !!s?.online, account: !!s?.acct });
export const supportMode = s => s ? (s.mode || 'details') : 'off';

// A deploy from a clean clone must not require a private file. The local readiness
// check does require it, including an explicit 'off' when support was not requested.
export function decisions() {
  const file = join(root,'.private','context.json');
  if (!existsSync(file)) return undefined;
  try { return JSON.parse(readFileSync(file,'utf8')).publicDecisions?.support; }
  catch { throw Error('.private/context.json 형식을 확인하세요. 원문과 번호는 로그에 남기지 마세요.'); }
}
export function reviewSupport(s, choice, required = false) {
  const mode = supportMode(s), actual = configured(s), errors = [];
  if (choice === undefined && !required) return errors;
  if (choice === undefined) return ['.private/context.json의 publicDecisions.support에 결정만 기록하세요. 요청이 없으면 "off", 상세 안내는 docs/ONBOARDING.md 4절 참고.'];
  if (choice && typeof choice === 'object' && !Array.isArray(choice)) {
    for (const [key,label] of Object.entries(methods)) {
      if (choice[key] === 'pending') errors.push(`${label}: 확인 대기(pending)라 공개 준비가 끝나지 않았습니다. 간사님 답을 받아 publish로 바꾸거나, 이 방법만 보류하고 나머지를 공개하려면 omit으로 두고 데이터도 빼세요.`);
      else if (!['publish','omit'].includes(choice[key])) errors.push(`${label}: 공개 여부 미결정. 요청하지 않은 방법은 omit, 허락받은 방법만 publish.`);
      else if (choice[key] === 'publish' && !actual[key]) errors.push(`${label}: 공개하기로 했지만 프로필에서 빠졌습니다.`);
      else if (choice[key] === 'omit' && actual[key]) errors.push(`${label}: 제외하기로 한 정보가 프로필에 있습니다.`);
    }
    if (mode !== 'details') errors.push('후원 방식별 결정과 support.mode가 다릅니다. 상세 안내를 쓰지 않으면 off, inquiry 또는 plan을 기록하세요.');
  } else if (choice !== mode || mode === 'details') {
    errors.push('후원 결정과 화면 설정이 다릅니다. 상세 안내는 regular·cms·account를 각각 확인하세요.');
  }
  return errors;
}
