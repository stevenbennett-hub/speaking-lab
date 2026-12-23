// Preview-only game. Reuse the Vault's lesson versions, path filters and shared term identities.
(function(w){
'use strict';
const vault=w.SL79?.vault;
if(!vault)return;
const mix=a=>{
 const b=[...a];
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b;
};
const unique=a=>[...new Map(a.map(c=>[c.key,c])).values()];
function choose(rows,mode,module,now=Date.now()){
 const all=unique(mix(rows)), picked=[],seen=new Set();
 function take(a,n){for(const c of a){if(!n)break;if(!seen.has(c.key)){seen.add(c.key);picked.push(c);n--}}}
 if(mode===0){
   const oldest=all.slice().sort((a,b)=>a.last-b.last);
   const missed=all.filter(c=>c.miss).sort((a,b)=>b.miss-a.miss);
   take(missed,5);
   take(oldest.filter(c=>!c.miss&&!c.level&&(!c.last||now-c.last<7*86400000)),3);
   take(oldest.filter(c=>!c.miss&&c.last&&now-c.last>=7*86400000),2);
   take([...missed,...oldest.filter(c=>c.level<2),...oldest],10-picked.length);
 }else if(mode===1)take(all,5);
 else if(mode===2)take(all,15);
 else if(mode===3)take(all.filter(c=>c.saved||c.level<2),10);
 else if(mode===4)take(mix(rows.filter(c=>c.mod===module)),10);
 else for(let m=1;m<=6;m++)take(mix(rows.filter(c=>c.mod===m)),3);
 return mix(picked);
}
const key='speakup.breakers.1';
let stats={};
try{stats=JSON.parse(localStorage.getItem(key))||{}}catch{}
let ephemeral=false;
function save(){try{localStorage.setItem(key,JSON.stringify(stats))}catch{ephemeral=true}}
function rowsFor(cards){
 return cards.map(c=>{
   const k=vault.primary(c.slug),s=vault.get(c.slug);
   return {...c,key:k,mod:Number(c.num.split('.')[0]),level:s.level||0,saved:s.saved,
     last:Math.max(s.reviewed||0,s.played||0),miss:s.missed||0,
     model:w.SLWordPractice.get(c.id,c.termId)};
 });
}
function challenge(c,kind,rows,l){
 const term=x=>x.term[l],ex=x=>x.model.example[l],t=(a,b)=>l==='es'?b:a;
 const hide=(s,x)=>s.replace(new RegExp('(?<![\\p{L}])'+term(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','giu'),'___');
 const pool=mix(unique(rows)).filter(x=>x.key!==c.key&&term(x).toLowerCase()!==term(c).toLowerCase());
 const others=[],used=new Set();
 for(const x of pool){
   if((kind===4&&x.mod===c.mod)||used.has(term(x).toLowerCase())||x.def[l]===c.def[l]||ex(x)===ex(c))continue;
   used.add(term(x).toLowerCase());others.push(x);if(others.length===3)break;
 }
 const def=hide(c.def[l],c),scene=hide(ex(c),c);
 const prompts=[
   t('Which term fits the picture and situation?','¿Qué término corresponde a la imagen y a la situación?')+' '+scene,
   t('Which term matches this definition?','¿Qué término corresponde a esta definición?')+' '+def,
   scene.includes('___')?scene:scene+' '+t('This is an example of ___.','Este es un ejemplo de ___.'),
   t('Which idea is in action?','¿Qué idea se demuestra?')+' '+scene,
   t('Which term is paired with the wrong example?','¿Qué término tiene un ejemplo incorrecto?')
 ];
 const pair=(x,y)=>term(x)+' — '+ex(y);
 const right=kind===4?pair(others[0],c):term(c);
 const wrong=kind===4?others.slice(1).map(x=>pair(x,x)):others.map(term);
 return {prompt:prompts[kind],right,choices:mix([right,...wrong]),def,scene};
}
const css=document.createElement('style');
css.textContent=`
#sl2 .vb{color:#f9f8ff;background:radial-gradient(ellipse at top right,#382759,transparent 65%),#100f1c;border:1px solid #494361;border-radius:24px;max-width:1020px;margin:14px auto;overflow:hidden;line-height:1.48;overflow-wrap:anywhere;color-scheme:dark}
#sl2 .vb *{box-sizing:border-box}
#sl2 .vb .cover{width:100%;display:block;aspect-ratio:3;object-fit:cover;max-height:260px;object-position:center 46%}
#sl2 .vb .body{padding:clamp(16px,3vw,32px)}
#sl2 .vb h1,#sl2 .vb h2{color:white;margin:5px 0 12px;line-height:1.12;letter-spacing:-.035em}
#sl2 .vb h1{font-size:clamp(30px,4.4vw,52px)}
#sl2 .vb h2{font-size:clamp(22px,3vw,30px)}
#sl2 .vb .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0}
#sl2 .vb .spread{justify-content:space-between}
#sl2 .vb .tag{font:700 13px/1.5 ui-monospace,monospace;letter-spacing:.09em;color:#82f2d7;text-transform:uppercase}
#sl2 .vb .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,246px),1fr));gap:12px;margin:18px 0}
#sl2 .vb .options{grid-template-columns:repeat(2,minmax(0,1fr))}
#sl2 .vb button,#sl2 .vb select,#sl2 .vb a{border-radius:13px;border:1px solid #686183;padding:10px 15px;font:inherit;font-weight:650;text-decoration:none;min-height:44px;white-space:normal;cursor:pointer;background:#252239;color:#fff;text-align:left;transition:background .16s}
#sl2 .vb .grid button{padding:18px;font-size:18px;box-shadow:0 4px 12px #0002}
#sl2 .vb .choice,#sl2 .vb .grid button:first-child.mode{background:linear-gradient(120deg,#5436a7,#483480);border-color:#b19aff}
#sl2 .vb button:hover:enabled,#sl2 .vb a:hover{background:#483b71;border-color:#d3b9ff}
#sl2 .vb :focus-visible{outline:3px solid #ffd28e;outline-offset:3px}
#sl2 .vb .muted{display:block;color:#d8d4ec;font-size:15px;font-weight:450;line-height:1.5;margin-top:5px}
#sl2 .vb .dial{position:relative;display:grid;place-items:center;width:112px;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#151325 45%,transparent 46%),repeating-conic-gradient(#e3e5f9 0 1deg,#25203c 2deg 9deg);border:7px ridge #888498;box-shadow:0 0 0 4px #332851,0 0 24px #9662ff88,inset 0 0 0 7px #191626;flex:none}
#sl2 .vb .dial:before{content:'';position:absolute;inset:12%;border-radius:50%;border:4px solid #956dff;border-top-color:#83ffe2;transform:rotate(var(--a));transition:transform .65s ease-in-out}
#sl2 .vb .dial b{font:700 18px ui-monospace,monospace;color:#f4eaff}
#sl2 .vb .won{perspective:450px;background:radial-gradient(circle,#fff6b8,#ffbb54 34%,#723abe 52%,transparent 70%);width:120px;border-radius:50%}
#sl2 .vb .won .dial{transform-origin:left;animation:vbUnlock 1.2s ease .2s forwards}
@keyframes vbUnlock{to{transform:rotateY(-82deg)}}
#sl2 .vb progress{width:100%;height:12px;accent-color:#83efcf}
#sl2 .vb .photo{display:block;width:min(100%,312px);border-radius:15px;margin:10px auto}
#sl2 .vb .prompt{font-size:clamp(18px,2.2vw,23px);line-height:1.4}
#sl2 .vb .good,#sl2 .vb .badge{background:#173b37;border-color:#6ff9d3;color:#c7fff0}
#sl2 .vb .badge{padding:6px 12px;border-radius:18px;font-weight:650}
#sl2 .vb .miss{background:#502c2d;color:#ffe3cd;border-color:#fbba94}
#sl2 .vb .note{padding:15px 18px;border-inline-start:4px solid #90ebda;border-radius:10px;background:#262439;margin:12px 0}
#sl2 .vb button:disabled{opacity:.7;cursor:default}
#sl2 .vb button.good:disabled{opacity:1}
@media(max-width:640px){#sl2 .vb .options{grid-template-columns:1fr}#sl2 .vb .grid button{padding:13px}#sl2 .vb .dial{width:86px}#sl2 .vb .dial b{font-size:14px}#sl2 .vb .won{width:86px}}
@media(prefers-reduced-motion:reduce){#sl2 .vb * ,#sl2 .vb .dial:before{animation:none!important;transition:none!important}}
`;
document.head.append(css);

async function mount(){
 const root=document.getElementById('vbRoot');
 if(!root)return;
 const l=document.documentElement.lang.startsWith('es')?'es':'en',es=l==='es',t=(a,b)=>es?b:a;
 root.lang=l;
 function el(p,tag,text,cls){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;p.append(n);return n}
 function btn(p,label,fn,cls){const b=el(p,'button',label,cls);b.type='button';b.onclick=fn;return b}
 function link(p,label,to){el(p,'a',label).href='#/'+to}
 function focus(n){n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}
 function photo(p,c){const img=el(p,'img','','photo');img.alt=c.art?.[es?2:1]||'';img.src='media/vocabulary/'+c.slug+'.webp';img.onerror=()=>img.remove()}
 let cards;
 try{cards=await vault.loadCards();if(!cards.length)throw Error()}
 catch{root.replaceChildren();btn(root,t('Reload vocabulary','Volver a cargar el vocabulario'),mount);return}
 if(!root.isConnected||root.lang!==l)return;
 const names=['Smart Heist','Quick Crack','Vault Heist','My Vault','Module Mission','Ultimate Heist'];
 const labels=es?['Golpe inteligente','Reto rápido','Asalto a la bóveda','Mi banco','Misión por módulo','Gran golpe']:names;
 const kinds=es?['Pista visual','Descifra el código','Completa la frase','En acción','Encuentra al impostor']:['Picture Perfect','Crack the Code','Finish the Thought','In the Moment','Spot the Imposter'];
 const desc=es?['10 palabras según tus errores, palabras nuevas y repasos pendientes.','5 pistas para entrar en calor.','15 pistas cada vez más difíciles.','Hasta 10 palabras guardadas o que sigues aprendiendo.','Elige un módulo y practica hasta 10 palabras.','18 pistas, tres de cada módulo.']:['10 words picked from misses, new words and overdue reviews.','5 clues for a quick warm-up.','15 clues that get harder as you go.','Up to 10 saved words or words you’re still learning.','Pick a module for up to 10 words.','18 clues, three from each module.'];
 const badges=[t('First unlock','Primera apertura'),t('Five in a row','Cinco seguidas'),t('Perfect run','Ronda perfecta'),t('All six modules','Los seis módulos')];
 let rows,body,mode,deck,idx,streak,peak,errors,dial,meter,stage,count,ctx,sound=false,module=1;
 function chime(win){
   if(!sound||!w.AudioContext)return;
   try{ctx=ctx||new AudioContext();ctx.resume();(win?[392,494,587,784]:[523,659]).forEach((hz,i)=>{
     const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+i*.11;
     o.frequency.value=hz;g.gain.setValueAtTime(.05,at);g.gain.exponentialRampToValueAtTime(.0001,at+.28);
     o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.3)
   })}catch{}
 }
 function page(cover){
   w.speechSynthesis?.cancel();root.replaceChildren();
   if(cover){const img=el(root,'img','','cover');img.alt='';img.src='media/arcade/breakers.webp'}
   body=el(root,'div','','body');
 }
 function awards(){
   const bar=el(body,'div','','row');
   badges.forEach((name,i)=>{if(stats['badge'+i])el(bar,'span','✦ '+name,'badge')});
   el(body,'span',t('Best streak · ','Mejor racha · ')+(stats.peak||0),'muted');
 }
 function home(){
   page(true);
   el(body,'div',t('Speaking Arcade   /   Vocabulary','Arcade de oratoria   /   Vocabulario'),'tag');
   const h=el(body,'h1','Vault Breakers');
   el(body,'div',t('Choose a mission. Solve each clue to turn the dial and open the vault.','Elige una misión. Resuelve cada pista para girar el dial y abrir la bóveda.'));
   const grid=el(body,'div','','grid');
   labels.forEach((label,i)=>{
     const b=btn(grid,label+' →',()=>i===4?modules():start(i),'mode');
     el(b,'span',desc[i],'muted');
   });
   awards();
   el(body,'div',t('Untimed and ungraded. Retry as often as you like. ','Sin límite de tiempo ni calificación. Inténtalo cuantas veces quieras. ')+(ephemeral?t('Progress lasts until reload.','El progreso dura hasta recargar.'):t('Progress stays in this browser.','El progreso se guarda en este navegador.')),'muted');
   const nav=el(body,'div','','row');link(nav,t('Vocabulary Vault','Banco de vocabulario'),'vault');link(nav,t('Speaking Arcade','Arcade de oratoria'),'games');
   if(deck)focus(h)
 }
 function modules(){
   page(false);const title=el(body,'h1',labels[4]);const grid=el(body,'div','','grid');
   for(let m=1;m<=6;m++)btn(grid,t('Module ','Módulo ')+m,()=>{module=m;start(4)});
   btn(body,t('Back','Volver'),home);focus(title)
 }
 function start(m){
   rows=rowsFor(cards);mode=m;deck=choose(rows,m,module);idx=streak=peak=0;errors=[];
   page(false);
   if(!deck.length){el(body,'h2',t('Save a word in the Vault to play this mission.','Guarda una palabra en el banco para jugar esta misión.'));link(body,t('Vocabulary Vault','Banco de vocabulario'),'vault');btn(body,t('Other missions','Otras misiones'),home);return}
   const bar=el(body,'div','','row spread'),info=el(bar,'div');
   el(info,'span','Vault Breakers','tag');el(info,'h2',labels[m]+(m===4?' · '+module:''));
   count=el(info,'div','','muted');dial=el(bar,'div','','dial');dial.setAttribute('aria-hidden','true');el(dial,'b','00');
   meter=el(body,'progress');meter.max=deck.length;meter.setAttribute('aria-label',t('Locks opened','Cerraduras abiertas'));
   stage=el(body,'div');
   const foot=el(body,'div','','row spread');
   btn(foot,t('Exit mission','Salir de la misión'),home);
   if(w.AudioContext){const b=btn(foot,t('Sound','Sonido'),()=>{sound=!sound;paint();if(sound)chime(false)});
     function paint(){b.setAttribute('aria-pressed',String(sound));b.textContent=t('Sound ','Sonido ')+(sound?t('on','activado'):t('off','desactivado'))}paint()}
   question()
 }
 function score(n){
   meter.value=n;dial.style.setProperty('--a',(n*137)+'deg');dial.firstChild.textContent=String(n).padStart(2,'0');
   count.textContent=n+' / '+deck.length+t(' open  ·  Streak ',' abiertas  ·  Racha ')+streak;
 }
 function question(){
   w.speechSynthesis?.cancel();stage.replaceChildren();score(idx);
   const c=deck[idx],kind=mode===2?Math.floor(idx/3):idx%5;
   const q=challenge(c,kind,rows,l),who=['Imani','Maya','Mateo','Jordan'][idx%4];
   const heading=el(stage,'div',t('Lock ','Cerradura ')+(idx+1)+'   /   '+kinds[kind],'tag');
   heading.style.marginTop='16px';
   if(kind===0)photo(stage,c);
   el(stage,'div',q.prompt,'prompt');
   const help=el(stage,'div','','row'),hint=el(stage,'div'),options=el(stage,'div','','grid options'),feedback=el(stage,'div');
   feedback.setAttribute('role','status');
   if(w.speechSynthesis&&w.SpeechSynthesisUtterance)btn(help,t('Listen','Escuchar'),()=>{
     const u=new SpeechSynthesisUtterance([q.prompt,...q.choices].join('. ').replaceAll('___',t('blank','espacio en blanco')));
     u.lang=es?'es-US':'en-US';w.speechSynthesis.cancel();w.speechSynthesis.speak(u)
   });
   btn(help,t('Hint','Pista'),()=>{
     hint.replaceChildren();if(kind!==0)photo(hint,c);
     el(hint,'div',kind===1?q.scene:q.def,'note');
     if(c.hint===true&&kind!==4)el(hint,'div',t('Cognate in Spanish · ','Cognado en inglés · ')+c.term[es?'en':'es'],'muted')
   });
   let missed=false,done=false;
   for(const choice of q.choices){
     const b=btn(options,choice,()=>{
       if(done||b.disabled)return;
       w.speechSynthesis?.cancel();b.disabled=true;
       feedback.replaceChildren();
       if(choice!==q.right){
         b.classList.add('miss');b.textContent='× '+choice;
         if(!missed){errors.push(c);missed=true;streak=0;score(idx);vault.update(c.slug,{missed:Date.now(),played:Date.now()})}
         const retry=el(feedback,'div',who+' · '+(kind===4?t('That pair matches. Find the pair that does not.','Ese par es correcto. Busca el que no corresponde.'):t('Try again. Look for this meaning. ','Inténtalo de nuevo. Busca este significado. ')+q.def),'note');retry.scrollIntoView({block:'nearest'});
         return
       }
       done=true;b.classList.add('good');b.textContent='✓ '+choice;
       for(const n of options.children)n.disabled=true;
       if(!missed){streak++;peak=Math.max(peak,streak);vault.update(c.slug,{missed:0,played:Date.now()})}
       score(idx+1);chime(false);hint.replaceChildren();
       const note=el(feedback,'div','','note');
       const face=el(note,'img');face.alt='';face.src='media/vocabulary/'+cards[idx%4].slug+'.webp';face.style.cssText='border-radius:50%;width:42px;height:42px;object-fit:cover;vertical-align:middle;margin:0 10px 6px 0';
       el(note,'strong',who+' · '+(missed?t('You got it!','¡Lo lograste!'):t('Lock opened!','¡Cerradura abierta!')));
       el(note,'div',c.term[l]+' — '+c.def[l]);
       el(note,'div',c.model.example[l],'muted');
       el(note,'div',t('Say it aloud · ','Dilo en voz alta · ')+c.model.starter[l],'muted');
       const next=btn(feedback,idx+1===deck.length?t('Open the vault →','Abrir la bóveda →'):t('Next lock →','Siguiente cerradura →'),()=>{if(++idx===deck.length)finish();else question()},'choice');
       focus(next)
     })
   }
   heading.tabIndex=-1;heading.focus({preventScroll:true});body.scrollIntoView({block:'start'})
 }
 function finish(){
   page(false);chime(true);
   stats.peak=Math.max(stats.peak||0,peak);
   [true,peak>=5,!errors.length&&deck.length>=5,mode===5].forEach((ok,i)=>{if(ok)stats['badge'+i]=true});save();
   const bar=el(body,'div','','row spread'),title=el(bar,'h1',t('Vault unlocked!','¡Bóveda abierta!'));
   el(el(el(bar,'div','','won'),'div','','dial'),'b','✓');
   el(body,'div',(deck.length-errors.length)+' / '+deck.length+t(' on the first try · Best streak this round ',' al primer intento · Mejor racha de la ronda ')+peak,'prompt');
   awards();
   if(errors.length){
     el(body,'h2',t('Review these words','Repasa estas palabras'));
     for(const c of errors)el(body,'div',c.term[l]+' — '+c.def[l],'note');
   }
   const nav=el(body,'div','','row');
   btn(nav,t('Play again','Jugar de nuevo'),()=>start(mode),'choice');btn(nav,t('Choose a mission','Elegir misión'),home);link(nav,t('Vocabulary Vault','Banco de vocabulario'),'vault');focus(title)
 }
 home()
}
w.SL2.addRoute('breakers',{view:()=>'<div id="sl2-main" class="wrap sl2 app-view" data-notr><div class="vb" id="vbRoot"></div></div>',after:mount});
if(w.MutationObserver)new MutationObserver(()=>{const r=document.getElementById('vbRoot');if(r?.lang&&r.lang!==document.documentElement.lang.slice(0,2))mount()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})(window);
