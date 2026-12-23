/* Instructor-approved vocabulary gold standard for the three self-contained Module 1 lessons.
   Loaded by the development preview packager; does not alter lesson content, audio, scoring or storage. */
(function(){
"use strict";
const doc=document, file=location.pathname.split('/').pop(), locker=file==='locker55.html';
const works=['finding-your-voice.html','lesson12.html','locker55.html'];
if(!works.includes(file))return;
const art={
 'message':'m1-4-message-jordan','mensaje':'m1-4-message-jordan',
 'audience':'m1-2-audience-imani','publico':'m1-2-audience-imani','audiencia':'m1-2-audience-imani',
 'purpose':'m2-3-specific-purpose-imani','proposito':'m2-3-specific-purpose-imani',
 'respect':'m1-2-respect-maya','respeto':'m1-2-respect-maya',
 'distraction':'m1-2-distraction-mateo','distraccion':'m1-2-distraction-mateo',
 'symbol':'m1-3-symbol-jordan','simbolo':'m1-3-symbol-jordan',
 'denotation':'m1-3-denotation-jordan','denotacion':'m1-3-denotation-jordan',
 'connotation':'m1-3-connotation-imani','connotacion':'m1-3-connotation-imani',
 'posture':'m1-7-posture-imani','postura':'m1-7-posture-imani',
 'eye contact':'m1-7-eye-contact-maya','contacto visual':'m1-7-eye-contact-maya',
 'gesture':'m4-5-gesture-maya','gesto':'m4-5-gesture-maya',
 'vocal delivery':'m1-7-vocal-delivery-jordan','expresion vocal':'m1-7-vocal-delivery-jordan',
 'pace':'m1-7-pace-mateo','ritmo':'m1-7-pace-mateo'
};
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const words=new Set(['symbol','simbolo','denotation','denotacion','connotation','connotacion']);
const lang=()=>doc.documentElement.lang.startsWith('es')?'es':'en';
const style=doc.createElement('style');style.textContent=`
.sl-vocab-deck{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:18px;margin:16px 0;align-items:stretch}
body details.sl-standalone-flip{position:relative;box-sizing:border-box;min-height:270px;min-width:0;padding:0;margin:0;border:1px solid #a79bcf;border-radius:20px;background:#fff;color:#191834;overflow:visible}
body details.sl-standalone-flip>summary{display:flex;box-sizing:border-box;min-height:268px;height:100%;flex-direction:column;align-items:center;justify-content:flex-end;gap:12px;padding:20px 16px 16px;margin:0;border:0;border-radius:19px;list-style:none;cursor:pointer;background:transparent;color:inherit;text-align:center}
body details.sl-standalone-flip>summary::-webkit-details-marker{display:none}
body details.sl-standalone-flip>summary::marker{content:""}
.sl-standalone-title{display:flex;flex:1;align-items:center;justify-content:center;font-size:clamp(23px,2.5vw,30px);font-weight:750;letter-spacing:-.035em;line-height:1.2;overflow-wrap:anywhere;text-align:center}
body details.sl-standalone-flip .sl-standalone-art{display:block;float:none;width:calc(100% + 32px);max-width:none;aspect-ratio:3/2;object-fit:cover;margin:0 -16px;border-radius:19px 19px 0 0;mask-image:linear-gradient(to bottom,#000 78%,transparent 100%)}
body details.sl-standalone-flip:has(.sl-standalone-art):not([open])>summary{padding-top:0;overflow:hidden}
body details.sl-standalone-flip .sl-standalone-cue{display:inline-block;align-self:center;max-width:calc(100% - 28px);box-sizing:border-box;padding:6px 15px;margin:1px 0 3px;border:1px solid #a38ce8;border-radius:999px;background:#f0eaff;color:#4e2d9d;font-size:15px;font-weight:700;line-height:1.4;box-shadow:0 0 0 2px #8d71ed28,0 0 12px #7652df42}
body details.sl-standalone-flip:not([open]) .sl-standalone-backcue,body details.sl-standalone-flip[open] :is(.sl-standalone-frontcue,.sl-standalone-title,.sl-standalone-art){display:none}
body details.sl-standalone-flip[open]{min-height:270px;padding:20px 20px 78px;background:#fff}
body details.sl-standalone-flip[open]>summary{position:absolute;bottom:0;left:0;right:0;min-height:0;height:auto;padding:10px 16px 16px;background:none}
body details.sl-standalone-flip .sl-standalone-backtitle{margin:0 0 12px;font-size:22px;font-weight:750;line-height:1.25}
body details.sl-standalone-flip:is(:hover,:focus-within){border-color:#7954d6}
body details.sl-standalone-flip:is(:hover,:focus-within) .sl-standalone-cue{border-color:#7954d6;box-shadow:0 0 0 2px #8d71ed44,0 0 15px #7652df65}
body details.sl-standalone-flip>summary:focus-visible{outline:3px solid #dd8400;outline-offset:4px}
:is([data-theme=dark],body.night,body.dark,.obsidian) details.sl-standalone-flip{background:#201f32;color:#f5f0ff;border-color:#756ba3}
:is([data-theme=dark],body.night,body.dark,.obsidian) details.sl-standalone-flip .sl-standalone-cue{background:#392b5a;color:#f0e9ff;border-color:#9b82ec;box-shadow:0 0 0 2px #b39aff2c,0 0 13px #b39aff4a}
:is([data-theme=dark],body.night,body.dark,.obsidian) details.sl-standalone-flip:is(:hover,:focus-within) .sl-standalone-cue{border-color:#c4b0ff;box-shadow:0 0 0 2px #b39aff55,0 0 15px #b39aff75}
@media(max-width:620px){.sl-vocab-deck{grid-template-columns:minmax(0,1fr)}}
`;
doc.head.append(style);
function add(node,tag,cls,txt){const n=doc.createElement(tag);n.className=cls;if(txt)n.textContent=txt;node.append(n);return n}
function paint(){
 const es=lang()==='es';
 const fresh=[...doc.querySelectorAll(locker?'details:not(.sl-standalone-flip)':'details.flash:not(.sl-standalone-flip)')].filter(d=>{
  const sum=d.querySelector(':scope > summary');
  return sum&&(!locker||words.has(fold(sum.textContent)));
 });
 for(const d of fresh){
   const sum=d.querySelector(':scope > summary');if(!sum)continue;
   const old=sum.querySelector(':scope > small');if(old&&/tap to check|toca para comprobar/i.test(old.textContent))old.remove();
   const title=sum.textContent.trim();
   d.classList.add('sl-standalone-flip');
   const outer=doc.createElement('span');outer.className='sl-standalone-title';while(sum.firstChild)outer.append(sum.firstChild);
   const slug=art[fold(title)];
   if(slug){const img=add(sum,'img','sl-standalone-art');img.src='media/vocabulary/'+slug+'.webp';img.alt='';img.width=348;img.height=232;img.loading='lazy';img.onerror=()=>img.remove()}
   sum.append(outer);
   add(sum,'span','sl-standalone-cue sl-standalone-frontcue',es?'↻ Voltear tarjeta':'↻ Flip card');
   add(sum,'span','sl-standalone-cue sl-standalone-backcue',es?'↻ Volver al término':'↻ Flip back');
   const back=doc.createElement('p');back.className='sl-standalone-backtitle';back.textContent=title;sum.after(back);
   const practice=window.SLWordPractice;
   const row=practice?.byName(fold(title));
   if(row)practice.append(d,row,es?'es':'en');
 }
 // Group only adjacent vocabulary cards, leaving the optional theory and other activities alone.
 for(const d of fresh){if(!d.isConnected||d.parentElement.classList.contains('sl-vocab-deck'))continue;
   const run=[d];for(let n=d.nextElementSibling;n&&n.matches('details.sl-standalone-flip');n=n.nextElementSibling)run.push(n);
   const grid=doc.createElement('div');grid.className='sl-vocab-deck';d.before(grid);grid.append(...run);
   const parent=grid.parentElement;
   if(parent&&!parent.querySelector('.slWpMore')){
     const chapter=locker?'u1-symbols-and-meaning':file==='lesson12.html'?'u1-respectful-audience':'u1-classroom-orientation';
     window.SLWordPractice?.extraDeck(parent,chapter,lang(),locker?['symbol','denotation','connotation']:[]);
     const more=parent.querySelector('.slWpMore');if(more)grid.after(more);
   }
 }
 for(const d of doc.querySelectorAll('.sl-standalone-flip')){
   const front=d.querySelector('.sl-standalone-frontcue'),back=d.querySelector('.sl-standalone-backcue');
   const f=es?'↻ Voltear tarjeta':'↻ Flip card',b=es?'↻ Volver al término':'↻ Flip back';
   if(front&&front.textContent!==f)front.textContent=f;if(back&&back.textContent!==b)back.textContent=b;
 }
}
doc.addEventListener('click',e=>{
 const d=e.target.closest?.('.sl-standalone-flip[open]');
 if(d&&!e.target.closest('button,a,input,select,textarea,summary,label,audio,video,[role=button]')&&!String(window.getSelection()))d.open=false;
});
let queued=false;const scan=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;paint()})};
new MutationObserver(scan).observe(doc.body,{childList:true,subtree:true});new MutationObserver(scan).observe(doc.documentElement,{attributes:true,attributeFilter:['lang']});paint();
})();
