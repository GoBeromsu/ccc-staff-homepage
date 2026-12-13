/* CCC staff homepage template. Text: content/profile.json + content/ccc.json. Letters: letters/<date>/. See AGENTS.md. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Keep the letter before a (parenthesis), the parenthesis and the particle after it together: "운동(SLM)에" never splits.
  // Only one letter is wrapped, so a long word can still move as a whole (keep-all) instead of leaving a short first line. Text is unchanged.
  const nb = html => String(html).replace(/([^\s<>()]?\((?:[^\s<>()]|<[^>]*>)+\)[^\s<>]*)|(<[^>]*>)/g, (m, w, tag) => tag || `<span class="nw">${w}</span>`);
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
    // The small official logo is already compressed. Serve the original aspect ratio at every DPR.
    if (src === '/img/brand/ccc-logo.webp') return `<img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async">`;
    const ws = [...new Set([1, 2, 3].map(k => VW.find(v => v >= w * k) || VW.at(-1)).map(v => Math.min(v, VW.filter(x => x <= d[0]).at(-1) || VW[0])))];
    return `<img${cls ? ` class="${cls}"` : ''} src="${opt(src, ws.at(-1), 90)}"${OPT ? ` srcset="${ws.map(v => `${opt(src, v, 90)} ${v}w`).join(', ')}" sizes="${w}px"` : ''} alt="${esc(alt)}" width="${w}" height="${h}" decoding="async">`;
  };
  // Only shared CCC artwork uses the image service. Never rewrite the staff member's own files.
  const sharedArt = u => OPT && /^\/?(?:img|letters)\//.test(u) && !/\.svg$/i.test(u);
  const abs = u => /^(https?:)?\/\//.test(u) ? u : '/' + u.replace(/^\//, '');
  // Letter pages: read a resized copy, zoom swaps in the untouched original file.
  const PW = [640, 960, 1280, 1920];
  const pageImg = (p, ow) => {
    if (!sharedArt(p)) return `src="${esc(p)}"`;
    // up to the first size that covers the original: a light AVIF/WebP copy even on 3x phones, never 1920 for a small scan
    const top = PW.find(x => x >= (ow || 1280)) || PW.at(-1), ws = PW.filter(x => x <= top);
    return `src="${esc(opt(abs(p), ws.at(-1), 85))}" srcset="${ws.map(x => `${esc(opt(abs(p), x, 85))} ${x}w`).join(', ')}" sizes="(min-width:860px) 900px, 100vw" data-full="${esc(p)}"`;
  };
  const pic = (u, { ws = [480, 960], sizes = '100vw', alt = '', cls = '', eager = false, w = '', h = '' } = {}) =>
    `<img class="fade ${cls}" src="${esc(sharedArt(u) ? opt(abs(u), ws[0]) : abs(u))}"${sharedArt(u) ? ` srcset="${ws.map(x => `${opt(abs(u), x)} ${x}w`).join(', ')}" sizes="${sizes}"` : ''} alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

  function directContacts(compact=false) {
    const {phone,email,links=[]}=C.site;
    const link=(href,icon,label,external=false)=>'<a class="'+(compact?'dock-ic':'contact-value')+'" href="'+esc(href)+'" '+(external?ext:'')+' aria-label="'+esc(label)+'">'+ic(icon)+(compact?'':'<span>'+esc(label)+'</span>')+'</a>';
    return [phone && link('tel:'+tel(phone),'phone',phone),email && link('mailto:'+email,'mail',email),...links.map(l=>{
      const handle=l.type==='instagram' && l.url.match(/instagram\.com\/([\w.]+)/i)?.[1];
      // Accounts (Instagram, YouTube...) are icons everywhere; only phone and email show their values.
      return `<a class="${compact?'dock-ic':'ibtn ring'}" href="${esc(l.url)}" ${ext} aria-label="${esc(handle?'@'+handle:l.label||l.type)}">${ic(LINK_IC[l.type]||'globe')}</a>`;
    })].filter(Boolean).join('');
  }
  // CCC > ministry department (SLM, P2C, GSM, VLM...) > team. Every staff site states its place the same way.
  const orgPath = () => C.org ? [C.org.group||'한국대학생선교회(CCC)', C.org.dept||C.org.team].filter(Boolean).join(' · ') : C.site.role.replace(C.site.name+' 간사 · ','');
  const hero = () => `
  <section class="hero${C.site.photo?.src ? (C.site.photo.fit==='contain'?' uncropped':'') : ' text-only'}"${C.site.photo?.src?` style="--ratio:${((Number(C.site.photo.width)||4)/(Number(C.site.photo.height)||5)).toFixed(4)}${C.site.photo.heroHeight?`;--hero-max:${Number(C.site.photo.heroHeight)}px`:''}"`:''} id="top" aria-label="소개">
    ${C.site.photo?.src ? `<figure class="hero-photo${C.site.photo.focus?' has-focus':''}" style="${C.site.photo.focus?`--focus:${esc(C.site.photo.focus)};--focus-m:${esc(C.site.photo.focusMobile||C.site.photo.focus)};`:''}--portrait-limit:${Math.floor(C.site.photo.width/2)}px;--portrait:${Number(C.site.photo.width)||4}/${Number(C.site.photo.height)||5};--ratio:${((Number(C.site.photo.width)||4)/(Number(C.site.photo.height)||5)).toFixed(4)}${C.site.photo.heroHeight?`;--hero-max:${Number(C.site.photo.heroHeight)}px`:''}">
      ${pic('/' + C.site.photo.src, { ws: [640, 960, 1280], sizes: '(min-width:860px) 520px, 100vw', alt: C.site.photo.alt, eager: true, w: C.site.photo.width, h: C.site.photo.height })}
      ${C.ministry?.logo ? `<figcaption>${C.ministry.logo ? fixed(C.ministry.logo, 14, C.ministry.name) : `<b>${esc(C.ministry.name)}</b>`}</figcaption>` : ''}
    </figure>` : ''}
    <div class="hero-text">
      <p class="hero-role">${esc(orgPath())}</p>${C.org?.status?`<p class="hero-status">${esc(C.org.status)}</p>`:''}
      <h1 class="hero-name">${esc(C.site.name)}</h1>
      ${C.site.tagline ? `<p class="hero-tag"><span>${nb(esc(C.site.tagline))}</span></p>` : ''}
    </div>
  </section>`;

  // One frame per album: the median photo ratio, so whole photos fit with little empty space.
  const frame = list => { const r=list.map(u=>(C.dims||{})[String(u).replace(/^\//,'')]).filter(Boolean).map(([w,h])=>w/h).sort((x,y)=>x-y); return r.length ? r[r.length>>1].toFixed(3) : '1.333'; };
  const workCard = (w, i) => `<li class="work reveal" style="--d:${i * 40}ms">
    <button type="button" class="work-btn" data-work="${i}" aria-haspopup="dialog">
      <span class="work-cover">${pic('/' + w.photos[0], { alt:w.t, ws: [400, 640, 960], sizes: '(min-width:860px) 340px, 50vw', eager: i < 2 })}
        </span>
      <span class="work-txt"><b>${esc(w.t)}</b>${w.d ? `<span>${esc(w.d)}</span>` : ''}</span>
    </button></li>`;

  const ministry = () => { const s = C.ministry; if (!s) return ''; return `
  <section class="sec sec-ministry" id="ministry" data-theme="ministry">
    <div class="wrap">
      <header class="sec-head ministry-head">
        <h2 class="logo-title">${s.logo ? fixed(s.logo, 40, s.name) : `<span class="ministry-name">${esc(s.name)}</span>`}</h2>
        <div class="social">${linkBtns(s.links)}</div>
      </header>
      ${s.lead ? `<p class="sec-lead reveal">${nb(esc(s.lead))}</p>` : ''}
      ${s.note ? `<p class="note reveal">${nb(s.note)}</p>` : ''}
      ${s.book?.length?`<div class="album-actions"><button type="button" class="btn btn-me" data-sheet="intro">사역 소개서</button></div>`:''}
      ${s.works?.length && s.worksTitle ? `<h3 class="h3">${esc(s.worksTitle)}</h3>`:''}
      <ul class="works" role="list" style="--frame:${frame((s.works||[]).map(w=>w.photos[0]))}">${(s.works||[]).map(workCard).join('')}</ul>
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
    if (!k?.body) return '';
    // Hide later paragraphs with CSS only. Never reconstruct or re-order the testimony.
    // Collapse only when the testimony is long on this screen; the text itself is never changed.
    return `<section class="sec sec-calling" id="calling" data-theme="me"><div class="wrap narrow">
      ${head('calling')}
      ${k.lead ? `<p class="sec-lead reveal">${nb(esc(k.lead))}</p>` : ''}
      ${k.motto ? `<figure class="motto reveal"><blockquote>${esc(k.motto)}</blockquote>${k.mottoLabel ? `<figcaption>${esc(k.mottoLabel)}</figcaption>` : ''}</figure>` : ''}
      <div class="prose fold" id="calling-body" data-open="true">${k.body}</div>
      <button type="button" class="readon" hidden data-fold="calling-body" aria-controls="calling-body" aria-expanded="false" aria-label="부르심 전체 펼치기">${ic('down')}</button>
      ${k.verseRef ? `<figure class="verse reveal">${k.verse?`<blockquote>${esc(k.verse)}</blockquote>`:''}<figcaption>부르심 말씀 · ${esc(k.verseRef)}</figcaption></figure>`:''}
      ${k.body2 ? `<div class="prose reveal">${k.body2}</div>`:''}
    </div></section>`;
  };

  const prayerList = (L, open = false) => `
    <ol class="prayers" role="list">${L.prayers.map((p, i) => !p.d ? `<li class="prayer-line"><span class="pn">${i + 1}</span><span class="pt">${esc(p.t)}</span></li>` : `<li><details${open ? ' open' : ''}><summary><span class="pn">${i + 1}</span><span class="pt">${esc(p.t)}</span>${ic('plus', 'i pm')}</summary>${p.d ? `<p>${esc(p.d)}</p>` : ''}</details></li>`).join('')}</ol>`;
  const prayerTools = id => `<div class="pray-tools">
      <button type="button" class="ibtn ring" data-pcopy="${id}" aria-label="기도제목 복사">${ic('copy')}</button></div>`;

  const archivePath = '/letters/';
  const route = location.pathname.replace(/\/index\.html$/, '/');
  const isArchive = /^\/letters(?:\/|$)/.test(route);
  const hasContact = () => !!(C.site.email || C.site.phone || C.site.links?.length);
  const inquiry = () => hasContact() && (C.support?.mode === 'inquiry' || C.support?.inquiry);
  const action = (icon,label,attrs) => `<button type="button" class="ibtn" ${attrs} aria-label="${esc(label)}" title="${esc(label)}">${ic(icon)}</button>`;
  // Keep the complete publication title in the source and sharing metadata.
  function shortTitle(x) {
    const prefix=C.site.name+' 간사의 ';
    return x.title.startsWith(prefix) ? x.title.slice(prefix.length) : x.title;
  }
  const item = x => {
    return `<li id="issue-${x.id}" class="lt-item${x.id === LS[0].id ? ' is-latest' : ''}">
      <div class="lt-date"><span>${esc(x.date)}</span>${x.id === LS[0].id ? `<span class="lt-new">${esc(C.ui.letterNew)}</span>` : ''}
      </div>
      <a href="/letters/${x.id}/" class="lt-card" data-read="${x.id}" aria-haspopup="dialog" aria-label="${esc(x.date)} ${esc(shortTitle(x))}">
        <span class="lt-cover${x.ratio > 1 ? ' wide' : ''}" style="--ratio:${x.ratio}">${x.pages.length ? `<img src="${esc(OPT ? opt(x.pages[0], 320) : x.pages[0])}" loading="lazy" decoding="async" alt="">` : ic('text')}</span>
        <span class="lt-body"><b class="lt-title">${esc(shortTitle(x))}</b>
        </span>${ic('chev','i lt-go')}
      </a></li>`;
  };
  // One list determines ordering and navigation. Only the home preview is limited.
  const issueList = issues => '<ol class="letters" role="list">'+issues.map(item).join('')+'</ol>';
  const archiveShare = () => share({title:C.site.name+' · 기도편지',url:location.origin+archivePath},C.ui.copiedLink);
  const letter = () => `<section class="sec sec-letter" id="letter" aria-labelledby="letters-heading" data-theme="me">
    <div class="wrap narrow">
      <header class="sec-head"><h2 class="sec-title" id="letters-heading">기도편지</h2></header>
      ${LS.length ? issueList(LS.slice(0,3)) : '<p class="empty-archive">아직 공개된 기도편지가 없습니다.</p>'}
      <div class="mailbox-row">
        <a class="all-letters" href="/letters/">${ic('pages')}<b>편지함</b>${ic('chev')}</a>
      </div>
    </div>
  </section>`;
  function archive() {
    return `<div class="wrap narrow archive" id="letter" data-theme="me">
      <div class="archive-header">
        <div><p class="archive-sender">${esc(C.site.name)}</p>
          <div class="archive-title"><h1>기도편지</h1></div>
        </div>
        <span class="postmark" aria-hidden="true"><svg viewBox="0 0 112 72"><path d="M4 26q11 -7 22 0t22 0t22 0 M4 35q11 -7 22 0t22 0t22 0 M4 44q11 -7 22 0t22 0t22 0"/></svg>
        <span class="stamp"><img src="/icon.svg" width="32" height="32" alt=""></span></span>
      </div>
      ${LS.length ? issueList(LS) : '<p class="empty-archive">아직 공개된 기도편지가 없습니다.</p>'}
    </div>`;
  }

  const vine = () => { const v = C.vine; if (!v) return ''; return `
  <section class="sec sec-vine" id="vine" data-theme="me">
    <div class="wrap narrow">
      ${head('vine')}
      <p class="sec-lead reveal">${nb(esc(v.lead))}</p>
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
      ${s.lead ? `<p class="sec-lead reveal">${nb(esc(s.lead))}</p>`:''}
      ${s.intro && detailed ? `<div class="prose reveal">${s.intro}</div>`:''}
      ${s.plan ? `<article class="fund-plan"><b>${esc(s.plan.period)}</b><p>${esc(s.plan.text)}</p></article>`:''}
      ${inquiry() ? `<div class="direct-contacts">${directContacts()}</div>`:''}
      ${detailed ? `<div class="ways">
        ${s.regText ? way(s.regTitle||'정기후원',`<div class="prose">${telLinks(s.regText)}</div>`):''}
        ${s.online ? (()=>{
          const apply = `<a class="cms-apply" href="${esc(s.online)}" ${ext}>${esc(s.onlineText||'온라인 신청')}${ic('out','i sm')}</a>`;
          const body = (s.cms||'').replace('<a href="https://cs.kccc.org" target="_blank" rel="noopener">cs.kccc.org</a>로 들어가셔서 ', '');
          const first = /^<p>(<b>.*?<\/b>)<br>/;
          const steps = first.test(body) ? body.replace(first, (_,heading)=>`<p><span class="cms-first">${heading}${apply}</span>`) : apply + body;
          return way(s.cmsTitle||'온라인 후원',`<div class="prose cms">${steps}</div>`);
        })():''}
        ${s.acct ? way(s.lumpTitle||'일시불 후원',`${s.lumpText ? `<p class="prose-p">${esc(s.lumpText)}</p>` : ''}<div class="acct"><span><small>${esc(s.bank)}</small><b>${esc(s.bank.startsWith('우리은행') ? s.acct.replace(/^(\d{4})(\d{6})(\d{4})$/,'$1-$2-$3') : s.acct)}</b></span><button type="button" class="ibtn solid" data-copy="${esc(s.acct)}" data-toast="${esc(C.ui.copiedAcct)}" aria-label="${esc(C.ui.supCopy)}">${ic('copy')}</button></div>`):''}
      </div>`:''}
    </div></section>`;
  };
  function supportLabel() {
    return C.support?.mode==='inquiry'?'후원 문의':C.support?.mode==='plan'?'후원 계획':'후원 안내';
  }
  function dock() {
    const d=$('#dock');
    const contact=directContacts(true);
    const middle=C.vine?.formUrl ? `<button class="dock-pill" type="button" data-sheet="pray" aria-label="기도제목 남기기">${ic('pen')}<span>기도제목</span></button>` : `<a class="dock-pill" href="#letter" data-jump="letter" aria-label="기도편지">${ic('pages')}<span>기도편지</span></a>`;
    // Financial information stays in its own section, not a persistent call to action.
    d.innerHTML=contact+middle;
    if(!d.childElementCount) d.hidden=true;
  }

  const footer = () => {
    const {repo,maker,makerUrl}=C.site;
    return `<footer class="foot"><div class="wrap">
      <div class="foot-top"><a class="foot-brand" href="#top"><img src="/icon.svg" width="30" height="30" alt=""><span><b>${esc(C.site.name)}</b></span></a></div>
      ${(C.guide.footer||[]).length ? `<div class="foot-prompts" aria-label="${esc(C.guide.footerTitle||'')}">${C.guide.footerTitle ? `<p class="foot-pt">${esc(C.guide.footerTitle)}</p>` : ''}<ul>${C.guide.footer.map(p => { const t = (C.guide[p.key]||'').replace('{repo}', repo||''); return t ? `<li><span><b>${esc(p.label)}</b><code>${esc(t)}</code></span><button type="button" class="ibtn" data-copy="${esc(t)}" data-toast="${esc(C.ui.copiedPrompt)}" aria-label="${esc(p.label)} 문장 복사">${ic('copy')}</button></li>` : ''; }).join('')}</ul></div>` : ''}
      <div class="foot-bottom">
        ${maker ? `<span>제작 <a href="${esc(makerUrl)}" ${ext}>${esc(maker)}</a></span>`:''}
        <div class="community-links">
          <a class="ibtn" href="mailto:${esc(C.guide.help)}?subject=${encodeURIComponent('CCC 간사 홈페이지 템플릿 문의')}" title="간사 템플릿 문의" aria-label="간사 템플릿 문의 메일">${ic('mail')}</a>
          <a class="ibtn" href="${esc(repo)}/blob/main/CONTRIBUTING.md" ${ext} title="기여 안내" aria-label="GitHub 기여 안내">${ic('gh')}</a>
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
    work(i) {
      const w = C.ministry.works[i], plain = (w.detail||'').replace(/<[^>]+>/g, '').trim();
      return { title: w.t, theme: 'ministry', html: `
        ${w.photos.length ? gallery(w.photos.map(p => '/' + p), w.t) : ''}
        ${plain === w.d ? '' : `<p class="sheet-lead">${esc(w.d)}</p>`}
        <div class="prose">${w.detail||''}</div>
        ${w.videos?.length ? `<div class="stack">${w.videos.map(v => `<a class="link-row" href="${esc(v.url)}" ${ext}>${ic(/instagram\.com/.test(v.url)?LINK_IC.instagram:'play')}<span>${esc(v.t)}</span>${ic('out', 'i sm')}</a>`).join('')}</div>` : ''}` };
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

  function renderText(L) {
    return `<article class="rd-article">
      <p class="rd-date">${esc(L.date)}</p><h2 class="rd-h">${esc(shortTitle(L))}</h2>
      <div class="prose letter-prose">${L.intro}</div>
      ${L.figs.length ? `<ul class="figs" role="list">${L.figs.map(f => `<li><b>${esc(f.v)}</b><span>${esc(f.l)}</span></li>`).join('')}</ul>` : ''}
      <div class="prose letter-prose">${L.body}</div>
      ${L.prayers.length ? `<div class="row-head tight"><h3 class="h3">${esc(L.prayTitle)}</h3>${prayerTools(L.id)}</div>${L.prayLead ? `<div class="prose letter-prose">${L.prayLead}</div>` : ''}${prayerList(L, true)}` : ''}
      ${letterNav(L)}
    </article>`;
  }
  const letterPath = id => `/letters/${encodeURIComponent(id)}/`;
  /* other letters: LS is newest first, so "newer" is the one before, "older" the one after */
  const near = L => {
    const list=LS;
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
      <p class="rd-end-k">${esc(L.date)}</p>
      ${older ? `<a class="rd-end-card" href="${letterPath(older.id)}" data-rd-letter="${esc(older.id)}" aria-label="이전 편지 보기: ${esc(older.title)}">
          ${older.pages[0] ? `<span class="rd-end-cover" style="aspect-ratio:${older.ratio}"><img src="${esc(sharedArt(older.pages[0]) ? opt(abs(older.pages[0]), 320) : older.pages[0])}" alt="" loading="lazy" decoding="async" draggable="false"></span>` : ''}
          <small>이전 편지 · ${esc(older.date)}</small><b>${esc(shortTitle(older))}</b></a>
        <a class="rd-end-btn" href="${letterPath(older.id)}" data-rd-letter="${esc(older.id)}">이전 편지${ic('chev')}</a>`
      : `<button type="button" class="rd-end-btn quiet" data-rd-close>닫기</button>`}
    </div></div>`;
  }
  function openReader(id, v, push = true) {
    const L = LS.find(x => x.id === id); if (!L) return;
    const switching = readerOpen;
    cur = L; page = 0; resetZoom();
    view = v || (L.pages.length ? (localStorage.getItem('rdView') || 'paper') : 'text');
    if (!L.pages.length) view = 'text'; else if (!L.hasText || view !== 'text') view = 'paper';
    document.title=L.title.includes(C.site.name) ? L.title : L.title+' · '+C.site.name;
    $('#reader-title').textContent = shortTitle(L);
    $('#reader-date').textContent = L.date;
    track.innerHTML = L.pages.map((p, i) => `<div class="pg" data-i="${i}"><div class="pg-in"><img ${pageImg(p, (L.widths || [])[i])} alt="${esc(L.date)} ${esc(L.kind)} ${i + 1}쪽" decoding="async" ${i ? (i > 1 ? 'loading="lazy"' : '') : 'fetchpriority="high"'} draggable="false"></div></div>`).join('') + (L.pages.length ? endCard(L) : '');
    thumbs.innerHTML = L.pages.map((p, i) => `<button type="button" data-rd-go="${i}" aria-label="${i + 1}쪽"><img src="${esc(sharedArt(p) ? opt(abs(p), 160) : p)}" alt="" loading="lazy" decoding="async"></button>`).join('');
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
    document.title = C.site.name+' · '+(isArchive?'기도편지':C.site.role);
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
    // zoomed in: swap the resized copy for the original file once, so small print stays sharp
    if (Z.s > 1) { const im = el.querySelector('img[data-full]'); if (im) { im.removeAttribute('srcset'); im.src = im.dataset.full; im.removeAttribute('data-full'); } }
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
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); return true; } catch {}
    const field = document.createElement('textarea');
    field.value=value; field.readOnly=true; field.style.cssText='position:fixed;opacity:0';
    const focused=document.activeElement;
    document.body.append(field); field.select();
    try { if (document.execCommand('copy')) return true; } catch {}
    finally { field.remove(); focused?.focus({preventScroll:true}); }
    window.prompt('직접 복사해 주세요', value);
    return false;
  }
  async function share(data, fallbackToast) {
    if (navigator.share) {
      try { await navigator.share(data); return; }
      catch (error) { if (error.name==='AbortError') return; }
    }
    if (await copy(data.url || data.text)) toast(fallbackToast);
  }
  const flash = b => { const u = $('use', b); if (!u) return; const o = u.getAttribute('href'); u.setAttribute('href', '#i-check'); setTimeout(() => u.setAttribute('href', o), 1500); };

  /* ---------- tabs / scroll-spy / dock ---------- */
  function jump(id) {
    const el = document.getElementById(id); if (!el) return;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - $('#topbar').offsetHeight + 1, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(history.state, '', '#' + id);
  }
  // A compact reading rail: one tab stop, one tick per section or letter.
  function messageRail(entries) {
    if (entries.length < 2) return;
    const rail=document.createElement('nav');
    rail.className='message-rail';
    rail.setAttribute('aria-label',isArchive?'기도편지 바로 이동':'섹션 바로 이동');
    rail.innerHTML='<div class="rail-ticks"></div><div class="rail-preview" aria-hidden="true" hidden></div><div class="rail-list" hidden></div>';
    $('#main').after(rail);
    const ticks=$('.rail-ticks',rail), hint=$('.rail-preview',rail), list=$('.rail-list',rail);
    let current=0, active=0, timer, cap=20;
    const count=entries.length, last=count-1;
    const name=i=>[entries[i].label,entries[i].detail].filter(Boolean).join(' · ');
    const tick=entries.map((e,i)=>{
      const a=document.createElement('a');
      a.href='#'+e.el.id; a.className='rail-tick'; a.dataset.index=i;
      a.setAttribute('aria-label',name(i)); a.innerHTML='<span></span>'; ticks.append(a); return a;
    });
    function paint() {
      // Sample large archives evenly, retaining endpoints, the current position and keyboard focus.
      const keep=new Set([0,last,current,active]);
      if (cap<count) {
        const gaps=cap-keep.size+1;
        for (let k=1;k<gaps;k++) keep.add(Math.round(last*k/gaps));
        for (let k=1;keep.size<cap && k<last;k++) keep.add(k);
      }
      tick.forEach((a,i)=>{
        a.hidden=count>cap && !keep.has(i); a.tabIndex=i===active?0:-1;
        if (i===current) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
        if (count>cap) a.setAttribute('aria-keyshortcuts','Alt+ArrowDown'); else a.removeAttribute('aria-keyshortcuts');
      });
    }
    function hide() { hint.hidden=true; list.hidden=true; }
    function sync() {
      const edge=Math.max($('#topbar').offsetHeight+1,innerHeight*.36);
      let i=entries.findLastIndex(x=>x.el.getBoundingClientRect().top<=edge);
      if (scrollY>0 && scrollY+innerHeight>=document.documentElement.scrollHeight-2) i=last;
      current=Math.max(0,i);
      if (!rail.contains(document.activeElement)) active=current;
      paint();
    }
    function resize() {
      cap=Math.min(20, Math.max(4,Math.floor((innerHeight-168)/18)));
      rail.hidden=document.documentElement.scrollHeight<=innerHeight+1;
      hide(); sync();
    }
    function showList(i,focus) {
      hint.hidden=true;
      if (!list.childElementCount) list.innerHTML=entries.map((e,j)=>`<a href="#${e.el.id}" data-index="${j}" tabindex="-1">${esc(name(j))}</a>`).join('');
      list.hidden=false;
      const row=list.children[i];
      for (const x of list.children) x.classList.toggle('on',x===row);
      list.scrollTop=row.offsetTop-(list.clientHeight-row.clientHeight)/2;
      if (focus) row.focus({preventScroll:true});
    }
    function preview(i) {
      if (count>cap) { showList(i,false); return; }
      hint.textContent=name(i);hint.hidden=false;
      hint.style.top=(tick[i].offsetTop+tick[i].offsetHeight/2)+'px';
    }
    ticks.addEventListener('pointerover',e=>{
      const a=e.target.closest('a'); if (a && e.pointerType!=='touch') preview(+a.dataset.index);
    });
    ticks.addEventListener('focusin',e=>{ if(e.target.matches(':focus-visible'))preview(+e.target.dataset.index); });
    rail.addEventListener('pointerleave',()=>{if(!rail.matches(':focus-within'))hide();});
    rail.addEventListener('focusout',e=>{if(!rail.contains(e.relatedTarget)){hide();active=current;paint();}});
    rail.addEventListener('keydown',e=>{
      const inList=list.contains(e.target), i=+e.target.dataset.index;
      if (e.key==='Escape'||(inList && e.key==='Tab')) {
        e.preventDefault();tick[active].focus({preventScroll:true});hide();return;
      }
      if (!inList && e.altKey && e.key==='ArrowDown' && count>cap) {e.preventDefault();showList(i,true);return;}
      const next=({ArrowUp:i-1,ArrowDown:i+1,Home:0,End:last})[e.key];
      if(next===undefined)return;
      e.preventDefault(); const j=Math.min(last,Math.max(0,next));
      if (inList) showList(j,true);
      else {active=j;paint();tick[j].focus({preventScroll:true});}
    });
    rail.addEventListener('click',e=>{
      const a=e.target.closest('a'); if(!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
      e.preventDefault(); const i=+a.dataset.index;
      active=i;paint();
      if (list.contains(a)) tick[i].focus({preventScroll:true});
      hide();jump(entries[i].el.id);
    });
    addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(sync,120);},{passive:true});
    addEventListener('resize',resize,{passive:true});
    new ResizeObserver(resize).observe($('#app'));resize();
  }

  // The reading rail complements the section tabs at every width.
  function sectionTabs() {
    const available={ministry:C.ministry,ccc:C.ccc,calling:C.calling?.body,letter:true,vine:C.vine,support:C.support};
    C.nav = C.nav.filter(n => isArchive ? !!available[n.id] : !!document.getElementById(n.id));
    const tabs=$('#tabs');
    tabs.innerHTML='<div class="tabs-in">'+C.nav.map(({id,label})=>{
      const attrs = isArchive
        ? (id==='letter' ? 'href="/letters/" aria-current="page"' : 'href="/#'+id+'"')
        : 'href="#'+id+'" data-jump="'+id+'"';
      return '<a '+attrs+' data-t="'+id+'">'+esc(id==='support'?supportLabel():label)+'</a>';
    }).join('')+'</div>';
    $('[aria-current]',tabs)?.scrollIntoView({inline:'center',block:'nearest',behavior:'instant'});
  }
  // Long testimony starts folded with a soft edge and opens smoothly.
  const foldLimit = () => Math.max(260, Math.round(innerHeight * (innerWidth < 640 ? .55 : .5)));
  function fitFold() {
    const el=$('#calling-body'), btn=$('[data-fold="calling-body"]'); if(!el||!btn) return;
    if (el.dataset.open==='true' && !btn.hidden) return;
    el.style.maxHeight='none';
    const long=el.scrollHeight > foldLimit()*1.25;
    btn.hidden=!long; el.classList.toggle('is-long',long);
    el.dataset.open=String(!long); btn.setAttribute('aria-expanded',String(!long));
    el.style.maxHeight=long ? foldLimit()+'px' : 'none';
  }
  function toggleFold(el, btn) {
    const open = el.dataset.open !== 'true', from = el.getBoundingClientRect().height;
    el.dataset.open=String(open); btn.setAttribute('aria-expanded',String(open)); btn.setAttribute('aria-label',open?'부르심 접기':'부르심 전체 펼치기');
    const to = open ? el.scrollHeight : foldLimit();
    el.style.maxHeight=from+'px';
    if (reduce) { el.style.maxHeight=open?'none':to+'px'; }
    else requestAnimationFrame(()=>{ el.style.maxHeight=to+'px'; });
    if (open && !reduce) el.addEventListener('transitionend',()=>{ if(el.dataset.open==='true') el.style.maxHeight='none'; },{once:true});
    if (!open && el.getBoundingClientRect().top < $('#topbar').offsetHeight) el.scrollIntoView({ behavior: reduce?'instant':'smooth', block: 'start' });
  }
  addEventListener('resize',()=>requestAnimationFrame(fitFold));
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
    const albums=[...document.querySelectorAll('.works')];
    const upd = () => {
      $('#topbar').classList.toggle('scrolled', scrollY > 8);
      const link=$('#letter').getBoundingClientRect();
      const coversPhotos=albums.some(g=>{const r=g.getBoundingClientRect();return r.top < innerHeight-40 && r.bottom > innerHeight-110;});
      const on = !coversPhotos && hero.getBoundingClientRect().bottom < 80 && sup.getBoundingClientRect().top > innerHeight * .6 && (link.bottom < 0 || link.top > innerHeight);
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
    else if (d.fold) toggleFold(document.getElementById(d.fold), t);
    else if (d.copy) { if (await copy(d.copy)) { flash(t); toast(d.toast); } }
    else if (t.hasAttribute('data-share') && isArchive) archiveShare();
    else if (t.hasAttribute('data-share')) share({title:C.site.name,text:C.site.share,url:location.origin+'/'}, C.ui.copiedLink);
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
    else if (d.pcopy) { const L = LS.find(x => x.id === d.pcopy); if (await copy(prayerText(L))) { flash(t); toast(C.ui.copiedPray); } }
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
    C = c;
    // Defensive filtering also protects a new app shell against an old cached index.
    LS = l.filter(x=>x.kind==='기도편지').sort((a,b)=>b.id.localeCompare(a.id));
    const q=new URLSearchParams(location.search), h=location.hash.slice(1);
    const lid=(route.match(/^\/letters\/([\d-]+)\/?$/)||[])[1] || q.get('letter');
    if (isArchive) {
      document.body.classList.add('archive-page');
      const home=$('.mark');home.href='/';home.setAttribute('aria-label',C.site.name+' 홈'); sectionTabs(); $('#dock').hidden=true;
      const shareButton=$('[data-share]');
      shareButton.setAttribute('aria-label','편지함 공유');
      shareButton.before(document.createRange().createContextualFragment(action('copy','편지함 링크 복사',`data-copy="${location.origin}${archivePath}" data-toast="${esc(C.ui.copiedLink)}"`)));
      $('#app').innerHTML=archive();
      messageRail(LS.map(x=>({el:document.getElementById('issue-'+x.id),label:x.date,detail:x.title})));
      if (!lid && q.has('kind')) history.replaceState(null,'',archivePath);
    } else {
      $('#app').innerHTML = hero() + ministry() + ccc() + calling() + letter() + vine() + support() + footer();
      sectionTabs();
      dock();
      const focus = C.site.photo?.focusY;
      if (Number.isFinite(focus) && $('.hero-photo img')) $('.hero-photo img').style.objectPosition = '50% ' + Math.max(0, Math.min(100, focus)) + '%';
      messageRail([{el:$('#top'),label:C.site.name},...C.nav.map(n=>({
        el:document.getElementById(n.id),label:n.id==='support'?supportLabel():n.label
      }))]);
      fitFold(); document.fonts?.ready.then(fitFold); spy(); reveal();
    }
    $('#app').removeAttribute('aria-busy');paintMode();markLoaded();
    $$('button[aria-label],a[aria-label]').forEach(el=>{if(!el.title && !el.hasAttribute('data-fold'))el.title=el.getAttribute('aria-label')});
    if (lid && LS.some(x=>x.id===lid)) {
      if(!isArchive) { location.replace(letterPath(lid)+(q.get('view')==='text'?'?view=text':'')); return; }
      history.replaceState(null,'',archivePath);
      requestAnimationFrame(()=>openReader(lid,q.get('view')));
    } else if (h && document.getElementById(h)) requestAnimationFrame(()=>jump(h));

    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
})();
