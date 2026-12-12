/* CCC staff homepage template. Text: content/profile.json + content/ccc.json. Letters: letters/<date>/. See AGENTS.md. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c = 'i') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const ext = 'target="_blank" rel="noopener"';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tel = x => String(x).replace(/[^\d+]/g, '');
  // Phone numbers inside original text become tappable without changing the words.
  const telLinks = html => String(html).replace(/(^|>)([^<]*)/g, (m, g, txt) => g + txt.replace(/(0\d{1,2}-\d{3,4}-\d{4})/g, n => `<a class="tel" href="tel:${tel(n)}">${n}</a>`));
  const LINK_IC = { instagram: 'ig', youtube: 'yt' };
  const linkBtns = (links = [], cls = 'ibtn ring') => links.map(l => `<a class="${cls}" href="${esc(l.url)}" ${ext} aria-label="${esc(l.label || l.type)}">${ic(LINK_IC[l.type] || 'globe')}</a>`).join('');
  let C, LS = [], sheetOpen = false, lastFocus = null;

  /* ---------- light / dark ---------- */
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (document.documentElement.dataset.mode || (sysDark.matches ? 'dark' : 'light')) === 'dark';
  function paintMode() {
    const d = isDark(), b = $('[data-mode-toggle]');
    $('use', b).setAttribute('href', d ? '#i-sun' : '#i-moon');
    b.setAttribute('aria-label', d ? '라이트 모드' : '다크 모드');
    $$('meta[name="theme-color"]').forEach(m => m.setAttribute('content', d ? '#17130F' : '#FAF9F4'));
  }
  sysDark.addEventListener?.('change', paintMode);

  /* ---------- sections ---------- */
  const head = (id, extra = '') => `<header class="sec-head"><p class="eyebrow">${esc(C.eyebrow[id])}</p>${extra || `<h2 class="sec-title">${esc(C.pageTitle[id])}</h2>`}</header>`;

  /* images: Vercel resizes and converts to AVIF/WebP; plain files when previewing locally */
  const OPT = location.protocol === 'https:' && !/^(localhost|127\.)/.test(location.hostname);
  const opt = (u, w, q = 72) => OPT ? `/_vercel/image?url=${encodeURIComponent(u)}&w=${w}&q=${q}` : u;
  // Fixed-height images (logos, QR): Vercel resizes them to the displayed width at 1x-3x, never above the original.
  const VW = [160, 320, 400, 480, 640, 720, 960, 1280, 1920];
  const fixed = (u, h, alt = '', cls = '') => {
    const d = (C.dims || {})[u.replace(/^\//, '')], src = '/' + u.replace(/^\//, '');
    if (!d || /\.svg$/i.test(u)) return `<img${cls ? ` class="${cls}"` : ''} src="${esc(src)}" alt="${esc(alt)}" height="${h}">`;
    const w = Math.round(h * d[0] / d[1]);
    const ws = [...new Set([1, 2, 3].map(k => VW.find(v => v >= w * k) || VW.at(-1)).map(v => Math.min(v, VW.filter(x => x <= d[0]).at(-1) || VW[0])))];
    return `<img${cls ? ` class="${cls}"` : ''} src="${opt(src, ws.at(-1), 90)}"${OPT ? ` srcset="${ws.map(v => `${opt(src, v, 90)} ${v}w`).join(', ')}" sizes="${w}px"` : ''} alt="${esc(alt)}" width="${w}" height="${h}" decoding="async">`;
  };
  // Root-absolute so images also load on letter share pages (/letters/<id>/).
  const abs = u => /^(https?:)?\/\//.test(u) ? u : '/' + u.replace(/^\//, '');
  const pic = (u, { ws = [480, 960], sizes = '100vw', alt = '', cls = '', eager = false, w = '', h = '' } = {}) =>
    `<img class="fade ${cls}" src="${opt(abs(u), ws[0])}"${OPT ? ` srcset="${ws.map(x => `${opt(abs(u), x)} ${x}w`).join(', ')}" sizes="${sizes}"` : ''} alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

  const hero = () => `
  <section class="hero${C.site.photo?.src ? (C.site.photo.fit==='contain'?' uncropped':'') : ' text-only'}" id="top" aria-label="소개">
    ${C.site.photo?.src ? `<figure class="hero-photo" style="--portrait:${Number(C.site.photo.width)||4}/${Number(C.site.photo.height)||5}">
      ${pic('/' + C.site.photo.src, { ws: [640, 960, 1280], sizes: '(min-width:860px) 520px, 100vw', alt: C.site.photo.alt, eager: true, w: C.site.photo.width, h: C.site.photo.height })}
      ${C.ministry ? `<figcaption>${C.ministry.logo ? fixed(C.ministry.logo, 14, C.ministry.name) : `<b>${esc(C.ministry.name)}</b>`}</figcaption>` : ''}
    </figure>` : ''}
    <div class="hero-text">
      <p class="hero-role">${esc(C.site.role)}</p>
      <h1 class="hero-name">${esc(C.site.name)}</h1>
      <p class="hero-tag"><span>${esc(C.site.tagline)}</span></p>
    </div>
  </section>`;

  const workCard = (w, i) => `<li class="work reveal" style="--d:${i * 40}ms">
    <button type="button" class="work-btn" data-work="${i}" aria-haspopup="dialog">
      <span class="work-cover">${pic('/' + w.photos[0], { alt:w.t, ws: [400, 640, 960], sizes: '(min-width:860px) 340px, 50vw', eager: i < 2 })}
        </span>
      <span class="work-txt"><b>${esc(w.t)}${w.photos.length > 1 ? `<span class="work-count">${ic('pages')}${w.photos.length}</span>` : ''}</b><span>${esc(w.d)}</span></span>
    </button></li>`;

  const ministry = () => { const s = C.ministry; if (!s) return ''; return `
  <section class="sec sec-ministry" id="ministry" data-theme="ministry">
    <div class="wrap">
      <header class="sec-head ministry-head">
        <h2 class="logo-title">${s.logo ? fixed(s.logo, 40, s.name) : `<span class="ministry-name">${esc(s.name)}</span>`}</h2>
        <div class="social">${linkBtns(s.links)}</div>
      </header>
      <p class="sec-lead reveal">${esc(s.lead)}</p>
      ${s.note ? `<p class="note reveal">${s.note}</p>` : ''}
      ${s.book?.length?`<div class="album-actions"><button type="button" class="btn btn-me" data-sheet="intro">사역 소개서 · ${s.book.length}쪽</button>${LS.length?`<a class="btn" href="/letters/">${ic('pages')}편지함</a>`:''}</div>`:''}
      ${s.works?.length?`<h3 class="h3">${esc(s.worksTitle)}</h3>`:''}
      <ul class="works" role="list">${(s.works||[]).map(workCard).join('')}</ul>
      ${C.posts?.length ? `<details class="disclose"><summary>인스타그램에서 만나는 사역 이야기 ${ic('plus','i pm')}</summary>${C.posts.map(p=>`<a class="link-row" href="${esc(p.url)}" ${ext}>${esc(p.title)} ${ic('out')}</a>`).join('')}</details>` : ''}
      ${s.why ? `<figure class="pull reveal">
        <figcaption class="h3">${esc(s.why.title)}</figcaption>
        <blockquote>${esc(s.why.quote)}</blockquote>
        ${s.why.by ? `<p class="pull-by">${esc(s.why.by)}</p>` : ''}
        ${s.why.line ? `<p class="pull-line">${s.why.line}</p>` : ''}
      </figure>` : ''}
    </div>
  </section>`; };

  const ccc = () => { const c = C.ccc; return `
  <section class="sec sec-ccc" id="ccc" data-theme="ccc">
    <div class="ccc-hero">
      ${pic('/img/ccc/ccc-bg.jpg', { ws: [640, 960, 1280, 1920], sizes: '(min-width:860px) 560px, 100vw', cls: 'ccc-bg' })}
      <div class="wrap ccc-hero-in">
        <h2 class="logo-title">${fixed('img/brand/ccc-logo.webp', 34, 'CCC')}<span class="vh">${esc(C.pageTitle.ccc)}</span></h2>
        <p class="ccc-ko">${c.motto}</p>
        <p class="ccc-en">${esc(c.mottoEn)}</p>
      </div>
    </div>
    <div class="wrap ccc-body">
      <p class="ccc-vision-line reveal"><small>${esc(C.ui.cccVision)}</small><b>${esc(c.vision)}</b><span>${esc(c.visionKo)}</span></p>
      <h3 class="h3 reveal">${esc(c.placeTitle)}</h3>
      <div class="prose reveal">${c.place}</div>
      <h4 class="h4 reveal">${esc(c.statsTitle)}</h4>
      <dl class="figures reveal">${c.stats.map(s => `<div><dt>${esc(s.k)}</dt><dd>${esc(s.n)}</dd></div>`).join('')}</dl>
      <button type="button" class="more-link reveal" data-sheet="ccc" aria-haspopup="dialog"><span>${esc(C.ui.cccBtn)}</span>${ic('chev')}</button>
    </div>
  </section>`; };

  const calling = () => {
    const k=C.calling;
    if (!k?.body || !k.source) return '';
    const paras=k.body.match(/<p>[\s\S]*?<\/p>/g) || [k.body];
    const split = paras.length>1;
    return `<section class="sec sec-calling" id="calling" data-theme="me"><div class="wrap narrow">
      ${head('calling')}
      ${k.lead ? `<p class="sec-lead reveal">${esc(k.lead)}</p>` : ''}
      ${k.motto ? `<figure class="motto reveal"><blockquote>${esc(k.motto)}</blockquote>${k.mottoLabel ? `<figcaption>${esc(k.mottoLabel)}</figcaption>` : ''}</figure>` : ''}
      <div class="prose${split?' fold':''}" id="calling-body" data-open="false">${paras[0]}${split?`<div class="fold-rest">${paras.slice(1).join('')}</div>`:''}</div>
      ${split?`<button type="button" class="readon" data-fold="calling-body" aria-controls="calling-body" aria-expanded="false"><span>${esc(C.ui.readOn)}</span>${ic('down')}</button>`:''}
      ${k.verseRef ? `<figure class="verse reveal">${k.verse?`<blockquote>${esc(k.verse)}</blockquote>`:''}<figcaption>부르심 말씀 · ${esc(k.verseRef)}${k.verseSource?`<small class="verse-source">${esc(k.verseSource)}</small>`:''}</figcaption></figure>`:''}
      ${k.body2 ? `<div class="prose reveal">${k.body2}</div>`:''}
      ${k.credit ? `<p class="note">${esc(k.source)}</p>`:''}
    </div></section>`;
  };

  const prayerList = (L, open = false) => `
    <ol class="prayers" role="list">${L.prayers.map((p, i) => !p.d ? `<li class="prayer-line"><span class="pn">${i + 1}</span><span class="pt">${esc(p.t)}</span></li>` : `<li><details${open ? ' open' : ''}><summary><span class="pn">${i + 1}</span><span class="pt">${esc(p.t)}</span>${ic('plus', 'i pm')}</summary>${p.d ? `<p>${esc(p.d)}</p>` : ''}</details></li>`).join('')}</ol>`;
  const prayerTools = id => `<div class="pray-tools">
      <button type="button" class="ibtn ring" data-pcopy="${id}" aria-label="기도제목 복사">${ic('copy')}</button>
      <button type="button" class="ibtn ring" data-pshare="${id}" aria-label="기도제목 공유">${ic('share')}</button></div>`;

  const archivePath = '/letters/';
  const route = location.pathname.replace(/\/index\.html$/, '/');
  const isArchive = /^\/letters(?:\/|$)/.test(route);
  const hasContact = () => !!(C.site.email || C.site.phone || C.site.links?.length);
  const inquiry = () => hasContact() && (C.support?.mode === 'inquiry' || C.support?.inquiry);
  const action = (icon,label,attrs) => `<button type="button" class="ibtn" ${attrs} aria-label="${esc(label)}" title="${esc(label)}">${ic(icon)}</button>`;
  const inquiryLink = () => inquiry() ? `<button type="button" class="inquire-link" data-sheet="inquiry">${ic('chat')}후원 문의</button>` : '';
  const item = x => {
    const label = x.label || x.kind;
    return `<li class="lt-item${x.id === LS[0].id ? ' is-latest' : ''}">
      <div class="lt-date"><span>${esc(x.date)}</span>${x.id === LS[0].id ? `<span class="chip chip-new">${esc(C.ui.letterNew)}</span>` : ''}
        <div class="issue-tools">${action('copy',x.title+' 링크 복사',`data-copy="${location.origin}/letters/${x.id}/" data-toast="${esc(C.ui.copiedLink)}"`)}${action('share',x.title+' 공유',`data-issue-share="${x.id}"`)}</div>
      </div>
      <a href="/letters/${x.id}/" class="lt-card" data-read="${x.id}" aria-haspopup="dialog" aria-label="${esc(x.date)} ${esc(x.title)}">
        <span class="lt-cover${x.ratio > 1 ? ' wide' : ''}" style="--ratio:${x.ratio}">${x.pages.length ? pic(x.pages[0],{ws:[320,480],sizes:'148px',alt:x.title}) : ic('text')}</span>
        <span class="lt-body">${label && !x.title.startsWith(label) ? `<span class="lt-label">${esc(label)}</span>` : ''}<b class="lt-title">${esc(x.title)}</b>
        ${x.pages.length ? `<span class="lt-pages">${ic('pages')}${x.pages.length}쪽</span>` : ''}</span>${ic('chev','i lt-go')}
      </a></li>`;
  };
  const letter = () => {
    if (!LS.length) return '';
    const latest=LS[0];
    return `<section class="sec sec-letter" id="letter" data-theme="me"><div class="wrap narrow">
      ${head('letter')}
      ${C.letters?.lead ? `<p class="sec-lead reveal">${esc(C.letters.lead)}</p>` : ''}
      <ol class="letters" role="list">${item(latest)}</ol>
      <a class="all-letters" href="/letters/">${ic('pages')}<b>${hasPrayerLetters()?'기도편지 모아보기':'편지함 전체 보기'}</b><span>${hasPrayerLetters()?LS.filter(x=>x.kind==='기도편지').length:LS.length}통</span>${ic('chev')}</a>
      ${latest.prayers.length ? `<div class="pray-block reveal"><div class="row-head tight"><h3 class="h3">${esc(latest.prayTitle)}</h3>${prayerTools(latest.id)}</div>${prayerList(latest)}</div>` : ''}
      ${inquiryLink()}
    </div></section>`;
  };
  const hasPrayerLetters = () => LS.some(x=>x.kind==='기도편지');
  const defaultKind = () => hasPrayerLetters() ? '기도편지' : '';
  let visibleIssues = [];
  function archive() {
    const years = [...new Set(LS.map(l=>l.y))];
    const kinds = ['기도편지','사역보고','기도카드','소식'].filter(k=>LS.some(l=>l.kind===k));
    const options = values => values.map(v=>`<option value="${esc(v)}">${esc(v)}년</option>`).join('');
    return `<div class="wrap narrow archive" id="letter" data-theme="me">
      <div class="archive-header">
        <div><p class="archive-sender">${esc(C.site.name)} 간사의</p>
          <div class="archive-title"><h1>${kinds.length===1?kinds[0]:'편지함'}</h1><span id="issue-count" aria-live="polite"></span></div>
        </div>
        <span class="postmark" aria-hidden="true"><svg viewBox="0 0 112 72"><path d="M4 26q11 -7 22 0t22 0t22 0 M4 35q11 -7 22 0t22 0t22 0 M4 44q11 -7 22 0t22 0t22 0"/></svg>
        <span class="stamp"><img src="/icon.svg" width="32" height="32" alt=""></span></span>
      </div>
      ${LS.length ? `${kinds.length>1?`<div class="issue-kinds" role="group" aria-label="편지 종류">${[...kinds,''].map(k=>`<button type="button" data-kind="${esc(k)}" aria-pressed="false">${esc(k||'전체')}</button>`).join('')}</div>`:''}
      <div class="archive-filter" role="search">
        <label class="search-box">${ic('search')}<input type="search" id="find-issue" placeholder="제목이나 내용 검색" aria-label="제목 또는 내용 검색" autocomplete="off"></label>
        <select ${years.length<2?'hidden':''} id="issue-year" aria-label="연도 선택"><option value="">모든 연도</option>${options(years)}</select>
      </div><div id="archive-results"></div>` : '<p class="sec-lead">아직 공개한 편지가 없습니다.</p>'}
    </div>`;
  }
  function bindArchive() {
    if (!LS.length) return;
    const search=$('#find-issue'), year=$('#issue-year');
    const qs=new URLSearchParams(location.search), initial=qs.get('kind');
    const linked=LS.find(x=>x.id===route.split('/')[2]);
    let kind=linked?.kind ?? (initial==='all'?'':LS.some(x=>x.kind===initial)?initial:defaultKind());
    const norm = s => s.normalize('NFC').toLowerCase().replace(/\s+/g,'');
    const text = LS.map(x=>norm([x.id,x.date,x.title,x.kind,x.label,x.summary,x.intro,x.body,x.prayTitle,...x.figs.map(f=>f.v+' '+f.l),...x.prayers.map(p=>p.t+' '+p.d)].join(' ').replace(/<[^>]+>/g,'')));
    function update() {
      const q=norm(search.value);
      visibleIssues=LS.filter((x,i)=>(!year.value || String(x.y)===year.value) && (!kind || x.kind===kind) && text[i].includes(q));
      for (const b of $$('.issue-kinds button')) b.setAttribute('aria-pressed', String(b.dataset.kind===kind));
      const groups = [...new Set(visibleIssues.map(x=>x.y))];
      $('#issue-count').textContent=`${q||year.value?'검색 결과 ':''}${visibleIssues.length}통`;
      $('#archive-results').innerHTML=groups.map(y=>`<section><h2>${y}년</h2><ol class="letters" role="list">${visibleIssues.filter(x=>x.y===y).map(item).join('')}</ol></section>`).join('') || '<p class="no-match">조건에 맞는 편지가 없습니다. <button type="button">검색 지우기</button></p>';
      $('.no-match button')?.addEventListener('click',()=>{search.value=year.value='';update();search.focus();});
      markLoaded();
    }
    for (const b of $$('.issue-kinds button')) b.addEventListener('click',()=>{
      kind=b.dataset.kind; search.value=year.value='';
      history.replaceState(null,'',kind===defaultKind()?archivePath:archivePath+'?kind='+encodeURIComponent(kind||'all'));
      update();
    });
    search.addEventListener('input',update);year.addEventListener('change',update);update();
  }

  const vine = () => { const v = C.vine; if (!v) return ''; return `
  <section class="sec sec-vine" id="vine" data-theme="me">
    <div class="wrap narrow">
      ${head('vine')}
      <p class="sec-lead reveal">${esc(v.lead)}</p>
      ${v.verse && v.verseRef ? `<figure class="verse reveal"><blockquote>${esc(v.verse)}</blockquote><figcaption>${esc(v.verseRef)}</figcaption></figure>` : ''}
      <ol class="flow" role="list">${(v.points||[]).map((p, i) => `<li class="reveal" style="--d:${i * 60}ms"><p class="flow-k">${esc(p.k)} <b>${esc(p.t)}</b></p><p class="flow-d">${esc(p.d)}</p></li>`).join('')}</ol>
      ${v.med ? `<details class="disclose reveal"><summary><span>${esc(v.medTitle)}</span>${ic('plus', 'i pm')}</summary><div class="prose">${v.med}</div></details>`:''}
      ${v.verse2 && v.verse2Ref ? `<figure class="verse small reveal"><blockquote>${esc(v.verse2)}</blockquote><figcaption>${esc(v.verse2Ref)}</figcaption></figure>` : ''}
      ${v.formUrl ? `<div class="pray reveal" id="pray">
        <h3 class="h3">${esc(v.prayTitle)}</h3>
        <div class="prose">${v.prayIntro}</div>
        <button type="button" class="btn btn-me" data-sheet="pray" aria-haspopup="dialog">${ic('pen')}${esc(C.ui.vineBtn)}</button>
      </div>` : ''}
    </div>
  </section>`; };

  const support = () => {
    const s=C.support;
    if (!s) return '';
    const detailed=!s.mode || s.mode==='details';
    const way=(title,html)=>`<details class="way reveal"><summary><span>${esc(title)}</span>${ic('plus','i pm')}</summary>${html}</details>`;
    return `<section class="sec sec-support" id="support" data-theme="me"><div class="wrap narrow">
      ${head('support',`<h2 class="sec-title">${esc(s.title||supportLabel())}</h2>`)}
      ${s.lead ? `<p class="sec-lead reveal">${esc(s.lead)}</p>`:''}
      ${s.intro && detailed ? `<div class="prose reveal">${s.intro}</div>`:''}
      ${s.plan ? `<article class="fund-plan"><b>${esc(s.plan.period)}</b><p>${esc(s.plan.text)}</p></article>`:''}
      ${inquiry() ? `<button class="btn btn-me ask-fund" data-sheet="inquiry" type="button">${ic('chat')}${esc(C.site.name)} 간사에게 문의하기</button>`:''}
      ${detailed ? `<div class="ways">
        ${s.regText ? way(s.regTitle||'정기후원',`<div class="prose">${telLinks(s.regText)}</div>`):''}
        ${s.online ? way(s.cmsTitle||'온라인 후원',`<div class="prose cms">${(s.cms||'').replace(/<img class="qr" src="([^"]+)" alt="([^"]*)"[^>]*>/, (_,u,al)=>fixed(u,120,al,'qr'))}</div><a class="btn btn-me" href="${esc(s.online)}" ${ext}>${ic('out')}${esc(s.onlineText||'후원 사이트')}</a>`):''}
        ${s.acct ? way(s.lumpTitle||'일시후원',`<p class="prose-p">${esc(s.lumpText)}</p><div class="acct"><span><small>${esc(s.bank)}</small><b>${esc(s.acct.replace(/(\d{4})(\d{6})(\d+)/,'$1-$2-$3'))}</b></span><button type="button" class="ibtn solid" data-copy="${esc(s.acct)}" data-toast="${esc(C.ui.copiedAcct)}" aria-label="${esc(C.ui.supCopy)}">${ic('copy')}</button></div>`):''}
      </div>`:''}
    </div></section>`;
  };
  function supportLabel() {
    return C.support?.mode==='inquiry'?'후원 문의':C.support?.mode==='plan'?'후원 계획':'후원 안내';
  }
  function dock() {
    const d=$('#dock');
    const contact=hasContact() ? `<button class="dock-ic" type="button" data-sheet="contact" aria-label="연락하기" title="연락하기">${ic('chat')}</button>`:'';
    const middle=C.vine?.formUrl ? `<button class="dock-pill" type="button" data-sheet="pray" aria-label="기도제목 남기기">${ic('pen')}<span>기도제목 남기기</span></button>` : LS.length ? `<a class="dock-pill" href="/letters/" aria-label="편지함">${ic('pages')}<span>편지함</span></a>`:'';
    const main=C.support ? (C.support.mode==='inquiry' ? `<button class="dock-main" type="button" data-sheet="inquiry">${ic('heart')}<span>후원 문의</span></button>` : `<a class="dock-main" href="#support" data-jump="support">${ic('heart')}<span>${supportLabel()}</span></a>`) : '';
    d.innerHTML=contact+middle+main;
    if(!d.childElementCount) d.hidden=true;
  }

  const footer = () => {
    const {repo,maker,makerUrl}=C.site;
    const makePrompt = (C.guide.start||'').replace('{repo}',repo);
    return `<footer class="foot"><div class="wrap">
      <div class="foot-top"><a class="foot-brand" href="#top"><img src="/icon.svg" width="30" height="30" alt=""><span><b>${esc(C.site.name)}</b>${C.site.team?`<small>${esc(C.site.team)}</small>`:''}</span></a></div>
      ${repo && makePrompt ? `<div class="make">
        <h2 class="make-t">내 사역 홈페이지 만들기</h2>
        <p class="make-l">문장을 복사해 Claude Code, Codex, Antigravity 또는 Aside에 붙여 넣으세요.</p>
        <div class="make-a"><button type="button" class="btn make-btn" data-copy="${esc(makePrompt)}" data-toast="${esc(C.ui.copiedPrompt)}">${ic('copy')}<span>문장 복사</span></button>
        <a class="foot-gh" href="${esc(repo)}#readme" ${ext}>처음 시작하기 ${ic('out','i sm')}</a></div>
        <details class="guide-more"><summary>복사할 문장과 편지 올리는 법</summary>
          <pre class="make-p">${esc(makePrompt)}</pre>
          <div class="row-head"><b>내 사이트에 새 편지 올리기</b>${action('copy','새 편지 요청 문장 복사',`data-copy="${esc(C.guide.letter)}" data-toast="${esc(C.ui.copiedPrompt)}"`)}</div>
          <pre class="make-p">${esc(C.guide.letter)}</pre>
          <a class="foot-gh" href="${esc(repo)}/blob/main/docs/LETTERS.md" ${ext}>편지 발행 안내 ${ic('out','i sm')}</a>
        </details>
      </div>`:''}
      <div class="foot-bottom">
        ${maker ? `<span>제작 <a href="${esc(makerUrl)}" ${ext}>${esc(maker)}</a></span>`:''}
        <div class="community-links">
          <a href="mailto:${esc(C.guide.help)}?subject=${encodeURIComponent('CCC 홈페이지 수정 문의')}" class="foot-gh" aria-label="홈페이지 수정 도움 요청 · 제작자 메일">${ic('mail')}제작 문의</a>
          <a class="ibtn" href="${esc(repo)}/blob/main/CONTRIBUTING.md" ${ext} title="기여하기" aria-label="GitHub 기여 안내">${ic('gh')}</a>
          <a class="ibtn" href="${esc(repo)}" ${ext} title="GitHub에서 Star 남기기 (선택)" aria-label="GitHub에서 Star 남기기 (선택)">${ic('star')}</a>
        </div>
      </div>
    </div></footer>`;
  };

  /* ---------- sheets ---------- */
  const gallery = (list, alt) => `<div class="gal" tabindex="0" aria-label="${esc(alt)}">${list.map((src, i) => '<figure>' + pic(src, { ws: [640, 960, 1280], sizes: '(min-width:860px) 680px, 100vw', alt: alt + ' ' + (i + 1) }) + '</figure>').join('')}</div>${list.length > 1 ? `<p class="gal-count" aria-hidden="true"><span>1</span> / ${list.length}</p>` : ''}`;

  function dept(i) {
    const d = C.ccc.depts[i], groups = [];
    d.items.forEach(it => { let g = groups.find(x => x.g === it.g); if (!g) groups.push(g = { g: it.g, list: [] }); g.list.push(it); });
    return `<div class="dept"><p class="dept-head"><b>${esc(d.t)}</b><span>${esc(d.en)}</span></p><p class="prose-p">${esc(d.d)}</p>
      ${groups.map(g => `${g.g ? `<h4 class="h5">${esc(g.g)}</h4>` : ''}<ul class="dgrid" role="list">${g.list.map(it => `<li>${it.img ? pic('/' + it.img, { ws: [320, 640], sizes: '(min-width:600px) 220px, 45vw' }) : ''}<b>${esc(it.t)}</b>${it.d ? `<span>${esc(it.d)}</span>` : ''}</li>`).join('')}</ul>`).join('')}</div>`;
  }

  const sheets = {
    intro() {
      return {title:C.site.name+' · 사역 소개서',tall:true,theme:'me',html:'<div class="intro-book">'+C.ministry.book.map((p,i)=>
        '<a href="/'+esc(p.src)+'" '+ext+'>'+pic('/'+p.src,{ws:[640,960,1280,1920],alt:p.title,sizes:'(min-width:720px) 680px, 100vw'})+'<span>'+(i+1)+' / '+C.ministry.book.length+' · '+esc(p.title)+' '+ic('out')+'</span></a>').join('')+'</div>'};
    },
    inquiry() {
      const u=C.site, address=esc(u.email), subject=encodeURIComponent(u.name+' 간사님께 후원 문의드립니다');
      return {title:'후원 문의',theme:'me',html:`<p class="sheet-lead">${esc(u.name)} 간사에게 직접 문의하실 수 있습니다.</p>
        ${u.email?`<div class="mail-row"><a class="link-row" href="mailto:${address}?subject=${subject}">${ic('mail')}<span>${address}</span></a>${action('copy','이메일 주소 복사',`data-copy="${address}" data-toast="이메일 주소를 복사했어요"`)}</div>`:''}
        ${(u.links||[]).map(l=>`<a class="link-row" href="${esc(l.url)}" ${ext}>${ic(LINK_IC[l.type]||'globe')}<span>${esc(l.label||l.type)}</span>${ic('out')}</a>`).join('')}
        ${u.phone?`<a class="link-row" href="tel:${tel(u.phone)}">${ic('phone')}${esc(u.phone)}</a>`:''}`};
    },
    work(i) {
      const w = C.ministry.works[i], plain = (w.detail||'').replace(/<[^>]+>/g, '').trim();
      return { title: w.t, theme: 'ministry', html: `
        ${w.photos.length ? gallery(w.photos.map(p => '/' + p), w.t) : ''}
        ${plain === w.d ? '' : `<p class="sheet-lead">${esc(w.d)}</p>`}
        <div class="prose">${w.detail||''}</div>
        ${w.videos?.length ? `<div class="stack">${w.videos.map(v => `<a class="link-row" href="${esc(v.url)}" ${ext}>${ic('play')}<span>${esc(v.t)}</span>${ic('out', 'i sm')}</a>`).join('')}</div>` : ''}` };
    },
    ccc() {
      const c = C.ccc;
      return { title: C.pageTitle.ccc, theme: 'ccc', html: `
        <p class="sheet-lead">${esc(c.lead)}</p>
        <section class="s-block"><h3 class="h3">${esc(c.progTitle)}</h3><div class="prose">${c.prog}</div></section>
        <section class="s-block">${pic('/img/ccc/cccwhy.jpg', { ws: [640, 1280], sizes: '(min-width:860px) 680px, 100vw', cls: 's-img' })}<h3 class="h3">${esc(c.whyTitle)}</h3><div class="prose">${c.why}</div></section>
        <section class="s-block"><h3 class="h3">${esc(c.histTitle)}</h3><div class="prose">${c.hist}</div>
          <div class="duo">${pic('/img/ccc/hist0.jpg', { ws: [320, 640], sizes: '50vw' })}${pic('/img/ccc/hist1.jpg', { ws: [320, 640], sizes: '50vw' })}</div></section>
        <section class="s-block"><h3 class="h3">${esc(c.tlTitle)}</h3><p class="prose-p">${esc(c.tlLead)}</p>
          <ol class="tl" role="list">${c.tl.map(t => `<li>${pic('/' + t.img, { ws: [160, 320], sizes: '96px' })}<div><span class="tl-y">${esc(t.y)}</span><b>${esc(t.t)}</b><p>${esc(t.d)}</p></div></li>`).join('')}</ol></section>
        <section class="s-block"><h3 class="h3">${esc(c.stratTitle)}</h3>
          <ul class="strat" role="list">${c.strat.map(s => `<li>${pic('/' + s.img, { ws: [160, 320], sizes: '96px' })}<div><span class="en">${esc(s.en)}</span><b>${esc(s.k)}</b><p>${esc(s.d)}</p></div></li>`).join('')}</ul></section>
        <section class="s-block"><h3 class="h3">${esc(c.deptsTitle)}</h3><p class="prose-p">${c.deptLead}</p>
          <div class="seg" role="tablist">${c.depts.map((d, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-dept="${i}">${esc(d.k)}</button>`).join('')}</div>
          <div id="dept-pane" role="tabpanel">${dept(0)}</div></section>
        <a class="btn btn-ccc" href="${esc(c.homepage)}" ${ext}>${ic('out')}${esc(C.ui.homeLabel)}</a>` };
    },
    contact() {
      const p = C.site.phone, LBL = { instagram: 'Instagram', youtube: 'YouTube' };
      const sms = p ? `sms:${tel(p)}${/iPhone|iPad|Macintosh/.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(C.ui.smsBody || '')}` : '';
      const items = [
        p && `<li><a href="${sms}" aria-label="${esc(C.ui.sms)}">${ic('sms')}</a></li>`,
        p && `<li><a href="tel:${tel(p)}" aria-label="${esc(C.ui.supTel)}">${ic('phone')}</a></li>`,
        ...(C.site.links || []).map(l => `<li><a href="${esc(l.url)}" ${ext} aria-label="${esc(LBL[l.type] || l.label || l.type)}">${ic(LINK_IC[l.type] || 'globe')}</a></li>`),
        C.site.email && `<li><a href="mailto:${esc(C.site.email)}" aria-label="${esc(C.ui.supMail)}">${ic('mail')}</a></li>`
      ].filter(Boolean);
      return { title: C.site.name, theme: 'me', html: `
        ${C.ui.contactLine ? `<p class="sheet-lead">${esc(C.ui.contactLine)}</p>` : ''}
        <ul class="contact" role="list" style="--n:${Math.min(items.length, 4)}">${items.join('')}</ul>` };
    },
    pray() {
      const v = C.vine, src = v.formEmbed || v.formUrl;
      return { title: v.prayTitle, theme: 'me', tall: true, html: `
        <p class="sheet-lead">${esc(v.formNote)}</p>
        <div class="form-wrap"><iframe src="${esc(src)}" title="${esc(v.prayTitle)}"></iframe></div>
        <a class="link-row" href="${esc(v.formUrl)}" ${ext}>${ic('pen')}<span>${esc(C.ui.vineBtn)}</span>${ic('out', 'i sm')}</a>` };
    }
  };

  const root = $('#sheet'), body = $('#sheet-body');
  function openSheet(kind, arg, push = true) {
    const s = sheets[kind](arg);
    lastFocus = document.activeElement;
    $('#sheet-title').textContent = s.title;
    body.innerHTML = s.html;
    root.dataset.theme = s.theme;
    root.classList.toggle('tall', !!s.tall);
    root.hidden = false;
    document.documentElement.classList.add('locked');
    requestAnimationFrame(() => root.classList.add('on'));
    body.scrollTop = 0;
    $('.sheet', root).focus({ preventScroll: true });
    bindGalleries(body); markLoaded();
    sheetOpen = true;
    if (push) history.pushState({ layer: 'sheet', kind, arg }, '');
  }
  function closeSheet(fromPop = false) {
    if (!sheetOpen) return;
    sheetOpen = false;
    root.classList.remove('on');
    if (!readerOpen) document.documentElement.classList.remove('locked');
    setTimeout(() => { if(!sheetOpen){root.hidden = true; body.innerHTML = '';} }, reduce ? 0 : 280);
    lastFocus?.focus?.({ preventScroll: true });
    if (!fromPop && history.state?.layer === 'sheet') history.back();
  }
  function bindGalleries(scope) {
    $$('.gal', scope).forEach(g => {
      const n = g.nextElementSibling?.querySelector('span'); if (!n) return;
      g.addEventListener('scroll', () => { n.textContent = Math.round(g.scrollLeft / g.clientWidth) + 1; }, { passive: true });
    });
  }
  (() => { // drag sheet down to dismiss
    const sh = $('.sheet', root); let y0 = null, dy = 0;
    sh.addEventListener('touchstart', e => { if (!e.target.closest('.sheet-head,.sheet-grip')) return; y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; }, { passive: true });
    sh.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); e.preventDefault(); sh.style.transform = `translateY(${dy}px)`; }, { passive: false });
    sh.addEventListener('touchend', () => { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 110) closeSheet(); y0 = null; });
  })();

  /* ---------- letter reader ---------- */
  const rd = $('#reader'), track = $('#rd-track'), thumbs = $('#rd-thumbs');
  let readerOpen = false, cur = null, page = 0, view = 'paper';
  const Z = { s: 1, x: 0, y: 0 };

  function issueInquiry() {
    if (!inquiry() || !C.site.email) return '';
    const subject=encodeURIComponent(C.site.name+' 간사님께 후원 문의드립니다');
    return `<a class="issue-inquiry" href="mailto:${esc(C.site.email)}?subject=${subject}">${ic('mail')}후원 문의</a>`;
  }
  function renderText(L) {
    return `<article class="rd-article">
      <p class="rd-date">${esc(L.date)}</p><h2 class="rd-h">${esc(L.title)}</h2>
      <div class="prose letter-prose">${L.intro}</div>
      ${L.figs.length ? `<ul class="figs" role="list">${L.figs.map(f => `<li><b>${esc(f.v)}</b><span>${esc(f.l)}</span></li>`).join('')}</ul>` : ''}
      <div class="prose letter-prose">${L.body}</div>
      ${L.prayers.length ? `<div class="row-head tight"><h3 class="h3">${esc(L.prayTitle)}</h3>${prayerTools(L.id)}</div>${prayerList(L, true)}` : ''}
      ${C.site.sign ? `<p class="rd-sign">${esc(C.site.sign)}</p>` : ''}
      ${issueInquiry()}${letterNav(L)}
    </article>`;
  }
  const letterPath = id => `/letters/${encodeURIComponent(id)}/`;
  /* other letters: LS is newest first, so "newer" is the one before, "older" the one after */
  const near = L => {
    const list=isArchive && visibleIssues.includes(L) ? visibleIssues : LS.filter(x=>x.kind===L.kind);
    const i=list.indexOf(L); return {newer:list[i-1],older:list[i+1]};
  };
  function letterNav(L) {
    const { newer, older } = near(L);
    if (!newer && !older) return '';
    const card = (x, dir) => `<a class="rd-other ${dir}" href="${letterPath(x.id)}" data-rd-letter="${esc(x.id)}">
      <small>${dir === 'newer' ? `${ic('left')}더 최근 편지` : `이전 편지${ic('chev')}`}</small><b>${esc(x.title)}</b><span>${esc(x.date)}</span></a>`;
    return `<nav class="rd-others" aria-label="다른 편지">${newer ? card(newer, 'newer') : '<span></span>'}${older ? card(older, 'older') : ''}</nav>`;
  }
  // last "page" of the paper view: done reading, go on to the older letter
  function endCard(L) {
    const { older } = near(L);
    return `<div class="pg pg-end" data-i="${L.pages.length}"><div class="rd-end">
      <p class="rd-end-k">편지를 다 읽었어요</p>${issueInquiry()}
      ${older ? `<a class="rd-end-card" href="${letterPath(older.id)}" data-rd-letter="${esc(older.id)}" aria-label="이전 편지 보기: ${esc(older.title)}">
          ${older.pages[0] ? `<span class="rd-end-cover" style="aspect-ratio:${older.ratio}"><img src="${opt(older.pages[0], 320, 70)}" alt="" loading="lazy" draggable="false"></span>` : ''}
          <small>이전 편지 · ${esc(older.date)}</small><b>${esc(older.title)}</b></a>
        <a class="rd-end-btn" href="${letterPath(older.id)}" data-rd-letter="${esc(older.id)}">이전 편지 보기${ic('chev')}</a>`
      : `<button type="button" class="rd-end-btn quiet" data-rd-close>닫기</button>`}
    </div></div>`;
  }
  function openReader(id, v, push = true) {
    const L = LS.find(x => x.id === id); if (!L) return;
    const switching = readerOpen;
    cur = L; page = 0; resetZoom();
    view = v || (L.pages.length ? (localStorage.getItem('rdView') || 'paper') : 'text');
    if (!L.pages.length) view = 'text'; else if (!L.hasText || view !== 'text') view = 'paper';
    document.title=L.title+' · '+C.site.name+' '+L.kind;
    $('#reader-title').textContent = L.title;
    $('#reader-date').textContent = L.date;
    track.innerHTML = L.pages.map((p, i) => `<div class="pg" data-i="${i}"><div class="pg-in"><img src="${opt(p, 960, 80)}"${OPT ? ` srcset="${opt(p, 640, 80)} 640w, ${opt(p, 960, 80)} 960w, ${opt(p, 1280, 85)} 1280w, ${opt(p, 1920, 85)} 1920w" sizes="(min-width:860px) 1280px, 160vw"` : ''} alt="${esc(L.date)} ${esc(L.kind)} ${i + 1}쪽" decoding="async" ${i > 1 ? 'loading="lazy"' : ''} draggable="false"></div></div>`).join('') + (L.pages.length ? endCard(L) : '');
    thumbs.innerHTML = L.pages.map((p, i) => `<button type="button" data-rd-go="${i}" aria-label="${i + 1}쪽"><img src="${opt(p, 160, 60)}" alt="" loading="lazy"></button>`).join('');
    $('#rd-total').textContent = L.pages.length;
    $('#rd-text').innerHTML = renderText(L);
    $('.rd-seg').hidden = !L.pages.length || !L.hasText;
    rd.classList.toggle('wide-issue',L.ratio>1);
    setView(view, false);
    if (!switching) lastFocus = document.activeElement;
    rd.hidden = false; readerOpen = true;
    document.documentElement.classList.add('locked');
    track.scrollLeft = 0;
    requestAnimationFrame(() => { rd.classList.add('on'); track.scrollLeft = 0; setPage(0); });
    $('[data-rd-close]').focus({ preventScroll: true });
    // each letter has its own address, so a shared link shows that letter's preview card
    if (switching) history.replaceState(history.state, '', letterPath(L.id));
    else if (push) history.pushState({ layer: 'reader' }, '', letterPath(L.id));
  }
  function closeReader(fromPop = false) {
    if (!readerOpen) return;
    readerOpen = false; resetZoom();
    rd.classList.remove('on');
    if (!sheetOpen) document.documentElement.classList.remove('locked');
    setTimeout(() => { if(!readerOpen){rd.hidden = true; track.innerHTML = '';} }, reduce ? 0 : 260);
    lastFocus?.focus?.({ preventScroll: true });
    if (!fromPop && history.state?.layer === 'reader') history.back();
    else if (!fromPop) history.replaceState(null,'',isArchive?archivePath:'/#letter');
    document.title = C.site.name+' · '+(isArchive?'편지함':C.site.role);
  }
  function setView(v, save = true) {
    view = v;
    $$('[data-rd-view]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.rdView === v)));
    $('#rd-paper').hidden = v !== 'paper';
    $('#rd-text').hidden = v !== 'text';
    rd.dataset.view = v;
    if (v === 'text') $('#rd-text').scrollTop = 0;
    if (save) try { localStorage.setItem('rdView', v); } catch {}
  }
  function setPage(i, smooth) {
    if (!cur) return;
    const n = cur.pages.length; // index n is the end card
    page = Math.max(0, Math.min(n, i));
    rd.classList.toggle('at-end', page === n);
    $('#rd-n').textContent = Math.min(page + 1, n);
    $$('button', thumbs).forEach((b, j) => b.toggleAttribute('aria-current', j === page));
    const tb = thumbs.children[page]; if (tb) thumbs.scrollTo({ left: tb.offsetLeft - (thumbs.clientWidth - tb.offsetWidth) / 2, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    $('.rd-nav.prev').disabled = page === 0; $('.rd-nav.next').disabled = page === n;
  }
  function go(i) { resetZoom(); const w = track.clientWidth; track.scrollTo({ left: i * w, behavior: reduce ? 'auto' : 'smooth' }); setPage(i, true); }
  track.addEventListener('scroll', () => { if (Z.s > 1) return; const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== page) setPage(i, true); }, { passive: true });

  // zoom: double-tap / double-click / pinch, pan while zoomed
  const curImg = () => track.children[page]?.querySelector('.pg-in');
  function applyZoom(anim) {
    const el = curImg(); if (!el) return;
    el.style.transition = anim && !reduce ? 'transform .25s cubic-bezier(.2,.8,.2,1)' : 'none';
    el.style.transform = Z.s === 1 ? '' : `translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;
    rd.classList.toggle('zoomed', Z.s > 1);
  }
  function clamp() { const el = curImg(); if (!el) return; const w = el.offsetWidth, h = el.offsetHeight; Z.x = Math.min(0, Math.max(w - w * Z.s, Z.x)); Z.y = Math.min(0, Math.max(h - h * Z.s, Z.y)); }
  function resetZoom() { if (Z.s === 1) return; Z.s = 1; Z.x = Z.y = 0; applyZoom(true); }
  function zoomAt(cx, cy, s) { const el = curImg(); if (!el) return; const r = el.getBoundingClientRect(), base = el.parentElement.getBoundingClientRect(); const px = cx - base.left - (el.offsetLeft), py = cy - base.top - (el.offsetTop); const ox = (px - Z.x) / Z.s, oy = (py - Z.y) / Z.s; Z.s = s; Z.x = px - ox * s; Z.y = py - oy * s; clamp(); applyZoom(true); }
  let lastTap = 0, pinch = null, pan = null;
  track.addEventListener('dblclick', e => { Z.s > 1 ? resetZoom() : zoomAt(e.clientX, e.clientY, 2.5); });
  track.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      const [a, b] = e.touches; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: Z.s, mx: (a.clientX + b.clientX) / 2, my: (a.clientY + b.clientY) / 2, x: Z.x, y: Z.y }; pan = null;
    } else if (e.touches.length === 1) {
      const t = e.touches[0], now = Date.now();
      if (now - lastTap < 280) { e.preventDefault(); Z.s > 1 ? resetZoom() : zoomAt(t.clientX, t.clientY, 2.5); lastTap = 0; return; }
      lastTap = now;
      if (Z.s > 1) pan = { x: t.clientX, y: t.clientY, zx: Z.x, zy: Z.y };
    }
  }, { passive: false });
  track.addEventListener('touchmove', e => {
    if (pinch && e.touches.length === 2) {
      e.preventDefault();
      const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const s = Math.min(4, Math.max(1, pinch.s * d / pinch.d)), el = curImg(), base = el.parentElement.getBoundingClientRect();
      const px = pinch.mx - base.left - el.offsetLeft, py = pinch.my - base.top - el.offsetTop;
      Z.x = px - (px - pinch.x) * (s / pinch.s); Z.y = py - (py - pinch.y) * (s / pinch.s); Z.s = s; clamp(); applyZoom(false);
    } else if (pan && e.touches.length === 1 && Z.s > 1) {
      e.preventDefault();
      const t = e.touches[0]; Z.x = pan.zx + t.clientX - pan.x; Z.y = pan.zy + t.clientY - pan.y; clamp(); applyZoom(false);
    }
  }, { passive: false });
  track.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = null; if (!e.touches.length) pan = null; if (Z.s < 1.05 && Z.s !== 1) resetZoom(); });
  // mouse drag on desktop: swipe pages like a finger (touch already scrolls natively)
  let dragged = false;
  track.addEventListener('mousedown', e => {
    if (Z.s > 1 || e.button !== 0 || e.target.closest('a,button')) return;
    e.preventDefault();
    const sx = e.clientX, sl = track.scrollLeft, t0 = Date.now(), from = page;
    dragged = false; track.style.scrollSnapType = 'none'; track.classList.add('dragging');
    const mv = ev => { const dx = ev.clientX - sx; if (Math.abs(dx) > 5) dragged = true; track.scrollLeft = sl - dx; };
    const up = ev => {
      removeEventListener('mousemove', mv); removeEventListener('mouseup', up);
      track.classList.remove('dragging');
      const dx = ev.clientX - sx, fast = Math.abs(dx) / Math.max(Date.now() - t0, 1) > .5;
      const to = Math.abs(dx) > track.clientWidth * .2 || (fast && Math.abs(dx) > 30) ? from - Math.sign(dx) : from;
      go(to);
      setTimeout(() => { track.style.scrollSnapType = ''; }, reduce ? 0 : 400);
    };
    addEventListener('mousemove', mv); addEventListener('mouseup', up);
  });
  // a drag that ends on a page should not also count as a click
  track.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  // mouse drag pan on desktop while zoomed
  track.addEventListener('mousedown', e => { if (Z.s <= 1) return; const sx = e.clientX, sy = e.clientY, zx = Z.x, zy = Z.y; const mv = ev => { Z.x = zx + ev.clientX - sx; Z.y = zy + ev.clientY - sy; clamp(); applyZoom(false); }; const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); });

  /* ---------- prayer text helpers ---------- */
  const prayerText = L => `[${C.site.name} · ${L.date} ${L.prayTitle}]\n\n` + L.prayers.map((p, i) => `${i + 1}. ${p.t}${p.d ? `\n   ${p.d}` : ''}`).join('\n\n') + `\n\n${location.origin}${letterPath(L.id)}?view=text`;

  /* ---------- toast / share / copy ---------- */
  let tt;
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); };
  const copy = async v => { try { await navigator.clipboard.writeText(v); } catch { const a = document.createElement('textarea'); a.value = v; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } };
  const share = async (data, fallbackToast) => { if (navigator.share) { try { await navigator.share(data); } catch {} } else { await copy(data.url ? `${data.text ? data.text + '\n' : ''}${data.url}` : data.text); toast(fallbackToast); } };
  const flash = b => { const u = $('use', b); if (!u) return; const o = u.getAttribute('href'); u.setAttribute('href', '#i-check'); setTimeout(() => u.setAttribute('href', o), 1500); };

  /* ---------- tabs / scroll-spy / dock ---------- */
  function jump(id) {
    const el = document.getElementById(id); if (!el) return;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - $('#topbar').offsetHeight + 1, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(history.state, '', '#' + id);
  }
  function spy() {
    const tabs = $('#tabs'), secs = C.nav.map(n => document.getElementById(n.id)).filter(Boolean);
    const io = new IntersectionObserver(() => {
      const hit = secs.filter(s => s.getBoundingClientRect().top < innerHeight * .42).pop(), id = hit ? hit.id : '';
      $$('a', tabs).forEach(a => a.toggleAttribute('aria-current', a.dataset.t === id));
      document.body.dataset.sec = id ? hit.dataset.theme : 'top';
      const a = $(`a[data-t="${id}"]`, tabs);
      const box = $('.tabs-in', tabs);
      if (a) box.scrollTo({ left: a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      else box.scrollTo({ left: 0 });
    }, { rootMargin: '-35% 0px -55% 0px' });
    secs.forEach(s => io.observe(s));
    const hero = $('.hero'), dock = $('#dock'), sup = $('#support') || $('.foot');
    const upd = () => {
      $('#topbar').classList.toggle('scrolled', scrollY > 8);
      const on = hero.getBoundingClientRect().bottom < 80 && sup.getBoundingClientRect().top > innerHeight * .6;
      dock.classList.toggle('on', on); dock.setAttribute('aria-hidden', String(!on)); dock.inert = !on;
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }
  function reveal() {
    if (reduce || !('IntersectionObserver' in window)) { $$('.reveal').forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(e => io.observe(e));
  }

  /* ---------- events ---------- */
  addEventListener('popstate', () => {
    if (sheetOpen) closeSheet(true);
    else if (readerOpen) closeReader(true);
    else if (history.state?.layer==='reader') openReader(location.pathname.split('/')[2],null,false);
    else if (history.state?.layer==='sheet' && Object.hasOwn(sheets,history.state.kind)) openSheet(history.state.kind,history.state.arg,false);
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-jump],[data-work],[data-sheet],[data-close],[data-fold],[data-copy],[data-share],[data-issue-share],[data-dept],[data-mode-toggle],[data-read],[data-rd-close],[data-rd-view],[data-rd-step],[data-rd-go],[data-rd-share],[data-rd-letter],[data-pcopy],[data-pshare]');
    if (!t || (t.matches('a[href]') && (e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0))) return;
    const d = t.dataset;
    if (d.jump) { e.preventDefault(); if (sheetOpen) closeSheet(); jump(d.jump); }
    else if (d.work != null) openSheet('work', +d.work);
    else if (d.sheet) openSheet(d.sheet);
    else if (t.hasAttribute('data-close')) closeSheet();
    else if (d.fold) {
      const el = document.getElementById(d.fold), open = el.dataset.open !== 'true';
      el.dataset.open = String(open); t.setAttribute('aria-expanded', String(open)); $('span', t).textContent = open ? C.ui.less : C.ui.readOn;
      if (!open) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    else if (d.copy) { await copy(d.copy); flash(t); toast(d.toast); }
    else if (t.hasAttribute('data-share')) share({title:C.site.name,text:isArchive?C.site.name+' · 편지함':C.site.share,url:location.origin+(isArchive?archivePath+location.search:'/')}, C.ui.copiedLink);
    else if (d.dept != null) { $$('[data-dept]', body).forEach(b => b.setAttribute('aria-selected', String(b === t))); $('#dept-pane', body).innerHTML = dept(+d.dept); }
    else if (t.hasAttribute('data-mode-toggle')) {
      const next = isDark() ? 'light' : 'dark'; document.documentElement.dataset.mode = next;
      try { localStorage.setItem('mode', next); } catch {} paintMode();
    }
    else if (d.read) {
      e.preventDefault(); openReader(d.read,d.view);
    }
    else if(d.issueShare) {const L=LS.find(x=>x.id===d.issueShare);share({title:C.site.name+' · '+L.title,text:L.date+' '+L.title,url:location.origin+letterPath(L.id)},C.ui.copiedLink);}
    else if (t.hasAttribute('data-rd-close')) closeReader();
    else if (d.rdView) { setView(d.rdView); if (d.rdView === 'paper') requestAnimationFrame(() => { track.scrollLeft = page * track.clientWidth; }); }
    else if (d.rdLetter) { e.preventDefault(); openReader(d.rdLetter, view); }
    else if (d.rdStep) go(page + +d.rdStep);
    else if (d.rdGo != null) go(+d.rdGo);
    else if (t.hasAttribute('data-rd-share')) share({ title: `${C.site.name} · ${cur.title}`, text: `${cur.date} ${cur.title}`, url: location.origin + letterPath(cur.id) }, C.ui.copiedLink);
    else if (d.pcopy) { const L = LS.find(x => x.id === d.pcopy); await copy(prayerText(L)); flash(t); toast(C.ui.copiedPray); }
    else if (d.pshare) { const L = LS.find(x => x.id === d.pshare); share({ title: `${C.site.name} · ${L.prayTitle}`, text: prayerText(L) }, C.ui.copiedPray); }
  });
  document.addEventListener('keydown', e => {
    if (readerOpen && !sheetOpen) {
      if (e.key==='Tab') {
        const focusable=$$('button:not([disabled]),a[href],summary,[tabindex="0"]',rd).filter(el=>el.offsetParent && !el.closest('[hidden],[inert]'));
        const first=focusable[0],last=focusable.at(-1);
        if (e.shiftKey && document.activeElement===first) {e.preventDefault();last?.focus();}
        else if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first?.focus();}
      } else if (e.target.closest?.('[data-rd-view]') && ['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();setView(view==='paper'?'text':'paper');$('.rd-seg [aria-selected="true"]').focus();
      } else if (e.key === 'Escape') { Z.s > 1 ? resetZoom() : closeReader(); }
      else if (view === 'paper' && e.key === 'ArrowRight') go(page + 1);
      else if (view === 'paper' && e.key === 'ArrowLeft') go(page - 1);
      return;
    }
    if (!sheetOpen) return;
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Tab') {
      const f = $$('a[href],button:not([disabled]),summary,iframe,[tabindex="0"]', $('.sheet', root)).filter(x => x.offsetParent);
      if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  addEventListener('resize', () => { if (readerOpen && view === 'paper') { resetZoom(); track.scrollLeft = page * track.clientWidth; } });

  document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('ld'); }, true);
  const markLoaded = () => $$('img.fade').forEach(i => { if (i.complete && i.naturalWidth) i.classList.add('ld'); });

  /* ---------- boot ---------- */
  Promise.all([fetch('/content.json').then(r => r.json()), fetch('/letters.json').then(r => r.json()).catch(() => [])]).then(([c, l]) => {
    C = c; LS = l;
    const q=new URLSearchParams(location.search), h=location.hash.slice(1);
    const lid=(route.match(/^\/letters\/([\d-]+)\/?$/)||[])[1] || q.get('letter');
    if (isArchive) {
      document.body.classList.add('archive-page');
      const home=$('.mark');home.href=LS.length?'/#letter':'/';home.setAttribute('aria-label',C.site.name+' 홈으로 돌아가기');
      home.innerHTML=ic('left')+'<b>홈으로</b>'; $('#tabs').hidden=true; $('#dock').hidden=true;
      $('#app').innerHTML=archive(); bindArchive();
    } else {
      $('#app').innerHTML = hero() + ministry() + ccc() + calling() + letter() + vine() + support() + footer();
      C.nav = C.nav.filter(n => document.getElementById(n.id));
      $('#tabs').innerHTML = `<div class="tabs-in">${C.nav.map(n => `<a href="#${n.id}" data-jump="${n.id}" data-t="${n.id}">${esc(n.id==='support'?supportLabel():n.label)}</a>`).join('')}</div>`;
      dock();
      const focus = C.site.photo?.focusY;
      if (Number.isFinite(focus) && $('.hero-photo img')) $('.hero-photo img').style.objectPosition = '50% ' + Math.max(0, Math.min(100, focus)) + '%';
      spy(); reveal();
    }
    $('#app').removeAttribute('aria-busy');paintMode();markLoaded();
    $$('button[aria-label],a[aria-label]').forEach(el=>{if(!el.title)el.title=el.getAttribute('aria-label')});
    if (lid && LS.some(x=>x.id===lid)) {
      const linked=LS.find(x=>x.id===lid);
      const kindParam=linked.kind===defaultKind()||LS.every(x=>x.kind===linked.kind)?'':'?kind='+encodeURIComponent(linked.kind);
      history.replaceState(null,'', isArchive?archivePath+kindParam:'/#letter');
      requestAnimationFrame(()=>{if(!isArchive) jump('letter');openReader(lid,q.get('view'));});
    } else if (h && document.getElementById(h)) requestAnimationFrame(()=>jump(h));

    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
})();
