// Preview lesson deck. TV cabinet and transport styles from speechtube.html.
(() => {
'use strict';
const host='https://www.youtube-nocookie.com';
const css=`
.tv{width:100%;background:repeating-linear-gradient(100deg,#6b3f22 0 7px,#7c4a2a 7px 15px,#71432450 15px 17px),#6b3f22;border-radius:22px;padding:clamp(12px,3vw,20px);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:clamp(10px,2vw,16px);box-shadow:inset 0 2px 0 #ffffff30,inset 0 -6px 0 #00000040,0 18px 0 -6px #00000040}
.bezel{background:#2a2622;border-radius:18px;padding:clamp(6px,1.6vw,12px);box-shadow:inset 0 0 0 2px #0006}
.screen{position:relative;aspect-ratio:3/2;border-radius:22px;overflow:hidden;background:#0b0d10}
.screen::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 30% 20%,#ffffff22,transparent 45%),repeating-linear-gradient(0deg,#0000 0 2px,#0000002a 2px 3px);border-radius:inherit}
.screen.video{border-radius:6px}.screen.video::after{display:none}   /* nothing may cover the YouTube player */
.screen iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
.panel{display:grid;align-content:start;gap:12px;padding-top:6px}
.knob{width:clamp(22px,3.4vw,34px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8d3c8,#8b857a 60%,#5d584f);box-shadow:0 2px 0 #0005}
.grill{width:clamp(22px,3.4vw,34px);height:60px;background:repeating-linear-gradient(0deg,#3b2414 0 3px,#0000 3px 6px);border-radius:4px}
.feet{display:flex;justify-content:space-between;width:80%;height:10px}.feet i{width:18%;background:var(--wood2);border-radius:0 0 6px 6px}
.vcr{width:94%;margin-top:14px;background:linear-gradient(#c9ccd0,#a7abb1);border-radius:8px;padding:12px 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 16px;align-items:center;color:#1d2024;box-shadow:inset 0 1px 0 #fff8,0 8px 0 -3px #0004}
.vcr.thunk{animation:thunk .22s}@keyframes thunk{30%{transform:translateY(2px)}60%{transform:translateY(-1px)}}
.slot{height:34px;border-radius:5px;background:#060607;box-shadow:inset 0 4px 6px #000;position:relative;perspective:200px}
.flap{position:absolute;inset:2px;border-radius:4px;background:linear-gradient(#3a3d43,#26282c);transform-origin:50% 0;transition:transform .18s ease-out;display:grid;place-items:center}
.flap::after{content:"";width:40%;height:3px;border-radius:2px;background:#55595f}
.slot.open .flap{transform:rotateX(-78deg)}
.vcr .row{display:flex;gap:10px;align-items:center;justify-content:end}
.lcd{font:700 18px/1 ui-monospace,Consolas,monospace;background:#16211f;color:#9fe3d6;padding:7px 8px;border-radius:4px;min-width:92px;text-align:center}
.rec{width:10px;height:10px;border-radius:50%;background:#5a1e14}.loaded .rec{background:var(--rec);box-shadow:0 0 6px var(--rec)}
.eject{border:0;background:#2a2d32;color:#eef0f2;border-radius:6px;min-height:44px;padding:0 14px;font-weight:600;cursor:pointer}.eject:disabled{opacity:.5;cursor:default}
.vcr :focus-visible{outline-color:#7a2a00}
.deck{grid-column:1/-1;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.transport{display:flex;gap:5px;flex:1 0 235px}
.transport button{flex:1;border:1px solid #131619;background:linear-gradient(#40464d,#272a2e);color:white;font:700 .92rem/1 system-ui,sans-serif;border-radius:5px;box-shadow:inset 0 1px #ffffff45,0 3px #171a1d;cursor:pointer;min-height:44px;padding:0 3px;white-space:nowrap}
.transport #togglePlay{flex:1.45;color:#aef7e6}
.transport button:hover:enabled{background:#1a3435}
.transport button:active:enabled{transform:translateY(2px);box-shadow:0 1px #171a1d}
:host{display:block;max-width:780px;margin:1rem auto;container-type:inline-size;font:500 1rem/1.45 system-ui;color:inherit}
*{box-sizing:border-box}
:host([hidden]),[hidden]{display:none!important}
button{font:inherit;cursor:pointer;color:inherit}
button:focus-visible,a:focus-visible{outline:3px solid #df8111;outline-offset:3px}
.screen{aspect-ratio:16/9;min-height:200px;display:grid;align-items:center}
::slotted(video){width:100%;max-height:100%;display:block}
.deck{justify-content:space-between}.transport{flex:1 1 240px}
.brand{font:bold 12px monospace;letter-spacing:1px}
.tapes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,255px),1fr));gap:12px}
.tape{display:flex;gap:12px;align-items:center;border:3px solid transparent;background:#ece9ff;color:#231e44;border-radius:12px;text-align:left;padding:10px}
.tape:nth-child(even){background:#dcf5ee;color:#143e39}
.tape[aria-pressed=true]{border-color:#6545cd;box-shadow:0 2px 0 #39258f}
.tape small{display:block;font-weight:600}
.tape svg{width:62px;flex:none;border-radius:5px}
.start{width:100%;height:100%;border:0;background:radial-gradient(ellipse,#28315c,#0b0d1e);color:white;padding:12px;font-weight:700}
.start b{display:block;color:#9feedf;letter-spacing:.16em;font:700 14px monospace;margin-bottom:12px}
.start span{display:block;margin:12px auto;background:#6742ce;width:fit-content;padding:10px 24px;border-radius:25px}
.start:focus-visible{outline-offset:-5px}
.under{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:18px 0}
a{color:inherit}.skip{background:#5437b5;color:white;border:0;border-radius:9px;padding:10px 15px}
.try{border-inline-start:5px solid #22ac98;padding:10px 16px;background:#20ad9815;border-radius:6px}
@container(max-width:480px){.panel,.slot{display:none}.tv,.vcr{grid-template-columns:minmax(0,1fr);width:100%;padding:8px}.vcr .row{justify-content:space-between}.transport button{font-size:13px}.screen{aspect-ratio:auto;height:max(200px,52cqw)}}
`;
function makeDeck(items,video){
 const es=document.documentElement.lang.startsWith('es'),t=(a,b)=>es?b:a;
 const el=document.createElement('lesson-tv'),root=el.attachShadow({mode:'open'}),q=s=>root.querySelector(s);
 root.innerHTML=`<style>${css}.set{display:grid;justify-items:center}.loaded .rec{background:#fc5134}</style>
 <div class="tapes"></div><p aria-live="polite"></p>
 <div class="set">
 <div class="tv"><div class="bezel"><div class="screen">
 <button type="button" class="start"><b>SPEECHTUBE · ${t('LEARNING COLLECTION','COLECCIÓN EDUCATIVA')}</b><strong></strong><span>▶ ${t('Play','Reproducir')}</span></button><slot></slot></div></div>
 <div class="panel" aria-hidden="true"><div class="knob"></div><div class="knob"></div><div class="grill"></div></div></div>
 <div class="vcr"><div class="slot"><div class="flap"></div></div>
 <div class="row"><span class="rec"></span><span class="lcd" aria-hidden="true">0:00</span><button type="button" class="eject">⏏ ${t('Eject','Expulsar')}</button></div>
 <div class="deck"><div class="brand">SPEECHTUBE · VHS</div><div class="transport">
 <button type="button" aria-label="${t('Rewind 10 seconds','Retroceder 10 segundos')}">◀◀ 10 s</button>
 <button type="button" id="togglePlay"></button>
 <button type="button" aria-label="${t('Forward 10 seconds','Avanzar 10 segundos')}">10 s ▶▶</button></div></div></div></div>
 <div class="under"><button type="button" class="skip">${t('Skip to practice','Ir a la práctica')} ↓</button>
 <a target="_blank" rel="noopener noreferrer">${t('Open on YouTube','Abrir en YouTube')} ↗</a></div>
 <div role="status" hidden>${t('Having trouble? Use the YouTube link below the controls.','Si el video no funciona, usa el enlace de YouTube debajo de los controles.')}</div>
 <div class="try" tabindex="-1"><b>${t('Try it now','Pruébalo ahora')}</b><div></div></div>`;
 const screen=q('.screen'),start=q('.start'),lcd=q('.lcd'),help=q('[role=status]');
 const [back,play,next]=root.querySelectorAll('.transport button');
 let current,frame,ping,late,ready=false,playing=false,time=0,duration=Infinity;
 function sync(){
   lcd.textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
   play.textContent=playing?t('Ⅱ Pause','Ⅱ Pausa'):t('▶ Play','▶ Reproducir');
   back.disabled=next.disabled=!ready;
   play.disabled=!!frame&&!ready;
   q('.eject').disabled=!frame&&!video;
   q('.vcr').classList.toggle('loaded',!!frame||!!video);
 }
 function send(func,args=[]){
   frame?.contentWindow?.postMessage(JSON.stringify({event:'command',func,args,id:'tv',channel:'widget'}),host);
 }
 function stop(){
   clearInterval(ping);clearTimeout(late);window.removeEventListener('message',receive);
   frame?.remove();frame=null;ready=playing=false;time=0;duration=Infinity;
   help.hidden=true;screen.classList.remove('video');start.hidden=false;sync();
 }
 function receive(e){
   if(e.origin!==host||e.source!==frame?.contentWindow)return;
   let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}
   if(!['initialDelivery','infoDelivery','onReady','onStateChange','onError'].includes(d?.event))return;
   clearInterval(ping);clearTimeout(late);
   if(d.event==='onError'){stop();help.hidden=false;return}
   if(!ready){ready=true;help.hidden=true;for(const name of ['onStateChange','onError'])send('addEventListener',[name])}
   const info=d.info??{},state=d.event==='onStateChange'?info:info.playerState;
   if(Number.isFinite(state))playing=state===1||state===3;
   if(Number.isFinite(info.currentTime))time=info.currentTime;
   if(info.duration>0)duration=info.duration;
   sync();
 }
 function load(){
   if(frame)return;
   start.hidden=true;screen.classList.add('video');
   frame=document.createElement('iframe');frame.title=current.title+' (YouTube)';
   frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;
   frame.referrerPolicy='strict-origin-when-cross-origin';
   const lang=es?'es':'en';
   frame.src=host+'/embed/'+current.id+'?'+new URLSearchParams({autoplay:1,rel:0,playsinline:1,cc_load_policy:1,cc_lang_pref:lang,hl:lang,enablejsapi:1,origin:location.origin,start:current.start||0});
   window.addEventListener('message',receive);screen.append(frame);sync();frame.focus();
   ping=setInterval(()=>frame?.contentWindow?.postMessage(JSON.stringify({event:'listening',id:'tv',channel:'widget'}),host),500);
   late=setTimeout(()=>{clearInterval(ping);help.hidden=false},12000);
 }
 function jump(n){
   time=Math.max(0,Math.min(duration,time+n));
   if(video)video.currentTime=time;else send('seekTo',[time,true]);sync();
 }
 back.onclick=()=>jump(-10);next.onclick=()=>jump(10);
 play.onclick=()=>{
   if(video){if(video.paused)video.play().catch(()=>{});else video.pause()}
   else if(frame)send(playing?'pauseVideo':'playVideo');else load();
 };
 start.onclick=load;
 q('.eject').onclick=()=>{if(video){video.pause();video.currentTime=0}else{stop();start.focus()}};
 el.dispose=stop;
 if(video){
   for(const sel of ['.tapes','p','.under','.try','.start'])q(sel).hidden=true;
   screen.classList.add('video');q('.eject').textContent=t('↺ Reset','↺ Reiniciar');
   const update=()=>{el.hidden=video.hidden;time=video.currentTime;duration=video.duration||Infinity;playing=!video.paused;ready=video.readyState>0;sync()};
   for(const ev of ['timeupdate','play','pause','loadedmetadata','ended'])video.addEventListener(ev,update);
   new MutationObserver(update).observe(video,{attributes:true,attributeFilter:['hidden']});
   video.before(el);el.append(video);update();return el;
 }
 function select(item){
   stop();current=item;
   q('strong').textContent=item.title;
   q('a').href=item.url;
   q('p').textContent=t('Before you watch','Antes de ver el video')+' · '+item.prompt;
   q('.try div').textContent=item.action;
   [...q('.tapes').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(items[i]===item)));
 }
 q('.skip').onclick=()=>{if(frame)stop();q('.try').focus();q('.try').scrollIntoView({block:'center'})};
 items.forEach((item,i)=>{
   const b=document.createElement('button');b.type='button';b.className='tape';
   b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 64 80"><rect width="64" height="80" fill="#171930"/><path fill="${i%2?'#4dd7bd':'#b3a4ff'}" d="M0 0H64V50L0 65Z"/><g fill="none" stroke="#20213b" stroke-width="3" stroke-linecap="round">${i%2?'<path d="M5 27H16L22 11L30 43L39 17L45 27H59"/>':'<rect x="25" y="9" width="14" height="24" rx="7"/><path d="M19 24A13 13 0 0 0 45 24M32 37V46M24 46H40"/>'}</g><g fill="white"><circle cx="13" cy="69" r="5"/><circle cx="51" cy="69" r="5"/><path d="M22 67H42V71H22Z"/></g></svg><div><small></small><b></b></div>`;
   b.querySelector('small').textContent='VHS '+String(i+1).padStart(2,'0')+' · '+item.name;
   b.querySelector('b').textContent=item.title;b.onclick=()=>select(item);q('.tapes').append(b);
 });
 select(items[0]);return el;
}
customElements.define('lesson-tv',class extends HTMLElement{disconnectedCallback(){this.dispose?.()}});
function tape(a){
 const url=new URL(a.href),id=url.hostname==='youtu.be'?url.pathname.slice(1):url.searchParams.get('v')||url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
 if(!/^(?:www\.|m\.)?youtube(?:-nocookie)?\.com$|^youtu\.be$/.test(url.hostname)||!id||!/^[-\w]{11}$/.test(id))return;
 const stamp=url.searchParams.get('t')||url.searchParams.get('start')||'0';
 const start=/^\d+$/.test(stamp)?Number(stamp):['h','m','s'].reduce((n,k,i)=>n+Number(stamp.match(new RegExp('(\\d+)'+k))?.[1]||0)*[3600,60,1][i],0);
 return {id,url:a.href,start};
}
function enhance(node){
 for(const lead of node.querySelectorAll('.m1b-rsec .sl2-small')){
   if(lead.childElementCount===0&&lead.textContent.includes('YouTube'))lead.textContent=lead.textContent.replace('Videos open on YouTube in a new tab.', 'Choose a video to open SpeechTube.').replace('Los videos se abren en YouTube en una pestaña nueva (en inglés).','Elige un video para abrir SpeechTube (videos en inglés).');
 }
 const watch=node.closest('#watch')||node.querySelector('#watch');
 const pair=watch?.querySelector('.pair');
 const es=document.documentElement.lang.startsWith('es');
 if(pair){
   const items=[...pair.querySelectorAll('.tile')].map(tile=>({...tape(tile.querySelector('a')),name:tile.querySelector('small').textContent,title:tile.querySelector('h3').textContent,prompt:tile.querySelector('p').textContent,action:tile.querySelector('p:last-child').lastChild.textContent}));
   if(items.length&&items.every(i=>i.id)){
     watch.querySelector('p').textContent=es?'Elige una cinta o pasa a la práctica. Sigue las indicaciones del profesor para usar el audio.':'Choose a tape or go straight to practice. Follow your teacher’s directions for sound.';
     pair.replaceWith(makeDeck(items));
   }
 }
 for(const v of node.matches('video')?[node]:node.querySelectorAll('video')){
   if(!v.closest('lesson-tv')&&v.id!=='welcomeVid'&&!v.autoplay)makeDeck([],v);
 }
}
new MutationObserver(records=>{
 for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1&&node.isConnected)enhance(node);
}).observe(document.body,{childList:true,subtree:true});
enhance(document.body);
// Course links keep their original destinations for modified clicks and the fallback.
document.addEventListener('click',e=>{
 if(e.composedPath().some(n=>n.localName==="lesson-tv"))return;
 const a=e.target.closest('a[href]');
 if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const item=tape(a);if(!item)return;
 const es=document.documentElement.lang.startsWith('es');
 item.name='SpeechTube';item.title=a.innerText.replace('↗','').trim()||'SpeechTube';
 item.prompt=es?'¿Qué hace la persona para mantener tu atención?':'What does the speaker do to hold your attention?';
 item.action=es?'Prueba esa técnica con la primera frase de tu discurso.':'Try that technique with the first line of your speech.';
 const dialog=document.createElement('dialog'),close=document.createElement('button');
 dialog.style.cssText='width:min(92vw,830px);max-height:90dvh;border:0;border-radius:18px;padding:18px;background:Canvas;color:CanvasText';
 dialog.setAttribute('aria-label','SpeechTube');close.type='button';close.textContent=es?'✕ Cerrar':'✕ Close';
 close.onclick=()=>dialog.close();dialog.onclose=()=>{dialog.remove();a.focus()};
 dialog.append(close,makeDeck([item]));document.body.append(dialog);dialog.showModal();e.preventDefault();
},true);
})();
