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
 const hide=(s,x)=>s.replace(new RegExp('(^|[^\\p{L}])'+term(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','giu'),'$1___');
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
function drawEnding(last,rng=Math.random){
 if(last!==5 && rng()<(last==null ? .1 : 1/9))return 5;
 const pool=[0,1,2,3,4].filter(i=>i!==last);
 return pool[Math.floor(rng()*pool.length)];
}
const crew=['Imani','Maya','Mateo','Jordan'];
const coats=['#21b99e','#d16696','#677ee8','#e19339'];
const skins=['#945337','#ce8559','#bf7349','#76432e'];
const hair=['#241825','#3a2023','#251d25','#191520'];
const TAU=Math.PI*2;
function paintKit(g){
 const circle=(x,y,r,c,h=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,TAU);g.fill()};
 const box=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const line=(c,w,...a)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()};
 const glow=(x,y,r,c)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,c.slice(0,7)+'00');circle(x,y,r,gr)};
 function grad(y,h,...colors){const gr=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr}
 function at(x,y,s,rotate,fn){g.save();g.translate(x,y);g.scale(s,s);g.rotate(rotate);fn();g.restore()}
 return {circle,box,line,glow,grad,at}
}
function portrait(g,i,front){
 const {circle,box,line,at}=paintKit(g),c=hair[i],skin=skins[i];
 if(i<2)circle(0,3,23,c,28);
 circle(0,-1,19,skin,21);
 for(const d of [-1,1])circle(d*18,2,3.6,skin,5);
 if(front){
   for(const d of [-1,1]){
     circle(d*7,1,2.3,'#24121e',3);circle(d*7-0.6,0,0.8,'white');
     line(c,1.8,d*4,-5,d*8,-6,d*11,-5);
   }
   line('#532430',2,-5,10,0,12,5,10);
 }else circle(0,-2,20,c,20);
 if(i===0){
   circle(0,-16,21,c,11);
   for(let n=-5;n<=5;n++){
     const x=n*4;line('#231421',4,x*.7,-22,x,-14,x*1.12,front&&Math.abs(n)<4?-11:28+4*Math.sin(n));
     line('#60404b',.9,x*.7,-22,x,-14,x*1.12,front&&Math.abs(n)<4?-11:26);
     if(Math.abs(n)>3)box(x*1.12-2,21,4,4,'#ffd978');
   }
 }else if(i===1){
   for(const d of [-1,1])at(d*11,-15,1,d*.64,()=>circle(0,0,14,c,9));
   for(let n=-2;n<=2;n++)if(!front||Math.abs(n)===2){
     const x=n*10;line(c,11,x,-7,x+2,8,x-1,19,x+3,30);
     line('#65383b',1.6,x,-7,x+2,8,x-1,19,x+3,30);
   }
 }else{
   circle(0,-15,20,c,10);
   for(let j=0;j<18;j++){
     const a=j*2.4;circle(Math.cos(a)*(i===2?19:16),-17+Math.sin(a)*8, i===2?6:4,c);
     circle(Math.cos(a)*16,-19+Math.sin(a)*8,2,'#ffffff0c');
   }
 }
}
function cinema(g,k,time,words,gold,ultimate){
 const {circle,box,line,glow,grad,at}=paintKit(g);
 const {sin,cos,PI}=Math,clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>{n=clamp(n);return n*n*(3-2*n)};
 const open=ease((time-.85)/1.55),tint=gold?'#ffcf64':ultimate?'#50f1d8':'#b091ff';
 const steel=grad(30,350,'#ececff','#7181a5','#242e54','#919bc0','#34345b');
 const brass=grad(30,350,'#fff7c1','#d39242','#81502c','#ffd68a','#794b2d');
 const metal=gold?brass:steel;
 box(0,0,1000,430,grad(0,430,'#0b1026','#252344','#0b1026'));
 for(let d of [-1,1]){
   for(let n=0;n<4;n++){
     const x=500+d*(248+n*98);
     box(x-45,0,90,350,'#090f25',10);
     box(x-42,0,84,346,grad(0,350,'#252e50','#121631','#272949'),9);
     for(let j=0;j<8;j++)box(x-24,127+j*12,48,4,'#080e21',2);
     for(let j of [24,314])circle(x,j,4,'#7682a2');
   }
   let x=500+d*294;glow(x,165,130,tint+'44');box(x-4,36,8,260,tint,4);box(x-2,38,4,256,'#f5f6ff',2);
 }
 box(0,348,1000,82,grad(348,82,'#394363','#1c213f','#090f24'));
 for(let x=-700;x<=1700;x+=125)line('#080e2580',2,500+(x-500)*.44,348,x,430);
 for(let y of [357,374,401])line('#080e2577',2,0,y,1000,y);
 for(let [r,c] of [[193,'#090c20'],[188,metal],[180,'#1a203c'],[167,metal],[161,'#060b21'],[155,'#3a2336']])circle(500,181,r,c);
 for(let j=0;j<36;j++)at(500,181,1,j*TAU/36,()=>{circle(0,174,4,'#080b1d');circle(0,173,2.4,'#aaaec1')});
 g.save();g.beginPath();g.arc(500,181,155,0,TAU);g.clip();
 box(342,24,316,314,grad(25,312,'#55283c','#ec9043','#fff4b0','#ffe5a2'));
 for(let n=0;n<10;n++){
   let x=290+46*n;line('#fff9cf55',17,500,300,x,0);
 }
 glow(500,198,194,'#fff8bfff');
 if(k===0){
   for(let j=0;j<3;j++){
     for(let m=0;m<16;m++){
       const h=33+10*sin(m*3+j);
       box(374+m*16,124+j*56-h,14,h,['#953653','#254279','#278987','#f19238'][m%4],2);
       box(375+m*16,117+j*56,12,2,'#ffdc82');
     }
     box(364,124+j*56,272,8,'#6a3442');
   }
   glow(500,167,110,'#fff5aacc');
   at(500,147+sin(time*3)*4,1,0,()=>{for(let d of [-1,1]){line('#8e3a43',7,0,18,d*40,9);line('#fff9cf',32,d*15,-2,d*25,-5);line('#e5b468',2,0,-11,0,15)}})
 }
 g.restore();
 if(open){
   g.save();g.globalAlpha=open*.8;g.beginPath();g.moveTo(404,300);g.lineTo(596,300);g.lineTo(905,430);g.lineTo(95,430);g.fillStyle=grad(300,130,'#ffde91','#ffbd6155','#ffbd6100');g.fill();g.restore();
   glow(500,288,204,'#ffc45555');
 }
 // The hinge and door thickness remain visible at 90 degrees.
 const angle=open*1.94,dx=655-155*cos(angle);
 for(let b=0;b<36;b+=3)circle(dx-b*sin(angle),181,Math.abs(cos(angle))*156+2, b%9?'#445071':'#7480a2',156);
 g.save();g.translate(dx,181);g.scale(Math.max(.002,Math.abs(cos(angle))),1);
 for(const [r,c] of [[156,'#11142b'],[151,metal],[140,'#29304b'],[135,metal],[121,'#1a1e39'],[115,'#313959'],[108,'#141731']])circle(0,0,r,c);
 at(0,0,1,ease(time/.98)*PI*1.55,()=>{
   for(let n=0;n<60;n++)at(0,0,1,n*TAU/60,()=>line(n%5?'#858aad':tint,n%5?2:4,0,99,0,n%5?95:88));
   for(let n=0;n<6;n++)at(0,0,1,n*TAU/6,()=>{line('#0e0e25',16,0,13,0,76);line(metal,10,0,14,0,76);circle(0,76,9,tint)});
   circle(0,0,43,metal);circle(0,0,37,'#100f26');circle(0,0,32,tint);circle(0,0,27,'#1c1a37');
   circle(0,-5,8,'#fff1ca');box(-4,-4,8,18,'#fff1ca',2)
 });g.restore();
 for(const y of [103,239]){box(648,y-17,24,36,'#121933',5);box(650,y-15,20,30,'#a2aec6',4)}
 for(let j=0;j<68;j++){
   const phase=(j*.617+time*.22)%1;
   const x=500+sin(j*40)*(100+phase*295),y=357-320*phase;
   const r=(k===3?4:2)*open*sin(PI*phase);
   if(r>0){circle(x,y,r,'#fff2ad');if(j%4===0)circle(x,y,r*.24,'#fffbdc',r*3)}
 }
 if(k===3)for(let j=0;j<4;j++){
   const y=340-((time*65+j*75)%305),x=500+(j%2?1:-1)*(206+32*sin(j+time));
   at(x,y,open,0,()=>{g.font='bold 21px sans-serif';g.textAlign='center';const word=words[j%words.length],ww=Math.min(258,g.measureText(word).width+30);box(-ww/2,-23,ww,35,'#352341',14);g.fillStyle='#ffe385';g.fillText(word,0,1,ww-15)})
 }
 const actors=[[1],[2,3],[0,1,2,3],[1,0],[0,1,2,3],[0,1,2,3]][k];
 const five=k===1?Math.sin(PI*clamp((time-.25)/1.45)):0;
 function walk(i,n){
   const side=n%2?1:-1,lead=k===2&&n===0;
   const start=lead?500:k===1?500+side*60:500+side*(200+Math.floor(n/2)*130);
   const delay=(k===5?2.35:1.48)+n*.24,progress=clamp((time-delay)/2.45);
   const end=500+(actors.length===1?0:side*(29+Math.floor(n/2)*52));
   const x=start+(end-start)*progress,y=393+Math.floor(n/2)*14-progress*(lead?102:83);
   const step=sin(progress*PI*10),s=(1-progress*.38)*(i===1?.96:1);
   const lift=4*Math.abs(step)+(k===1?10*five:0);
   circle(x,y,35*s,'#08082266',6*s);
   at(x,y-lift,s,0,()=>{
     for(let d of [-1,1]){
       let ankle=d*(11+step*5),ay=lift-10*Math.max(0,step*d);
       line('#11152c',15,d*10,-69,d*(11+step*2),-36,ankle,ay-5);
       line('#41425b',3,d*14,-67,d*(15+step*2),-36,ankle+4*d,ay-6);
       line('#d8e1ff',8,ankle-4,ay-3,ankle+5,ay-3)
     }
     for(let d of [-1,1]){
       const hand=k===1&&d===-side?five:lead&&d===1?1-ease(time-1):0;
       const cheer=(k===4||ultimate||gold)&&progress>.8?ease((progress-.8)*5):0;
       const raised=Math.max(hand,cheer);
       let hx=d*(28+step*7+raised*32),hy=-65-raised*82+d*step*5;
       if(lead&&d===1&&time<1.8){hx+=sin(time*6)*15;hy-=cos(time*6)*13}
       line('#11152b',16,d*17,-110,d*(25+raised*14),-88-raised*30,hx,hy);
       line(coats[i],11,d*17,-110,d*(25+raised*14),-88-raised*30,hx,hy);
       circle(hx,hy,7,skins[i])
     }
     box(-22,-121,44,62,'#121932',12);box(-21,-120,42,54,coats[i],12);
     box(-18,-112,36,43,'#252942',9);box(-15,-104,30,20,'#373d5e',7);
     g.font='bold 14px monospace';g.textAlign='center';g.fillStyle='white';g.fillText(crew[i][0],0,-89);
     line('#ffde91',2,-9,-78,9,-78);
     at(0,-139,1,step*.045,()=>portrait(g,i,false));
   })
 }
 // Duke bounds across the foreground, overtakes the crew, and turns back at the threshold.
 function duke(){
   const p=clamp((time-.55)/2.15),q=clamp((time-2.7)/.8),u=sin(PI*p*13);
   const x=-75+575*p,y=410-p*140-35*q,s=1.4-.39*p;
   circle(x,y,42*s,'#36223866',7*s);
   at(x,y-8*Math.abs(u),s,0,()=>{
     for(let d of [-1,1])for(let a of [-1,1])line('#fff1ce',11,d*19+a*6,-27,d*22+a*7+u*d*9,-5-Math.abs(u*a)*5);
     circle(-34,-38,9,'#fff2d6');circle(0,-35,35,'#cd824b',25);
     box(-27,-61,41,35,'#b52e35',10);box(-23,-57,33,22,'#f14a38',8);box(-15,-51,17,5,'#ffda7c',2);
     at((1-q)*25,-57,1,u*.07,()=>{
       circle(0,0,26,'#f6e0b8',23);for(let d of [-1,1]){
         circle(21*d,-13,10,'#77402e',12);circle(11*d,-5,9,d===1?'#c27e46':'#fff3d9');
         circle(10*d,-5,4,'#1c1522');circle(10*d+1,-6,1,'white')
       }
       circle(0,14,8,'#eb6d79',10);
       for(let d of [-1,1])circle(d*8,8,12,'#fff6e1',10);
       circle(0,3,8,'#28202e',6);
     })
   })
 }
 if(k===5&&time>2.25)duke();
 actors.forEach(walk);
 if(k===5&&time<=2.25)duke();
 if(five>.9)glow(500,232,34,'#ffeb95dd');
 if((gold||ultimate)&&time>4.95){
   const rise=ease((time-4.95)/.8);
   for(let i=0;i<4;i++){
     const x=[68,146,854,932][i];
     at(x,490-rise*(128+8*(i%2)),1,0,()=>{
       circle(0,0,37,tint);circle(0,0,34,coats[i]);portrait(g,i,true)
     })
   }
 }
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
#sl2 .vb .console{background:linear-gradient(114deg,#1f2642,#292044);border:1px solid #524872;border-radius:20px;display:flex;align-items:center;gap:clamp(15px,3vw,34px);padding:clamp(14px,2.3vw,26px);margin-bottom:19px}
#sl2 .vb .console>div:first-child{flex:1;min-width:0}
#sl2 .vb .console h2{font-size:clamp(22px,3vw,34px);margin:4px 0;color:#fffbff}
#sl2 .vb .console .muted{color:#dfd7ff;font-size:16px;font-weight:620}
#sl2 .vb .console .dial{width:clamp(94px,14vw,150px);background:radial-gradient(circle,#101429 46%,transparent 47%),repeating-conic-gradient(#e8e5ff 0 1.4deg,#16172d 1.4deg 6deg);border:6px solid #a1a7c5;box-shadow:0 0 0 3px #343654,0 0 0 5px #757999,0 6px 0 6px #121329,0 9px 30px #9267ff77,inset 0 0 0 5px #17152c}
#sl2 .vb .console .dial:before{border:5px solid #8963ed;border-top-color:#81fbdf;box-shadow:0 0 10px #6743bf,inset 0 0 7px #a16afd;inset:15%;transition:transform .82s cubic-bezier(.18,.85,.32,1.08)}
#sl2 .vb .console .dial b{color:#b0ffea;font-size:clamp(22px,3vw,32px);text-shadow:0 0 12px #57e4ff77;letter-spacing:.05em}
#sl2 .vb .pins{display:flex;gap:5px;flex-wrap:wrap;margin-top:14px}
#sl2 .vb .pins i{width:clamp(19px,3vw,32px);height:26px;position:relative;display:grid;place-items:center;background:#16182f;border:1px solid #555877;border-radius:7px;color:#a6adc8;font:800 15px/1 sans-serif}
#sl2 .vb .pins i[data-state=next]{color:#fbdb93;background:#503941;border-color:#f4c078}
#sl2 .vb .pins i[data-state=done]{background:#84eed6;color:#142137;border-color:#a8ffe0;box-shadow:0 0 12px #79ffd338}
#sl2 .vb .pins i:empty:before{content:'';width:10px;height:8px;position:absolute;top:11px;background:currentColor;border-radius:2px}
#sl2 .vb .pins i:empty:after{content:'';width:5px;height:6px;position:absolute;top:5px;border:1.5px solid currentColor;border-radius:5px 5px 0 0}
#sl2 .vb .brief{background:linear-gradient(120deg,#26243d,#1d1d34);border:1px solid #4a4866;border-radius:19px;padding:clamp(15px,2.8vw,26px);display:flex;align-items:center;gap:20px}
#sl2 .vb .brief>div{flex:1;min-width:0}
#sl2 .vb .brief .row{margin:0 0 13px}
#sl2 .vb .brief .photo{width:32%;margin:0;object-fit:cover}
#sl2 .vb .brief .tag{font:750 14px/1.4 sans-serif;letter-spacing:.045em}
#sl2 .vb .brief .prompt{font-size:clamp(19px,2.45vw,26px);line-height:1.32;font-weight:690;letter-spacing:-.016em}
#sl2 .vb .sceneText{margin-top:8px;line-height:1.42;color:#e0ddfb;font-size:clamp(17px,2vw,21px)}
#sl2 .vb .brief canvas{width:46px;height:46px;border-radius:50%;flex:none}
#sl2 .vb .brief .speaker{flex:1;min-width:120px}
#sl2 .vb .brief .tools{margin:15px 0 0}
#sl2 .vb .tools button{padding:7px 15px;background:#373353;border-color:#625981}
#sl2 .vb .tools button:hover{background:#504675}
#sl2 .vb .options button{display:flex;align-items:center;gap:12px;border-color:#514b72;background:linear-gradient(120deg,#282645,#26233a);line-height:1.36;min-width:0}
#sl2 .vb .options button:before{content:attr(data-letter);background:#383257;color:#ddceff;min-width:32px;text-align:center;font:700 16px/32px monospace;border-radius:9px}
#sl2 .vb .options button.good{background:#123d39;border-color:#88f2da}
#sl2 .vb .options button.miss{background:#502c2d}
#sl2 .vb .options button.good:before{background:#90f4d5;color:#143343}
#sl2 .vb .film{width:100%;display:block;border-radius:16px;background:#111732;border:1px solid #615582;aspect-ratio:100/43}
#sl2 .vb .filmTitle{font-size:clamp(20px,3vw,28px);font-weight:770;line-height:1.2}
#sl2 .vb .reel{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
#sl2 .vb .reel button[aria-pressed=true]{border-color:#89ffe0;color:#abffef;background:#143b3b}
#sl2 .vb .record{font-weight:700;color:#ffdd99}
#sl2 .vb .mode{border-top:3px solid #9784dc}
#sl2 .vb .mode:nth-child(3n+2){border-top-color:#73d6c4}
#sl2 .vb .mode:nth-child(3n){border-top-color:#efb870}
@media(max-width:620px){#sl2 .vb .brief{flex-direction:column-reverse;align-items:stretch;gap:13px}#sl2 .vb .brief .photo{width:100%;max-height:170px;object-position:50% 36%}#sl2 .vb .console{align-items:flex-start}#sl2 .vb .console .dial{width:76px;border-width:4px;margin-top:6px}#sl2 .vb .console .dial b{font-size:18px}#sl2 .vb .console .dial:before{border-width:3px}#sl2 .vb .pins{gap:3px}#sl2 .vb .console .muted{font-size:14px}}
@media(prefers-reduced-motion:reduce){#sl2 .vb .console .dial:before{transition:none}}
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
 let pins,rows,body,mode,deck,idx,streak,peak,errors,dial,meter,stage,count,ctx,sound=false,module=1;
 const titles=es?['El descubrimiento','La celebración','La estratega','El premio','El equipo ideal','La sorpresa']:['The Discovery','The Celebration','The Mastermind','The Jackpot','The Dream Team','The Surprise'];
 const captions=es?['Maya descubre una biblioteca secreta.','Mateo y Jordan chocan las manos y entran juntos.','Imani gira el dial y guía al equipo.','Las palabras de la misión flotan entre destellos dorados.','Los cuatro entran juntos y celebran.','¡Duke se adelanta y llega primero!']:['Maya finds a secret library of glowing books.','Mateo and Jordan high-five and step inside.','Imani spins the dial and leads the crew inside.','The words from your mission float through a shower of gold.','All four friends enter the vault and cheer.','Duke races past the crew and gets there first!'];
 let stopFilm=()=>{};
 function film(parent,k,review=false){
   stopFilm();
   const words=review?unique(rowsFor(cards)).slice(0,4).map(c=>c.term[l]):deck.map(c=>c.term[l]);
   const gold=!review&&!errors.length,ultimate=!review&&mode===5;
   const canvas=el(parent,'canvas','','film');canvas.width=1400;canvas.height=602;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',captions[k]);
   const g=canvas.getContext('2d');g.scale(1.4,1.4);
   const bar=el(parent,'div','','row spread'),copy=el(bar,'div');
   const name=el(copy,'div','','filmTitle'),caption=el(copy,'div','','muted');
   const motion=w.matchMedia('(prefers-reduced-motion: reduce)');
   let raf=0,running=false;
   function draw(s){cinema(g,k,s,words,gold,ultimate)}
   function end(){
     w.cancelAnimationFrame(raf);running=false;draw(6);
     name.textContent=titles[k];caption.textContent=captions[k];
     action.textContent=t('Replay ending','Repetir final');
   }
   function play(){
     if(running){end();return}
     running=true;action.textContent=t('Skip animation','Omitir animación');
     name.textContent=t('Opening the vault…','Abriendo la bóveda…');caption.textContent='';
     let begin,previous=-100;
     function tick(now){
       if(!canvas.isConnected)return;
       if(begin===undefined)begin=now;
       if(now-begin>=6000){end();return}
       if(now-previous>=1000/32){draw((now-begin)/1000);previous=now}
       raf=w.requestAnimationFrame(tick)
     }
     draw(0);raf=w.requestAnimationFrame(tick)
   }
   const action=btn(bar,'',play);
   stopFilm=()=>{w.cancelAnimationFrame(raf);running=false};
   if(motion.matches)end();else play();
 }
 function reviewRoom(){
   page(false);
   el(body,'div',t('Preview only · No progress saved','Solo vista previa · No se guarda el progreso'),'tag');
   el(body,'h1',t('Vault Breakers · Endings','Vault Breakers · Finales'));
   const nav=el(body,'div','','reel'),screen=el(body,'div');
   function select(i){
     screen.replaceChildren();film(screen,i,true);
     Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   }
   titles.forEach((v,i)=>btn(nav,v,()=>select(i)));
   select(0);btn(body,t('Play Vault Breakers','Jugar a Vault Breakers'),home,'choice')
 }
 function collection(){
   const found=titles.filter((_,i)=>stats['film'+i]);
   const d=el(body,'details');d.style.margin='14px 0';
   const summary=el(d,'summary',t('Endings discovered · ','Finales descubiertos · ')+found.length+' / 6');
   summary.style.cursor='pointer';const grid=el(d,'div','','reel'),screen=el(d,'div');
   titles.forEach((name,i)=>{
     if(stats['film'+i])btn(grid,name,()=>{stopFilm();screen.replaceChildren();film(screen,i,true)});
     else el(grid,'span','◇ '+(i+1),'muted')
   });
   if(found.length===6)el(d,'span',t('✦ Story collector','✦ Coleccionista de historias'),'badge');
 }
 function chime(win){
   if(!sound||!w.AudioContext)return;
   try{ctx=ctx||new AudioContext();ctx.resume();
     // A short mechanical ratchet followed by the musical unlock.
     for(let j=0;j<(win?9:4);j++){
       const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+j*(win ? .095 : .043);
       o.type='triangle';o.frequency.setValueAtTime(850+j*60,at);o.frequency.exponentialRampToValueAtTime(90,at+.04);
       g.gain.setValueAtTime(.07,at);g.gain.exponentialRampToValueAtTime(.0001,at+.058);
       o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.06)
     }
     (win?[392,494,587,784]:[523,659]).forEach((hz,i)=>{
     const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+i*.11;
     o.frequency.value=hz;g.gain.setValueAtTime(.05,at);g.gain.exponentialRampToValueAtTime(.0001,at+.28);
     o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.3)
   })}catch{}
 }
 function alignGame(){
   // Account for the course's sticky navigation and the document scroll padding.
   if(!body.getBoundingClientRect)return;
   const header=document.querySelector('header');
   const inset=header?header.getBoundingClientRect().height:0;
   w.scrollBy({top:body.getBoundingClientRect().top-inset-10,behavior:'instant'});
 }
 function page(cover){stopFilm();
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
   awards();collection();
   el(body,'div',t('Untimed and ungraded. Retry as often as you like. ','Sin límite de tiempo ni calificación. Inténtalo cuantas veces quieras. ')+(ephemeral?t('Progress lasts until reload.','El progreso dura hasta recargar.'):t('Progress stays in this browser.','El progreso se guarda en este navegador.')),'muted');
   const nav=el(body,'div','','row');link(nav,t('Vocabulary Vault','Banco de vocabulario'),'vault');link(nav,t('Speaking Arcade','Arcade de oratoria'),'games');
   if(deck){focus(h);alignGame()}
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
   const bar=el(body,'div','','console'),info=el(bar,'div');
   el(info,'span','Vault Breakers','tag');el(info,'h2',labels[m]+(m===4?' · '+module:''));
   count=el(info,'div','','muted');dial=el(bar,'div','','dial');dial.setAttribute('aria-hidden','true');el(dial,'b','00');
   meter=el(body,'progress');meter.max=deck.length;meter.setAttribute('aria-label',t('Locks opened','Cerraduras abiertas'));
   meter.style.display='none';
   pins=el(info,'div','','pins');pins.setAttribute('aria-hidden','true');
   deck.forEach(()=>el(pins,'i'));
   stage=el(body,'div');
   const foot=el(body,'div','','row spread');
   btn(foot,t('Exit mission','Salir de la misión'),home);
   if(w.AudioContext){const b=btn(foot,t('Sound','Sonido'),()=>{sound=!sound;paint();if(sound)chime(false)});
     function paint(){b.setAttribute('aria-pressed',String(sound));b.textContent=t('Sound ','Sonido ')+(sound?t('on','activado'):t('off','desactivado'))}paint()}
   question()
 }
 function score(n){
   Array.from(pins.children).forEach((pin,i)=>{pin.dataset.state=i<n?'done':i===n?'next':'locked';pin.textContent=i<n?'✓':''});
   meter.value=n;dial.style.setProperty('--a',(n*137+Math.floor(streak/5)*360)+'deg');dial.firstChild.textContent=String(n).padStart(2,'0');
   count.textContent=n+' / '+deck.length+t(' open  ·  Streak ',' abiertas  ·  Racha ')+streak;
 }
 function question(){
   w.speechSynthesis?.cancel();stage.replaceChildren();score(idx);
   const c=deck[idx],kind=mode===2?Math.floor(idx/3):idx%5;
   const q=challenge(c,kind,rows,l),who=['Imani','Maya','Mateo','Jordan'][idx%4];
   const panel=el(stage,'div','','brief'),content=el(panel,'div');
   const top=el(content,'div','','row'),face=el(top,'canvas');face.width=112;face.height=112;face.setAttribute('aria-hidden','true');
   const g=face.getContext('2d');g.scale(2,2);g.translate(28,29);paintKit(g).circle(0,0,29,coats[idx%4]);portrait(g,idx%4,true);
   const speaker=el(top,'div','','speaker');
   el(speaker,'strong',who);
   const heading=el(speaker,'div',t('Lock ','Cerradura ')+(idx+1)+'   /   '+kinds[kind],'tag');
   if(kind===0)photo(panel,c);
   const split=q.prompt.indexOf('? ');
   const main=el(content,'div',split<0?q.prompt:q.prompt.slice(0,split+1),'prompt');
   if(split>=0)el(content,'div',q.prompt.slice(split+2),'sceneText');
   const help=el(content,'div','','row tools'),hint=el(stage,'div'),options=el(stage,'div','','grid options'),feedback=el(stage,'div');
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
   for(const [letter,choice] of q.choices.entries()){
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
       if(streak===5)el(feedback,'div',t('✦ Five in a row!','✦ ¡Cinco seguidas!'),'record');
       score(idx+1);chime(false);hint.replaceChildren();
       const note=el(feedback,'div','','note');
              el(note,'strong',who+' · '+(missed?t('You got it!','¡Lo lograste!'):t('Lock opened!','¡Cerradura abierta!')));
       el(note,'div',c.term[l]+' — '+c.def[l]);
       el(note,'div',c.model.example[l],'muted');
       el(note,'div',t('Say it aloud · ','Dilo en voz alta · ')+c.model.starter[l],'muted');
       const next=btn(feedback,idx+1===deck.length?t('Open the vault →','Abrir la bóveda →'):t('Next lock →','Siguiente cerradura →'),()=>{if(++idx===deck.length)finish();else question()},'choice');
       focus(next)
     });
     b.dataset.letter='ABCD'[letter];
   }
   main.setAttribute('role','heading');main.setAttribute('aria-level','3');main.tabIndex=-1;main.style.outline='none';main.focus({preventScroll:true});alignGame()
 }
 function finish(){
   page(false);chime(true);
   const k=drawEnding(stats.lastFilm),best=peak>(stats.peak||0);
   stats.lastFilm=k;stats['film'+k]=true;
   stats.peak=Math.max(stats.peak||0,peak);
   [true,peak>=5,!errors.length&&deck.length>=5,mode===5].forEach((ok,i)=>{if(ok)stats['badge'+i]=true});save();
   const bar=el(body,'div','','row spread'),title=el(bar,'h1',t('Vault unlocked!','¡Bóveda abierta!'));
   if(mode===5)el(bar,'span',t('Ultimate Heist · Team victory','Gran golpe · Victoria en equipo'),'badge');
   if(best)el(bar,'span',t('★ Personal best','★ Récord personal'),'record');
   film(body,k);
   el(body,'div',(deck.length-errors.length)+' / '+deck.length+t(' on the first try · Best streak this round ',' al primer intento · Mejor racha de la ronda ')+peak,'prompt');
   awards();
   if(errors.length){
     el(body,'h2',t('Review these words','Repasa estas palabras'));
     for(const c of errors)el(body,'div',c.term[l]+' — '+c.def[l],'note');
   }
   const nav=el(body,'div','','row');
   btn(nav,t('Play again','Jugar de nuevo'),()=>start(mode),'choice');btn(nav,t('Choose a mission','Elegir misión'),home);link(nav,t('Vocabulary Vault','Banco de vocabulario'),'vault');focus(title);alignGame()
 }
 if(new URLSearchParams(w.location.search).get('vbReview')==='1')reviewRoom();else home()
}
w.SL2.addRoute('breakers',{view:()=>'<div id="sl2-main" class="wrap sl2 app-view" data-notr><div class="vb" id="vbRoot"></div></div>',after:mount});
if(w.MutationObserver)new MutationObserver(()=>{const r=document.getElementById('vbRoot');if(r?.lang&&r.lang!==document.documentElement.lang.slice(0,2))mount()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})(window);
