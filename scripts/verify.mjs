// Check the actual unfurled HTML, not only a browser's JavaScript-rendered view.
import { readFileSync,existsSync } from 'node:fs';
import { join } from 'node:path';
import { root,digest,library } from './library.mjs';
import assert from 'node:assert/strict';
const dist=join(root,'dist');
const get=file=>readFileSync(join(dist,file));
const profile=JSON.parse(get('content.json'));
const letters=JSON.parse(get('letters.json'));
for (const key of ['source','credit','verseSource']) assert(!Object.hasOwn(profile.calling || {},key), '공개 자료에 내부 출처가 남았습니다.');
const original=JSON.parse(readFileSync(join(root,'content/profile.json'),'utf8')).calling;
for(const key of ['body','body2','lead','motto','verse','verseRef']) assert.equal(profile.calling?.[key],original?.[key], '부르심·말씀 원문이 바뀌었습니다: '+key);
const base=profile.site.url.replace(/\/$/,'');
const live=process.argv.includes('--live');
const selected=process.argv.slice(2).find(x=>!x.startsWith('--'));
assert.deepEqual(letters.map(l=>l.id),library().map(l=>l.id),'편지 순서 또는 수가 달라졌습니다. 다시 빌드하세요.');
if (selected) assert(letters.some(l=>l.id===selected),'확인할 편지 날짜가 없습니다.');
const tag=(html,prop)=>html.match(new RegExp(`<meta (?:property|name)="${prop}" content="([^"]*)"`))?.[1];
const tested = new Set();
async function compare(path) {
  if(tested.has(path)) return;
  tested.add(path);
  const file=path.split('?')[0].replace(/^\//,'');
  const bytes=get(file);
  if (!live) return;
  const res=await fetch(base+path,{signal:AbortSignal.timeout(20000),headers:{'cache-control':'no-cache'}});
  assert.equal(res.status,200,`${path} 응답 실패`);
  assert.equal(digest(Buffer.from(await res.arrayBuffer())),digest(bytes),`${path}: 운영 파일이 이번 빌드와 다릅니다.`);
}
async function page(path,image,article) {
  const html=get(path+'index.html').toString();
  assert.equal(tag(html,'og:url'),base+path);
  assert(html.includes(`<link rel="canonical" href="${base+path}">`));
  assert(tag(html,'og:title') && tag(html,'og:description') && tag(html,'og:image:alt'));
  assert.equal(tag(html,'og:type'),article?'article':'website');
  assert.equal(tag(html,'og:image:width'),'1200');assert.equal(tag(html,'og:image:height'),'630');
  assert(existsSync(join(dist,image)),`${path} 공유 카드가 없습니다. prepare를 실행하세요.`);
  const bytes=get(image);
  assert(bytes.length<2*1024*1024,`${path} 공유 카드가 너무 큽니다.`);
  assert(bytes[0]===255 && bytes[1]===216,'JPEG 파일이어야 합니다.');
  let size=[];
  for(let i=2;i+9<bytes.length && bytes[i]===255;){
    if([192,193,194].includes(bytes[i+1])) {size=[bytes.readUInt16BE(i+7),bytes.readUInt16BE(i+5)];break;}
    i+=bytes.readUInt16BE(i+2)+2;
  }
  assert.deepEqual(size,[1200,630],`${path} 공유 이미지 크기가 다릅니다.`);
  const version=image+'?v='+digest(bytes).slice(0,12);
  assert.equal(tag(html,'og:image'),base+version);
  assert.equal(tag(html,'twitter:image'),base+version);
  if(live){
    const res=await fetch(base+path,{signal:AbortSignal.timeout(20000),headers:{'cache-control':'no-cache'}});
    assert.equal(res.status,200);const remote=await res.text();
    for(const field of ['og:url','og:title','og:description','og:image','og:image:alt','og:image:width','og:image:height']) assert.equal(tag(remote,field),tag(html,field),`${path}: ${field} 미반영`);
    assert(remote.includes('id="reader"') && remote.includes('id="app"'),`${path} 앱 없음`);
    await compare(version);
  }
  console.log((live?'운영':'빌드')+' 확인: '+base+path);
}
for(const file of ['app.js','styles.css','letters.json','content.json']) await compare('/'+file);
await page('/','/og.jpg',false);await page('/letters/','/archive.jpg',false);
for(const issue of letters){
  if(selected && issue.id!==selected)continue;
  const path=`/letters/${issue.id}/`;
  await page(path,path+'og.jpg',true);
  for (const src of issue.pages) {
    assert.deepEqual(get(src),readFileSync(join(root,src)),src+'가 원본과 다릅니다.');
    await compare(src);
  }
}
