// Published folders are the index. No database or network access.
import { readFileSync, readdirSync, existsSync, lstatSync } from 'node:fs';
import { join, basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const kinds = ['기도편지'];
export const digest = data => createHash('sha256').update(data).digest('hex');
export function validDate(id, allowFuture = false) {
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(id)) throw Error('날짜는 YYYY-MM 또는 YYYY-MM-DD로 적으세요.');
  const full = id.length === 7 ? `${id}-01` : id;
  const d = new Date(`${full}T00:00:00Z`);
  if (isNaN(d) || d.toISOString().slice(0,10) !== full) throw Error(`실제 달력에 없는 날짜입니다: ${id}`);
  const today = new Date(Date.now() + 9*3600*1000).toISOString().slice(0,10);
  if (!allowFuture && full > today) throw Error(`${id}: 발행일이 아직 오지 않았습니다(한국 시간). 초안으로 보관하세요.`);
}
export function frontmatter(src) {
  src = src.replace(/^\uFEFF/, '');
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!m) {
    if (/^---\s*\n/.test(src)) throw Error('letter.md의 머리말을 ---로 닫으세요.');
    return [{}, src];
  }
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const i = line.indexOf(':'), key = line.slice(0,i).trim();
    if (i <= 0 || !/^[a-zA-Z]+$/.test(key) || Object.hasOwn(meta,key)) throw Error(`머리말 항목의 형식이나 중복을 확인하세요: ${key}`);
    meta[key] = line.slice(i+1).trim();
  }
  return [meta,src.slice(m[0].length)];
}
export function inspectLetter(dir, id, draft = false) {
  validDate(id,draft);
  if (!lstatSync(dir).isDirectory()) throw Error(`${id}: 편지는 폴더여야 합니다.`);
  const files = readdirSync(dir).filter(f=>!f.startsWith('.')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const pages = [];
  for (const file of files) {
    if (!lstatSync(join(dir,file)).isFile()) throw Error(`${id}: 링크나 하위 폴더는 사용할 수 없습니다.`);
    if (file === 'letter.md' || file === 'og.jpg' || file === 'original.sha256') continue;
    if (!/^\d+\.(?:jpe?g|png|webp)$/i.test(file)) throw Error(`${id}/${file}: 공개할 쪽만 01.jpg, 02.jpg 순으로 두세요. 원본과 메모는 .private/로 옮기세요.`);
    if (Number(file.split('.')[0]) !== pages.length+1) throw Error(`${id}/${file}: 1쪽부터 순서대로, 중복이나 빠진 번호 없이 넣으세요.`);
    pages.push(file);
  }
  const [meta,body] = files.includes('letter.md') ? frontmatter(readFileSync(join(dir,'letter.md'),'utf8')) : [{},''];
  if (meta.status && meta.status !== 'published' || Object.hasOwn(meta,'draft') || Object.hasOwn(meta,'private')) throw Error(`${id}: 공개 전 상태 표기가 있습니다. .private/에 두세요.`);
  if (!body.trim() && !pages.length) throw Error(`${id}: 본문 또는 편지 이미지가 필요합니다. 미리보기만 올릴 수 없습니다.`);
  if (meta.kind !== '기도편지') throw Error(id+': 기도편지만 발행합니다. kind: 기도편지인지 확인하세요.');
  if (meta.format && !['plain','markdown'].includes(meta.format)) throw Error(id+': format은 plain 또는 markdown입니다.');
  if (meta.redacted && meta.redacted !== 'false') throw Error(id+': 임의 가림본은 발행할 수 없습니다. 간사님이 주신 공개용 원본을 확인하세요.');
  if (meta.preview && !['cover','text'].includes(meta.preview)) throw Error(`${id}: preview는 cover 또는 text입니다.`);
  if (meta.preview === 'cover' && !pages.length) throw Error(`${id}: 표지가 없으므로 preview: text로 바꾸세요.`);
  if (meta.cardTitle?.length > 64) throw Error(`${id}: cardTitle을 64자 이하로 줄여 주세요.`);
  const input = files.filter(f=>f!=='og.jpg' && f!=='original.sha256');
  const fingerprint = digest(input.map(f=>digest(readFileSync(join(dir,f)))).join(':'));
  // A receipt covers the exact source bytes in natural page order, never generated previews.
  const receipt = 'original.sha256';
  if (files.includes(receipt) && readFileSync(join(dir,receipt),'utf8').trim() !== fingerprint)
    throw Error(id+': 승인한 원문과 다릅니다. 원본 파일을 대조하세요.');
  if (!draft && !files.includes(receipt)) throw Error(id+': 원문 확인 기록이 없습니다. 공개 승인 뒤 letters.mjs add를 사용하세요.');
  const contentHash = digest([digest(body),...pages.map(f=>digest(readFileSync(join(dir,f))))].join(':'));
  return {id, meta, body, pages, input, fingerprint, contentHash};
}
export function library(folder = join(root,'letters')) {
  if (!existsSync(folder)) return [];
  if (!lstatSync(folder).isDirectory()) throw Error('letters는 일반 폴더여야 합니다.');
  // Future dates work only in the isolated staging directory made by preview.mjs.
  const parent = dirname(resolve(root));
  const preview = basename(parent)==='preview' && basename(dirname(parent))==='.private' && basename(resolve(root)).startsWith('render-') ? process.env.LOCAL_PREVIEW_ISSUE : null;
  return readdirSync(folder).filter(n=>!n.startsWith('.')).sort().reverse().map(id=>inspectLetter(join(folder,id),id,id===preview));
}
