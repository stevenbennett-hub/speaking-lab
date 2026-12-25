// Shared preview header. Keep the native language and theme handlers, including
// their per-page redraw and storage logic. Leave embedded lessons alone.
(() => {
  if (window !== window.top || new URLSearchParams(location.search).has('lesson')) return;
  const page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const shell = page === 'index';
  const sections = [
    ['m1beta','My Modules','Mis módulos'],['my-speeches','My Speeches','Mis discursos'],['today','Today’s Learning','El aprendizaje de hoy'],
    ['calendar','Calendar','Calendario'],['progress','My Progress','Mi progreso'],
    ['arena','SkillScore Arena','Arena SkillScore'],['vault','Vocabulary Vault','Banco de vocabulario'],
    ['quotes','Quote Vault','Banco de citas'],['resources','Resources','Recursos'],
    ['confidence','Confidence Center','Centro de confianza'],['research','Research Center','Centro de investigación'],
    ['speechtube','SpeechTube','SpeechTube'],['heritage','Heritage Speeches','Discursos de herencia'],
    ['games','Games','Juegos'],['about','About','Acerca de']
  ];
  const separate = new Set(['my-speeches','confidence','research','speechtube','heritage']);
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const style = el('style', `
  html body header[data-course-bar] {display:block!important;position:relative!important;top:auto!important;
    width:100%!important;max-width:none!important;padding:0!important;margin:0!important;
    background:#fff!important;border:0!important;border-bottom:1px solid #dcdce7!important;
    box-shadow:none!important;height:auto!important;box-sizing:border-box!important}
  html body header[data-course-bar][data-night] {background:#19192c!important;border-color:#393952!important}
  html body header[data-course-bar] > :not(speakup-bar):not(.skip),
  html body.center69:has(header[data-course-bar]) main .controls :is(#lang,#theme) {display:none!important}
  html body header[data-course-bar] > speakup-bar {display:block!important;width:100%!important}
  html {scrollbar-gutter:stable}
  html body #slPreviewBar .pv-toggle {display:inline-block}
  html body #slPreviewBar:not(.is-open) .pv-tools,html body #slPreviewBar .pv-note {display:none}
  html body #slPreviewBar.is-open .pv-tools {width:100%;justify-content:center}
  html body #slPreviewBar, #course-preview-note {box-sizing:border-box;min-height:36px}
  #course-preview-note {background:#7a2e0e;color:white;display:flex;justify-content:center;align-items:center;
    font:700 13px/1.35 system-ui,sans-serif;padding:4px 10px;text-align:center}
  @media(max-width:899px){html body #slPreviewBar #slBetaLabel{display:none}}
  @media(max-width:540px){html body #slPreviewBar{font-size:11px;padding:4px;gap:4px}}
  `);
  document.head.append(style);
  const host = el('speakup-bar');
  host.setAttribute('data-notr','');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
  :host{--ink:#24243c;--accent:#5639ca;--soft:#efecff;--line:#dedeea;--hover:#f4f4fa}
  :host([night]){--ink:#f4f3ff;--accent:#d5caff;--soft:#403667;--line:#484864;--hover:#30304a}
  *{box-sizing:border-box}
  .box{width:min(1220px,96%);margin:auto;padding:10px 0;color:var(--ink);font:600 14px/1.24 Inter,system-ui,sans-serif;letter-spacing:normal;text-align:left}
  .top,.actions,.langs,.brand,a,button{display:flex;align-items:center;justify-content:center}
  .top{justify-content:space-between;gap:6px;flex-wrap:wrap}
  .actions{gap:8px}.langs,.mode,.prefs{border:1px solid var(--line);border-radius:24px;padding:3px}
  button,a{color:inherit;background:none;text-decoration:none;border:0;cursor:pointer;font:inherit;border-radius:10px;min-height:38px;padding:4px 8px}
  .brand{font-size:22px;font-weight:800;letter-spacing:-1px;white-space:nowrap}
  .brand b{color:var(--accent);margin-left:4px}.brand small{font:650 13px system-ui;letter-spacing:0;margin-left:9px}
  .actions button,.prefs{border-radius:24px;font-size:13px;padding:0 12px}
  .actions .mode,.prefs{min-height:46px}.mode{width:46px}.prefs{gap:6px}
  svg{height:20px;width:20px;flex:none}
  a:hover,button:hover{background:var(--hover)}
  button[aria-pressed=true]{background:#5a40ce;color:white}
  nav{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:4px;margin-top:8px}
  @media(min-width:900px){nav a{grid-column:span 2}nav a:nth-child(9){grid-column:2/span 2}}
  nav a{text-align:center;padding:5px 3px;overflow-wrap:anywhere}
  nav a[aria-current]{background:var(--soft);color:var(--accent);font-weight:750;position:relative}
  nav a[aria-current]:after{content:"";height:3px;background:currentColor;width:26px;position:absolute;bottom:0;border-radius:4px}
  :focus-visible{outline:3px solid var(--accent);outline-offset:1px}
  .menu{display:none}
  @media(max-width:1099px){nav a{font-size:13px;min-height:44px}}
  @media(max-width:899px){.menu{display:flex;width:100%;margin-top:6px;background:var(--soft);color:var(--accent);min-height:44px}
    nav{grid-template-columns:repeat(2,minmax(0,1fr))}nav a:last-child:nth-child(odd){grid-column:1/-1}.menu[aria-expanded=false]+nav{display:none}
    .box{padding:7px 0}.prefs span{display:none}.prefs{width:46px}}
  @media(max-width:570px){.top{justify-content:center}.brand{width:100%;min-height:30px;font-size:20px}.actions{gap:5px}.actions button{padding:0 9px}}
  </style><div class="box"><div class="top"><a class="brand">Speak <b>Up</b><small>Speaking Lab</small></a>
  <div class="actions"><div class="langs" role="group" aria-label="Language / Idioma"><button lang="en">English</button><button lang="es">Español</button></div>
  <button class="mode"></button><a class="prefs"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg><span></span></a></div></div>
  <button class="menu" aria-expanded="false" aria-controls="sections"></button><nav id="sections"></nav></div>`;
  const find = selector => root.querySelector(selector);
  const menu = find('.menu'), nav = find('nav');
  const links = sections.map(() => nav.appendChild(el('a')));
  const close = () => menu.setAttribute('aria-expanded','false');
  menu.onclick = () => menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded') !== 'true'));
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {close();menu.focus()}
  });
  nav.onclick = close;
  const nativeLang = () => document.querySelector(shell ? 'header .langsw button:last-of-type' : '#lang');
  const nativeTheme = () => document.querySelector(shell ? '#themeQuick' : 'header #mode,#theme');
  const language = () => shell ? nativeLang()?.getAttribute('aria-pressed') === 'true' : nativeLang()?.textContent.trim() === 'English';
  const night = () => shell ? document.documentElement.dataset.theme === 'dark' : document.body.classList.contains('dark');
  const buttons = [...root.querySelectorAll('.langs button')];
  buttons.forEach((button,i) => button.onclick = () => {
    if (language() !== Boolean(i)) {
      (shell ? document.querySelectorAll('header .langsw button')[i] : nativeLang())?.click();
      sync();button.focus({preventScroll:true});
    }
  });
  find('.mode').onclick = () => {nativeTheme()?.click();sync()};
  const note = el('div');note.id='course-preview-note';
  let previous, pending = false;
  function sync(){
    pending=false;
    const header=document.querySelector(shell?'header:has(nav.links)':'header:has(.center-nav),header[data-speeches]');
    if (!header || !nativeLang() || !nativeTheme() || (shell && !header.querySelector('[data-heritage]'))) return;
    if (!header.contains(host)) {header.append(host);header.setAttribute('data-course-bar','');previous=undefined}
    const es=language(), dark=night(), key=[es,dark,location.href].join('|');
    if(key===previous)return;
    previous=key;
    const lang=es?'es':'en', t=(en,sp)=>es?sp:en;
    host.lang=lang;host.toggleAttribute('night',dark);header.toggleAttribute('data-night',dark);
    const query=new URLSearchParams(location.search);
    for(const k of ['lesson','essentials','from','planner','stage'])query.delete(k);
    query.set('lang',lang);query.set('dark',dark?'1':'0');
    if (!shell) {
      const state = new URL(location.href);state.searchParams.set("lang",lang);state.searchParams.set("dark",dark?"1":"0");
      if (location.href !== state.href) history.replaceState(history.state,"",state.href);
      if(!note.isConnected)header.before(note);
      note.textContent=t('DEVELOPMENT PREVIEW','VISTA PREVIA DE DESARROLLO');
      try {
        localStorage.setItem('slpreview:speakup-lang',lang);
        localStorage.setItem('slpreview:speakup-theme',dark?'dark':'light');
      } catch {}
    }
    const href=id=>separate.has(id)?id+'.html?'+query:(shell?'':'index.html?'+query)+'#/'+id;
    find('.brand').href=href('m1beta');
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===es)));
    const mode=find('.mode');
    mode.title=dark?t('Switch to light theme','Cambiar a tema claro'):t('Switch to dark theme','Cambiar a tema oscuro');
    mode.setAttribute('aria-label',mode.title);
    mode.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>':'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>')+'</svg>';
    const prefs=find('.prefs');
    prefs.href=href('preferences');prefs.title=t('Preferences','Preferencias');
    prefs.setAttribute('aria-label',prefs.title);find('.prefs span').textContent=prefs.title;
    let active=shell?(location.hash.split('/')[1]||'m1beta'):page;
    nav.setAttribute('aria-label',t('Sections','Secciones'));
    menu.textContent=t('Menu','Menú')+' ▾';
    sections.forEach(([id,en,sp],i)=>{
      const a=links[i];a.href=href(id);a.textContent=t(en,sp);
      if(id===active){a.setAttribute('aria-current','page');menu.textContent=t('Menu','Menú')+' · '+a.textContent+' ▾'}
      else a.removeAttribute('aria-current');
    });
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(sync)}}
  const observer = new MutationObserver(queue);
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','lang']});
  window.addEventListener('hashchange',sync);
  window.addEventListener('pageshow',sync);
  sync();
})();
