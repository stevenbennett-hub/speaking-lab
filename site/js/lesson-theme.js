// Preview theme contract. The course owns embedded pages. Direct visits share its isolated preference.
(() => {
  const root=document.documentElement, config=document.currentScript.dataset;
  const key='slpreview:speakup-theme', page=config.page;
  function saved(){
    try {
      const value=localStorage.getItem(Storage.prototype.__slpreview?'speakup-theme':key);
      if(value==='dark'||value==='light')return value;
    } catch {}
  }
  addEventListener('storage',e=>{
    if(e.key!==key||!['light','dark'].includes(e.newValue))return;
    if(page==='index')root.dataset.theme=e.newValue;
    else if(!course)paint(e.newValue);
  });
  if(page==='index'){
    addEventListener('pageshow',e=>{
      if(e.persisted && saved())root.dataset.theme=saved();
    });
    return;
  }
  let course=null;
  try { if(parent!==window && (parent.document.querySelector('#themeQuick')||parent.SLLessonTheme))course=parent.document.documentElement } catch {}
  const legacy='legacy' in config;
  const controls='[data-theme-toggle],#mode,#theme,[data-lesson-toggle],header button[onclick*="d.dark=!d.dark"]';
  const style=document.createElement('style');
  style.textContent=course?controls+'{display:none!important}':'';
  if(legacy)style.textContent+=`
    [data-lesson-toggle]{font:600 1rem system-ui;border:1px solid #8471be;border-radius:14px;padding:10px 14px;min-height:44px;color:#362476;background:#f3efff;cursor:pointer}
    html[data-theme=dark] body{background:#131222!important;color:#faf9ff!important}
    html[data-theme=dark] body :is(main,article,section,aside,details,summary,header,footer,nav,.box,.card,.panel,.bar,.goals>div,.pair>*,.sheet,.checks,.deep,.upload,.requiredTag,.ans button b,.deck41,.tile,.fb,.sample28,.legacy39,.goals23>*,.head41,.sample20,.reply26,.cc-box,.cc-end,.cc-wraprow,.reveal,.pick,.example,.note,.hint,.callout,.prompt,.option,.choice,button,textarea,input,select,blockquote,pre,code,table,td,th){
      background-color:#232139!important;color:#faf9ff!important;border-color:#686285!important}
    html[data-theme=dark] body :is(#searchHelp,#query,#status,#story53,#live41){background:#302c4a!important;color:#faf9ff!important}
    html[data-theme=dark] body :is(h1,h2,h3,h4,p,li,label,small,strong,b,span,.muted,.sub,.soft,.meta){color:inherit!important}
    html[data-theme=dark] body :is(a,summary){color:#cdbdff!important}
    html[data-theme=dark] body :is(button.primary,button.go,button.main,button.sel,button.picked,button.on,.selected,button[aria-pressed=true],.link,nav .on){background:#6040c4!important;color:white!important;border-color:#baafff!important}
    html[data-theme=dark] body :is(.ok,.good,.correct,.success){background:#134237!important;color:#adffdd!important}
    html[data-theme=dark] body :is(.bad,.wrong,.error){background:#53263c!important;color:#ffdce6!important}
    html[data-theme=dark] body :focus-visible{outline:3px solid #d3c2ff!important;outline-offset:2px}
    html[data-theme=dark] body ::placeholder{color:#c8c4dc!important}
    html[data-theme=dark] body textarea{caret-color:white}
    html[data-theme=light] body textarea{background:#fff!important;color:#191834!important;caret-color:#191834!important;color-scheme:light}
  `;
  document.head.append(style);
  let setState, dark;
  function label(){
    if(course||!document.body)return;
    let button=document.querySelector(controls);
    if((legacy||page==='media-detective')&&!button){
      button=document.createElement('button');
      button.type='button';
      button.dataset.lessonToggle='';
      if(page==='locker55')document.body.prepend(button);
      else (document.querySelector('#head,header,nav#nav')||document.body).append(button);
    }
    if(!button)return;
    const es=root.lang.startsWith('es');
    const title=dark?(es?'☀ Claro':'☀ Light'):(es?'☾ Oscuro':'☾ Dark');
    if(button.textContent!==title)button.textContent=title;
    button.setAttribute('aria-label',dark?(es?'Cambiar a tema claro':'Switch to light theme'):(es?'Cambiar a tema oscuro':'Switch to dark theme'));
  }
  function paint(value){
    dark=value==='dark';
    root.dataset.theme=value;
    root.style.colorScheme=value;
    setState?.(dark);
    if(!document.body)return;
    if(page==='lesson18')root.classList.toggle('night',dark);
    else if(!page.endsWith('-detective'))document.body.classList.toggle(legacy?'tdNight':['lesson21','two-voices','why-speak-now'].includes(page)?'dark':'night',dark);
    label();
    document.querySelectorAll('a[href*="dark="]').forEach(a=>{
      const url=new URL(a.href,location.href);
      if(url.origin===location.origin && url.searchParams.has('dark')){
        url.searchParams.set('dark',dark?'1':'0');a.href=url.href;
      }
    });
  }
  function follow(){
    paint(course?(course.dataset.theme||'light'):(saved()||(new URLSearchParams(location.search).get('dark')==='1'?'dark':'light')));
  }
  window.SLLessonTheme={bind(fn){setState=fn;follow()}};
  const observer=new MutationObserver(follow);
  function start(){
    if(course)observer.observe(course,{attributes:true,attributeFilter:['data-theme']});
    follow();
  }
  start();
  document.addEventListener('DOMContentLoaded',()=>{
    follow();
    if(!course)new MutationObserver(label).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['lang']});
  });
  addEventListener('pagehide',()=>observer.disconnect());
  addEventListener('pageshow',start);
  document.addEventListener('click',e=>{
    if(!e.target.closest(controls))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(course)return;
    const next=dark?'light':'dark';
    try {localStorage.setItem(key,next)} catch {}
    const url=new URL(location.href);
    url.searchParams.set('dark',dark?'0':'1');
    history.replaceState(history.state,'',url);
    paint(next);
  },true);
})();
