#!/usr/bin/env node
// Turn a checked-out, version-pinned release into the development preview site (Nov 28, 2026; D0-D5).
//   node tools/preview/prepare-preview.mjs SITE_DIR --tag preview-u1-rcN --commit <40-hex sha> [--date YYYY-MM-DD]
// Run by the speaking-lab-preview workflow (docs/preview/preview.yml) on the pinned checkout, after the tests and before the
// upload. It only changes the copy it is given:
//   1. data/preview.json = { channel: "preview", build: { tag, commit, date } } (the banner shows the build, D4);
//   2. <meta name="robots" content="noindex, nofollow"> in every page (search engines are asked not to list it, D4);
//   3. (removed Dec 9, 2026, Module 1 preview beta: the Learning Insights prototype is an internal review tool and is no
//      longer added to the public preview; its files are not in this release);
//   4. then runs the pre-publication check (tools/preview/prepublish-check.mjs --preview) and fails on any problem.
// The Canvas safeguard (D4) and name badges until likeness approval (D2) are already in the site code and data.
import { runInNewContext } from "node:vm";
import { rmSync, readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export function reflectionReady(value) {
  if (typeof value !== 'string' || /_{2,}/.test(value)) return false;
  const s=value.normalize('NFC').toLowerCase();
  const words=s.match(/\p{L}[\p{L}\p{M}]*/gu)||[];
  // Allow languages normally written without spaces.
  return new Set(words).size>=2 && words.some(w=>[...w].length>1) ||
    new Set(s.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/gu)||[]).size>=2;
}

export function lockerGoal(key,lesson) {
  const pair=(en,es)=>({en,es});
  const option=(id,correct,en,es,why,porque)=>({id,correct,text:pair(en,es),feedback:pair(why,porque)});
  const learn=pair('I can explain how an everyday object can be a symbol of who I am.','Puedo explicar cómo un objeto cotidiano puede representar quién soy.');
  const lang=pair('I can introduce myself to my classmates by explaining what three objects in my locker mean to me.','Puedo presentarme ante mi clase y explicar qué significan para mí tres objetos de mi casillero.');
  const check={key,lesson:lesson.id,id:'locker158',nid:'objcheck:'+key+':locker158',kind:'single',aligns:'learn',
    prompt:pair('In My Virtual Locker, which example shows what an object says about you?','En Mi casillero virtual, ¿qué ejemplo muestra lo que un objeto dice de ti?'),
    options:[
      option('a',false,'My guitar has six strings and a wooden body.','Mi guitarra tiene seis cuerdas y un cuerpo de madera.','You described the guitar. What makes it important to you?','Describiste la guitarra. ¿Por qué es importante para ti?'),
      option('b',true,'My guitar represents patience because I practice a little every day.','Mi guitarra representa la paciencia porque practico un poco cada día.','You connected the guitar to a personal quality and explained why.','Relacionaste la guitarra con una cualidad personal y explicaste por qué.'),
      option('c',false,'I keep my guitar in a case beside my desk.','Guardo mi guitarra en un estuche junto a mi escritorio.','You told us where it goes. What does it represent?','Nos dijiste dónde la guardas. ¿Qué representa para ti?')
    ],explanation:pair('Connect an object to a part of your identity and explain the connection.','Relaciona un objeto con una parte de tu identidad y explica la relación.')};
  return {data:{...lesson,title:pair('My Virtual Locker','Mi casillero virtual'),objectives:{learn,lang}},check};
}
function replace(s,from,to){
  if(!s.includes(from))throw Error('Lesson quality check could not locate '+from);
  return s.replace(from,()=>to);
}
export function guided(s){
  const point='var lc = (seenKey[key] || later)';
  s=replace(s,'function lessonChecksFor(',lockerGoal.toString()+'\n  function lessonChecksFor(');
  const own='own = lessonChecksFor(key, L, api.objchecks, o.path, ctx())';
  s=replace(s,own,"own = (L.id==='u1-symbols-and-meaning' && o.path!=='col') ? [lockerGoal(key,L).check] : lessonChecksFor(key, L, api.objchecks, o.path, ctx())");
  const route='function routeGoalHtml(L, g, o) {';
  s=replace(s,route,route+"\n      if(L.id==='u1-symbols-and-meaning' && o.path!=='col') L=lockerGoal(g.key,L).data;");
  return replace(s,point,`if (F.path !== 'col' && lessonData?.id === 'u1-symbols-and-meaning') {
          const locker=lockerGoal(key,lessonData);
          const lid=lessonData.id;
          seenKey[key]=1;
          out.push({id:'goals:'+key+':'+lid,screen:'goals',kind:'goals',key,own:true,lessonNo:n,lessonData:locker.data,title:TITLES.objectives,expect:EXPECT.objectives,expectKey:'objectives'});
          out.push({id:'check:'+key+':'+lid,screen:'check',kind:'check',key,own:true,checks:[locker.check],gid:key+'.'+lid,lessonNo:n,lessonData:locker.data,title:TITLES.objcheck,expect:EXPECT.objcheck,expectKey:'objcheck'});
          return;
        }
        `+point);
}
const en='Use at least two different words and fill in any blanks.';
const es='Usa al menos dos palabras distintas y completa los espacios.';
export function shared(s){
  s=replace(s,"function valid(s){return /\\p{L}/u.test(s)&&!s.includes('___')}",reflectionReady.toString()+'\nfunction valid(s){return reflectionReady(s)}');
  s=replace(s,"const field=add(area,'textarea');","add(area,'small',t('"+en+"','"+es+"'));\n  const field=add(area,'textarea');");
  // The renderer already supplies the verdict for each choice.
  return s.replace(/^(\s*)"(?:Yes|Sí)\. /gm,'$1"');
}
export function standalone(file,s){
  const rule='('+reflectionReady.toString()+')';
  switch(file){
    case 'finding-your-voice.html':
      s=replace(s,"/[a-záéíóúüñ]/i.test(s.r||'')&&!s.r.includes('___')",rule+'(s.r)');
      return replace(s,"Write your reflection to finish. One honest sentence is enough.","Write your reflection. "+en).replace(/Escribe tu reflexión[^'\n]{0,95}frase sincera\./,'Escribe tu reflexión. '+es);
    case 'lesson12.html':
      s=replace(s,'valid(s.obs)&&valid(s.question)','[s.obs,s.question].every('+rule+')');
      return replace(s,"field('obs',s.stem","P(T('In each box, use at least two different words. / En cada espacio, usa al menos dos palabras distintas.'))+field('obs',s.stem");
    case 'locker55.html':
      s=replace(s,"!/\\p{L}/u.test(draft)||draft.includes('___')",'!'+rule+'(draft)');
      return replace(s,"'Escribe una reflexión y completa los espacios.':'Write your reflection and fill in any blanks.'","'"+es+"':'"+en+"'");
    case 'speech-v43.html':
      s=replace(s,"/\\p{L}/u.test(notes.reflection79||'')&&!notes.reflection79.includes('___')",rule+'(notes.reflection79)');
      return replace(s,"'Write your reflection first.','Primero escribe tu reflexión.'","'"+en+"','"+es+"'");
    case 'lesson25.html':
    case 'lesson26.html':
      s=replace(s,"!!ready('reflection')&&/\\p{L}/u.test(note('reflection'))",rule+"(note('reflection'))");
      return replace(s,"?field('reflection',T(","?p(T('"+en+"','"+es+"'))+field('reflection',T(");
    default:throw Error(file);
  }
}
export const players=['finding-your-voice.html','lesson12.html','locker55.html','speech-v43.html','lesson25.html','lesson26.html'];
export function applyQuality(site){
  if(!existsSync(join(site,'js/lesson79.js')))return;
  for(const file of ['js/lesson79.js','js/learn.js',...players]){
    const path=join(site,file);
    const input=readFileSync(path,'utf8');
    const output=file==='js/learn.js'?guided(input):file==='js/lesson79.js'?shared(input):standalone(file,input);
    writeFileSync(path,output);
  }
}

// Preview-only Module 1 integration. Applied after legacy player assembly.


function swap(s,a,b){if(!s.includes(a))throw Error('Missing M1 anchor '+a);return s.replace(a,()=>b)}
const pair=(en,es)=>({en,es});
const intro='u1-keyword-rehearsal';
const task=pair('Make one virtual locker slide with at least 10 items. Explain three in a 1–2 minute introduction. Use one keyword card. Share only what feels comfortable. Drawings and symbols work too.','Crea una diapositiva de tu casillero con 10 objetos o más. Explica tres en una presentación de 1–2 minutos. Usa una tarjeta con palabras clave. Comparte solo lo que quieras. Puedes usar dibujos y símbolos.');
const speak=pair('I can introduce myself through three items, rehearse twice and explain one change to my keyword card.','Puedo presentarme con tres objetos, ensayar dos veces y explicar un cambio en mi tarjeta de palabras clave.');
const model=pair('Opening · What do a whisk, a basketball and a guitar have in common? They taught me to keep trying. First, my pancakes came out like rubber. My aunt showed me how to stop mixing sooner. Next, on the court, I missed ten shots before I changed where I planted my feet. Finally, my guitar reminds me of the first song I learned one chord at a time. Closing · When I get stuck now, I change one small thing and try again.','Inicio · ¿Qué tienen en común un batidor, un balón y una guitarra? Me enseñaron a seguir intentando. Primero, mis panqueques quedaron duros. Mi tía me enseñó a batir menos. Después, en la cancha, fallé diez tiros antes de cambiar la posición de los pies. Por último, mi guitarra me recuerda la primera canción que aprendí acorde por acorde. Cierre · Ahora, cuando algo me cuesta, cambio un detalle y lo intento de nuevo.');
function evidence(v){
 if(typeof v!=='string'||/_{2,}|(?:asdf|qwer|zxcv|lorem ipsum)/i.test(v))return false;
 const s=v.normalize('NFC').toLowerCase(),words=s.match(/\p{L}[\p{L}\p{M}]*/gu)||[];
 return new Set(words).size>=3&&words.some(w=>w.length>1)||new Set(s.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/gu)||[]).size>=3;
}
function listen(){
 let synth=window.speechSynthesis;if(!synth||!window.SpeechSynthesisUtterance)return;
 const nav=document.createElement('div');nav.style.cssText='display:flex;gap:.6rem;justify-content:center;margin:12px;flex-wrap:wrap';
 const read=document.createElement('button'),stop=document.createElement('button');
 nav.append(read,stop);document.body.prepend(nav);
 function labels(){let es=document.documentElement.lang==='es';read.textContent=es?'Escuchar este paso':'Listen to this step';stop.textContent=es?'Detener':'Stop';}
 labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 read.onclick=()=>{synth.cancel();const text=(document.querySelector('.cover78:not([hidden])')||document.querySelector('#root, #app, main')||document.body).innerText;
 const msg=new SpeechSynthesisUtterance(text);msg.lang=document.documentElement.lang==='es'?'es-US':'en-US';msg.rate=.92;synth.speak(msg)};
 stop.onclick=()=>synth.cancel();window.addEventListener('pagehide',stop.onclick);
 document.addEventListener('click',e=>{if(!nav.contains(e.target)&&e.target.closest('button,a'))synth.cancel()},true);
}
function rehearse(card,s,t,save){
 const panel=document.createElement('section');panel.className='practice79';card.append(panel);
 function line(v){let p=document.createElement('p');p.textContent=v;panel.append(p)}
 line(t('One card · Hook → three objects with a story each → closing. Choose one PVLEGS skill. Check your time on your MacBook.','Una tarjeta · Inicio → tres objetos con una historia cada uno → cierre. Elige una destreza de PVLEGS. Mide el tiempo en tu computadora.'));
 for(const [k,label] of [['round1',t('I tried my introduction or approved alternative.','Ensayé mi presentación o mi alternativa aprobada.')],['change',t('Which cue did you change? Use at least three different letters.','¿Qué pista cambiaste? Usa al menos tres letras distintas.')],['round2',t('I tried again with my revised card.','Volví a ensayar con la tarjeta revisada.')]]){
 const l=document.createElement('label'),input=document.createElement('input');l.style.display='block';l.style.margin='12px';panel.append(l);l.append(label,' ',input);
 if(k==='change'){input.maxLength=160;input.value=s[k]||''}else{input.type='checkbox';input.checked=!!s[k]}
 input.oninput=()=>{s[k]=k==='change'?input.value:input.checked;save();sync()};
 }
 const confirm=card.querySelector('.practice79:not(.timer160) button');panel.before(document.createElement('hr'));panel.after(confirm.parentNode);
 function sync(){confirm.disabled=!s.code&&!s.tried&&!(s.round1&&s.round2&&new Set((s.change||'').trim().toLowerCase().match(/\p{L}/gu)||[]).size>=3)}
 sync();
}
export function ready(site){
 const edit=(p,f)=>{let file=join(site,p);if(!existsSync(file))return;const s=readFileSync(file,'utf8');writeFileSync(file,f(s))};
 const json=(p,f)=>edit('data/'+p+'.json',s=>{let a=JSON.parse(s);f(a);return JSON.stringify(a,null,2)});
 json('units',a=>{const h=a.units[0].assign.hs;h.name='My Virtual Locker';h.req=[task.en,'Open with a hook and close with a memorable last line.','One note card with key words only.']});
 edit('index.html',s=>s.replace('if (testDate) ev.push','if (testDate && Number(u.id)!==1) ev.push').replace('"Bring one object that represents you and show it during the speech.":',JSON.stringify(task.en)+':'+JSON.stringify(task.es)+',"My Virtual Locker":"Mi casillero virtual","Bring one object that represents you and show it during the speech.":'));
 const order=['c01','c02','c09','c10','c11','c12','c04','c03','c05','c06','c08'];
 json('studio',a=>{const c=a.lessons[intro];c.heading=pair('My Virtual Locker rehearsal','Ensayo de mi casillero virtual');c.order.cards=order;c.stages[0].cards=order.slice(0,8);c.criteria.items=[speak,task];c.interact={};c.status='Preview · Spanish review pending'});
 json('learn/'+intro,a=>{a.objectives.lang=speak;a.title=pair('Keyword Rehearsal','Ensayo con palabras clave')});
 edit('js/learn.js',s=>{
 s=swap(s,'var steps = ["c01","c11","c12","c04","c03","c05","c06","c08"];','var steps = '+JSON.stringify(order)+';');
 s=swap(s,'!later && s.key === p.key && s.screen === "goals"','!later && s.key === p.key && s.screen === "goals" && (!s.lessonData || s.lessonData.id===p.lesson)');
 s=s.replace('!later && GL.screens[GL.i].key === p.key','!later && GL.screens[GL.i].key === p.key && (!GL.screens[GL.i].lessonData || GL.screens[GL.i].lessonData.id===p.lesson)');
 s=swap(s,'function cmStep(d) {','function cmStep(d) { const start=root.document.querySelector(".cm-main .cover78:not([hidden]) .start78");if(d>0&&start){start.click();return}');
 s=swap(s,'var nx = root.document.querySelector(".lr-next.is-locked");',String.raw`var nx = root.document.querySelector(".lr-next.is-locked");
      if(nx && nx.disabled && nx.closest('.lesson79')){
        var hint=$('d1-gatehint')||$('lr-live');
        if(hint)hint.textContent=Lx('Finish the practice below and confirm it to continue.','Termina la práctica de abajo y confírmala para continuar.');
        return;
      }`);
 s=s.replace('I can give a short pitch from keywords and ask a listener to repeat my main idea.',speak.en).replace('Puedo presentar una propuesta con palabras clave y pedir a quien me escucha que repita mi idea principal.',speak.es).replace('I fit my whole pitch on one card.','I fit my whole introduction on one card.');
 return s;
 });
 const bank=[[[["Ana’s video call freezes halfway through a sentence. What role does the freeze play?","La videollamada de Ana se congela a mitad de una frase. ¿Qué función tiene el fallo?"],[["Channel","Feedback","Noise"],["Canal","Retroalimentación","Ruido"]],2,["Video is the channel. The freeze interferes with the message.","El video es el canal. El fallo interfiere con el mensaje."]],[["Lena frowns as Marco explains. He slows down mid-sentence. What happened while Marco was speaking?","Lena frunce el ceño mientras Marco explica. Él baja el ritmo a media frase. ¿Qué ocurrió mientras hablaba?"],[["Marco sent information and received feedback.","Marco switched from speech to a new channel.","Lena became the speaker when he slowed down."],["Marco envió información y recibió una reacción.","Marco cambió del habla a otro canal.","Lena pasó a hablar cuando él bajó el ritmo."]],0,["Facial feedback can shape a message while it is being delivered.","La expresión de la cara puede cambiar un mensaje mientras se comunica."]]],[[["Two drawings disagree after “put the star on the left.” What should you ask first?","Dos dibujos difieren después de «pon la estrella a la izquierda». ¿Qué preguntas primero?"],[["Did you draw the star first?","How large is your star?","Whose left did you use?"],["¿Dibujaste la estrella primero?","¿De qué tamaño es la estrella?","¿La izquierda de quién usaste?"]],2,["Check the reference point before changing the directions.","Aclara el punto de referencia antes de cambiar las instrucciones."]],[["Your partner repeats the directions correctly but the star lands on the opposite side. What would best locate the misunderstanding?","Tu pareja repite bien las instrucciones, pero la estrella queda al otro lado. ¿Qué ayuda a ubicar el problema?"],[["Compare the size of your stars.","Compare where each of you started measuring.","Compare the order you drew the shapes."],["Comparar el tamaño de las estrellas.","Comparar desde dónde midió cada persona.","Comparar el orden de las figuras."]],1,["A shared starting point clarifies left and right.","Un punto de partida común aclara la izquierda y la derecha."]]],[[["After several strong rehearsals, Jo still feels her heart race before speaking. Which explanation best fits?","Tras varios ensayos exitosos, a Jo aún le late rápido el corazón antes de hablar. ¿Qué lo explica mejor?"],[["She needs to memorize more of her talk.","Her body is preparing for a challenge.","Her topic is too demanding for this audience."],["Necesita memorizar más del discurso.","Su cuerpo se prepara para un reto.","Su tema es demasiado difícil para el público."]],1,["The body can prepare for a challenge even when you know your material.","El cuerpo puede prepararse para un reto aunque domines el tema."]],[["Jo can give her opening alone. Which next rehearsal adds the smallest audience challenge?","Jo ya puede empezar a solas. ¿Qué ensayo añade el menor reto con público?"],[["Try it with a small group.","Try it alone using a timer.","Try it with one trusted listener."],["Probar con un grupo pequeño.","Probar a solas con cronómetro.","Probar con una persona de confianza."]],2,["One listener is the first audience step after practicing alone.","Después de practicar a solas, el primer paso es una persona."]]],[[["Kai looks down at a low card. Each time he reads, the back row loses his voice. What should he test first?","Kai mira su tarjeta muy abajo. Cuando lee, la última fila deja de oírlo. ¿Qué debería probar primero?"],[["Raise the card and direct his voice forward.","Pause longer between the phrases he reads.","Mark the most important words in color."],["Subir la tarjeta y proyectar la voz al frente.","Hacer pausas más largas entre las frases.","Marcar las palabras importantes en color."]],0,["Test the direction of the sound by asking the back row what they heard.","Comprueba la dirección del sonido preguntando a la última fila qué oyó."]],[["You want to know whether a gesture helped. What should stay the same in both tries?","Quieres saber si ayudó un gesto. ¿Qué debes mantener igual en ambos intentos?"],[["The size of the gesture","The words and emphasis","The direction of your hands"],["El tamaño del gesto","Las palabras y el énfasis","La dirección de las manos"]],1,["Keep vocal delivery steady to compare gestures.","Mantén la misma voz para comparar gestos."]]],[[["The back row hears each word but cannot tell when the story gets exciting. Which skill should you target?","La última fila oye todo pero no percibe la emoción. ¿Qué destreza conviene practicar?"],[["Voice","Eye contact","Life"],["Voz","Contacto visual","Expresividad"]],2,["Life adds expression when volume is already sufficient.","La expresividad transmite emoción cuando ya te oyen."]],[["Ari announces three reasons. Which coaching note targets the G in PVLEGS?","Ari anuncia tres razones. ¿Qué consejo trabaja la G de PVLEGS?"],[["Scan a new section for each reason.","Pause before naming each reason.","Count off the reasons on one hand."],["Mirar a otra sección con cada razón.","Hacer una pausa antes de cada razón.","Contar las razones con los dedos."]],2,["A hand signal is a gesture. The other choices use eye contact or timing.","La señal de la mano es un gesto. Las otras opciones usan la mirada o el ritmo."]]],[[["Maya paraphrases a library survey. How should listeners learn where the number came from during the talk?","Maya explica con sus palabras una encuesta de la biblioteca. ¿Cómo sabrá el público de dónde sale la cifra al oírla?"],[["Mention the blog that linked the report.","Name the library survey with the figure.","Credit the library on the closing slide."],["Mencionar el blog que enlazó el informe.","Citar la encuesta al dar la cifra.","Citar la biblioteca en la última diapositiva."]],1,["Changing the words leaves the source of the evidence unchanged. Say it aloud.","La fuente de los datos sigue siendo la misma. Menciónala en voz alta."]],[["A writing tool offers a new personal story. What preserves authorship under class rules?","Una herramienta propone una anécdota. ¿Qué respeta la autoría según las reglas de clase?"],[["Adapt its story and mention the tool","Use your own memory and check spelling","Translate its story and change the names"],["Adaptarla y mencionar la herramienta","Usar tu recuerdo y revisar la ortografía","Traducirla y cambiar los nombres"]],1,["Proofreading your own story keeps the thinking yours.","Revisar tu propio texto conserva tus ideas."]]],[[["Lina taught a cousin chess, coached a new runner and shared a family recipe. Which central idea connects all three?","Lina enseñó ajedrez a su primo, entrenó a una corredora y compartió una receta. ¿Qué idea conecta las tres historias?"],[["Competition helps me handle pressure.","My relatives taught me my favorite skills.","I enjoy helping others learn a skill."],["Competir me ayuda a manejar la presión.","Mi familia me enseñó mis destrezas favoritas.","Disfruto ayudar a otros a aprender."]],2,["In every story Lina helps someone learn. The other themes require details we did not hear.","En cada historia Lina ayuda a alguien a aprender. Faltan datos para las otras ideas."]],[["Your story is about teaching a cousin chess. You tend to forget the question that got him interested. Which cue solves that problem?","Cuentas cómo enseñaste ajedrez a tu primo. Sueles olvidar la pregunta que despertó su interés. ¿Qué pista te sirve?"],[["Cousin · “Can a pawn win?” · rematch","Cousin · first lesson · first victory","Cousin · chessboard · rainy afternoon"],["Primo · «¿Puede ganar un peón?» · revancha","Primo · primera clase · primera victoria","Primo · tablero · tarde lluviosa"]],0,["Keep the exact question you forget. The other cues capture sequence or setting.","Guarda la pregunta que olvidas. Las otras pistas recuerdan el orden o el lugar."]]]];
 edit('js/lesson79.js',s=>{
 const data=JSON.parse(s.slice(s.indexOf('const catalog=')+14,s.indexOf('\n};',s.indexOf('const catalog='))+2));
 for(const c of Object.values(data))if(c.num.startsWith('1.'))c.qs=bank[Number(c.num.slice(2))-4];
 Object.assign(data[intro],{speak:[speak.en,speak.es],practice:[task.en,task.es]});
 const start=s.indexOf('const catalog=')+14;
 s=s.slice(0,start)+JSON.stringify(data,null,2)+s.slice(s.indexOf('\n};',start)+2);
 s=swap(s,"if(cards[i].type==='practice'){", "if(c.num==='1.10'&&cards[i].id==='c01')add(card,'p',t("+JSON.stringify(task.en)+","+JSON.stringify(task.es)+"));if(c.num==='1.10'&&cards[i].id==='c10')add(card,'p',t("+JSON.stringify(model.en)+","+JSON.stringify(model.es)+"));if(cards[i].type==='practice'){");
 s=swap(s,'if(s.tried||s.code){b.setAttribute', "if(c.num==='1.10')("+rehearse.toString()+")(card,s,t,()=>save(id,s));if(s.tried||s.code){b.setAttribute");
 s=swap(s,'if(c.cases&&!s.code){', "if(c.num==='1.10'&&!s.code&&!s.tried){button(card,t('Rehearse twice first','Ensaya dos veces primero'),()=>{},true).dataset.lrGo=String(cards.findIndex(x=>x.type==='practice'));return}if(c.cases&&!s.code){");
 s=swap(s,"const label=add(area,'label',c.prompt[es]);", "if(c.num.startsWith('1.'))add(area,'p',t('Reflect in any language with at least three distinct words or characters. I tried ___ and noticed ___ because ___.','Usa al menos tres palabras o caracteres distintos en cualquier idioma. Probé ___ y observé ___ porque ___.'));const label=add(area,'label',c.prompt[es]);");
 s=s.replaceAll('!valid(s.text)',"!(c.num.startsWith('1.')?("+evidence.toString()+")(s.text):valid(s.text))");
 return s;
 });
 edit('js/learn.js',s=>swap(s,'function cmBody(s) { var b = cmBody0(s); return activityDirections(s)',dayPlan.toString()+'\nfunction cmBody(s) { var b = cmBody0(s); return dayPlan()+activityDirections(s)'));
 edit('js/learn.js',s=>s.replace('future = first && step.placement.split("@")[0] !== DAY1.lesson;', 'future = first && GL.F.path==="col" && step.placement.split("@")[0] !== DAY1.lesson;')
 .replace('var later = firstMeeting() &&','var later = GL.F.path==="col" && firstMeeting() &&')
 .replace('if (x.rec && (x.rec.card', 'if(Number(unit)===1 && path!=="col")return true; if (x.rec && (x.rec.card')
 .replace('fold = firstMeeting() &&','fold = GL.F.path==="col" && firstMeeting() &&')
 .replace(/var present=t\('Introduce yourself to the class and explain your items\..*?;/,'var present=t('+JSON.stringify(task.en)+','+JSON.stringify(task.es)+');'));
 edit('css/app.css',s=>s+'\n#sl2 .sw-line:not(.sw-symgrid .sw-line){grid-column:1/-1!important;min-width:0;overflow-wrap:normal} #sl2 .stk-skilltabs .stk-case{min-width:min(12rem,100%);white-space:normal;overflow-wrap:normal} #sl2 .lesson79 .practice79 input[type=text]{color:inherit;background:transparent;border:1px solid currentColor;max-width:100%}\n');
 const changes=[
 ['Hook, three clear parts (where from, interest, goal), memorable ending','Hook, three connected locker stories, memorable ending','Gancho, tres historias conectadas de tu casillero, final memorable'],
 ['Object shown and clearly explained; it reveals something real about you','Slide with 10+ items. Three stories explain what the items mean to you.','Diapositiva con 10 objetos o más. Tres historias explican qué significan para ti.'],
 ['Object shown and connected','Three items shown with some personal connections','Tres objetos con conexiones personales'],
 ['Object shown but connection unclear','Some connections need explanation','Falta explicar algunas conexiones'],
 ['Object mentioned, not shown','Objects named with little explanation','Objetos nombrados con poca explicación'],
 ['No object','No locker examples','Sin ejemplos del casillero']];
 edit('index.html',s=>{for(const [from,to,es] of changes)s=s.replace('["'+from+'"','["'+to+'"').replace(', "'+from+'"',', "'+to+'"').replace('"My Virtual Locker":"Mi casillero virtual"',JSON.stringify(to)+':'+JSON.stringify(es)+',"My Virtual Locker":"Mi casillero virtual"');return s.replace('intro: { title: "Self-Introduction Speech"','intro: { title: "My Virtual Locker"')});
 for(const file of ['finding-your-voice.html','locker55.html','lesson12.html'])edit(file,s=>s.replaceAll('function reflectionReady(value) {','function reflectionReady(value) { if(!('+evidence.toString()+')(value))return false;').replaceAll('at least two different words','at least three distinct words or characters').replaceAll('al menos dos palabras distintas','al menos tres palabras o caracteres distintos'));
 edit('js/lesson79.js',s=>s.replace("add(objectives,'p',c.speak[es]);","add(objectives,'p',c.num.startsWith('1.')&&L.objectives.lang?.[o.lang]||c.speak[es]);"));
 const support='<script>('+listen.toString()+')()</script>';
 edit('lesson12.html',s=>swap(s,'/[a-záéíóúüñ]/i.test(v)','/\\p{L}/u.test(v)').replace('No worries, I’ll tell everyone you can’t stay.','Would you prefer that we finish tomorrow instead?').replace('No te preocupes, les diré que no puedes quedarte.','¿Prefieres que terminemos mañana?'));
 edit('finding-your-voice.html',s=>{
 s=swap(s,'function go(p){S[u].p=p;', "function go(p){if(p===6&&!S[u].spoke){if(!confirm(t('Did you try your 60-second talk or approved alternative? Choose Cancel to practice first.','¿Ensayaste tu discurso de 60 segundos o tu alternativa aprobada? Elige Cancelar para practicar primero.')))return;S[u].spoke=true}S[u].p=p;");
 s=swap(s,"case 6:let i=95;", "case 6:x=quiz('a',t('Your team needs a later bus every week. Who can approve a schedule change?','Tu equipo necesita un autobús más tarde cada semana. ¿Quién puede aprobar el cambio?'),[t('The team captain','El capitán'),t('The transportation coordinator','La persona que coordina el transporte'),t('The student council president','Quien preside el consejo estudiantil')],1,t('Choose the person who manages routes.','Elige a quien gestiona las rutas.'))+quiz('b',t('Which numbers help set a weekly bus schedule?','¿Qué cifras ayudan a fijar el horario semanal del autobús?'),[t('How many riders need which days','Cuántas personas necesitan cada día'),t('How many students joined the team this year','Cuántos se unieron al equipo este año'),t('How many parents attend each game','Cuántos padres asisten a cada partido')],0,t('Numbers and days help plan a route.','Las cifras y los días ayudan a planificar.'));break;case -1:let i=95;");
 return s+support;
 });
 edit('locker55.html',s=>{
 s=swap(s,'function getCode79(){',"function getCode79(){if(!st.rehearsed&&!st.finished){document.getElementById('notice').textContent=lang?'Vuelve al ensayo y confirma tu práctica.':'Return to rehearsal and confirm your practice.';return}");
 s=swap(s,"if(!mode)body+='<nav>'", "if(!mode&&n===6)body+='<p>'+t("+JSON.stringify(task.en)+","+JSON.stringify(task.es)+")+'</p><label><input type=checkbox '+(st.rehearsed?'checked':'')+' onchange=\"update({rehearsed:this.checked})\">'+t('I made my slide and rehearsed three stories or used my approved alternative.','Preparé la diapositiva y ensayé tres historias o usé mi alternativa aprobada.')+'</label>';if(!mode)body+='<nav>'");
 s=s.replace('Your choice can affect your score. Check the rubric with Mr. Bennett.','You can participate in your home language. The voice rubric includes English delivery.').replace('Introduce yourself to the class and explain your items. You must present to earn the speech points.','Explain three items in 1–2 minutes with one keyword card or use your approved alternative.').replace('Preséntate ante la clase y explica tus objetos.','Explica tres objetos en 1–2 minutos con una tarjeta de palabras clave.');
 return s.replace('Tu elección puede afectar la nota. Revisa la rúbrica con el Sr. Bennett.','Puedes participar en tu idioma. La rúbrica evalúa el uso del inglés.').replace('Debes exponer para recibir los puntos de la presentación.','Puedes usar tu alternativa aprobada.')+support;
 });
}
function rehearsalTrace(parent,num,s,t,save){
 const prompts={
 '1.4':['What did the listener signal?','¿Qué señaló la otra persona?','What did you say differently?','¿Qué dijiste de otra manera?'],
 '1.5':['Original drawing direction','Instrucción original','Clearer direction after comparing','Instrucción más clara tras comparar'],
 '1.6':['How did your opening feel?','¿Cómo te sentiste al empezar?','What changed after a calming strategy?','¿Qué cambió después de calmarte?'],
 '1.7':['Which words were hard to hear?','¿Qué palabras costó oír?','What stood out after you adjusted delivery?','¿Qué destacó al cambiar la expresión?'],
 '1.8':['Name one PVLEGS observation.','Describe algo que notaste de PVLEGS.','What changed on your next try?','¿Qué cambió en el segundo intento?'],
 '1.9':['How did you first state the finding?','¿Cómo expresaste el dato al principio?','Revise it with spoken source credit.','Revísalo mencionando la fuente.']
 }[num];if(!prompts)return null;
 function make(tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 make('h3',t('Try it twice','Prueba dos veces'));
 make('p',t('Speak, use your approved alternative or work with a listener. Note what you observed, then change one thing. Use your own words in any language. These notes go with your reflection.','Habla, usa tu alternativa aprobada o trabaja con alguien. Anota lo observado y cambia una cosa. Escribe en cualquier idioma. Estas notas acompañan tu reflexión.'));
 const fields=['tryA','tryB'].map((key,i)=>{const line=make('label',(i+1)+' · '+t(prompts[i*2],prompts[i*2+1]));line.style.cssText='display:grid;margin-block:12px;gap:6px';const input=document.createElement('textarea');input.rows=2;input.maxLength=280;input.value=s[key]||'';input.style.cssText='max-width:100%;min-width:0;padding:.55em;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px';line.append(input);input.oninput=()=>{s[key]=input.value;save();status.textContent=''};return input});
 const status=make('p','');status.setAttribute('role','status');
 return ()=>{const a=fields.map(f=>f.value.trim().toLowerCase());let i=a.findIndex(v=>(v.match(/[\p{L}\p{N}]/gu)||[]).length<2);if(i===-1&&a[0]===a[1])i=1;if(i<0)return true;status.textContent=t('Add two different notes, at least two letters or digits each.','Agrega dos notas distintas con al menos dos letras o cifras cada una.');fields[i].focus();return false}
}

function deliveryDemo(card,t,es){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 const say=t('Meet in the library','Nos vemos en la biblioteca'),end=t('at three','a las tres');
 let generation=0;
 function part(txt,done){const u=new SpeechSynthesisUtterance(txt);u.lang=es?'es-US':'en-US';u.rate=.95;if(done)u.onend=done;window.speechSynthesis.speak(u)}
 for(const [i,title] of [t('Listen A · continuous','Escuchar A · seguido'),t('Listen B · with a pause','Escuchar B · con pausa'),t('Stop audio','Detener audio')].entries()){
 const btn=document.createElement('button');btn.className='btn';btn.type='button';btn.textContent=title;card.append(btn);btn.onclick=()=>{const id=++generation;window.speechSynthesis.cancel();if(!i)part(say+' '+end);if(i===1)part(say,()=>setTimeout(()=>{if(id===generation&&card.isConnected)part(end)},850))}
 }
}
function lockerWorkshop(card,s,t,save,review){
 const section=document.createElement('section');section.className='practice79 timer160';card.append(section);
 function el(type,txt,parent=section){const x=document.createElement(type);x.textContent=txt;parent.append(x);return x}
 const cues=['hook','first','second','third','end'];
 if(!review){
 el('h3',t('Which cue brings the moment back?','¿Qué pista te recuerda el momento?'));
 el('p',t('Imani missed a free throw, practiced with Jay before school and scored in the next game. Pick a cue that preserves the turning point.','Imani falló un tiro libre, practicó con Jay antes de clase y anotó en el siguiente partido. Elige la pista que conserva el momento clave.'));
 const feedback=document.createElement('p');feedback.setAttribute('role','status');
 const buttons=[t('Basketball · teamwork · confidence','Baloncesto · equipo · confianza'),t('Miss · dawn drills with Jay · basket','Fallo · práctica al amanecer con Jay · canasta'),t('Last quarter · tied score · whistle','Último cuarto · empate · silbato')].map((label,i)=>{const b=el('button',label);b.type='button';b.className='btn';b.onclick=()=>{s.cueChoice=i;save();show()};return b});
 section.append(feedback);
 function show(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.cueChoice)));feedback.textContent=[t('These are themes. Which cue tells what changed?','Son temas. ¿Qué pista dice qué cambió?'),t('Yes. The practice connects the miss to the basket.','Sí. La práctica conecta el fallo con la canasta.'),t('This sets the scene. Find the action that led to a new result.','Esto presenta la escena. Busca la acción que cambió el resultado.')][s.cueChoice]||''}
 show();
 el('h3',t('Build one keyword card','Prepara una tarjeta de palabras clave'));
 el('p',t('Optional planning space. Use a few words per line or make a paper card. Choose safe details. Saved on this device.','Espacio opcional. Escribe pocas palabras por línea o usa papel. Elige detalles que quieras compartir. Se guarda en este dispositivo.'));
 s.cues=s.cues||{};
 cues.forEach((k,i)=>{const label=el('label',[t('Hook','Inicio'),t('Item 1 · moment','Objeto 1 · momento'),t('Item 2 · moment','Objeto 2 · momento'),t('Item 3 · moment','Objeto 3 · momento'),t('Last line','Cierre')][i]);label.style.display='grid';let input=el('input','',label);input.type='text';input.maxLength=64;input.value=s.cues[k]||'';input.oninput=()=>{s.cues[k]=input.value;save()}});
 }else{
 const outline=cues.map(k=>s.cues?.[k]).filter(Boolean);
 el('h3',t('Your rehearsal card','Tu tarjeta de ensayo'));
 el('p',outline.join('  →  ')||t('Use your paper card or go back one step to build one.','Usa tu tarjeta de papel o vuelve al paso anterior para crear una.'));
 const display=el('strong','0:00');display.style.display='block';display.setAttribute('role','timer');
 let start,handle;
 const btn=el('button','');btn.type='button';btn.className='btn';
 const label=t('Start a timed try','Iniciar ensayo con cronómetro');
 btn.textContent=label;
 function draw(){let sec=Math.floor((Date.now()-start)/1000);display.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(!btn.isConnected)clearInterval(handle)}
 btn.onclick=()=>{if(handle){clearInterval(handle);handle=null;draw();btn.textContent=t('Time another try','Cronometrar otro ensayo')}else{start=Date.now();draw();handle=setInterval(draw,500);btn.textContent=t('Stop','Detener')}};
 el('p',t('Aim for 1–2 minutes. Under a minute? Add one detail. Over two? Cut a repeated idea. No recording.','Meta de 1 a 2 minutos. Si falta tiempo, agrega un detalle. Si te pasas, quita una idea repetida. No se graba.'));
 }
}
export function v160(site){
 const edit=(p,f)=>{const path=join(site,p);if(existsSync(path))writeFileSync(path,f(readFileSync(path,'utf8')))};
 const json=(p,f)=>edit('data/'+p+'.json',s=>{let a=JSON.parse(s);f(a);return JSON.stringify(a,null,2)});
 edit('js/lesson79.js',s=>{
 s=swap(s,'function read(id){',String.raw`function read(id){
 const old=readOriginal(id);
 const current=catalog[id];
 if(!current?.num.startsWith('1.'))return old;
 const version=JSON.stringify(current.qs);
 if(old.itemVersion!==version){
 if(old.code)return {...old,archived160:true};
 old.a=[];old.fast=[];delete old.right;old.itemVersion=version;
 if(current.num==='1.10'){delete old.tried;delete old.round1;delete old.round2}
 save(id,old);
 }
 return old
}
function readOriginal(id){`);
 s=swap(s,"if(!s.code&&earned(id)){","if(s.archived160){add(card,'p',t('Your earlier completion is saved. Copy your original code and reflection below.','Conservas tu crédito anterior. Copia tu código y reflexión.'));add(card,'code',s.code);add(card,'p',s.text||'');button(card,t('Copy code and reflection','Copiar código y reflexión'),async()=>{const value=s.code+'\\n\\n'+(s.text||'');try{await navigator.clipboard.writeText(value)}catch{const field=add(card,'textarea');field.value=value;field.select()}},true);return}if(!s.code&&earned(id)){");
 s=swap(s,"if(c.num==='1.10'&&cards[i].id==='c01')","if(c.num==='1.10'&&(cards[i].id==='c05'||cards[i].type==='practice'))("+lockerWorkshop.toString()+")(card,s,t,()=>save(id,s),cards[i].type==='practice');if(c.num==='1.10'&&cards[i].id==='c01')");
 s=s.replace('at least two different words','at least three distinct words or characters').replace('al menos dos palabras distintas','al menos tres palabras o caracteres distintos');
 s=swap(s,'else if(next){next.disabled=true;next.classList.add("is-locked")}','else if(next){next.disabled=true;next.classList.add("is-locked");const reason=add(prompt,"p",t("Continue unlocks when you confirm your practice above.","Confirma tu práctica arriba para activar Continuar."));reason.setAttribute("role","status");b.addEventListener("click",()=>reason.remove())}');
 s=swap(s,'if(c.num===\'1.10\')(function rehearse',"if(c.num==='1.5')add(prompt,'p',t('Working solo? Write directions, hide the original, draw from your words, then compare.','¿Trabajas a solas? Escribe las instrucciones, oculta el original, dibuja y compara.'));if(c.num==='1.10')(function rehearse");
 return s;
 });
 edit('finding-your-voice.html',s=>s.replace('v.done&&!need(v)','v.done').replace('s.done&&!need(s)?doneHtml','s.done?doneHtml').replace('function need(s){','function need(s){if(s.done)return "";').replace("s.r=el.value;s.done=false;","s.r=el.value;").replace('const save=()=>{queueMicrotask(reportVoice);',"for(const rec of S)if(!rec.done&&!rec.revision160){delete rec.a;delete rec.b;rec.revision160=true;if(rec.p===7)rec.p=6}const save=()=>{queueMicrotask(reportVoice);"));
 edit('data/finish.json',s=>s.replaceAll('delivering a school improvement pitch from keywords','introducing yourself through three virtual locker stories with one keyword card').replaceAll('presentar una propuesta de mejora escolar a partir de palabras clave','presentarse con tres historias del casillero virtual y una tarjeta de palabras clave'));
 edit('data/reflections/u1-self-introduction.json',s=>s.replace('Self-Introduction Speech','My Virtual Locker').replace('Discurso de presentación personal','Mi casillero virtual').replace('Self-Introduction rubric','My Virtual Locker rubric').replace("A hook, clear parts (where you're from, an interest, a goal) and a memorable ending.","A hook, three connected locker stories and a memorable ending.").replace(/"es": "[^"\n]*(?:de dónde|interés)[^"\n]*"/g,'"es": "Un inicio atractivo, tres historias conectadas del casillero y un cierre memorable."').replace('A key-word card, an object that connects to you, and rehearsal out loud.','One keyword card, one slide with 10 or more items and a 1–2 minute rehearsal.').replace('Una tarjeta con palabras clave, un objeto que te represente y ensayo en voz alta.','Una tarjeta de palabras clave, una diapositiva con 10 objetos o más y un ensayo de 1 a 2 minutos.').replace('Object Connection','Locker Stories'));
 edit('index.html',s=>s.replaceAll('I show my object and explain what it says about me.','I share three stories from my virtual locker slide.').replaceAll('Muestro mi objeto y explico lo que dice de mí.','Comparto tres historias de mi casillero virtual.'));

 edit('locker55.html',s=>{
 const quick=[{"prompt":["What association gives Dev’s sneakers a connotation?","¿Qué asociación les da una connotación a los tenis de Dev?"],"options":[["a","They are white high-tops.","Son tenis blancos de caña alta."],["b","They stand for earning a team spot.","Representan ganarse un puesto en el equipo."],["c","They are his shoes for practice.","Son sus tenis para entrenar."]],"best":"b","feedback":["Making the team gives the shoes personal meaning.","Entrar al equipo les da un sentido personal."]},{"prompt":["Two students put the same bus pass on their slides. Which claim can you support before hearing their stories?","Dos estudiantes muestran el mismo pase de autobús. ¿Qué puedes afirmar antes de oír sus historias?"],"options":[["a","The same symbol could carry different meanings.","El mismo símbolo puede tener sentidos distintos."],["b","Both chose it to represent independence.","Ambos lo eligieron por la independencia."],["c","Both chose it to honor their neighborhood.","Ambos lo eligieron por su barrio."]],"best":"a","feedback":["A symbol alone cannot tell us which connection each student made.","El símbolo por sí solo no revela la conexión de cada persona."]}];
 return s.replace(/let quick=\[[\s\S]*?\];\nfunction question/,'let quick='+JSON.stringify(quick)+';\nfunction question').replace("let {lang}=st,mode=false;", "if(!st.finished&&!st.bank160){st.answers=[];st.fast=[];st.bank160=true}let {lang}=st,mode=false;");});
 const labels=[['Finding Your Voice','Encuentra tu voz'],['Nonverbal Communication','Comunicación no verbal'],['My Virtual Locker','Mi casillero virtual'],['Transactional Communication','Comunicación transaccional'],['Communication Barriers','Barreras de comunicación'],['Speaking Anxiety','Ansiedad al hablar'],['Delivery Fundamentals','Fundamentos de la presentación'],['PVLEGS','PVLEGS'],['Ethical Communication','Comunicación ética'],['Keyword Rehearsal','Ensayo con palabras clave']];
 json('learn/review/u1',a=>{
 const J=a.journey,L=J.lessons,P=J.paragraphs;
 J.lessons=[null,a.quizLessons[0],...L.slice(1,7),a.quizLessons[1],...L.slice(7)];
 J.paragraphs=[P[0],pair('Choose someone who can act on your idea and give them a reason to care.','Elige a alguien que pueda actuar y dale una razón para escuchar.'),pair('Describe the gesture first. Check its meaning with a respectful question.','Describe el gesto y pregunta con respeto qué significa.'),pair('A symbol can carry a personal memory. Choose three stories from a slide with at least ten items.','Un símbolo puede evocar un recuerdo. Elige tres historias de una diapositiva con al menos diez objetos.'),...P.slice(3,7),pair('Use PVLEGS to choose one delivery change and compare two tries.','Usa PVLEGS para elegir un cambio y comparar dos intentos.'),P[7],pair('Use a single keyword card to rehearse three locker stories in 1–2 minutes.','Usa una tarjeta de palabras clave para ensayar tres historias del casillero en 1 a 2 minutos.')];
 a.previewTitles=Object.fromEntries(J.lessons.slice(1).map((id,i)=>[id,pair(...labels[i])]));
 a.status='preview';a.version='0.4.0-preview';a.review={en:'draft',es:'draft'};a.previousApproval=a.approval;delete a.approval;
 for(const line of ["1|A speaker pauses, grips a card and looks down. Which note records only what you observed?|Una persona hace una pausa, aprieta su tarjeta y mira abajo. ¿Qué nota incluye solo lo observado?|They lost their next idea.|Olvidó su siguiente idea.|Their grip tightened during a pause.|Apretó la tarjeta durante una pausa.|They were looking for help.|Buscaba ayuda.|They felt nervous about the room.|Sentía nervios por el público.|1|Grip and pause are visible. Motives need checking.|Se ven la mano y la pausa. Hay que comprobar el motivo.","2|A partner nods but opens the wrong page. What would best check understanding?|Tu pareja asiente, pero abre otra página. ¿Cómo compruebas qué entendió?|Which page did you hear me say?|¿Qué página me oíste decir?|Did I speak loudly enough?|¿Hablé lo bastante fuerte?|Should I move closer to you?|¿Me acerco más?|Would a larger book help?|¿Te ayudaría un libro más grande?|0|Check the specific message before guessing the cause.|Comprueba el mensaje antes de suponer la causa.","3|Someone using an approved listening aid faces sideways. What is the best evidence they followed your point?|Alguien con un apoyo auditivo mira de lado. ¿Qué indica mejor que siguió tu idea?|Their shoulders stay still.|Mantiene los hombros quietos.|They turn toward the screen.|Se gira hacia la pantalla.|They explain your example accurately.|Explica tu ejemplo con precisión.|They nod at each pause.|Asiente en cada pausa.|2|A restatement shows understanding more directly than posture.|Explicar la idea demuestra comprensión mejor que la postura.","4|A listener folds their arms. Which interpretation leaves room for another explanation?|Una persona cruza los brazos. ¿Qué interpretación permite otra explicación?|They are waiting for a new topic.|Espera otro tema.|They disagree with my evidence.|No acepta mis pruebas.|They are ready to ask a question.|Quiere preguntar.|They may be cold or thinking.|Quizá tiene frío o está pensando.|3|One movement can have several meanings.|Un movimiento puede tener varios sentidos.","5|Your partner says “I’m ready” quietly while rereading notes. What question checks your interpretation?|Tu pareja dice «Ya estoy» en voz baja mientras repasa. ¿Qué pregunta comprueba tu interpretación?|Which part makes you nervous?|¿Qué parte te da nervios?|Start now or take another minute?|¿Empezamos o prefieres un minuto más?|Should I tell them you need help?|¿Les digo que necesitas ayuda?|Would a shorter speech feel safer?|¿Te sentirías mejor con menos tiempo?|1|Offer a choice without assigning a feeling.|Ofrece una opción sin atribuir una emoción.","43|Two students use a key on their locker slides. One remembers a first home, the other a first job. What differs?|Dos estudiantes muestran una llave. Una recuerda su primera casa y otro su primer empleo. ¿Qué cambia?|The literal object named|El objeto nombrado|The channel used|El canal usado|The personal association|La asociación personal|The format of the slide|El formato de la diapositiva|2|The object stays the same while its associations vary.|El objeto es el mismo y las asociaciones cambian.","46|A 75-second locker rehearsal lists ten objects. What revision best helps classmates understand the speaker?|Un ensayo de 75 segundos enumera diez objetos. ¿Qué cambio ayuda a conocer a la persona?|Describe each object’s color and size.|Describir el color y tamaño de cada uno.|Add a date beside each image.|Agregar una fecha a cada imagen.|Explain how the slide was designed.|Explicar el diseño de la diapositiva.|Keep the slide and tell three brief stories.|Conservar la diapositiva y contar tres historias.|3|The slide shows the collection. Three stories reveal the person.|La diapositiva muestra la colección. Tres historias revelan a la persona.","49|You want the library to stay open later. The librarian manages staffing and the principal approves hours. Who should receive the final request and what should it include?|Quieres ampliar el horario de la biblioteca. La bibliotecaria organiza el personal y la dirección aprueba horarios. ¿A quién diriges la petición final y con qué datos?|Principal with attendance and staffing estimates|Dirección con cifras de asistencia y personal|Librarian with a proposed budget|Bibliotecaria con un presupuesto|Teachers with a list of busy evenings|Docentes con noches de mucha demanda|Student council with a staff schedule|Consejo estudiantil con horarios del personal|0|The principal can decide and needs evidence of demand and feasibility.|La dirección decide y necesita datos sobre la demanda y la viabilidad."]){
 const [id,en,es,...x]=line.split('|'),q=a.quiz.pool.find(q=>q.id==='p'+id.padStart(2,'0'));
 q.prompt=pair(en,es);q.explain=pair(x[9],x[10]);q.options='abcd'.split('').map((id,i)=>({id,text:pair(x[2*i],x[2*i+1]),correct:i===Number(x[8])}));
 }
 a.quiz.pool.find(q=>q.id==='p11').prompt=pair('A whistle drowns out the coach saying “Run it again.” What role does the whistle play?','Un silbato impide oír al entrenador decir «Otra vez». ¿Qué función tiene el silbato?');
 });
 edit('js/unitreview.js',s=>s.replace('function lessonTitle(l) {','function lessonTitle(l) { if(R?.previewTitles?.[l])return tx(R.previewTitles[l]);').replace('var first = tk ?', 'var first = R.previewTitles?.[l] ? "" : tk ?').replace('after your Self-Introduction Speech','after My Virtual Locker').replace('después de tu discurso de presentación','después de Mi casillero virtual'));

 json('learn/objective-checks',a=>{
 for(const row of ["w01d2|Your explanation changes as you watch a listener. Which detail best shows that exchange?|Cambias tu explicación al observar a alguien. ¿Qué detalle muestra mejor ese intercambio?|You open a diagram before speaking.|Abres un diagrama antes de hablar.|You switch slides at the planned time.|Cambias de imagen a la hora prevista.|You restate a rule when two listeners look puzzled.|Repites una regla al ver dos caras de duda.|You repeat a term at the end of each section.|Repites un término al final de cada sección.|2|The listeners’ response changes what you do next.|La reacción del público cambia tu siguiente acción.","w01d3|A listener repeats “move it over” correctly but moves the wrong box. What would you test first?|Alguien repite «muévela» pero mueve otra caja. ¿Qué probarías primero?|Identify the box by its color.|Identificar la caja por su color.|Repeat the direction more slowly.|Repetir más despacio.|Move closer before giving directions.|Acercarte antes de hablar.|Pause longer after each direction.|Esperar más después de cada indicación.|0|The listener heard you. The reference was unclear.|La persona te oyó. Faltó indicar cuál caja.","w01d4|Jo wants to see if rehearsal with a listener helps her nerves. Which comparison gives useful evidence?|Jo quiere saber si ensayar con alguien reduce sus nervios. ¿Qué comparación le sirve?|Different speech, different partner|Otro discurso y otra pareja|Same opening alone and with a friend|Mismo inicio a solas y con una amiga|New topic with a shorter time limit|Nuevo tema y menos tiempo|Full talk today and conclusion tomorrow|Discurso hoy y conclusión mañana|1|Hold the words steady and change who is listening.|Mantén las palabras y cambia quién escucha.","w01d5|You test whether a pause helps people catch a new room number. What should stay the same?|Pruebas si una pausa ayuda a captar el número del salón. ¿Qué debe mantenerse igual?|Length of the pause|La duración de la pausa|Location of the pause|El lugar de la pausa|Number of pauses|La cantidad de pausas|Wording and volume of the announcement|Las palabras y el volumen del aviso|3|Change one delivery choice so you can compare what listeners hear.|Cambia un elemento para comparar lo que oyen.","w01d5s|Which coaching note can a speaker test and a listener verify on the next try?|¿Qué consejo se puede probar y comprobar en el siguiente intento?|Make the ending more powerful.|Dale más fuerza al cierre.|Look confident during the story.|Muestra confianza en la historia.|Pause before the date and ask what date was heard.|Haz una pausa antes de la fecha y pregunta qué fecha oyeron.|Bring more energy to the announcement.|Dale más energía al anuncio.|2|A specific action and listener check make the change observable.|Una acción y una comprobación permiten observar el cambio.","w02d1|You read a city report after a blog linked to it. The figure comes from the report. Which spoken credit lets the audience trace it?|Llegas a un informe municipal por un blog. La cifra viene del informe. ¿Qué mención permite comprobarla?|A local blogger shared this number.|Un blog local compartió la cifra.|The city’s 2026 transit report found…|El informe municipal de transporte de 2026 indica…|I checked a report linked online.|Consulté un informe enlazado en internet.|This is from a public website.|Esto viene de un sitio público.|1|Name the original source you actually checked.|Nombra la fuente original que consultaste.","w02d2|You lose your place between two locker stories. Which card edit specifically helps with the transition?|Pierdes el hilo entre dos historias. ¿Qué cambio en la tarjeta mejora la transición?|Underline the opening question.|Subrayar la pregunta inicial.|Write the exact last sentence.|Escribir la última frase completa.|Add a time goal at the top.|Anotar una meta de tiempo arriba.|Link the items with a cue like “same lesson, new team.”|Unir los objetos con «misma lección, otro equipo».|3|A link reminds you how one story leads to the next.|Una conexión recuerda cómo pasar de una historia a otra."]){
 const [key,en,es,...x]=row.split('|');
 const c=a.days[key.slice(0,5)].checks.find(c=>c.id===(key.endsWith('s')?'sw':'goal'));
 c.prompt=pair(en,es);c.explanation=pair(x[9],x[10]);
 c.options.forEach((o,i)=>{o.text=pair(x[2*i],x[2*i+1]);o.correct=i===Number(x[8]);o.feedback=c.explanation});
 }
 });
 edit('lesson12.html',s=>s.replace('v.done&&complete(v)','v.done').replace('s[field.id]=field.value;s.done=false;','s[field.id]=field.value;'));
 edit('js/beta.js',s=>s.replace('Explain everything again because they sound confused.','Ask whether the room is too noisy to hear.').replace('Repetir todo porque parece confundido.','Preguntar si hay demasiado ruido para oír.').replace('Which gesture signals the number?','When will my gesture reinforce the order?').replace('¿Qué gesto indica la cantidad?','¿Cuándo ayuda el gesto a seguir el orden?').replace('Sweep my hand from left to right.','Hold up two fingers during the closing thank-you.').replace('Mover la mano de izquierda a derecha.','Mostrar dos dedos al dar las gracias al final.').replace('A sweep can show movement. Two fingers reinforce the number at the moment listeners hear it.','Match the gesture to the words so listeners connect what they see and hear.').replace('Mover la mano puede indicar movimiento. Dos dedos refuerzan la cantidad justo al escucharla.','Haz el gesto al decir las palabras para conectar la imagen y el sonido.'));
 edit('js/lesson79.js',s=>s.replace("if(c.num==='1.10'&&(cards[i].id==='c05'", "if(c.num==='1.6'&&cards[i].id==='c01')add(card,'p',t('A racing heart can be a normal response to a challenge, even when you are prepared. Take a slow breath and rehearse one line with a trusted listener.','El corazón puede acelerarse ante un reto aunque estés preparado. Respira despacio y ensaya una frase con alguien de confianza.'));if(c.num==='1.10'&&(cards[i].id==='c05'"));

 edit('js/beta.js',s=>s.replaceAll('location.replace(landing(location.hash))','redirect160(location.hash)').replace('function landing(h) {',String.raw`function redirect160(h){
    if(!hasPath() && /^#\/(?:concept\/u1-[a-z0-9-]+(?:\/card\/c\d+)?|review\/u1)$/.test(h))try{root.sessionStorage.setItem('slpreview:return160',h)}catch{} location.replace(landing(h));} function landing(h) {`));
 edit('js/student.js',s=>s.replace('const next = afterStart || "#/";',String.raw`let back160;try{back160=sessionStorage.getItem('slpreview:return160');sessionStorage.removeItem('slpreview:return160')}catch{}
    const next = /^#\/(?:concept\/u1-[a-z0-9-]+(?:\/card\/c\d+)?|review\/u1)$/.test(back160||'') ? back160 : afterStart || "#/";`));
 edit('js/learn.js',s=>s.replace('speech: !(group === "odd" && M.meeting && M.meeting.unit === 1 && /^2027-01-/.test(day)) && M.agenda.some','speech: M.agenda.some').replace('Continue at the first unfinished lesson. Check Canvas for test and speech dates.','Start with the first unfinished lesson. Stop at your teacher’s checkpoint and resume here next time. Check Canvas for speech and test dates.').replace('Sigue con la primera lección pendiente. Consulta Canvas para las fechas','Empieza con la primera lección pendiente. Para en el punto indicado por tu docente y continúa aquí después. Consulta Canvas para las fechas'));
 edit('css/app.css',s=>s+'\n#sl2 .lesson79 .timer160{display:grid;gap:.7rem;min-width:0}#sl2 .lesson79 .timer160 input{width:100%;min-width:0;padding:.65rem;border-radius:.45rem}#sl2 .lesson79 .timer160 button{white-space:normal;text-align:left;overflow-wrap:anywhere}#sl2 .lesson79 .timer160 [aria-pressed=true]{outline:3px solid currentColor;outline-offset:2px}#sl2 .lesson79 .timer160 [role=timer]{font-size:1.65rem;font-variant-numeric:tabular-nums}#sl2 .stk-skilltabs{display:flex!important;flex-wrap:wrap!important}#sl2 .stk-skilltabs .stk-case{flex:1 1 11rem;word-break:normal!important;hyphens:none!important}\n');

 edit('js/lesson79.js',s=>s.replace("if(c.num==='1.6'&&cards[i].id==='c01')", "if(c.num==='1.7'&&cards[i].id==='c01'){add(card,'p',t('Compare two deliveries. Say “Meet in the library at three” once smoothly, then pause before “at three.” Which detail stands out? Try both silently by tapping the pause, or use your approved alternative.','Compara dos versiones. Di «Nos vemos en la biblioteca a las tres» de corrido y luego haz una pausa antes de «a las tres». ¿Qué dato destaca? Puedes marcar la pausa en silencio o usar tu alternativa aprobada.'));}if(c.num==='1.6'&&cards[i].id==='c01')"));

 edit('confidence.html',s=>s
 .replace('Your language choice can affect your score. Check the English criteria in your rubric with Mr. Bennett before you decide.','You can participate in your home language. The rubric scores English delivery separately. Your accent is not graded.')
 .replace('Tu elección puede afectar tu calificación. Revisa con el Sr. Bennett los criterios de inglés de la rúbrica antes de decidir.','Puedes participar en tu idioma. La rúbrica evalúa por separado la expresión en inglés. No se califica tu acento.')
 .replace('I can introduce one object, pause and explain why it matters.','I can introduce myself in 1–2 minutes using one slide with 10 or more items, three stories and one keyword card.')
 .replace('Puedo presentar un objeto, hacer una pausa y explicar por qué me importa.','Puedo presentarme en 1 a 2 minutos con una diapositiva de al menos 10 objetos, tres historias y una tarjeta de palabras clave.')
 .replace('My second object is…','My second story starts on the soccer field…').replace('Mi segundo objeto es…','Mi segunda historia empieza en la cancha…')
 .replace('Mateo forgets his second object.','Mateo loses his place in the second story.').replace('Mateo olvida su segundo objeto.','Mateo pierde el hilo de su segunda historia.')
 .replace('Choose an object that matters to you. Picture it in your hands and imagine saying your first sentence.','Picture your locker slide. Pick the first of your three stories and imagine saying the opening line.').replace('Elige un objeto importante para ti. Imagínalo en tus manos y piensa en cómo dirías tu primera frase.','Imagina tu diapositiva. Elige la primera de tus tres historias y piensa en la frase inicial.')
 .replace('Choose an object. Write a keyword on paper.','Choose one of your three locker stories for this short practice. Write a cue on your keyword card.').replace('Elige un objeto. Anota una palabra clave en papel.','Elige una de las tres historias de tu casillero para este ensayo breve. Anota una pista en tu tarjeta.'));
 edit('js/learn.js',s=>s.replaceAll('Me cupo toda la propuesta en una ficha.','Me cupo toda la presentación de mi casillero en una ficha.')
 .replace('if (w.hideRest && !forPrint)', 'if(!forPrint&&!retired&&w.act==="choice"&&L.id.startsWith("u1-")&&o.path!=="col")pend=!(o.d1sel&&o.d1sel[c.id]); if ((w.hideRest||(!retired&&w.act==="choice"&&L.id.startsWith("u1-")&&o.path!=="col")) && !forPrint)'));
 edit('index.html',s=>{
 const v='Clear, audible English at a pace listeners can follow. Accents are not graded.';
 const e='Inglés claro y audible a un ritmo que se pueda seguir. No se califica el acento.';
 const a='Connects through voice, gestures, audience awareness or eye contact. Uses one keyword card as a reminder.';
 const b='Se comunica con la voz, gestos, atención al público o contacto visual. Usa una tarjeta de palabras clave como apoyo.';
 return s.replace('["Easy to hear, clear, well paced; formal English",','["'+v+'",').replace('["Connects with the audience most of the time (eye contact or looking around the room); card used only as a reminder",','["'+a+'",').replace('"My Virtual Locker":"Mi casillero virtual"',JSON.stringify(v)+':'+JSON.stringify(e)+','+JSON.stringify(a)+':'+JSON.stringify(b)+',"My Virtual Locker":"Mi casillero virtual"');
 });
 json('learn/u1-delivery-fundamentals',a=>a.objectives.learn=pair('I can use voice and posture to make a message clear. I can connect through a gesture, looking toward the group or eye contact.','Puedo usar la voz y la postura para comunicar un mensaje claro. Puedo conectar con un gesto, mirando al grupo o con contacto visual.'));
 edit('finding-your-voice.html',s=>s.replace('if(m>=4&&m<=6)',"if(m===6)x='<p>'+t('New situation · Your team needs a later bus.','Nueva situación · Tu equipo necesita un autobús más tarde.')+'</p>'+x;if(m>=4&&m<6)").replace('The team captain','The athletics director').replace('El capitán','La dirección de deportes').replace('The student council president','The after-school coordinator').replace('Quien preside el consejo estudiantil','La coordinación de actividades').replace('Who can approve a schedule change?','The district runs the route. Who should review the bus schedule?').replace('¿Quién puede aprobar el cambio?','El distrito gestiona la ruta. ¿Quién debe revisar el horario?'));
 edit('js/lesson79.js',s=>{
 s=swap(s,"const b=button(prompt,t('I practiced or used my alternative'", "const trace=c.num.startsWith('1.')&&c.num!=='1.10'&&!s.code&&!s.tried?("+rehearsalTrace.toString()+")(prompt,c.num,s,t,()=>save(id,s)):null;const b=button(prompt,t('I practiced or used my alternative'");
 s=swap(s,"s.tried=true;save(id,s);b.setAttribute", "if(trace&&!trace())return;s.tried=true;save(id,s);b.setAttribute");
 s=swap(s,"if(c.num==='1.10'&&!s.code&&!s.tried)", "if(c.num.startsWith('1.')&&!s.code&&!s.tried&&!earned(id)&&cards.some(x=>x.type==='practice')){button(card,t('Return to the practice step','Volver a la práctica'),()=>{},true).dataset.lrGo=String(cards.findIndex(x=>x.type==='practice'));return}if(c.num==='1.10'&&!s.code&&!s.tried)");
 s=swap(s,"button(result,t('Copy code and reflection'", "const traceText=c.num.startsWith('1.')&&s.tryA&&s.tryB?'\\n\\n'+t('First try · ','Primer intento · ')+s.tryA+'\\n'+t('Second try · ','Segundo intento · ')+s.tryB:c.num==='1.10'&&s.change?'\\n\\n'+t('Revised cue · ','Pista revisada · ')+s.change:'';if(traceText)add(result,'p',traceText);button(result,t('Copy code and reflection'");
 s=s.replace("copy(s.code+'\\n\\n'+s.text.trim())","copy(s.code+'\\n\\n'+s.text.trim()+traceText)");
 return s;
 });

 edit('js/studio-kit.js',s=>swap(s,'"ABCD"[i]','String.fromCharCode(65+i)'));
 edit('js/beta.js',s=>s.replace('confirmation.addEventListener("click",record);','confirmation.addEventListener("click",()=>{if(s.tried)record()});'));
 edit('lesson12.html',s=>s.replace('function complete(s){return Array','function complete(s){return !!s.done||Array'));
 edit('js/lesson79.js',s=>s.replace('w.SLGuidedLab?.(card,id,cards,i,o.lang,s,()=>save(id,s),earned(id));','w.SLGuidedLab?.(card,id,cards,i,o.lang,s,()=>save(id,s),earned(id));if(c.num.startsWith("1."))w.SLLearn?.cmGateSync?.();')
 .replace('if(!btn.isConnected)clearInterval(handle)','if(!btn.isConnected)clearInterval(handle)')
 .replace("handle=null;draw();btn.textContent=", "handle=null;draw();s.times=[...(s.times||[]),display.textContent].slice(-2);save();btn.textContent=")
 .replace("btn.textContent=label;", "btn.textContent=label;if(s.times?.length)el('p',t('Previous times · ','Tiempos anteriores · ')+s.times.join(' / '));")
 .replace("+s.change:'';if(traceText)", "+s.change+(s.times?.length?' · '+s.times.join(' / '):''):'';if(traceText)")
 .replace("if(c.num==='1.7'&&cards[i].id==='c01'){", "if(c.num==='1.7'&&cards[i].id==='c01'){("+deliveryDemo.toString()+")(card,t,es);")
 .replace("const trace=c.num.startsWith", "const trace=c.num.startsWith"));
 edit('js/learn.js',s=>swap(s,'function cmGateSync() {',String.raw`function cmGateSync() {
 const next160=root.document.querySelector('.lesson79 .lr-next'),old160=$('lock79');
 if(next160?.disabled&&next160.classList.contains('is-locked')){
 if(!old160){const msg=root.document.createElement('p');msg.id='lock79';msg.className='lr-small';msg.setAttribute('role','status');msg.textContent=Lx('Finish the practice and confirm it to continue.','Termina la práctica y confírmala para continuar.');next160.parentNode.after(msg);next160.setAttribute('aria-describedby','lock79')}
 }else{old160?.remove();if(next160?.getAttribute('aria-describedby')==='lock79')next160.removeAttribute('aria-describedby')}
`));


 edit('lesson12.html',s=>s.replace('matches B compared with A','matches C compared with B').replace('corresponde a B en comparación con A','corresponde a C en comparación con B')
 .replace('The reply starts later and the pitch rises at the end. / La respuesta empieza después y el tono sube al final.','The reply starts later and ends lower than it begins. / La respuesta empieza después y termina con un tono más bajo que al inicio.')
 .replace('The reply starts later and the pitch falls at the end. / La respuesta empieza después y el tono baja al final.','The reply starts later and ends higher than it begins. / La respuesta empieza después y termina con un tono más alto que al inicio.')
 .replace('In B, the pause and rising pitch can make the reply sound like a question. Only Imani can explain why. / En B, la pausa y el tono ascendente pueden hacer que la respuesta suene como una pregunta. Solo Imani puede explicar por qué.','C begins after three beats instead of two. Its last pitch is lower than its first. Ask Imani what she meant. / C empieza después de tres tiempos en vez de dos. El tono final es más bajo que el inicial. Pregúntale a Imani qué quiso decir.')
 .replace('He is politely saying no because he needs to leave. / Está diciendo que no por cortesía porque debe irse.','He wants Maya to choose a time tomorrow. / Quiere que Maya elija una hora para mañana.')
 .replace('How might the glance change what Maya hears in “Sure”?','Which interpretation fits the words and the glance without deciding his plans for him?').replace('¿Cómo podría cambiar esa mirada la forma en que Maya interpreta «Claro»?','¿Qué interpretación tiene en cuenta las palabras y la mirada sin decidir sus planes?'));
 edit('js/learn.js',s=>s.replace('(P.important || "") + \'<div data-ag-open>', '(P.important || "") + (P.speech&&Number(P.unit)===1?fold(Lx("Listener slip · on paper","Nota de escucha · en papel"),"<p>"+Lx("Close your laptop. After the speaker finishes, write one story you remember, what it showed about them and one delivery choice that helped you follow. Wait for the teacher before asking questions.","Cierra la computadora. Cuando termine la presentación, anota una historia, qué aprendiste de la persona y una decisión al hablar que te ayudó a seguirla. Espera la indicación para preguntar.")+"</p>"):"") + \'<div data-ag-open>'));
 json('learn/review/u1',a=>{
 const rows=[
 ['p41',0,'You want a shaded waiting area at the bus stop. Who should hear your request first if the transit agency owns the stop?','Quieres sombra en la parada. Si la parada pertenece a la agencia de transporte, ¿quién debe oír tu petición primero?','The student paper editor|La redacción estudiantil|The agency facilities manager|La gerencia de instalaciones de la agencia|The bus driver on your route|El conductor de la ruta|The school building manager|La gerencia del edificio escolar',1,'The agency controls changes at the stop. Drivers and students can document the need.','La agencia controla las mejoras en la parada. Conductores y estudiantes pueden documentar la necesidad.'],
 ['p42',1,'Your voice carries, but listeners miss the change from a sad memory to a celebration. Which PVLEGS skill should you try first?','Se oye tu voz, pero no se percibe el cambio de un recuerdo triste a una celebración. ¿Qué destreza de PVLEGS probarías primero?','Life · change vocal expression|Expresividad · cambiar el tono|Voice · increase volume|Voz · subir el volumen|Poise · steady your stance|Postura · estabilizar la posición|Eye contact · scan the room|Contacto visual · mirar al grupo',0,'Vocal expression makes the emotional shift audible. The volume is already sufficient.','La expresión vocal comunica el cambio emocional. Ya hay volumen suficiente.']];
 for(const [id,n,en,es,items,k,why,porque] of rows){const q=a.quiz.pool.find(q=>q.id===id),opts=items.split('|');q.lesson=a.quizLessons[n];q.review={lesson:q.lesson,card:'c01'};q.prompt=pair(en,es);q.explain=pair(why,porque);q.options.forEach((o,i)=>{o.text=pair(opts[i*2],opts[i*2+1]);o.correct=i===k})}
 });
 edit('js/unitreview.js',s=>s.replace('col.concat(mine.filter(function (q) { return col.indexOf(q) < 0; })).slice(0, Z.perLesson || 3)', 'col.concat(mine.filter(function (q) { return col.indexOf(q) < 0; })).slice(0, R.previewTitles && arr(R.quizLessons).includes(l) ? 1 : Z.perLesson || 3)'));


 edit('finding-your-voice.html',s=>{
 s=s.replace(/if\(m>=4&&m<6\)x=.*?\+x;app.innerHTML=/,'app.innerHTML=')
 .replace('Lunch lines leave too little time to eat.','The last bus leaves before practice ends.').replace('La fila deja poco tiempo para comer.','El último autobús sale antes de que termine el entrenamiento.')
 .replace('The school leadership team.','The district transportation team.').replace('El equipo directivo de la escuela.','El equipo de transporte del distrito.')
 .replace('Persuade them to try a second line.','Ask for a late bus trial.').replace('Convencer al equipo de probar una segunda fila.','Pedir una prueba con un autobús más tarde.')
 .replace(/“Yesterday I sat down with my lunch[^"]+/, '“At 4:05 I watched the last bus pull away. Practice ended at 4:15. Could we try a later pickup on Tuesdays and count who rides?” / «A las 4:05 vi salir el último autobús. El entrenamiento terminó a las 4:15. ¿Podemos probar una salida más tarde los martes y contar cuántas personas la usan?»')
 .replace("quiz('change',t('What did both speakers do?','¿Qué hicieron ambas oradoras?'),[t('Asked classmates to volunteer','Pidieron voluntarios en clase'),t('Named a specific action their audience could take','Propusieron una acción concreta que su público podía realizar')]", "quiz('transfer161',t('Which revision uses the same strategy as both speakers?','¿Qué cambio emplea la misma estrategia que ambas oradoras?'),[t('Show the class how much litter the park collects.','Mostrar a la clase cuánta basura se acumula.'),t('Ask the park manager to add bins near the field.','Pedir al encargado que añada botes junto a la cancha.'),t('Tell volunteers what the park meant to your family.','Contar al grupo qué significó el parque para tu familia.')]")
 .replace("quiz('open',l(75),[l(71),l(73)],1,part(77))","quiz('opening161',t('Which opening shows why students miss the bus before asking for a change?','¿Qué inicio muestra por qué se pierde el autobús antes de pedir un cambio?'),[t('Our team has a proposal for Tuesday transportation.','Nuestro equipo tiene una propuesta para el transporte del martes.'),t('The last bus leaves at four. We finish at four fifteen.','El último autobús sale a las cuatro. Terminamos a las cuatro y cuarto.'),t('Twenty players would sign up for a Tuesday bus.','Veinte jugadores usarían un autobús los martes.')],1,t('The times show the conflict. The other lines introduce a topic or estimate demand.','Las horas muestran el conflicto. Las otras frases presentan el tema o la demanda.'))")
 .replace("p===6&&(s.a==null||s.b==null)?","!s.done&&((p===3&&s.transfer161==null)||(p===4&&s.opening161==null))?t('Choose an answer to continue.','Elige una respuesta para continuar.'):p===6&&(s.a==null||s.b==null)?")
 .replace("if(m===6)x='<p>'+t('New situation · Your team needs a later bus.','Nueva situación · Tu equipo necesita un autobús más tarde.')+'</p>'+x;","if(m===6)title=t('Quick Check · The late bus','Comprobación · El autobús de la tarde');")
 .replace("The district runs the route. Who should review the bus schedule?","The coach agrees. Who can put a schedule change into effect?").replace("El distrito gestiona la ruta. ¿Quién debe revisar el horario?","El entrenador está de acuerdo. ¿Quién puede cambiar el horario de la ruta?");
 return s;
 });
 edit('locker55.html',s=>s
 .replace("[t('They learned different rules.','Aprendieron reglas diferentes.'),t('They connect it to different experiences.','Lo relacionan con experiencias distintas.')]","[t('They remember two different teams they played for.','Recuerdan dos equipos en los que jugaron.'),t('One connects it to friends and the other to a future job.','Una lo asocia con amistades y el otro con una profesión.'),t('They both remember someone who taught them the sport.','Ambos recuerdan a quien les enseñó el deporte.')]")
 .replace("st.ball?t('Exactly.","st.ball===1?t('Exactly.")
 .replace("+(n<7?btn(n?t('Continue →'", "+(n===2&&st.ball==null&&!st.finished?t('Choose an answer to continue.','Elige una respuesta para continuar.'):n<7?btn(n?t('Continue →'")
 .replace("t('Say your name and point to three items.", "box(t('Hook · Give listeners a question that links your three stories. “What can a paintbrush, a seed and a pair of skates teach you about patience?”','Inicio · Haz una pregunta que conecte tus tres historias. «¿Qué te enseñan un pincel, una semilla y unos patines sobre la paciencia?»'))+box(t('Closing · Answer your opening question. “Each time I waited, practiced and tried again, I got a little further.” Try your own first and last lines before telling the stories.','Cierre · Contesta tu pregunta inicial. «Cada vez que esperé, practiqué y volví a intentarlo, avancé un poco más». Prueba tu primera y última frase antes de narrar las historias.'))+t('Say your name and point to three items."));
 edit('js/learn.js',s=>s.replace('My guitar has six strings and a wooden body.','I chose a guitar because it is the largest item in the photo.').replace('Mi guitarra tiene seis cuerdas y un cuerpo de madera.','Elegí la guitarra porque es el objeto más grande de la foto.').replace('I keep my guitar in a case beside my desk.','My guitar stays near my desk so it fits beside the window.').replace('Guardo mi guitarra en un estuche junto a mi escritorio.','Guardo la guitarra junto al escritorio porque cabe al lado de la ventana.').replace('You described the guitar.','You described the photo.').replace('Describiste la guitarra.','Describiste la foto.'));

 json('learn/review/u1',a=>{
 a.version='0.4.1-preview';
 for(const [i,row] of ["0|Your classmates can vote on a field trip. What helps them choose between two museums?|Tu clase vota por una excursión. ¿Qué ayuda a elegir entre dos museos?|Compare costs and what each visit offers.|Comparar costos y actividades de cada visita.|List past trips in chronological order.|Enumerar excursiones pasadas en orden.|Describe how the museums were founded.|Explicar la fundación de los museos.|0|A vote needs information about both options.|Una votación necesita información sobre ambas opciones.","0|A teacher asks your club to recruit helpers for Friday. Which last line makes the next step clear?|Tu docente pide que el club consiga ayuda para el viernes. ¿Qué cierre aclara el siguiente paso?|Friday matters because we need more help.|El viernes importa porque necesitamos más ayuda.|A few extra volunteers would save time.|Unos voluntarios más ahorrarían tiempo.|Choose a Friday shift on the sheet by the door.|Elige un turno del viernes en la hoja junto a la puerta.|2|The listener knows what to do and where.|El público sabe qué hacer y dónde.","0|You propose a lunch tutoring table. Which reason speaks directly to students who ride the bus home right after school?|Propones tutorías al mediodía. ¿Qué razón interesa a quien toma el autobús al salir de clase?|The library has several spare tables.|Hay mesas disponibles en la biblioteca.|You can get help without missing your ride.|Puedes pedir ayuda sin perder el autobús.|Peer tutors can earn service hours.|Quien da tutorías puede ganar horas de servicio.|1|Connect the benefit to the listener’s schedule.|Relaciona el beneficio con el horario del público.","1|A speaker rushes through the address. The back row heard the words but could not write them down. What should change first?|Se oye la dirección, pero se dice tan rápido que no da tiempo a anotarla. ¿Qué conviene ajustar primero?|Voice · project toward the back|Voz · proyectar hacia atrás|Speed · group the numbers and pause|Velocidad · agrupar los números y pausar|Gestures · point toward the door|Gestos · señalar la puerta|1|The listeners need processing time, not extra volume.|Hace falta tiempo para procesar la información.","1|Which observation gives usable feedback about Poise while respecting movement a speaker needs?|¿Qué observación ayuda a trabajar la serenidad respetando el movimiento que necesita quien habla?|Your voice faded at the end of the quote.|Se perdió tu voz al final de la cita.|Your examples came close together.|Tus ejemplos se sucedieron muy rápido.|The repeated pen clicks covered your first sentence.|Los clics del bolígrafo taparon la primera frase.|2|Name an avoidable distraction and its effect. Respect movement used for support.|Identifica una distracción que se pueda evitar y su efecto. Respeta el movimiento necesario.","1|Maya describes a path that forks into two. Which use of gestures clarifies that idea?|Maya describe un sendero que se divide en dos. ¿Qué gesto aclara esa idea?|Move both hands apart as the path divides.|Separar las manos al dividirse el camino.|Raise a hand when naming the starting point.|Levantar la mano al nombrar el inicio.|Sweep one hand forward to show distance.|Mover una mano al frente para mostrar distancia.|0|The two hand paths show the split directly.|El recorrido de las manos muestra la división."].entries()){
 const [l,en,es,x,y,g,h,m,n,k,why,porque]=row.split('|'),lesson=a.quizLessons[Number(l)];
 a.quiz.pool.push({id:'p'+(51+i),lesson,objective:'learn',tier:2,kind:'single',prompt:pair(en,es),options:[[x,y],[g,h],[m,n]].map(([e,v],j)=>({id:'abc'[j],text:pair(e,v),correct:j===Number(k)})),explain:pair(why,porque),review:{lesson,card:'c01'},status:pair('preview','draft')});
 }
 for(const q of a.quiz.pool)if(['p01','p02','p03','p04','p05','p11','p41','p42','p43','p46','p49'].includes(q.id))q.status=pair('preview','draft');
 });
 edit('js/unitreview.js',s=>s.replace('arr(R.lessons).concat(arr(R.quizLessons)).forEach(function (l) {','var rotation160=Number(attempt)||0; arr(R.lessons).concat(arr(R.quizLessons)).forEach(function (l,position) {').replace('R.previewTitles && arr(R.quizLessons).includes(l) ? 1 : Z.perLesson || 3','R.previewTitles ? (position>=8 || (position+rotation160)%8<2 ? 2 : 3) : Z.perLesson || 3'));

 // Keep exact deadlines in Canvas. Jan 11 is the rehearsal, Jan 14 has a presentation segment.
 edit('js/student.js',s=>swap(s,'M.agenda.filter(x => !canvasSpeech || !x.speech)','M.agenda.filter(x => !canvasSpeech || day==="2027-01-14" || !x.speech).map(x=>canvasSpeech&&x.speech?{...x,t:L("Present and listen · check Canvas for your assigned day","Presenta y escucha · consulta el día asignado en Canvas")}:x)'));
 edit('js/checklist.js',s=>swap(s,'/^2027-01-/.test(m.date)) p.items','/^2027-01-/.test(m.date) && m.date!=="2027-01-14") p.items'));
 edit('js/learn.js',s=>s
 .replace('speech: M.agenda.some','speech: !(group==="odd" && day==="2027-01-11") && M.agenda.some')
 .replace('if (P.speech) {','if(first&&Number(P.unit)===1&&GL.F.path!=="col"){const checkpoint=item(Lx("Teacher check after 1.3","Revisión docente después de 1.3"),"",Lx("Show your locker plan and three stories. Wait for feedback before 1.4.","Muestra el plan de tu casillero y tres historias. Espera comentarios antes de 1.4."));now.push(checkpoint);detail.push(checkpoint)} if (P.speech) {')
 .replace('future = first && GL.F.path==="col" && step.placement.split("@")[0] !== DAY1.lesson;', 'future = first && (GL.F.path==="col"?step.placement.split("@")[0]!==DAY1.lesson:["u1-transactional-communication","u1-communication-barriers"].includes(step.placement.split("@")[0]));')
 .replace("const groups=[[0,5],[5,8],[8,10]];","const groups=[[0,3],[3,5],[5,8],[8,10]];")
 .replace("Lx('Class ','Clase ')+(i+1)","[Lx('Class 1 · Stop after 1.3','Clase 1 · Para después de 1.3'),Lx('After teacher feedback','Después de la revisión'),Lx('Delivery practice','Práctica de expresión'),Lx('Speech preparation','Preparación del discurso')][i]")
 .replace("Start with the first unfinished lesson. Stop at your teacher’s checkpoint and resume here next time.","Class 1 ends after 1.3. Show your teacher your locker plan and three stories before 1.4.")
 .replace("Empieza con la primera lección pendiente. Para en el punto indicado por tu docente y continúa aquí después.","La clase 1 termina después de 1.3. Muestra tu plan y tres historias antes de pasar a 1.4.")
 .replace('}else{old160?.remove();if(next160', '}else{if(old160&&next160){for(const el of [$(\"lr-live\"),$(\"d1-gatehint\")])if(el&&/finish the practice|termina la práctica/i.test(el.textContent))el.textContent=Lx(\"Practice complete. Continue is available.\",\"Práctica terminada. Ya puedes continuar.\")}old160?.remove();if(next160')
 .replace('Finish the practice below and confirm it to continue.','Finish the practice and confirm it to continue.').replace('Termina la práctica de abajo y confírmala para continuar.','Termina la práctica y confírmala para continuar.'));
 edit('js/unitreview.js',s=>{
 s=swap(s,'function viewRead() {','function reviewList162(){return R.previewTitles&&path()!=="col"?R.journey.lessons.slice(1):arr(R.lessons)} function viewRead() {');
 s=swap(s,'arr(R.lessons).map(function (l) {\n        var L = LESSONS[l];','reviewList162().map(function (l) {\n        var L = LESSONS[l];');
 s=swap(s,'Promise.all(arr(R.lessons).map(function (l) { return LESSONS[l]','Promise.all(reviewList162().map(function (l) { return LESSONS[l]');
 s=swap(s,'esc(tx(L.title)) + "</summary>"','esc(lessonTitle(l)) + "</summary>"');
 s=swap(s,'var diag = cards.filter','if(R.previewTitles&&path()!=="col"&&["u1-classroom-orientation","u1-respectful-audience","u1-symbols-and-meaning"].includes(l)){terms="";tfold="";take="<li>"+esc(tx(R.journey.paragraphs[R.journey.lessons.indexOf(l)]))+"</li>";cards=[]} var diag = cards.filter');
 s=swap(s,'return head + demo + rows + acts + ach + completionHtml(mp)',String.raw`if(R.previewTitles&&path()!=="col"){
 const list=reviewList162(),items=mp&&mp.lessons||[],summary=items.filter(x=>x.complete&&list.includes(x.lesson)).length;
 const heading=items.length?summary+" / "+list.length:L2("Progress unavailable","Progreso no disponible");
 const progress='<section class="si ur-plancard"><h3>'+L2("Lesson practice completed","Prácticas completadas")+' · '+heading+'</h3><p>'+L2("Open any lesson to review it. Completion records participation. Your speech shows how you use the skills.","Abre cualquier lección para repasarla. La práctica registra participación. El discurso muestra cómo aplicas las destrezas.")+'</p><ol>'+list.map(id=>'<li><a href="#/concept/'+esc(id)+'">'+esc(lessonTitle(id))+'</a> '+(items.some(x=>x.lesson===id&&x.complete)?L2("✓ Complete","✓ Terminado"):"")+'</li>').join("")+'</ol></section>';
 return progress+acts+completionHtml(mp)+'<details><summary>'+L2("Optional SkillScore and badge details","Detalles opcionales de SkillScore e insignias")+'</summary>'+demo+rows+ach+'</details>';
 }
 return head + demo + rows + acts + ach + completionHtml(mp)`);
 return s;
 });
 edit('locker55.html',s=>s.replace('</style>', 'html[data-theme=dark],html[data-theme=dark] body,body.tdNight{background:#17192b!important;color:#f6f5ff!important;color-scheme:dark}body.tdNight :is(article,aside,section,details,.goals>div,.card,.tile,.pick,.answers button,.box){background:#25273e!important;color:#f6f5ff!important;border-color:#666782!important}body.tdNight :is(h1,h2,h3,summary,b,strong,small){color:#d5ceff!important}body.tdNight button:not(.on,.good,.bad){background:#323652!important;color:#f6f5ff!important}body.tdNight button.pick,body.tdNight .answers button[aria-pressed=true]{outline:3px solid #8ce9cd!important}body.tdNight :is(p,li,label){color:inherit!important}</style>')
 .replace('if(!mode&&n===6)body+=','if(!mode&&n===7)body+=box(t("Class 1 · Stop here after you finish. Show your teacher your locker plan and tell which three stories you will share. Ask for one suggestion before 1.4.","Clase 1 · Al terminar, para aquí. Muestra el plan de tu casillero y explica qué tres historias vas a contar. Pide una sugerencia antes de 1.4."));if(!mode&&n===6)body+='));
 edit('js/studio-kit.js',s=>s.replace("esc(pick(y.name)) + \"</button>\"","'<span style=\"display:inline-block;white-space:nowrap;word-break:normal;hyphens:none\">'+esc(pick(y.name).replace(/\\u00ad/g,\"\"))+\"</span></button>\""));
 edit('js/reflect.js',s=>s.replaceAll('Self-Introduction Speech','My Virtual Locker').replaceAll('Self-Introduction speeches','My Virtual Locker presentations').replaceAll('discurso de presentación personal','discurso Mi casillero virtual'));
 edit('index.html',s=>s.replace('[1, "Self-Introduction Speech", "Self_Introduction_Slides_HS.pptx"', '[1, "My Virtual Locker", "Self_Introduction_Slides_HS.pptx"').replaceAll('Ethics and the self-introduction speech','Ethics and My Virtual Locker').replaceAll('La ética y el discurso de presentación personal','La ética y Mi casillero virtual'));
 edit('data/units.json',s=>s.replace('Ethics and the self-introduction speech','Ethics and My Virtual Locker'));
 edit('data/learn/u1-speaking-way.json',s=>s.replace('your Self-Introduction Speech','your My Virtual Locker speech'));
 edit('data/lessons.json',s=>s.replace('I rehearsed once with a partner and timed it.','I rehearsed twice and revised a cue.').replace('Ensayé una vez con un compañero y medí el tiempo.','Ensayé dos veces y revisé una pista.').replace('I can deliver a 1–2 minute self-introduction with a hook, three clear parts and a memorable ending.','I can present My Virtual Locker in 1–2 minutes with a hook, three stories and a memorable ending.').replace('Puedo presentar un discurso de presentación personal de 1 a 2 minutos con un gancho, tres partes claras y un final memorable.','Puedo presentar Mi casillero virtual en 1 a 2 minutos con un inicio atractivo, tres historias y un final memorable.'));
 edit('finding-your-voice.html',s=>s.replace("if(p===6&&!S[u].spoke)","if(p===6&&S[u].p===5&&!S[u].done&&!S[u].spoke)").replace("Write your reflection. Use","Write your reflection in any language. Use").replace("Escribe tu reflexión. Usa","Escribe tu reflexión en cualquier idioma. Usa"));
 edit('js/learn.js',s=>s
 .replace('    function firstMeetings(g) {',"    function classPlan163(day,group,path) {\n      if(path===\"col\")return null;\n      const plan=group===\"odd\"?{\"2027-01-06\":[1,3],\"2027-01-07\":[4,7],\"2027-01-11\":[8,10]}:group===\"even\"?{\"2027-01-05\":[1,3],\"2027-01-08\":[4,5],\"2027-01-12\":[6,8],\"2027-01-13\":[9,10]}:{};\n      if(!plan[day])return null;\n      const [lo,hi]=plan[day];\n      const names=['u1-classroom-orientation','u1-respectful-audience','u1-symbols-and-meaning','u1-transactional-communication','u1-communication-barriers','u1-speech-anxiety','u1-delivery-fundamentals','u1-speaking-way','u1-ethical-communication','u1-keyword-rehearsal'];\n      const ps=names.slice(lo-1,hi).map(id=>api.manifest.placements.find(p=>p.lesson===id&&p.kind===\"initial\"&&!p.awaiting));\n      if(ps.some(p=>!p))return null;\n      return ps.map(p=>Object.assign({id:placementId(p)},p));\n    }\n"+'    function firstMeetings(g) {')
 .replace('var o = Xx.opts(g), k = g + "|"','var track163=typeof level!=="undefined"&&level==="col"&&Xx.colUnlocked&&Xx.colUnlocked()?"col":"hs";var o = Xx.opts(g), k = track163+g + "|"')
 .replace('placementsFor(dp.keys, api.manifest).forEach','(classPlan163(m.date,g,track163)||placementsFor(dp.keys, api.manifest)).forEach')
 .replace('return Promise.all(pls.map(function (p) { return api.lesson(p.lesson); })).then(function (ls) {','const daily163=classPlan163(day,group,path);if(daily163){pls=daily163;keys=Array.from(new Set(pls.map(p=>p.key)))} return Promise.all(pls.map(function (p) { return api.lesson(p.lesson); })).then(function (ls) {')
 .replace('const groups=[[0,3],[3,5],[5,8],[8,10]];', 'const odd=GL.group==="odd";const groups=odd?[[0,3],[3,7],[7,10]]:[[0,3],[3,5],[5,8],[8,10]];')
 .replace("Lx('After teacher feedback','Después de la revisión'),Lx('Delivery practice','Práctica de expresión'),Lx('Speech preparation','Preparación del discurso')","odd?Lx('Jan 7 · Partner practice','7 de enero · Práctica en parejas'):Lx('Jan 8 · Communication','8 de enero · Comunicación'),odd?Lx('Jan 11 · Rehearse twice','11 de enero · Ensaya dos veces'):Lx('Jan 12 · Delivery practice','12 de enero · Práctica de expresión'),Lx('Jan 13 · Speech preparation','13 de enero · Preparación del discurso')")
 .replace("'+groups.map(([a,b],i)","'+(odd?Lx('<p>Odd periods · Four classes</p>','<p>Períodos impares · Cuatro clases</p>'):Lx('<p>Even periods · Five classes</p>','<p>Períodos pares · Cinco clases</p>'))+groups.map(([a,b],i)")
 .replace("+'<p>'+Lx('Class 1 ends", "+'<p><strong>'+(odd?Lx('Jan 14','14 de enero'):Lx('Jan 15','15 de enero'))+'</strong> · '+Lx('Present and listen. Check Canvas for your date or a make-up.','Presenta y escucha. Consulta Canvas para ver tu fecha o una fecha de recuperación.')+'</p><p><a href=\"#/review/u1\">'+Lx('Module 1 Review','Repaso del módulo 1')+'</a> · '+Lx('After presentations. Check Canvas for the deadline.','Después de las presentaciones. Consulta la fecha límite en Canvas.')+'</p><p>'+Lx('Class 1 ends")
 .replace('if(first&&Number(P.unit)===1', 'if(GL.group==="odd"&&GL.F.path!=="col"&&GL.day==="2027-01-07"){const wrap=item(Lx("Before rehearsal","Antes del ensayo"),"",Lx("Use class time for partner work. You can finish remaining practice and your locker slide at home. Ask your teacher for class time if needed.","Practica en pareja en clase. Puedes terminar la práctica pendiente y la diapositiva en casa. Si necesitas tiempo en clase, pídeselo a tu docente."));now.push(wrap);detail.push(wrap)} if(GL.group==="odd"&&GL.F.path!=="col"&&GL.day==="2027-01-14"){const review=item(Lx("After presentations","Después de las presentaciones"),"",Lx("Start the Module 1 Review if time allows. Check Canvas for the deadline.","Empieza el repaso del módulo 1 si queda tiempo. Consulta la fecha límite en Canvas."));now.push(review);detail.push(review)} if(first&&Number(P.unit)===1')
 .replace('My guitar represents patience because I practice a little every day.','I learned patience playing one chord for weeks.').replace('Mi guitarra representa la paciencia porque practico un poco cada día.','Aprendí a tener paciencia al practicar un acorde durante semanas.')
 .replace(/var visible = first \? lessons\.filter[^\n]+: lessons;/,'var visible = lessons.map(function(s){ return s.placement.split("@")[0]===DAY1.lesson?Object.assign({},s,{title:voiceTitles[DAY1.lesson],minutes:null}):s; });'));
 edit('js/student.js',s=>s.replace('const urgent = agendaItems.filter(x => x.recover || (x.speech','const urgent = agendaItems.filter(x => x.recover || (!canvasSpeech && x.speech'));
 edit('finding-your-voice.html',s=>s.replace("Which numbers help set a weekly bus schedule?","Which survey best predicts demand for a late bus?").replace("¿Qué cifras ayudan a fijar el horario semanal del autobús?","¿Qué encuesta ayuda a prever la demanda de un autobús más tarde?").replace("How many riders need which days","Who would ride after practice each day").replace("Cuántas personas necesitan cada día","Quiénes lo usarían cada día después de entrenar").replace("How many students joined the team this year","Who rides the regular bus each afternoon").replace("Cuántos se unieron al equipo este año","Quiénes toman el autobús habitual cada tarde").replace("How many parents attend each game","Who lives near an existing bus stop").replace("Cuántos padres asisten a cada partido","Quiénes viven cerca de una parada actual").replace("Numbers and days help plan a route.","Count likely riders by day after practice.").replace("Las cifras y los días ayudan a planificar.","Cuenta los posibles pasajeros por día después de entrenar."));
 edit('locker55.html',s=>s.replace(/'<section>🏀 <b>Maya<\/b> · '[^\n]+?'<\/p><\/section><h2>'/,"'<h2>'").replace('Why does the same basketball mean different things?','Two speakers choose a basketball. What best explains why their stories can differ?').replace('¿Por qué el mismo balón tiene dos significados?','Dos personas eligen un balón. ¿Por qué pueden contar historias diferentes?').replace('They remember two different teams they played for.','They must have played on different teams.').replace('Recuerdan dos equipos en los que jugaron.','Tienen que haber jugado en equipos distintos.').replace('One connects it to friends and the other to a future job.','Each connects the ball to a personal goal or memory.').replace('Una lo asocia con amistades y el otro con una profesión.','Cada persona lo asocia con una meta o un recuerdo.').replace('They both remember someone who taught them the sport.','They must have learned the sport at different ages.').replace('Ambos recuerdan a quien les enseñó el deporte.','Tienen que haber aprendido a edades distintas.'));
 edit('data/learn/review/u1.json',s=>{const r=JSON.parse(s);for(const [id,options] of Object.entries({p52:[['Write down a shift that fits your schedule.','Anota un turno que te convenga.'],['Check with friends about working together.','Pregunta a tus amistades si quieren colaborar.'],['Sign up for a shift on the sheet by the door.','Apúntate a un turno en la hoja junto a la puerta.']],p53:[['Get extra help during the last class period.','Recibe apoyo durante la última clase.'],['Get help and still leave at the usual time.','Recibe apoyo y sal a la hora habitual.'],['Meet your tutor as soon as school ends.','Reúnete con tu tutor al terminar las clases.']]})){let q=r.quiz.pool.find(x=>x.id===id);if(id==='p52')q.prompt={en:'Your club needs a confirmed list of Friday volunteers. Which closing gets names on the list?',es:'Tu club necesita una lista confirmada de voluntarios para el viernes. ¿Qué cierre permite saber quién participará?'};q.options.forEach((o,i)=>o.text={en:options[i][0],es:options[i][1]})}return JSON.stringify(r)});
 edit('js/student.js',s=>s.replace('window.SL2 = { hasRoute:',"function moduleOneMeeting(day,g){\n    if(![\"odd\",\"even\"].includes(g)||!/^2027-0[12]-/.test(day))return null;\n    const all=S.meetings(opts(g)).filter(x=>Number(x.unit)===1&&!x.extendOf);\n    const n=all.findIndex(x=>x.date===day);\n    if(n<0||all.length<2)return null;\n    const blocks=all.length>=5?[[1,3],[4,5],[6,8],[9,10]]:all.length===4?[[1,3],[4,7],[8,10]]:all.length===3?[[1,3],[4,10]]:[[1,10]];\n    return {n,blocks,range:blocks[n]||null,last:n===all.length-1,short:all.length<4};\n  }\n  "+'window.SL2 = { moduleOneMeeting, hasRoute:')
 .replace('const canvasSpeech = u.id === 1 && g === "odd" && /^2027-01-/.test(day);','const slot164=u.id===1?moduleOneMeeting(day,g):null; const canvasSpeech=!!slot164&&(g==="odd"||!slot164.last);')
 .replace('!canvasSpeech || day==="2027-01-14" || !x.speech','!canvasSpeech || slot164.last || !x.speech')
 .replace('const dueItems = M.dues.filter','if(slot164?.last&&!agendaItems.some(x=>x.speech))agendaItems.push({speech:true,t:L("Present and listen","Presenta y escucha")}); const dueItems = M.dues.filter'));
 edit('js/checklist.js',s=>s.replace('if (g === "odd" && m.unit === 1 && /^2027-01-/.test(m.date) && m.date!=="2027-01-14")','if (m.unit===1 && X.moduleOneMeeting?.(m.date,g)?.last===false)'));
 edit('js/learn.js',s=>s.replace(/const plan=group==="odd"\?[^\n]+\n +if\(!plan\[day\]\)return null;\n +const \[lo,hi\]=plan\[day\];/,'const slot=root.SL2?.moduleOneMeeting?.(day,group);if(!slot)return null;if(!slot.range)return [];const [lo,hi]=slot.range;')
 .replace('return placementsFor(keys || [], api.manifest).filter(function (p) { var L = LCACHE','return (classPlan163(date,g,path)||placementsFor(keys || [], api.manifest)).filter(function (p) { var L = LCACHE')
 .replace('!(group==="odd" && day==="2027-01-11") && M.agenda.some(function (a) { return a.speech; })','(SL2.moduleOneMeeting?.(day,group)?.last ?? M.agenda.some(function (a) { return a.speech; }))')
 .replace('GL.day==="2027-01-07"','root.SL2.moduleOneMeeting(GL.day,GL.group)?.n===1')
 .replace('GL.group==="odd"&&GL.F.path!=="col"&&GL.day==="2027-01-14"','GL.F.path!=="col"&&root.SL2.moduleOneMeeting(GL.day,GL.group)?.last')
 .replace('Use class time for partner work. You can finish remaining practice and your locker slide at home. Ask your teacher for class time if needed.','Do partner work first. Use the last 10 minutes for unfinished practice or your slide. No internet at home? Use the first 10 minutes of the next class to finish.')
 .replace('Practica en pareja en clase. Puedes terminar la práctica pendiente y la diapositiva en casa. Si necesitas tiempo en clase, pídeselo a tu docente.','Trabaja primero en pareja. Usa los últimos 10 minutos para terminar la práctica o tu diapositiva. ¿No tienes internet en casa? Usa los primeros 10 minutos de la próxima clase para terminar.')
 .replace('if (P.speech) {','if(GL.group==="odd"&&GL.F.path!=="col"&&root.SL2.moduleOneMeeting(GL.day,GL.group)?.range?.[1]===10){const time=item(Lx("Catch up or warm up · 10 min","Ponte al día o calienta · 10 min"),"",Lx("Finish your slide or practice notes. If ready, rehearse your opening. Then rehearse twice in 1.10.","Termina tu diapositiva o tus notas. Si ya terminaste, practica el inicio. Luego ensaya dos veces en 1.10."));now.unshift(time);detail.unshift(time)} if (P.speech) {')
 .replace('const groups=odd?[[0,3],[3,7],[7,10]]:[[0,3],[3,5],[5,8],[8,10]];', 'const slot=root.SL2.moduleOneMeeting(GL.day,GL.group);const groups=slot?slot.blocks.map(([a,b])=>[a-1,b]):odd?[[0,3],[3,7],[7,10]]:[[0,3],[3,5],[5,8],[8,10]];')
 .replace(/\+\(odd\?Lx\('<p>Odd periods[^\n]+?\+list\.slice\(a,b\)/,"+Lx('<p>Follow the meeting order if dates change. Check Canvas for updates.</p>','<p>Si cambian las fechas, sigue el orden de las clases. Consulta Canvas para ver los cambios.</p>')+groups.map(([a,b],i)=>'<p><strong>'+Lx('Class ','Clase ')+(i+1)+(i===0?Lx(' · Stop after 1.3',' · Para después de 1.3'):b===10?Lx(' · Rehearse twice',' · Ensaya dos veces'):Lx(' · Partner practice',' · Práctica en parejas'))+'</strong> · '+list.slice(a,b)")
 .replace("(odd?Lx('Jan 14','14 de enero'):Lx('Jan 15','15 de enero'))","Lx('Presentation day','Día de presentaciones')"));
 edit('locker55.html',s=>s.replace('background:#323652!important','background-color:#323652!important').replace('background:#25273e!important','background-color:#25273e!important'));
 edit('locker55.html',s=>s.replace('body.tdNight button:not(.on,.good,.bad)','body.tdNight button:not(.on,.good,.bad,.cabinet button)').replace('</style>','body.tdNight #story53,body.tdNight #story53 aside{background:#25273e!important;color:#f6f5ff!important}body.tdNight #story53 small{color:#acecfa!important}</style>').replace('height:root.offsetHeight+22','height:root.offsetHeight+78'));
 edit('index.html',s=>s.replace('</head>','<style>.sw-word,.sw-word *{word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;white-space:nowrap!important}.sw-word{font-size:clamp(14px,2vw,20px)!important;max-width:100%}</style></head>').replaceAll('Example: Self-Introduction Speech','Example: Introducing yourself'));
 edit('js/beta.js',s=>s.replaceAll('Example: Self-Introduction Speech','Example: Introducing yourself'));
 edit('data/lessons.json',s=>{let r=JSON.parse(s);r.days.w01d1.learn={en:'I can explain an idea to a group and choose three locker stories that show who I am.',es:'Puedo explicar una idea a un grupo y elegir tres historias de mi casillero que muestren quién soy.'};return JSON.stringify(r)});
 const activities165=function activities165(card,c,step,s,t,save,add,button){
 const num=c.num,practice=step.type==='practice';
 function panel(title){let node=add(card,'section','','practice79 lessonTask165');add(node,'h3',title);return node}
 function status(p){let x=add(p,'p');x.setAttribute('role','status');return x}
 function choose(p,items,key){
   const actions=add(p,'div'),out=status(p);
   const buttons=items.map(([label,reason],i)=>button(actions,label,()=>{s[key]=i;save();sync()}));
   function sync(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(s[key]===i)));out.textContent=items[s[key]]?.[1]||''}
   sync()
 }
 if(num==='1.5'&&practice){
   let p=panel(t('Draw what you heard','Dibuja lo que escuchaste'));
   add(p,'p',t('The square stays in the center. Your partner describes a triangle. Pick its position, ask one question, then draw again. Switch roles. Paper works too.','El cuadrado queda en el centro. Tu pareja describe un triángulo. Elige su posición, haz una pregunta y dibuja de nuevo. Cambien de turno. También puedes usar papel.'));
   add(p,'p',t('Speaker · Draw a private target on paper. Choose any of the eight spaces. Give a clue. Keep your paper hidden until both tries are done.','Quien habla dibuja en papel un modelo secreto. Elige una de las ocho casillas. Da una pista. Muestra el papel solo después de los dos intentos.'));
   const pair=add(p,'div');pair.style.cssText='display:flex;flex-wrap:wrap;gap:1rem';
   const names=t(['top left','above','top right','left','center','right','bottom left','below','bottom right'],['arriba a la izquierda','arriba','arriba a la derecha','izquierda','centro','derecha','abajo a la izquierda','abajo','abajo a la derecha']);
   const outputs=[],update=[];
   for(let r=0;r<2;r++){
     const box=add(pair,'div');box.style.cssText='flex:1 1 148px;min-width:0;max-width:228px';
     const title=t('Try ','Intento ')+(r+1),k='sketch'+r;
     add(box,'strong',title);const grid=add(box,'div');grid.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:6px 0';
     let cells=names.map((name,i)=>{if(i===4){let m=add(grid,'span','■');m.style.cssText='display:grid;place-items:center;font-size:26px';m.setAttribute('aria-label',t('Center square','Cuadrado central'));return m}
       const b=button(grid,'·',()=>{s[k]=i;save();redraw()});b.setAttribute('aria-label',title+' · '+name);b.style.cssText='min-width:0;min-height:44px;padding:0;font-size:21px;border-radius:8px;width:100%';return b});
     outputs.push(status(box));update.push(()=>{cells.forEach((b,i)=>{if(i!==4){b.setAttribute('aria-pressed',String(i===s[k]));b.textContent=i===s[k]?'▲':'·'}});outputs[r].textContent=names[s[k]]||t('Choose a space','Elige una casilla')})
   }
   const result=status(p);function redraw(){update.forEach(fn=>fn());result.textContent=s.sketch0==null||s.sketch1==null?'':t('Compare both drawings with the paper target. Which words helped you decide?','Compara ambos dibujos con el modelo en papel. ¿Qué palabras te ayudaron a decidir?')}
   button(p,t('Clear both drawings','Borrar ambos dibujos'),()=>{delete s.sketch0;delete s.sketch1;save();redraw()});redraw()
 }
 if(num==='1.9'&&step.id==='c01'){
   let p=panel(t('Whose words are these?','¿De quién son estas palabras?'));
   add(p,'p',t('You wrote “Arreglamos doce bicicletas.” A translation tool suggests “We repaired twelve bicycles and transformed our neighborhood.” What should you do?','Escribiste «Arreglamos doce bicicletas». Una herramienta de traducción propone «Reparamos doce bicicletas y transformamos el barrio». ¿Qué haces?'));
   choose(p,[
    [t('Credit the tool and keep both claims.','Mencionar la herramienta y conservar ambas afirmaciones.'),t('Credit tells us who helped. What evidence supports the neighborhood claim?','El crédito indica quién ayudó. ¿Qué prueba hay sobre el cambio en el barrio?')],
    [t('Keep the repair count and check its source.','Conservar la cifra y verificar la fuente.'),t('Yes. The second claim adds a new idea. Say where the number came from and explain it yourself.','Sí. La segunda afirmación añade una idea. Di de dónde salió la cifra y explícala con tus palabras.')],
    [t('Remove the count and describe the impact.','Quitar la cifra y describir el impacto.'),t('That leaves only the idea the tool added. Return to your original meaning.','Solo queda la idea que agregó la herramienta. Recupera el sentido original.')]
   ],'translation165');
   add(p,'p',t('Ask before using a translator. Keep your ideas, check each change and explain any help. Grammar or spelling help is different from having AI write your speech.','Pregunta antes de usar un traductor. Conserva tus ideas, revisa cada cambio y explica qué ayuda recibiste. Corregir la ortografía no equivale a pedirle a la IA que escriba el discurso.'))
 }
 if(num==='1.7'&&step.id==='c01'){
   let p=panel(t('Listen to a person first','Escucha primero a una persona'));
   add(p,'p',t('Close your screen. Your teacher or a partner says the reminder twice. Tell them which words you remember each time.','Cierra la pantalla. Tu docente o tu pareja dice el aviso dos veces. Dile qué palabras recuerdas de cada intento.'));
   const model=add(p,'details');add(model,'summary',t('Speaker’s script · two readings','Guion para quien habla · dos lecturas'));
   add(model,'p',t('A · Meet in the library at three.','A · Nos vemos en la biblioteca a las tres.'));
   add(model,'p',t('B · Meet in the library … at THREE. Pause one beat. Keep the same volume.','B · Nos vemos en la biblioteca… a las TRES. Haz una pausa breve. Mantén el volumen.'));
   add(p,'p',t('Working silently? Tap the rhythm and stop one beat before the time. The buttons below use a device voice.','¿Trabajas en silencio? Marca el ritmo y haz una pausa antes de la hora. Los botones usan la voz del dispositivo.'))
 }
 if(num==='1.10'&&['c09','c10','c11','c12'].includes(step.id)){
   const fields={c09:['One idea that ties your stories together','Una idea que une tus historias'],c10:['Opening question or image','Pregunta o imagen inicial'],c11:['Three objects in speaking order','Tres objetos en el orden en que hablarás'],c12:['A short bridge to the next story','Una frase para enlazar dos historias']};
   const p=panel(t('Build your outline','Prepara tu esquema')),k='plan'+step.id;
   const l=add(p,'label',t(...fields[step.id])),input=add(l,'input');input.style.cssText='display:block;width:100%;box-sizing:border-box;padding:.65rem;font:inherit;border:1px solid currentColor;background:transparent;color:inherit;border-radius:8px';input.maxLength=120;input.value=s[k]||'';input.oninput=()=>{s[k]=input.value;save()};
   add(p,'small',t('Optional · Your notes return at rehearsal.','Opcional · Verás tus notas al ensayar.'))
 }
 if(num==='1.10'&&practice){
   const plan=['c09','c10','c11','c12'].map(k=>s['plan'+k]).filter(Boolean);
   if(plan.length){const p=add(card,'details');add(p,'summary',t('My outline notes','Mis notas del esquema'));for(const x of plan)add(p,'p',x)}
 }
 if(practice&&['1.5','1.7','1.10'].includes(num)){
   const p=panel(t('Listener check','Revisión con un oyente'));
   add(p,'p',num==='1.5'?t('Show both drawings. Say which direction changed the result.','Muestra ambos dibujos. Di qué indicación cambió el resultado.'):num==='1.7'?t('Have a listener repeat the detail they heard. Try a different pause and compare.','Pide a alguien que repita el detalle que oyó. Cambia la pausa y compara.'):t('Give your teacher a 15-second sample from your card or use your approved alternative. Ask which detail they remember.','Comparte con tu docente 15 segundos de tu ensayo con la tarjeta o usa tu alternativa aprobada. Pregunta qué detalle recuerda.'));
   add(p,'small',t('Your teacher records observations separately. No names or recordings here.','Tu docente registra sus observaciones por separado. Aquí no se guardan nombres ni grabaciones.'))
 }
 if(num==='1.8'&&practice){
   let p=panel(t('Which coaching cue fits?','¿Qué consejo ayuda?'));
   add(p,'p',t('A speaker faces the audience. Pen clicks cover the first words. Which change addresses that distraction?','Una persona mira al público. Los clics de un bolígrafo tapan sus primeras palabras. ¿Qué cambio resuelve esa distracción?'));
   choose(p,[[t('Eye contact · Look up after each cue.','Contacto visual · Levanta la vista después de cada pista.'),t('Looking up helps connection. What caused the noise?','Mirar al público ayuda a conectar. ¿Qué causó el ruido?')],[t('Poise · Put the clicking pen aside.','Serenidad · Deja a un lado el bolígrafo.'),t('Yes. Remove the noise. Keep movement that helps you speak.','Sí. Elimina el ruido. Mantén los movimientos que te ayudan a hablar.')],[t('Voice · Project to the back row.','Voz · Proyecta hacia el fondo.'),t('More volume leaves the clicks. Try removing their source.','Subir el volumen no elimina los clics. Busca la causa.')]],'poise165');
   add(p,'p',t('Now try eye contact. Read a keyword, then share the idea facing a listener or a comfortable point nearby. Ask what felt different.','Ahora practica el contacto visual. Lee una palabra clave y comparte la idea mirando a alguien o a un punto cómodo cercano. Pregunta qué cambió.'))
 }
 if(num==='1.6'&&practice){
   const p=panel(t('Two openings · one listener','Dos inicios y una persona que escucha'));
   add(p,'p',t('Say one opening sentence. Pause or look at a keyword. Say it again. A listener repeats the detail they remember. Use an approved alternative or rehearse privately if needed.','Di una frase para empezar. Haz una pausa o mira una palabra clave. Repítela. Quien escuche repite el detalle que recuerda. Puedes usar tu alternativa aprobada o ensayar en privado.'));
   add(p,'p',t('If it is your observation turn, show your teacher both tries. You never need to describe how nervous you feel.','Si te toca la observación, muestra los dos intentos a tu docente. No tienes que explicar cómo te sientes.'));
   const l=add(p,'label',t('Optional · What detail did your listener remember?','Opcional · ¿Qué detalle recordó la otra persona?')),x=add(l,'input');
   x.style.cssText='display:block;width:100%;box-sizing:border-box;padding:.6rem;background:transparent;color:inherit;border:1px solid currentColor;border-radius:8px';x.maxLength=100;x.value=s.listener168||'';x.oninput=()=>{s.listener168=x.value;save()}
 }
};
 edit('js/lesson79.js',s=>{
 const anchor="if(c.num==='1.7'&&cards[i].id==='c01'){";
 s=swap(s,anchor,"if(c.num.startsWith('1.'))("+activities165.toString()+")(card,c,cards[i],s,t,()=>save(id,s),add,button);"+anchor);
 s=s.replace("if(traceText)add(result,'p',traceText);", "if(traceText)add(result,'p',traceText);const drawing165=c.num==='1.5'&&Number.isInteger(s.sketch0)&&Number.isInteger(s.sketch1)?'\\n'+t('Triangle relative to square · ','Triángulo respecto al cuadrado · ')+[s.sketch0,s.sketch1].map(n=>['↖','↑','↗','←','■','→','↙','↓','↘'][n]).join(' / '):'';if(drawing165)add(result,'p',drawing165);").replace('s.text.trim()+traceText)','s.text.trim()+traceText+drawing165)');
 s=s.replace('Speak, use your approved alternative or work with a listener. Note what you observed, then change one thing. Use your own words in any language. These notes go with your reflection.','Try twice. Change one thing. Short notes in any language are fine. Use your approved alternative if needed.').replace('Habla, usa tu alternativa aprobada o trabaja con alguien. Anota lo observado y cambia una cosa. Escribe en cualquier idioma. Estas notas acompañan tu reflexión.','Haz dos intentos. Cambia una cosa. Puedes escribir notas breves en cualquier idioma y usar tu alternativa aprobada.');
 return s;
 });
 edit('data/studio.json',s=>s.replace('Mateo stands up. His heart is racing. He looks at the faces in front of him and forgets his first sentence.','Imani tries her first line with Mateo. Now they switch. Mateo stands up, his heart races and he forgets his opening.').replace('Mateo se pone de pie. El corazón le late rápido. Mira a sus compañeros y se le olvida la primera frase.','Imani practica la primera frase con Mateo. Ahora cambian de turno. Mateo se levanta, el corazón le late rápido y se le olvida cómo empezar.'));
 const times165={'transactional-communication':20,'communication-barriers':20,'speech-anxiety':15,'delivery-fundamentals':15,'speaking-way':16,'ethical-communication':16,'keyword-rehearsal':32};
 const short165={
 'transactional-communication':{c12:['A recording keeps playing when someone looks confused. A live speaker can notice that look and explain again. That feedback is missing from the linear model.','Una grabación sigue aunque alguien parezca confundido. En persona puedes notarlo y volver a explicar. Esa respuesta falta en el modelo lineal.'],c13:['Your worldview shapes how you interpret a message. Two people may read the same silence as respect or disagreement. Ask before deciding.','Tu visión del mundo influye en cómo interpretas un mensaje. El silencio puede indicar respeto o desacuerdo. Pregunta antes de decidir.']},
 'speech-anxiety':{c03:['Imani notices her hands shaking. Mateo feels his heart race. Both can start with one familiar sentence. What would you put on a cue card?','A Imani le tiemblan las manos. A Mateo le late rápido el corazón. Ambos pueden empezar con una frase conocida. ¿Qué anotarías en una tarjeta?']},
 'ethical-communication':{c05:['Write your own ideas. Ask before using translation help. Check the meaning and explain any help you used. A tool cannot write the speech for you.','Escribe tus propias ideas. Pregunta antes de usar un traductor. Comprueba el sentido y explica qué ayuda recibiste. Una herramienta no puede escribir el discurso por ti.']},
 'keyword-rehearsal':{c09:['Topic · my guitar. Purpose · introduce myself. Central idea · music taught me patience. What connects your three stories?','Tema · mi guitarra. Propósito · presentarme. Idea central · la música me enseñó a tener paciencia. ¿Qué une tus tres historias?'],c10:['Open with a question or a moment. Tell three stories that support one idea. Close by returning to your opening.','Empieza con una pregunta o un momento. Cuenta tres historias que apoyen una idea. Cierra volviendo al inicio.'],c11:['Choose an order. Chronological follows time. Topical groups ideas. Spatial follows places. Cause and effect shows what changed and why.','Elige un orden. El cronológico sigue el tiempo. El temático agrupa ideas. El espacial recorre lugares. Causa y efecto explica qué cambió y por qué.'],c12:['A signpost shows where you are, like “My last object.” A transition connects ideas, like “That patience helped me on the court too.”','Una señal como «Mi último objeto» indica dónde estás. Una transición conecta ideas, como «Esa paciencia también me ayudó en la cancha».']}
 };
 for(const [slug,min] of Object.entries(times165))json('learn/u1-'+slug,l=>{
  l.minutes.col=min+Math.max(0,l.minutes.col-l.minutes.hs);l.minutes.hs=min;
  for(const c of l.cards){const short=short165[slug]?.[c.id];if(short&&c.body?.en){c.body.en=[short[0]];c.body.es=[short[1]]}}
 });
 edit('js/learn.js',s=>s.replace('var first = firstMeeting();\n      screens.forEach',`var first = firstMeeting();
      const slot165=GL.F.path!=="col"&&root.SL2.moduleOneMeeting?.(GL.day,GL.group);
      if(slot165?.short){const catchUp=item(Lx("Schedule change · keep your place","Cambio de horario · conserva tu progreso"),"",Lx("After 1.3, do 1.4 and 1.5 with a partner. Use the next meeting for 1.6–1.9 and two rehearsals in 1.10. Confirm a new presentation day with your teacher in Canvas.","Después de 1.3, haz 1.4 y 1.5 en pareja. Dedica la próxima clase a 1.6–1.9 y a dos ensayos en 1.10. Confirma con tu docente la nueva fecha de presentación en Canvas."));now.push(catchUp);detail.push(catchUp)}
      screens.forEach`)
 .replace("if (!future) { now.push(item(title, time));","if(slot165?.short&&step.screen==='concept'&&Number(root.SLToday?.roster?.[step.placement.split('@')[0]]?.[0]?.split('.')[1])>5)future=true;if (!future) { now.push(item(title, time));")
 .replace("if(GL.group===\"odd\"&&GL.F.path!==\"col\"&&root.SL2.moduleOneMeeting(GL.day,GL.group)?.range?.[1]===10)","if(GL.group===\"odd\"&&GL.F.path!==\"col\"&&root.SL2.moduleOneMeeting(GL.day,GL.group)?.range?.[1]===10)")
 );
 writeFileSync(join(site,'observation165.html'),"<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Module 1 \u00b7 Speaking observations</title><style>*{box-sizing:border-box}body{font:15px/1.35 system-ui;color:#182539;max-width:920px;margin:2rem auto;padding:0 18px}h1{letter-spacing:-.04em;margin:4px 0}strong{color:#5045a5}table{border-collapse:collapse;width:100%;font-size:.9em}th,td{border:1px solid #95a0af;padding:3px;text-align:center}td:last-child{width:31%}thead{background:#e5ecff}tr:nth-child(even){background:#f4f7fc}button{float:right;background:#43369a;color:white;border:none;padding:12px;border-radius:10px}p{margin:7px 0}@page{size:letter portrait;margin:.4in}@media print{body{font-size:10pt;padding:0;margin:0}h1{font-size:17pt}button{display:none}td{height:.205in;padding:0}tr{break-inside:avoid}}</style></head><body><button onclick=\"window.print()\">Print sheet</button><strong>SPEAKING LAB &nbsp; / &nbsp; MODULE 1</strong><h1>Listen for a change</h1>Period ______ &nbsp; Date ____________ &nbsp; Observer __________________\n<p>Use a paper copy. Match numbers to your seating chart. Only mark what you observe. A completion code alone does not verify speaking. Keep the completed sheet private.</p>\n<p><b>1.3</b> Check the plan and three stories. Hear one object\u2019s meaning. <b>1.5</b> Listen for a clearer direction after feedback. <b>1.6</b> Listen to the opening before and after a chosen strategy. Skip personal feelings. <b>1.7</b> Listen for a change in pace or emphasis. <b>1.10</b> Hear a 15-second excerpt from keywords. Ask what changed on the second try.</p>\n<p>Check each student once. Seats 1\u20138 at 1.5, 9\u201315 at 1.6, 16\u201323 at 1.7, 24\u201330 at 1.10. Other checks are optional. Prioritize blank rows on the next pass. Allow approved alternatives. Record one specific detail and give one next step.</p>\n<p><b>\u2713</b> Observed &nbsp; <b>A</b> Approved alternative observed &nbsp; <b>R</b> Revisit &nbsp; <b>Blank</b> Not yet observed</p>\n<table><thead><tr><th>Seat</th><th>1.3 \u00b7 Plan</th><th>1.5 \u00b7 Clarify</th><th>1.6 \u00b7 Start</th><th>1.7 \u00b7 Voice</th><th>1.10 \u00b7 Cues</th><th>Heard / next step</th></tr></thead><tbody><tr><td>1</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>2</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>3</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>4</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>5</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>6</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>7</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>8</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>9</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>10</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>11</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>12</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>13</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>14</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>15</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>16</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>17</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>18</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>19</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>20</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>21</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>22</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>23</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>24</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>25</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>26</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>27</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>28</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>29</td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>30</td><td></td><td></td><td></td><td></td><td></td><td></td></tr></tbody></table></body></html>");

 edit('js/student.js',s=>s.replace('all.length===3?[[1,3],[4,10]]:[[1,10]]','all.length===3?[[1,3],[4,7],[8,10]]:[[1,3],[4,10]]').replace('last:n===all.length-1,short:','last:all.length>=4&&n===all.length-1,short:'));
 edit('js/learn.js',s=>s.replace('if(slot165?.short&&step.screen===\'concept\'&&Number(root.SLToday?.roster?.[step.placement.split(\'@\')[0]]?.[0]?.split(\'.\')[1])>5)future=true;','')
 .replace('After 1.3, do 1.4 and 1.5 with a partner. Use the next meeting for 1.6–1.9 and two rehearsals in 1.10. Confirm a new presentation day with your teacher in Canvas.','Keep the first three meetings for lessons. Reserve the last lesson meeting for PVLEGS, ethics and two rehearsals. Your teacher will confirm a separate speech day in Canvas.')
 .replace('Después de 1.3, haz 1.4 y 1.5 en pareja. Dedica la próxima clase a 1.6–1.9 y a dos ensayos en 1.10. Confirma con tu docente la nueva fecha de presentación en Canvas.','Usa las primeras tres clases para las lecciones. Reserva la última para PVLEGS, ética y dos ensayos. Tu docente confirmará otro día para los discursos en Canvas.'));
 // Only the explicit confirmation belongs to the guided lab. Interactive tools keep their own buttons.
 edit("js/lesson79.js",s=>swap(s,"const prompt=add(card,'section','','practice79');","const prompt=add(card,'section','','practice79');prompt.dataset.confirmPractice='yes';"));
 edit('js/beta.js',s=>swap(s,'const confirmation=card.querySelector(".practice79 button");','const confirmation=card.querySelector("[data-confirm-practice] > button") || card.querySelector(".practice79:not(.lessonTask165,.timer160) > button");'));
 edit('js/student.js',s=>swap(s,'<a class="btn primary" href="#/teacher" data-sl2-close>', '<a class="btn" href="observation165.html" target="_blank" rel="noopener">${L("Print speaking observations · Module 1", "Imprimir observaciones orales · Módulo 1")}</a> <a class="btn primary" href="#/teacher" data-sl2-close>'));
 edit('js/studio-kit.js',s=>s.replace('function deck(key, D) {\n    return (D.intro', 'function deck(key, D) {\n    return \'<details><summary>\'+(es()?"PVLEGS · Consulta las seis destrezas":"PVLEGS · Open the six-skill reference")+"</summary>"+(D.intro').replace('}).join("") + "</ul>" + qa(D);','}).join("") + "</ul></details>" + qa(D);'));
 edit('lesson12.html',s=>s.replace("r.opening?3:5","r.opening?2:5").replace("return opening&&(i===1||i===2)?spot","if(opening&&i===3)return '<details><summary>'+t('After listening · compare your clues','Después de escuchar · compara tus pistas')+'</summary>'+content+'</details>';return opening&&(i===1||i===2)?spot").replace("case 1:x=officeScene(true);","case 1:x='<p>'+t('What do you notice before Imani answers? Make a prediction, then compare.','¿Qué notas antes de que Imani responda? Haz una predicción y luego compara.')+'</p>'+officeScene(true);").replace("t('▶ Play full scene','▶ Escuchar escena completa')","(opening?t('▶ Play the exchange','▶ Escuchar el diálogo'):t('▶ Play full scene','▶ Escuchar escena completa'))"));
 edit('finding-your-voice.html',s=>s
 .replace(/case 4:x=terms\(67,3\)\+quiz\('opening161',[^\n]+?;break;/,"case 4:x=terms(67,3)+quiz('opening161',t('You want a quiet study space. Which opening shows a problem a room change could solve?','Quieres un espacio tranquilo para estudiar. ¿Qué inicio muestra un problema que se resolvería al cambiar de sala?'),[t('Our group meets beside the gym after school.','Nos reunimos junto al gimnasio al salir de clase.'),t('We missed three instructions during band practice next door.','No oímos tres instrucciones durante el ensayo de la banda de al lado.'),t('Twelve students signed up to study together on Thursdays.','Doce estudiantes se apuntaron para estudiar juntos los jueves.')],1,t('Missing instructions shows how the noise affects learning. A location or a count alone leaves the effect unclear.','Perder instrucciones muestra cómo afecta el ruido al aprendizaje. El lugar o la cantidad no explican el efecto.'));break;")
 .replace(/case 6:x=quiz\('a',[^\n]+?\+quiz\('b',/,"case 6:x=quiz('a',t('A late bus is approved. It will run only if ten students commit to riding. Whose decision matters next?','Se aprobó un autobús más tarde. Solo saldrá si diez estudiantes se comprometen a usarlo. ¿Quién debe decidir ahora?'),[t('The staff assigning drivers','El personal que asigna conductores'),t('Students who stay after school','Estudiantes que se quedan después de clase'),t('Coaches scheduling practices','Entrenadores que fijan los horarios')],1,t('The route has approval. Only potential riders can commit to using it.','La ruta ya está aprobada. Solo quienes viajan pueden comprometerse a usarla.'))+quiz('b',"));

 edit('js/learn.js',s=>s.replace('const flow=window.SL79.catalog[lesson.id];',`const flow=window.SL79.catalog[lesson.id];
      if(flow.num==="1.4")cs=cs.filter(card=>!["c12","c13","c10"].includes(card.id));`)
 .replace('function resumeCard(L, saved, cards) {',`function resumeCard(L, saved, cards) {
    if(L?.id==="u1-transactional-communication"&&!cards.some(c=>c.id===saved))saved=({c12:"c11",c13:"c04",c10:"c14"})[saved]||saved;`)
 .replace('if (r.card) { var want = r.card', 'if (r.card&&flow79&&L.id==="u1-transactional-communication")r.card=resumeCard(L,r.card,cards);if (r.card) { var want = r.card'));
 edit('js/lesson79.js',s=>s.replace("if(c.num.startsWith('1.'))(function activities165",`if(c.num==='1.4'){
   const paired={c11:'c12',c04:'c13',c14:'c10'}[cards[i].id],more=paired&&L.cards.find(x=>x.id===paired);
   if(more){const box=add(card,'details');add(box,'summary',more.heading[o.lang]);for(const row of (more.body||more.points)[o.lang])add(box,'p',row.replaceAll('**',''))}
  }
  if(c.num.startsWith('1.'))(function activities165`));
 const bilingual169={"Explicar la idea demuestra comprensión mejor que la postura.": "Decir la idea con tus propias palabras muestra mejor lo que entendiste que tu postura.", "No es ruido; es retroalimentación.": "Es una respuesta al mensaje, no una interferencia.", "Hablar en voz alta, con retroalimentación, ensaya lo que realmente harás.": "Cuando hablas en voz alta y recibes comentarios, ensayas lo que harás ante tu público.", "Estar de pie, equilibrado y con una postura abierta mientras hablas es un ejemplo de…": "Al hablar, mantienes el equilibrio y los hombros relajados. ¿Qué aspecto de la comunicación estás cuidando?", "La retroalimentación específica y aplicable relaciona el movimiento con un propósito.": "Un comentario útil explica cómo un movimiento puede ayudar a comunicar una idea.", "Usar la IA y divulgarlo después.": "Usar la IA y explicar después cómo se usó.", "¿Qué afirmación distingue correctamente la atribución, la divulgación y el permiso?": "¿Cuál es la diferencia entre citar una fuente, explicar el uso de una herramienta y pedir permiso?", "Cada una cumple una función: crédito, uso de herramientas, lo permitido.": "Indicar de dónde viene la idea, explicar qué ayuda recibiste y confirmar qué se permite.", "La divulgación reemplaza la atribución y el permiso.": "Explicar qué herramienta usaste sustituye tanto la cita como el permiso.", "El permiso solo se necesita si olvidas divulgar una herramienta.": "Solo necesitas permiso si olvidas mencionar que usaste una herramienta.", "La atribución y la divulgación significan lo mismo.": "Citar una fuente y explicar qué herramienta usaste significan lo mismo.", "Las tres cumplen funciones distintas; ninguna reemplaza a otra.": "Cada paso cumple una función distinta. Ninguno sustituye a los demás.", "Postura · estabilizar la posición": "Serenidad · mantener el equilibrio", "Cómo comunicamos con el tono, las pausas, los gestos, la expresión facial y la postura.": "Cómo nos comunicamos mediante el tono, las pausas, los gestos, la expresión facial y la postura.", "Ajusta tu expresión con la retroalimentación.": "Usa los comentarios que recibas para ajustar tu forma de hablar.", "Di las dos primeras oraciones de tu discurso de presentación a un compañero. Tu compañero nombra una letra que salió fuerte y una letra para intentar. Vuelve a intentarlo con esa letra y luego cambien de papel.": "Di las dos primeras frases de Mi casillero virtual. Pide a tu pareja que elija una destreza de PVLEGS que usaste bien y otra que puedes mejorar. Ensaya de nuevo y cambien de turno.", "Da retroalimentación por letra: una fortaleza y una para intentar.": "Usa las letras de PVLEGS para señalar una fortaleza y sugerir una destreza que se pueda practicar.", "Aprendiste que tu voz conlleva responsabilidad: dar crédito en voz alta, parafrasear con honestidad y usar la IA solo como lo permite la tarea, divulgándolo con sinceridad.": "Al hablar, reconoce las fuentes en voz alta y expresa con tus palabras lo que entendiste. Usa la IA solo si la tarea lo permite y explica cómo la usaste.", "Say the first two sentences of your My Virtual Locker speech to a partner.": "Say the first two sentences of My Virtual Locker to a partner.", "Standing balanced and open while you speak is an example of…": "You balance your weight and relax your shoulders as you speak. What are you adjusting?", "La rúbrica evalúa el uso del inglés.": "La rúbrica de voz incluye la presentación en inglés.", "Si falta tiempo, agrega un detalle. Si te pasas, quita una idea repetida.": "¿Menos de un minuto? Agrega un detalle. ¿Más de dos? Quita una idea repetida.", "Solo quienes viajan pueden comprometerse a usarla.": "Solo quienes podrían usarla pueden comprometerse a hacerlo.", "Comprobación · El autobús de la tarde": "Comprobación rápida · El autobús que sale más tarde", "Dibujarla y luego preguntar si está bien.": "Dibujarla primero y luego comprobar si quedó bien.", "Los clics de un bolígrafo tapan sus primeras palabras.": "Los clics de su propio bolígrafo tapan sus primeras palabras.", "Pen clicks cover the first words.": "The speaker’s pen clicks drown out the first words.", "(improvisado, extemporáneo, leído o memorizado)": "(improvisado, extemporáneo —preparado y con notas breves—, leído de un manuscrito o memorizado)", "no demuestra el respeto": "no es prueba de respeto", "Anota un turno que te convenga.": "Anota en tu agenda un turno que te convenga.", "sus credenciales y cuándo": "su cargo o experiencia y cuándo", "¿Qué diferencia la exposición extemporánea de leer un manuscrito?": "¿En qué se diferencia un discurso extemporáneo (preparado con anticipación) de la lectura de un manuscrito?", "La exposición extemporánea combina la preparación con palabras flexibles, a menudo a partir de un esquema para hablar.": "En un discurso extemporáneo preparas las ideas y las expresas con tus propias palabras, a menudo con la ayuda de notas breves.", "Serenidad ·": "Poise (aplomo) ·", "trabajar la serenidad": "trabajar el aplomo (Poise)", "tu pareja": "tu compañero", "a tu compañero que elija": "a tu compañero que elija", "Quien habla dibuja en papel un modelo secreto. Elige una de las ocho casillas. Da una pista. Muestra el papel solo después de": "Quien habla elige en secreto una de las ocho casillas, dibuja allí el triángulo en papel y da una pista. Solo muestra el papel después de", "Your partner describes a triangle. Pick its position, ask one question, then draw again.": "Your partner gives a clue about the hidden triangle. Mark where you think it is, ask one question, then draw again.", "Corregir la ortografía no equivale": "Corregir la ortografía y la gramática no equivale", "El silencio puede indicar respeto o desacuerdo.": "Una persona puede interpretar el silencio como señal de respeto y otra como señal de desacuerdo.", "Tu pareja": "Tu compañero", "mi pareja": "mi compañero", "en pareja, pregunta": "con un compañero, pregunta", "Un artefacto es más que la descripción de un objeto.": "Explica por qué el objeto es significativo para ti, además de describirlo.", "Elige un objeto o artefacto del que te sientas cómodo hablando.": "Elige un objeto significativo del que te sientas a gusto hablando.", "artefacto": "objeto significativo", "Artefacto: guitarra": "Objeto significativo: guitarra", "auriculares": "audífonos", "por tu cuenta o usa tu alternativa de expresión oral": "por tu cuenta o con la forma de comunicación que hayas acordado con tu docente, sin necesidad de hablar en voz alta", "Tu compañero describe un triángulo. Elige su posición, haz una pregunta y dibuja de nuevo.": "Tu compañero te da una pista sobre dónde dibujó el triángulo. Marca la casilla que crees que eligió, haz una pregunta y vuelve a dibujar."};
 const revise169=s=>{for(const [a,b] of Object.entries(bilingual169))s=s.replaceAll(a,b);return s};
 for(const file of ['lesson12.html','finding-your-voice.html','locker55.html','js/lesson79.js','js/studio-kit.js','js/learn.js','data/learn/review/u1.json','data/studio.json','data/learn/objective-checks.json'])edit(file,revise169);
 for(const file of readdirSync(join(site,'data/learn')).filter(f=>/^u1-.*\.json$/.test(f)))edit('data/learn/'+file,s=>{
 const l=JSON.parse(revise169(s));l.previewLanguageCheck={es:'AI cross-check · fluent review pending',scope:'revised preview text',date:'2026-12-23'};return JSON.stringify(l,null,2)});
 edit('js/learn.js',s=>s.replace('ui("spanish", o) + " " + r(rv.es)','ui("spanish", o) + " " + (L.previewLanguageCheck?(o.lang==="es"?"Revisión con IA · falta revisión humana":"AI cross-check · fluent review pending"):r(rv.es))').replace('L.review.en + " / ES " + L.review.es','L.review.en + " / ES " + (L.previewLanguageCheck?"AI cross-check · fluent review pending":L.review.es)'));
 // v173. Apply the 98 meaning corrections after the v169 edits and before
 // validation. Target the audit's specific files, including word-practice copies.
 // Leave the SRP 2020 v3.2 labels intact. Changes are preview-only.
 const fixes173 = {
 "data/learn/review/u1.json": [
  [
   "MN01",
   "¿Cuál es la diferencia entre citar una fuente, explicar el uso de una herramienta y pedir permiso?",
   "¿Qué afirmación distingue correctamente entre citar una fuente, explicar el uso de una herramienta y pedir permiso?"
  ],
  [
   "MN02",
   "Indicar de dónde viene la idea, explicar qué ayuda recibiste y confirmar qué se permite.",
   "Cada acción cumple una función distinta: dar crédito, indicar la ayuda recibida y saber qué se permite."
  ],
  [
   "MN03",
   "¿En qué se diferencia un discurso extemporáneo (preparado con anticipación) de la lectura de un manuscrito?",
   "¿En qué se diferencia la expresión extemporánea (extemporaneous delivery) de la lectura de un manuscrito?"
  ],
  [
   "MN04",
   "En un discurso extemporáneo preparas las ideas y las expresas con tus propias palabras, a menudo con la ayuda de notas breves.",
   "En la expresión extemporánea preparas las ideas y eliges las palabras al hablar, a menudo con la ayuda de notas breves."
  ],
  [
   "MN05",
   "Decir la idea con tus propias palabras muestra mejor lo que entendiste que tu postura.",
   "Explicar la idea con sus propias palabras muestra mejor lo que una persona entendió que su postura."
  ],
  [
   "M01031",
   "Elige a alguien que pueda actuar y dale una razón para escuchar.",
   "Elige a alguien que pueda hacer algo con tu idea y dale una razón para que le importe."
  ],
  [
   "M01113",
   "Divulgarlo no hace aceptable redactar sin autorización.",
   "Declarar que usaste IA no hace aceptable que la IA redacte sin autorización."
  ],
  [
   "M01162",
   "¿Te sentirías mejor con menos tiempo?",
   "¿Te sentirías mejor con un discurso más corto?"
  ],
  [
   "M01278",
   "Hace que todo el discurso sea más fuerte",
   "Sube el volumen de todo el discurso"
  ],
  [
   "M01369",
   "La redacción estudiantil",
   "Quien edita el periódico estudiantil"
  ],
  [
   "M01380",
   "Un ensayo de 75 segundos enumera diez objetos. ¿Qué cambio ayuda a conocer a la persona?",
   "Al ensayar 75 segundos sobre su casillero, alguien enumera diez objetos. ¿Qué cambio ayuda más a que la clase conozca a esa persona?"
  ],
  [
   "M01384",
   "Conservar la diapositiva y contar tres historias.",
   "Conservar la diapositiva y contar tres historias breves."
  ],
  [
   "M01443",
   "Voz · proyectar hacia atrás",
   "Voz · proyectar hacia el fondo del salón"
  ]
 ],
 "data/learn/u1-ethical-communication.json": [
  [
   "M02806",
   "Escribes tu propio párrafo, pides retroalimentación gramatical, decides cómo revisarlo y declaras el uso.",
   "Escribes tu propio párrafo, pides retroalimentación gramatical, luego decides cómo corregirlo y declaras que usaste la herramienta."
  ]
 ],
 "data/learn/u1-speaking-way.json": [
  [
   "MN10",
   "Pide a tu compañero que elija una destreza de PVLEGS que usaste bien y otra que puedes mejorar. Ensaya de nuevo y cambien de turno.",
   "Pide a tu compañero que elija una habilidad de PVLEGS que usaste bien y otra que puedes mejorar. Ensaya de nuevo concentrándote en esa última y luego cambien de turno."
  ]
 ],
 "data/learn/u1-transactional-communication.json": [
  [
   "M03148",
   "personas inclinan la cabeza al",
   "personas ladean la cabeza al"
  ],
  [
   "M03130",
   "Esa respuesta falta en el modelo lineal.",
   "Esa retroalimentación del público falta en el modelo lineal."
  ],
  [
   "M03156",
   "Retroalimentación que envía un mensaje nuevo",
   "Retroalimentación que también envía un mensaje nuevo"
  ],
  [
   "M03181",
   "texto o con un radio portátil. En",
   "texto o con un walkie-talkie. En"
  ]
 ],
 "js/checklist.js": [
  [
   "M05144",
   "L(\"Due\", \"Fecha\")",
   "L(\"Due\", \"Fecha límite\")"
  ],
  [
   "M05155",
   "Fecha:",
   "Fecha límite:"
  ]
 ],
 "data/studio.json": [
  [
   "M03562",
   "Otro dibujo (cambien de papel)",
   "Otro dibujo (cambien de rol)"
  ],
  [
   "M03634",
   "«Este objeto representa ___ porque ___».",
   "«Este/Esta ___ representa ___ porque ___»."
  ],
  [
   "M00496",
   "Jordan dice: «Después de la tormenta, el arroyo se hizo más ancho». ¿Qué movimiento ayudaría al público a imaginar el cambio?",
   "Jordan dice: «Después de la tormenta, el arroyo angosto se hizo más ancho». ¿Qué movimiento ayudaría al público a imaginar el cambio?"
  ],
  [
   "M00515",
   "El resultado y la fuente solo si alguien pregunta.",
   "Primero el resultado, y la fuente solo si alguien pregunta."
  ],
  [
   "M03438",
   "Di o escribe en inglés un detalle que Jordan compartió, sin hacer suposiciones sobre él.",
   "Di o escribe un detalle que Jordan compartió, sin hacer suposiciones sobre él. Puedes responder en tu idioma."
  ],
  [
   "M03438 EN",
   "Say or write one detail Jordan shared, without adding a guess about him.",
   "Say or write one detail Jordan shared, without adding a guess about him. You may respond in your primary language."
  ],
  [
   "M03439",
   "Practica en inglés tu propia presentación de una oración, en voz alta o por escrito.",
   "Practica tu propia presentación de una oración, en voz alta o por escrito. Puedes responder en tu idioma."
  ],
  [
   "M03439 EN",
   "Practice your own one-sentence introduction, aloud or in writing.",
   "Practice your own one-sentence introduction, aloud or in writing. You may respond in your primary language."
  ],
  [
   "M03453",
   "Di o escribe en inglés qué significa con tus propias palabras y luego da un ejemplo ficticio.",
   "Di o escribe qué significa con tus propias palabras y luego da un ejemplo ficticio. Puedes responder en tu idioma."
  ],
  [
   "M03453 EN",
   "Say or write what it means in your own words, then give a fictional example.",
   "Say or write what it means in your own words, then give a fictional example. You may respond in your primary language."
  ]
 ],
 "finding-your-voice.html": [
  [
   "M04052",
   "Elige a quienes se parezcan a ti o comparte tu propia razón.",
   "Elige a las personas con quienes te identifiques o comparte tu propia razón."
  ],
  [
   "M04154",
   "Se aprobó un autobús más tarde. Solo saldrá si diez estudiantes se comprometen a usarlo. ¿Quién debe decidir ahora?",
   "Se aprobó un autobús que saldrá más tarde. Solo saldrá si diez estudiantes se comprometen a usarlo. ¿Quién debe decidir ahora?"
  ],
  [
   "M04159",
   "¿Qué encuesta ayuda a prever la demanda de un autobús más tarde?",
   "¿Qué encuesta predice mejor la demanda de un autobús que salga más tarde?"
  ]
 ],
 "index.html": [
  [
   "M04207",
   "Tres objetos con conexiones personales",
   "Tres objetos con algunas conexiones personales"
  ],
  [
   "M04245",
   "Gancho, tres partes claras (de dónde eres, un interés, una meta), final memorable",
   "Gancho, tres historias conectadas de tu casillero, final memorable"
  ],
  [
   "M04251",
   "Muestra el objeto y lo explica con claridad; revela algo real sobre ti",
   "Diapositiva con 10 objetos o más. Tres historias explican qué significan para ti."
  ],
  [
   "English introduction",
   "A grabs attention with a quotation and a surprise.",
   "B grabs attention with a quotation and a surprise."
  ],
  [
   "R05903",
   "Día de Family Advocacy y día libre",
   "Día de Apoyo y Orientación a las Familias y día libre"
  ]
 ],
 "js/app.js": [
  [
   "M04570",
   "Duke nunca da respuestas, nunca habla sobre una grabación o un temporizador y nunca tapa tu trabajo.",
   "Duke nunca da respuestas, nunca habla mientras suena una grabación o corre un temporizador y nunca tapa tu trabajo."
  ]
 ],
 "js/learn.js": [
  [
   "M05923",
   "Usa la palabra retroalimentación para explicar cómo una ceja levantada cambió lo que dijo el hablante.",
   "Usa la palabra retroalimentación para explicar cómo una ceja levantada cambió lo que el orador dijo después."
  ],
  [
   "M00023",
   "Analizas el razonamiento de quien habla y explicas cómo las pruebas respaldan su mensaje.",
   "Analizas el razonamiento de quien habla y explicas qué tan bien la evidencia respalda su mensaje."
  ],
  [
   "M05790",
   "Busca la letra que trata del ritmo con el que hablas.",
   "Busca la letra que indica qué tan rápido o despacio hablas."
  ],
  [
   "M05815",
   "Escribes tu propio párrafo, pides retroalimentación de gramática y luego decides cómo revisarlo.",
   "Escribes tu propio párrafo, pides retroalimentación de gramática y luego decides qué cambios hacerle."
  ],
  [
   "M06538",
   "· Para después de 1.3",
   "· Detente después de 1.3"
  ],
  [
   "M06545",
   "Muestra tu plan y tres historias antes de pasar a 1.4.",
   "Muéstrale a tu profesor el plan de tu casillero y tres historias antes de pasar a 1.4."
  ],
  [
   "M06615",
   "Digo cada paso en voz alta para que un compañero lo siga.",
   "Digo cada paso con claridad para que un compañero pueda seguirlo."
  ]
 ],
 "js/lesson79.js": [
  [
   "M05923",
   "Usa la palabra retroalimentación para explicar cómo una ceja levantada cambió lo que dijo el hablante.",
   "Usa la palabra retroalimentación para explicar cómo una ceja levantada cambió lo que el orador dijo después."
  ],
  [
   "M06776",
   "Jordan cree que el gesto es un saludo y lo confirma.",
   "Jordan cree que el gesto es un saludo y luego pregunta para comprobarlo."
  ],
  [
   "M06778",
   "'Completa la frase':'Try saying it'",
   "'Intenta decirlo':'Try saying it'"
  ],
  [
   "M06786",
   "¿Qué ayuda a ubicar el problema?",
   "¿Qué ayuda más a encontrar el malentendido?"
  ],
  [
   "M06797",
   "Jo ya puede empezar a solas. ¿Qué ensayo añade el menor reto con público?",
   "Jo ya puede decir su inicio a solas. ¿Qué ensayo le añade el reto más pequeño con público?"
  ],
  [
   "M06812",
   "Citar la encuesta al dar la cifra.",
   "Nombrar la encuesta de la biblioteca al dar la cifra."
  ],
  [
   "M06832",
   "Una herramienta de traducción propone «Reparamos doce bicicletas y transformamos el barrio».",
   "Una herramienta de traducción propone «We repaired twelve bicycles and transformed our neighborhood» (Reparamos doce bicicletas y transformamos nuestro barrio)."
  ],
  [
   "M06881",
   "Elige detalles que quieras compartir.",
   "Elige detalles que sea seguro compartir."
  ],
  [
   "M06903",
   "Revísalo mencionando la fuente.",
   "Dilo otra vez, ahora mencionando la fuente en voz alta."
  ],
  [
   "M06906",
   "¿Trabajas a solas? Escribe las instrucciones, oculta el original, dibuja y compara.",
   "¿Trabajas a solas? Escribe las instrucciones, oculta el original, dibuja según tus palabras y compara."
  ],
  [
   "MN15",
   "Practica con un compañero, por tu cuenta o con la forma de comunicación que hayas acordado con tu docente, sin necesidad de hablar en voz alta.",
   "Practica con un compañero o por tu cuenta. Si acordaste con tu profesor otra forma de comunicarte, úsala."
  ]
 ],
 "js/vocab-standalone.js": [
  [
   "M06776",
   "Jordan cree que el gesto es un saludo y lo confirma.",
   "Jordan cree que el gesto es un saludo y luego pregunta para comprobarlo."
  ],
  [
   "M06778",
   "'Completa la frase':'Try saying it'",
   "'Intenta decirlo':'Try saying it'"
  ]
 ],
 "js/word-practice.js": [
  [
   "M06776",
   "Jordan cree que el gesto es un saludo y lo confirma.",
   "Jordan cree que el gesto es un saludo y luego pregunta para comprobarlo."
  ],
  [
   "M06778",
   "'Completa la frase':'Try saying it'",
   "'Intenta decirlo':'Try saying it'"
  ]
 ],
 "js/unitreview.js": [
  [
   "M07707",
   "Empezar el grupo de práctica",
   "Empezar la serie de práctica"
  ],
  [
   "M07705",
   "Cambió tu nivel, así que ese grupo sin terminar se dejó de lado. Empieza un grupo nuevo para este nivel.",
   "Cambió tu ruta, así que esa serie sin terminar se dejó de lado. Empieza una serie nueva para esta ruta."
  ]
 ],
 "locker55.html": [
  [
   "M07964",
   "El borrador se guarda en este navegador y dispositivo. Si lo compartes, borra tu texto después de entregarlo.",
   "El borrador se guarda en este navegador y dispositivo. Si compartes el dispositivo, borra tu texto después de entregarlo."
  ],
  [
   "M08012",
   "Ambos lo eligieron por la independencia.",
   "Ambos lo eligieron para representar su independencia."
  ],
  [
   "M08013",
   "Ambos lo eligieron por su barrio.",
   "Ambos lo eligieron para honrar a su barrio."
  ],
  [
   "M08082",
   "Al terminar, para aquí. Muestra el plan de tu casillero y explica",
   "Detente aquí al terminar. Muéstrale a tu profesor el plan de tu casillero y explícale"
  ]
 ],
 "my-speeches.html": [
  [
   "M08115",
   "Oratoria　·　Secundaria",
   "Oratoria · Preparatoria"
  ],
  [
   "M08120",
   "Secundaria",
   "Preparatoria"
  ],
  [
   "Rubric dictionary",
   "const data=",
   "const rubricES173={\"Introduction\":\"Introducción\",\"Hook; says what we will learn and why it is useful; previews steps\":\"Gancho; dice qué aprenderemos y por qué es útil; anticipa los pasos\",\"All parts present; hook or reason could be stronger\":\"Todas las partes presentes; el gancho o la razón podrían ser más fuertes\",\"One part missing\":\"Falta una parte\",\"Two or more parts missing\":\"Faltan dos o más partes\",\"No introduction\":\"Sin introducción\",\"Steps\":\"Pasos\",\"4–6 steps in order, explained so clearly the audience could repeat them\":\"De 4 a 6 pasos en orden, explicados con tanta claridad que la audiencia podría repetirlos\",\"Steps in order; one or two unclear\":\"Pasos en orden; uno o dos no son claros\",\"Steps out of order or several unclear\":\"Pasos fuera de orden o varios no son claros\",\"Hard to follow\":\"Difícil de seguir\",\"No steps\":\"Sin pasos\",\"Props & Demonstration\":\"Materiales y demostración\",\"Real props shown at every step; easy for everyone to see\":\"Materiales reales mostrados en cada paso; fáciles de ver para todos\",\"Props used well; visibility issues at times\":\"Buen uso de los materiales; a veces difíciles de ver\",\"Props used for only part of it\":\"Materiales usados solo en una parte\",\"Props barely used\":\"Casi no usa materiales\",\"No props\":\"Sin materiales\",\"Audience Can Follow\":\"El público puede seguir los pasos\",\"Checks in with the audience and repeats key steps\":\"Se comunica con la audiencia y repite los pasos clave\",\"Mostly easy to follow\":\"Mayormente fácil de seguir\",\"Rushed in places\":\"Apresurado en algunas partes\",\"Not followable\":\"Imposible de seguir\",\"Source\":\"Fuente\",\"1 credible source named aloud\":\"1 fuente confiable nombrada en voz alta\",\"Source named, credibility unclear\":\"Fuente nombrada, credibilidad poco clara\",\"Source listed but not said aloud\":\"Fuente en la lista, pero no dicha en voz alta\",\"Source not credible\":\"Fuente no confiable\",\"No source\":\"Sin fuente\",\"Conclusion\":\"Conclusión\",\"Reviews the steps; shows the finished result; strong close\":\"Repasa los pasos; muestra el resultado final; cierre fuerte\",\"All parts present; close could be stronger\":\"Todas las partes presentes; el cierre podría ser más fuerte\",\"Ends abruptly\":\"Termina de golpe\",\"No conclusion\":\"Sin conclusión\",\"Audience Connection & Preparation\":\"Conexión con el público y preparación\",\"Connects with the whole room; notes and slides used only as reminders; clearly rehearsed\":\"Conecta con todo el salón; notas y diapositivas usadas solo como recordatorio; claramente ensayado\",\"Connects with the audience; reads from slides or notes at times\":\"Conecta con la audiencia; a veces lee de las diapositivas o notas\",\"Reads from slides or notes for much of the speech\":\"Lee de las diapositivas o notas durante gran parte del discurso\",\"Reads almost entirely; little eye contact\":\"Lee casi todo; poco contacto visual\",\"Did not present\":\"No presentó\",\"Voice\":\"Voz\",\"Easy to hear and well paced; varied tone; few fillers\":\"Se escucha bien y con buen ritmo; tono variado; pocas muletillas\",\"Audible; pace or fillers slightly distracting\":\"Se escucha; el ritmo o las muletillas distraen un poco\",\"Hard to hear at times, rushed, or many fillers\":\"A veces difícil de escuchar, apresurado o con muchas muletillas\",\"Too quiet or too fast for much of the speech\":\"Demasiado bajo o rápido durante gran parte del discurso\",\"Confidence & Engagement\":\"Confianza y conexión\",\"Confident posture and gestures; connects with the audience\":\"Postura y gestos seguros; conecta con la audiencia\",\"Mostly confident; some fidgeting or flat moments\":\"Mayormente seguro; algunos movimientos nerviosos o momentos sin energía\",\"Nervous habits distract; low energy\":\"Los hábitos nerviosos distraen; poca energía\",\"Little confidence or connection with the audience\":\"Poca confianza o conexión con la audiencia\",\"Time (3–5 min)\":\"Tiempo (3–5 min)\",\"3:00–5:00\":\"3:00–5:00\",\"2:45–2:59 or 5:01–5:15\":\"2:45–2:59 o 5:01–5:15\",\"2:30–2:44 or 5:16–5:30\":\"2:30–2:44 o 5:16–5:30\",\"2:00–2:29 or 5:31–6:00\":\"2:00–2:29 o 5:31–6:00\",\"Under 2:00 or over 6:00\":\"Menos de 2:00 o más de 6:00\",\"Clarity in English\":\"Claridad en inglés\",\"In English and easy to follow throughout. Accents are never scored; home-language names, quotes, or cultural terms are welcome\":\"En inglés y fácil de seguir todo el tiempo. El acento nunca se califica; se aceptan nombres, citas o términos culturales en el idioma materno\",\"In English; a few unclear words or informal phrases cause brief confusion\":\"En inglés; algunas palabras poco claras o frases informales causan breve confusión\",\"Some sections not in English, or parts are hard to follow even with context\":\"Algunas partes no están en inglés, o son difíciles de seguir aun con contexto\",\"Much of the speech not in English or hard to follow\":\"Gran parte del discurso no está en inglés o es difícil de seguir\",\"Given entirely in another language\":\"Presentado completamente en otro idioma\",\"Clear Structure\":\"Estructura clara\",\"Hook, setting, build-up, turning point, resolution, and lesson are all clear and in order\":\"El gancho, el ambiente, lo que va creciendo, el momento decisivo, el desenlace y la lección son claros y están en orden\",\"All parts present; one is thin or a little out of order\":\"Están todas las partes; una es débil o está un poco fuera de orden\",\"Some parts missing; the story is hard to follow at times\":\"Faltan algunas partes; a veces cuesta seguir la historia\",\"Little structure; events feel random\":\"Poca estructura; los sucesos parecen al azar\",\"No story\":\"Sin historia\",\"Engaging Storytelling\":\"Narración atractiva\",\"Vivid details (sights, sounds, feelings) and some dialogue pull us into the moment\":\"Detalles vívidos (lo que se ve, se oye y se siente) y algo de diálogo nos meten en el momento\",\"Good details; a few parts are told instead of shown\":\"Buenos detalles; algunas partes se cuentan en vez de mostrarse\",\"Mostly summary; few details\":\"Casi todo es resumen; pocos detalles\",\"Very general; hard to picture\":\"Muy general; difícil de imaginar\",\"No storytelling\":\"Sin narración\",\"Focus & Purpose\":\"Enfoque y propósito\",\"Every part builds to one clear point or lesson\":\"Cada parte lleva a una idea o lección clara\",\"Clear point; a few side details wander\":\"Idea clara; algunos detalles se desvían\",\"The point is unclear or comes out of nowhere\":\"La idea no es clara o aparece de la nada\",\"No clear point\":\"Sin una idea clara\",\"No content\":\"Sin contenido\",\"Up to 30 seconds short or long\":\"Hasta 30 segundos de menos o de más\",\"31–60 seconds short or long\":\"31 a 60 segundos de menos o de más\",\"More than a minute short or long, or unfinished\":\"Más de un minuto de menos o de más, o sin terminar\",\"Poise\":\"Aplomo\",\"Calm and in control; recovers smoothly from slips\":\"Tranquilo y en control; se recupera con facilidad de los errores\",\"Mostly calm; a few nervous habits\":\"Casi siempre tranquilo; algunos hábitos nerviosos\",\"Nervous habits distract at times\":\"Los hábitos nerviosos distraen a veces\",\"Nervous habits distract most of the time\":\"Los hábitos nerviosos distraen casi todo el tiempo\",\"Easy to hear; pace, pauses, and tone match the story’s mood\":\"Fácil de oír; el ritmo, las pausas y el tono van con el ánimo de la historia\",\"Audible; tone or pace could vary more\":\"Se oye; el tono o el ritmo podrían variar más\",\"Hard to hear at times, or rushed\":\"A veces difícil de oír, o apresurado\",\"Life\":\"Expresividad\",\"Real feeling and energy; we feel what you felt\":\"Sentimiento y energía reales; sentimos lo que sentiste\",\"Some expression; a few flat moments\":\"Algo de expresión; algunos momentos sin vida\",\"Mostly flat\":\"Casi todo sin expresión\",\"Little expression\":\"Poca expresión\",\"Eye Contact & Gestures\":\"Contacto visual y gestos\",\"Looks at the whole room; natural gestures help tell the story; card used only as a reminder\":\"Mira a todo el salón; los gestos naturales ayudan a contar la historia; usa la tarjeta solo como recordatorio\",\"Good eye contact; looks at the card at times\":\"Buen contacto visual; a veces mira la tarjeta\",\"Reads the card for much of the speech; few gestures\":\"Lee la tarjeta en gran parte del discurso; pocos gestos\",\"Reads almost entirely\":\"Lee casi todo\",\"Personal Insight\":\"Reflexión personal\",\"Shares a thoughtful lesson about how the experience changed you\":\"Comparte una lección profunda sobre cómo te cambió la experiencia\",\"Shares a lesson; it could go deeper\":\"Comparte una lección; podría ser más profunda\",\"The lesson is very general (“I learned a lot”)\":\"La lección es muy general (“Aprendí mucho”)\",\"Lesson missing or unclear\":\"Falta la lección o no es clara\",\"No reflection\":\"Sin reflexión\",\"Preparation & Effort\":\"Preparación y esfuerzo\",\"Clearly rehearsed; Story Builder plan complete and turned in\":\"Se nota el ensayo; plan del Constructor de historias completo y entregado\",\"Rehearsed; plan mostly complete\":\"Ensayado; plan casi completo\",\"Some rehearsal; plan partly done\":\"Algo de ensayo; plan a medias\",\"Little rehearsal; no plan\":\"Poco ensayo; sin plan\",\"Not prepared\":\"Sin preparación\",\"Hooks the audience; clear thesis and side; previews all 3 arguments\":\"Capta a la audiencia; tesis y postura claras; anticipa los 3 argumentos\",\"All three parts present; hook or preview could be stronger\":\"Las tres partes presentes; el gancho o el adelanto podrían ser más fuertes\",\"One part missing or unclear\":\"Falta una parte o no es clara\",\"Two or more parts missing or unclear\":\"Faltan dos o más partes o no son claras\",\"Arguments & Evidence\":\"Argumentos y evidencia\",\"All 3 have a claim, cited evidence, explanation, and why it matters; logos, ethos, pathos used well\":\"Los 3 tienen afirmación, evidencia citada, explicación y por qué importa; buen uso de logos, ethos y pathos\",\"All 3 present with all three appeals; a few parts or one appeal thin\":\"Los 3 presentes con los tres recursos; algunas partes o un recurso son débiles\",\"Only 2 developed, evidence weak for one, or only two appeals used\":\"Solo 2 desarrollados, evidencia débil en uno, o solo se usan dos recursos\",\"Mostly opinion with little evidence; appeals unclear\":\"Mayormente opinión con poca evidencia; recursos poco claros\",\"No arguments\":\"Sin argumentos\",\"Counterargument & Rebuttal\":\"Contraargumento y refutación\",\"Strongest opposing view stated fairly; rebuttal backed by evidence\":\"La postura contraria más fuerte se presenta de forma justa; refutación apoyada con evidencia\",\"View and rebuttal present; evidence thin\":\"Postura y refutación presentes; evidencia débil\",\"View stated; rebuttal weak or unsupported\":\"Postura presentada; refutación débil o sin apoyo\",\"Mentioned only in passing\":\"Solo se menciona de pasada\",\"Not included\":\"No se incluye\",\"Signals ending, restates thesis, summarizes all 3, strong clincher\":\"Indica el final, reafirma la tesis, resume los 3, cierre contundente\",\"All parts present; clincher could be stronger\":\"Todas las partes presentes; el cierre podría ser más contundente\",\"Ends abruptly or two or more parts missing\":\"Termina de golpe o faltan dos o más partes\",\"Visuals & Slide Design\":\"Imágenes y diseño de diapositivas\",\"3 sourced visuals that prove points; key-word slides; no errors or [brackets]\":\"3 imágenes con fuente que prueban los puntos; diapositivas con palabras clave; sin errores ni [corchetes]\",\"Visuals support arguments; minor wordiness or errors\":\"Las imágenes apoyan los argumentos; algo de exceso de texto o errores menores\",\"Visuals loosely connected or unsourced; text-heavy slides\":\"Imágenes poco relacionadas o sin fuente; diapositivas con mucho texto\",\"Visuals missing or slides hard to read\":\"Faltan imágenes o las diapositivas son difíciles de leer\",\"No slides\":\"Sin diapositivas\",\"References\":\"Referencias\",\"3+ credible sources in correct APA; every idea and quote credited\":\"3+ fuentes confiables en APA correcto; cada idea y cita tiene crédito\",\"3 credible sources; minor APA errors or one missed credit\":\"3 fuentes confiables; errores menores de APA o falta un crédito\",\"2 sources, several APA errors, or several missed credits\":\"2 fuentes, varios errores de APA o faltan varios créditos\",\"1 source, or sources not credible\":\"1 fuente, o fuentes no confiables\",\"No references\":\"Sin referencias\",\"Confidence & Persuasiveness\":\"Confianza y poder de persuasión\",\"Confident posture and gestures; sounds convinced and convincing\":\"Postura y gestos seguros; suena convencido y convincente\",\"Nervous habits distract; low persuasive energy\":\"Los hábitos nerviosos distraen; poca energía persuasiva\",\"Hooks the audience; clear thesis; previews all 3 main points\":\"Capta a la audiencia; tesis clara; anticipa los 3 puntos principales\",\"Main Points & Information\":\"Puntos principales e información\",\"3 clear main points with accurate facts, examples, or stories that teach something new\":\"3 puntos principales claros con datos, ejemplos o historias precisos que enseñan algo nuevo\",\"3 main points; some support thin\":\"3 puntos principales; algo de apoyo es débil\",\"Only 2 developed, or facts vague\":\"Solo 2 desarrollados, o datos vagos\",\"Mostly general statements\":\"Mayormente afirmaciones generales\",\"No main points\":\"Sin puntos principales\",\"Sources & Oral Citations\":\"Fuentes y citas orales\",\"3 credible sources in APA; every source named aloud\":\"3 fuentes confiables en formato APA y todas se nombran en voz alta\",\"3 sources; minor APA errors or one missed oral citation\":\"3 fuentes; errores menores de APA o falta una cita oral\",\"2 sources, or several missed citations\":\"2 fuentes, o faltan varias citas\",\"1 source, or not credible\":\"1 fuente, o no confiable\",\"No sources\":\"Sin fuentes\",\"Signals the end, restates thesis, summarizes, strong closing line\":\"Indica el final, reafirma la tesis, resume, frase final fuerte\",\"All parts present; closing could be stronger\":\"Todas las partes presentes; el cierre podría ser más fuerte\",\"3+ visuals that teach; key-word slides; no errors\":\"3+ imágenes que enseñan; diapositivas con palabras clave; sin errores\",\"Visuals support points; minor wordiness or errors\":\"Las imágenes apoyan los puntos; algo de exceso de texto o errores menores\",\"Visuals loosely connected or text-heavy slides\":\"Imágenes poco relacionadas o diapositivas con mucho texto\"};\nconst data="
  ],
  [
   "Rubric name",
   "es&&n===3&&r.name==='Sources & Oral Citations'?'Fuentes y citas orales':r.name",
   "es?(rubricES173[r.name]||r.name):r.name"
  ],
  [
   "Rubric levels",
   "es&&n===3&&r.name==='Sources & Oral Citations'?({10:'3 fuentes confiables en APA; todas se nombran en voz alta',8:'3 fuentes; errores menores de APA o una cita oral omitida',6:'2 fuentes o varias citas omitidas',4:'1 fuente o fuente no confiable',0:'Sin fuentes'})[p]:x",
   "es?(rubricES173[x]||x):x"
  ],
  [
   "Rubric instructions",
   "Elige un nivel para revisar tu trabajo. Los criterios originales están en inglés. No se envía una nota.",
   "Elige un nivel para revisar tu trabajo. No se envía ninguna calificación."
  ]
 ],
 "ad-detective.html": [
  [
   "M00023",
   "Analizas el razonamiento de quien habla y explicas cómo las pruebas respaldan su mensaje.",
   "Analizas el razonamiento de quien habla y explicas qué tan bien la evidencia respalda su mensaje."
  ]
 ],
 "confidence.html": [
  [
   "M00196",
   "Abre la presentación. Revisa imágenes, enlaces y permisos. Guarda una copia.",
   "Abre las diapositivas en modo de presentación. Revisa imágenes, enlaces y permisos. Guarda una copia."
  ]
 ],
 "data/learn/card-checks/u1.json": [
  [
   "M00390",
   "Explicarle cómo funciona normalmente la clase y hacerlo a tu manera.",
   "Explicarle cómo funciona normalmente la clase y hacerlo de esa manera."
  ],
  [
   "M00496",
   "Jordan dice: «Después de la tormenta, el arroyo se hizo más ancho». ¿Qué movimiento ayudaría al público a imaginar el cambio?",
   "Jordan dice: «Después de la tormenta, el arroyo angosto se hizo más ancho». ¿Qué movimiento ayudaría al público a imaginar el cambio?"
  ],
  [
   "M00515",
   "El resultado y la fuente solo si alguien pregunta.",
   "Primero el resultado, y la fuente solo si alguien pregunta."
  ]
 ],
 "data/learn/objective-checks.json": [
  [
   "M00999",
   "Navegar por el Speaking Lab, explicar las expectativas de la clase e identificar cómo el respeto ayuda.",
   "Navegar por el Speaking Lab, explicar las expectativas de la clase e identificar cómo el respeto favorece el aprendizaje."
  ],
  [
   "M01011",
   "Explicar cómo los símbolos representan ideas, distinguir denotación y connotación, y cómo el contexto influye.",
   "Explicar cómo los símbolos representan ideas, distinguir la denotación de la connotación y explicar cómo el contexto influye en el significado."
  ],
  [
   "M01020",
   "Explicar nuestras expectativas y tomar decisiones que protejan el aprendizaje de todos.",
   "Explicar nuestras expectativas y tomar decisiones que protejan el derecho de todos a aprender."
  ],
  [
   "M01023",
   "Llegas a un informe municipal por un blog. La cifra viene del informe. ¿Qué mención permite comprobarla?",
   "Lees un informe municipal que encontraste por un enlace en un blog. La cifra viene del informe. ¿Qué crédito en voz alta le permite al público encontrar la fuente?"
  ]
 ],
 "data/learn/scenarios/u1-meeting1.json": [
  [
   "M01533",
   "Cerrar una computadora que no se usa y escuchar en silencio.",
   "Cerrar una computadora que no tiene que ver con el discurso y escuchar en silencio."
  ]
 ],
 "data/learn/skills/u1-communication-barriers.json": [
  [
   "M01611",
   "«…a la izquierda del cuadrado, a la misma altura».",
   "«…a la izquierda del cuadrado, de la misma altura que el cuadrado»."
  ]
 ],
 "data/learn/skills/u1-ethical-communication.json": [
  [
   "M01773",
   "Un texto todavía demasiado parecido al original.",
   "Un texto todavía demasiado parecido al original para considerarlo propio"
  ],
  [
   "M01814",
   "Citar en voz alta al científico o el estudio.",
   "Citar en voz alta a la científica o el estudio."
  ],
  [
   "M01842",
   "No sabes si la IA también puede hacer el esquema de tu discurso.",
   "No sabes si también se permite que la IA haga el esquema de tu discurso."
  ]
 ],
 "data/learn/skills/u1-keyword-rehearsal.json": [
  [
   "M01875",
   "Usar un esquema breve para ensayar de forma improvisada pero preparada.",
   "Usar un esquema breve para ensayar de forma extemporánea."
  ],
  [
   "M01883",
   "¿Qué es la presentación improvisada pero preparada?",
   "¿Qué es la expresión extemporánea?"
  ],
  [
   "M01888",
   "La presentación improvisada pero preparada consiste en hablar con preparación, notas breves y palabras flexibles: ni leer ni improvisar.",
   "La expresión extemporánea consiste en hablar con preparación, con notas breves y sin un texto fijo: no es leer ni improvisar."
  ],
  [
   "M01898",
   "Nada, porque las fuentes solo deben aparecer en tus diapositivas",
   "Nada, porque basta con que las fuentes aparezcan en tus diapositivas"
  ],
  [
   "M01979",
   "Al ensayar, un estudiante acorta tanto una pista que la estadística cambia de 42 % a «casi la mitad». ¿Qué aconseja la lección?",
   "Al ensayar, un estudiante acorta tanto una pista que la estadística cambia de 42 % a «más o menos la mitad». ¿Qué aconseja la lección?"
  ],
  [
   "M01984",
   "Las pistas pueden cambiar, pero la evidencia debe seguir siendo exacta: 42 % no es «casi la mitad».",
   "Las pistas pueden cambiar, pero la evidencia debe seguir siendo exacta: 42 % no es «más o menos la mitad»."
  ]
 ],
 "data/learn/skills/u1-respectful-audience.json": [
  [
   "M02067",
   "Dejar de escuchar, porque ya no estás de acuerdo.",
   "Dejar de escuchar, ya que de todos modos no estás de acuerdo."
  ]
 ],
 "data/learn/skills/u1-symbols-and-meaning.json": [
  [
   "M02330",
   "Evitar usar su nombre por completo",
   "No usar nunca su nombre"
  ],
  [
   "M02339",
   "No se usó ningún símbolo, solo un lugar",
   "No se usó ningún símbolo, solo el nombre de un lugar"
  ],
  [
   "M02350",
   "«callado» después de una discusión.",
   "«callado» después de una sola conversación en clase."
  ],
  [
   "M02382",
   "Sus connotaciones cambian por la experiencia",
   "Sus connotaciones son distintas por la experiencia"
  ]
 ],
 "data/learn/skills/u1-transactional-communication.json": [
  [
   "M02497",
   "En desacuerdo: el público sí envía retroalimentación que el orador puede usar.",
   "En desacuerdo, porque el público envía retroalimentación que el orador puede usar."
  ],
  [
   "M02499",
   "No estar de acuerdo, porque los discursos no tienen contexto.",
   "En desacuerdo, porque los discursos no tienen contexto."
  ],
  [
   "M02526",
   "Solo quien envía crea el significado, no quien escucha, en ningún caso.",
   "Solo quien envía crea el significado, no quien escucha."
  ]
 ],
 "data/learn/u1-classroom-orientation.json": [
  [
   "M02576",
   "groserías, insultos racistas ni",
   "groserías, insultos discriminatorios ni"
  ],
  [
   "M02584",
   "Si alguien te agrede verbalmente a ti o a otro estudiante:",
   "Si alguien te ataca a ti o a otro estudiante:"
  ],
  [
   "M02610",
   "evita conversaciones y expresiones que distraigan",
   "evita conversaciones aparte y gestos que distraigan"
  ],
  [
   "M02616",
   "Para ir al baño de forma habitual, espera un momento adecuado, levanta la mano o pregunta al profesor, recibe permiso",
   "Para ir al baño cuando no es urgente, espera un momento adecuado, levanta la mano o pide permiso al profesor, espera a que te lo dé"
  ],
  [
   "M02617",
   "No se dan pases habituales durante",
   "No se dan pases para salidas no urgentes durante"
  ],
  [
   "M02629",
   "los plazos del trimestre y semestre",
   "los plazos de cada periodo de calificaciones (quarter) y de cada semestre"
  ],
  [
   "M02668",
   "prepárate para los controles de asistencia",
   "prepárate para cuando pasen lista"
  ],
  [
   "M02668",
   "plan individual de asistencia",
   "plan individual de apoyo"
  ]
 ],
 "data/learn/u1-communication-barriers.json": [
  [
   "M02714",
   "un triángulo vertical de tamaño parecido",
   "un triángulo con la punta hacia arriba, de tamaño parecido"
  ],
  [
   "P017 alt",
   "Tres dibujos colocan un triángulo vertical",
   "Tres dibujos colocan un triángulo con la punta hacia arriba"
  ]
 ],
 "data/learn/u1-delivery-fundamentals.json": [
  [
   "M02763",
   "Decir todas las oraciones con prisa y sin pausas.",
   "Di todas las oraciones con prisa, al mismo ritmo y sin pausas."
  ]
 ],
 "data/learn/u1-speech-anxiety.json": [
  [
   "M03020",
   "Practicar solo en silencio leyendo las diapositivas.",
   "Practicar únicamente en silencio, leyendo las diapositivas."
  ]
 ],
 "js/beta.js": [
  [
   "M04714",
   "Tengo diez segundos para hablar del almuerzo escolar. ¿Qué preparo?",
   "Tengo diez segundos para preparar una respuesta sobre el almuerzo escolar. ¿Qué debo planear?"
  ]
 ],
 "js/certificates.js": [
  [
   "M05084",
   "Imprimir en la escuela: usa Imprimir. Usa el estilo para imprimir con poca tinta.",
   "Imprimir en la escuela: usa Imprimir. Ese botón ya usa el estilo de poca tinta."
  ]
 ],
 "js/skillscore.js": [
  [
   "M07205",
   "lección. Lección completa. Seguir",
   "lección. Dominio demostrado. Seguir"
  ],
  [
   "M07252",
   "\"Mastery demonstrated.\", \"Lección completa.\"",
   "\"Mastery demonstrated.\", \"Dominio demostrado.\""
  ]
 ],
 "js/student.js": [
  [
   "M07480",
   "Este sitio no puede comprobar si se hizo un diario, a mano o escrito. El Sr. Bennett lo revisa.",
   "Este sitio no puede comprobar si se hizo un diario, a mano o en la computadora. El Sr. Bennett lo revisa."
  ]
 ],
 "js/studio.js": [
  [
   "M07609",
   "Dije «por encima de la línea». Mi compañero dibujó el círculo sobre ella. ¿Qué le pregunto?",
   "Dije «por encima de la línea». Mi compañero dibujó el círculo justo en la línea. ¿Qué le pregunto?"
  ]
 ],
 "js/research.js": [
  [
   "English backup",
   "use “Back up or move my progress”",
   "use “Back up my progress”"
  ],
  [
   "Spanish backup",
   "usa “Copiar o mover mi progreso”",
   "usa “Copiar mi progreso”"
  ]
 ],
 "js/course.js": [
  [
   "R11627",
   "Se les devuelven al finalizar la jornada escolar.",
   "Se les devuelven al finalizar la jornada escolar. Los teléfonos celulares no forman parte de la clase."
  ],
  [
   "R11628",
   "Computadoras: deben permanecer cerradas",
   "Debe permanecer cerrada"
  ]
 ],
 "js/calendar.js": [
  [
   "District calendar",
   "      const pd = PD.test(r), closure =",
   "      // District 2026–27 calendar. Preserve the no-school range in scheduling and\n      // distinguish the evening, conference day and following day in the calendar.\n      if (r === \"Family Advocacy Day and non-duty day\" && [\"2026-10-22\",\"2027-02-11\"].includes(a) && b === addDays(a,1)) {\n        const eve = addDays(a,-1);\n        if(eve>=first) add({id:\"family-\"+eve,date:eve,cat:\"class\",type:\"family\",title:{en:\"Family Advocacy Night (after school)\",es:\"Noche de Apoyo y Orientación a las Familias (después de clases)\"}});\n        const note={en:\"No school for students.\",es:\"No hay clases para estudiantes.\"};\n        add({id:\"off-\"+a,date:a,cat:\"noschool\",type:\"family\",title:{en:\"Family Advocacy Day (morning and afternoon)\",es:\"Día de Apoyo y Orientación a las Familias (mañana y tarde)\"},note});\n        add({id:\"off-\"+b,date:b,cat:\"noschool\",type:\"holiday\",title:note});\n        continue;\n      }\n      const pd = PD.test(r), closure ="
  ],
  [
   "Family event label",
   "holiday: [\"Holiday or break\"",
   "family: [\"Family Advocacy\", \"Apoyo y Orientación a las Familias\"], holiday: [\"Holiday or break\""
  ]
 ],
 "data/art-slots.json": [
  [
   "R00913",
   "groserías, insultos racistas ni",
   "groserías, insultos discriminatorios ni"
  ]
 ],
 "media/learn/u1-communication-barriers/precise-directions.es.svg": [
  [
   "P017",
   "font-size=\"23\" font-weight=\"400\" fill=\"#172E49\">Dibuja un cuadrado y, a su derecha, un triángulo vertical de tamaño parecido.",
   "font-size=\"21\" font-weight=\"400\" fill=\"#172E49\">Dibuja un cuadrado y, a su derecha, un triángulo con la punta hacia arriba, de tamaño parecido."
  ]
 ],
 "media/learn/u1-classroom-orientation/words-matter.es.svg": [
  [
   "P015 desc",
   "insultos racistas ni",
   "insultos discriminatorios ni"
  ],
  [
   "P015 line 1",
   "Sin groserías, insultos racistas</text>",
   "Sin groserías, insultos</text>"
  ],
  [
   "P015 line 2",
   "ni expresiones denigrantes en</text>",
   "discriminatorios ni expresiones</text>"
  ],
  [
   "P015 line 3",
   ">clase.</text>",
   ">denigrantes en clase.</text>"
  ]
 ]
};
 for(const [file,rows] of Object.entries(fixes173))edit(file,s=>{
   for(const [id,from,to] of rows){
     if(!s.includes(from)){
       if(s.includes(to))continue;
       throw Error('Spanish review: missing '+id+' in '+file);
     }
     s=s.replaceAll(from,()=>to);
   }
   if(file.endsWith('.json'))JSON.parse(s);
   return s;
 });
 const journals173={
 "j06": {
  "focus": "Análisis del público y normas para escuchar y dar comentarios",
  "prompt": "Vas a dar la misma charla de dos minutos sobre tu juego favorito a un grupo de tercer grado y luego a quien dirige tu escuela. Menciona dos cosas que cambiarías para cada público y explica por qué.",
  "share": "Tu compañero propone un tercer público. Di qué cambiarías para ese grupo.",
  "frames": [
   "Para ___, cambiaría ___ porque ___."
  ],
  "vocab": [
   "análisis del público",
   "datos demográficos",
   "características psicográficas"
  ]
 },
 "j07": {
  "focus": "Elección del tema, inscripción para el Mes de la Herencia y evaluación de fuentes",
  "prompt": "Menciona a dos personas que consideras para tu discurso del Mes de la Herencia. Para cada una, escribe lo que ya sabes y una pregunta que quieras investigar. ¿Dónde evitarías buscar respuestas y por qué?",
  "share": "Comparte tu primera opción y tu pregunta. Tu compañero te hará otra pregunta para saber más.",
  "frames": [
   "Quiero aprender ___ sobre ___.",
   "No confiaría en ___ porque ___."
  ],
  "vocab": [
   "tema",
   "fuente confiable",
   "fuente poco confiable"
  ]
 },
 "j08": {
  "focus": "Introducción a Gale y búsqueda avanzada",
  "prompt": "Un sitio web sobre la persona que elegiste no indica autor ni fecha. Una entrada de referencia de Gale incluye ambos datos. ¿En cuál confiarías más para tu discurso? Escribe dos preguntas que deberías hacerte sobre cualquier fuente. (Universidad: ¿qué aporta el filtro «Peer-Reviewed»?)",
  "share": "Comparen sus preguntas. Anota una que no tenías antes.",
  "frames": [
   "Confiaría más en ___ porque ___."
  ],
  "vocab": [
   "credibilidad",
   "autor",
   "fecha de publicación",
   "revisado por especialistas"
  ]
 },
 "j09": {
  "focus": "Referencias en formato APA y citas orales",
  "prompt": "Practica con esta fuente ficticia: la historiadora Dra. Elena Ruiz, Journal of Community History, 2021. Escribe cómo la citarías en voz alta durante un discurso. Explica por qué le importa al público conocer la preparación o experiencia de quien aporta la información.",
  "share": "Di tu cita en voz alta. Tu compañero verifica si mencionas quién es la persona, qué experiencia tiene, dónde publicó la información y cuándo.",
  "frames": [
   "Según ___, especialista en ___, en ___ (___), …"
  ],
  "vocab": [
   "cita oral",
   "formación y experiencia",
   "APA 7",
   "referencia"
  ]
 },
 "j10": {
  "focus": "Investigación y verificación de fuentes",
  "prompt": "¿Qué dato sobre la persona que elegiste te ha sorprendido más hasta ahora? Nombra la fuente y explica cómo podrías confirmar el dato con otra fuente.",
  "share": "Explica el dato a tu compañero en 30 segundos. Incluye una cita oral.",
  "frames": [
   "Me sorprendió que ___. Puedo confirmarlo si ___."
  ],
  "vocab": [
   "verificar",
   "lectura lateral",
   "evidencia"
  ]
 },
 "j11": {
  "focus": "Tesis, ideas principales y formas de organización",
  "prompt": "Escribe una tesis para tu discurso del Mes de la Herencia que anticipe tres ideas principales. ¿Te conviene más organizarlas en orden cronológico o por temas? ¿Por qué?",
  "share": "Lee tu tesis una vez. Tu compañero repite las tres ideas sin mirar. Si no puede, aclara la tesis.",
  "frames": [
   "Mi tesis es ___. Elegí organizar las ideas por ___ porque ___."
  ],
  "vocab": [
   "tesis",
   "ideas principales",
   "cronológico",
   "por temas"
  ]
 },
 "j12": {
  "focus": "Esquemas para preparar y presentar un discurso y uso de evidencia",
  "prompt": "Elige una idea principal. Anota un dato, un ejemplo o un testimonio que la respalde. ¿Qué tipo de evidencia tiene más fuerza para este público y por qué?",
  "share": "Lee tu evidencia. Tu compañero identifica de qué tipo es.",
  "frames": [
   "Mi evidencia más sólida es ___ porque ___."
  ],
  "vocab": [
   "datos",
   "ejemplos",
   "testimonio",
   "esquema de preparación",
   "esquema para hablar"
  ]
 },
 "j-u2-flex": {
  "focus": "Entrega del trabajo de investigación",
  "prompt": "Compara tu trabajo de investigación y esquema con los requisitos. En la universidad, revisa la bibliografía anotada y el esquema de preparación. ¿Qué parte está mejor lograda y cuál necesita un ajuste más antes de entregarla?",
  "share": "Intercambien un consejo para mejorar el trabajo de cada uno.",
  "frames": [
   "Mi parte más sólida es ___. Todavía tengo que ___."
  ],
  "vocab": [
   "requisito",
   "revisión"
  ]
 },
 "j13": {
  "focus": "Introducción al discurso informativo y ejemplo",
  "prompt": "¿En qué se diferencia un discurso informativo de uno persuasivo? Menciona algo que hizo quien habló en el ejemplo de hoy para enseñar al público en vez de convencerlo.",
  "share": "Comparen sus respuestas. Acuerden una regla para mantener el propósito informativo.",
  "frames": [
   "Quien informa ___, mientras que quien persuade ___."
  ],
  "vocab": [
   "informativo",
   "persuasivo",
   "propósito"
  ]
 },
 "j14": {
  "focus": "Introducción, conclusión, transiciones y primer borrador del gancho",
  "prompt": "Escribe dos ganchos para tu discurso del Mes de la Herencia. El primero debe ser una pregunta y el segundo, un dato sorprendente o una historia breve. ¿Cuál funciona mejor y por qué?",
  "share": "Lee ambos ganchos. Tu compañero elige uno y explica por qué.",
  "frames": [
   "Mi mejor gancho es ___ porque ___."
  ],
  "vocab": [
   "gancho",
   "transición",
   "expresión que guía al público",
   "conclusión"
  ]
 },
 "j15": {
  "focus": "Diapositivas sobre los primeros años, raíces, logros, desafíos y legado",
  "prompt": "De los desafíos que superó la persona que elegiste, ¿cuál recordará más tu público? Explica cómo se relaciona con su legado.",
  "share": "Describe el desafío en dos oraciones. Tu compañero te dice qué recordaría.",
  "frames": [
   "___ superó ___ y eso influyó en su legado porque ___."
  ],
  "vocab": [
   "legado",
   "logro",
   "idea principal"
  ]
 },
 "j16": {
  "focus": "Cómo contar historias en un discurso informativo",
  "prompt": "Elige una idea principal. Planea cómo ilustrarla en tres oraciones con un momento de la vida de la persona que elegiste. Cuenta qué pasó, por qué importó y qué demuestra.",
  "share": "Cuenta la historia en 30 segundos.",
  "frames": [
   "Un momento que demuestra ___ es cuando ___."
  ],
  "vocab": [
   "anécdota",
   "narración",
   "detalle vívido"
  ]
 },
 "j17": {
  "focus": "Apoyos visuales y diapositiva de referencias",
  "prompt": "Describe el apoyo visual que usarás para una idea principal. ¿Cómo ayudará al público a entenderla? ¿Cómo citarás su fuente en la diapositiva y en voz alta?",
  "share": "Tu compañero plantea una pregunta que el apoyo visual debería responder.",
  "frames": [
   "Este apoyo visual ayuda porque ___. Voy a citar la fuente así: ___."
  ],
  "vocab": [
   "apoyo para la presentación",
   "cita",
   "diapositiva de referencias"
  ]
 },
 "j18": {
  "focus": "Ensayo con compañeros y revisión",
  "prompt": "Anota el comentario más útil que recibiste en el ensayo y el cambio que harás. Si diste comentarios, ¿qué los hizo útiles?",
  "share": "Agradece a un compañero un comentario específico que te dio en el ensayo o dale un comentario concreto a alguien con quien aún no hayas trabajado.",
  "frames": [
   "El comentario más útil fue ___. Cambiaré ___."
  ],
  "vocab": [
   "retroalimentación",
   "revisión",
   "control del tiempo"
  ],
  "alt": "Escribe sobre los comentarios que diste en vez de los que recibiste."
 },
 "j19": {
  "focus": "Discursos, reflexión y celebración",
  "prompt": "Nombra a una persona sobre la que aprendiste gracias al discurso de un compañero y un dato que recordarás. ¿Qué hizo que fuera fácil aprender de ese discurso?",
  "share": "Compartan sus datos. Busquen una conexión entre las dos personas de las que aprendieron.",
  "frames": [
   "Aprendí que ___ porque quien habló ___."
  ],
  "vocab": [
   "impacto",
   "organización",
   "forma de presentar"
  ]
 },
 "j-u3-flex": {
  "focus": "Ensayo final",
  "prompt": "¿En qué parte de tu discurso es más probable que te pases del tiempo o que algo salga mal? Escribe qué quitarás o qué harás si eso ocurre.",
  "share": "Intercambien sus planes alternativos.",
  "frames": [
   "Si pasa ___, haré ___."
  ],
  "vocab": [
   "límite de tiempo",
   "imprevisto"
  ]
 },
 "j20": {
  "focus": "Formas de presentar un discurso y ejemplo de expresión extemporánea",
  "prompt": "Compara leer un discurso palabra por palabra con hablar de forma extemporánea, es decir, con preparación y notas breves. ¿Qué resulta más fácil para quien habla? ¿Qué es mejor para el público? Explica.",
  "share": "Tu compañero defiende la otra postura durante 30 segundos. Respóndele.",
  "frames": [
   "La expresión extemporánea es mejor para el público porque ___."
  ],
  "vocab": [
   "extemporáneo",
   "manuscrito",
   "memorizado",
   "improvisado"
  ]
 },
 "j21": {
  "focus": "Lenguaje claro y concreto y expresiones que guían al público",
  "prompt": "Reescribe esta instrucción para que cualquiera pueda seguirla: «Pon algo de eso y mézclalo un rato». Usa cantidades exactas, acciones precisas y al menos una palabra que indique el orden de los pasos.",
  "share": "Lee tu versión. Tu compañero representa las acciones. Aclara las instrucciones que no se entendieron.",
  "frames": [
   "Primero, ___. Después, ___. Por último, ___."
  ],
  "vocab": [
   "lenguaje concreto",
   "indicador de orden",
   "secuencia"
  ]
 },
 "j22": {
  "focus": "Elección de un proceso, reglas para los materiales y planificación de los pasos",
  "prompt": "Enumera los pasos del proceso que vas a demostrar. ¿Cuál podría confundir más al público y cómo lo mostrarás con claridad?",
  "share": "Guía a tu compañero por el paso más difícil. Tu compañero te hará una pregunta.",
  "frames": [
   "El paso más difícil es ___, así que voy a ___."
  ],
  "vocab": [
   "proceso",
   "material de apoyo",
   "demostración"
  ],
  "alt": "Elige cualquier proceso de la vida diaria."
 },
 "j23": {
  "focus": "Preparación de diapositivas y ensayo con materiales",
  "prompt": "¿Qué podría fallar con los materiales durante tu discurso? Escribe un plan alternativo para cada problema.",
  "share": "Intercambien sus planes alternativos. Elige una idea de tu compañero para probarla.",
  "frames": [
   "Si ___ se rompe o falla, voy a ___."
  ],
  "vocab": [
   "imprevisto",
   "ensayo"
  ]
 },
 "j24": {
  "focus": "Discursos y reflexión",
  "prompt": "Describe la demostración más fácil de seguir sin nombrar a quien la presentó. ¿Qué hizo que los pasos fueran claros? Menciona un hábito que usarás en tu discurso narrativo.",
  "share": "Comparte el hábito. Tu compañero añade uno propio.",
  "frames": [
   "Los pasos quedaron claros porque ___. Seguiré ___."
  ],
  "vocab": [
   "claridad",
   "ritmo",
   "contacto visual"
  ]
 },
 "j25": {
  "focus": "Por qué funcionan las historias, narraciones y anécdotas (7.2, 8.2)",
  "prompt": "¿Por qué recordamos mejor las historias que una lista de datos? Usa una idea de «The Magical Science of Storytelling».",
  "share": "Cada uno comparte una razón. Pónganse de acuerdo sobre cuál es la más convincente.",
  "frames": [
   "Recordamos las historias porque ___."
  ],
  "vocab": [
   "narración",
   "anécdota",
   "memoria"
  ]
 },
 "j26": {
  "focus": "Elección de una historia y planificación del arco narrativo",
  "prompt": "Anota tres momentos que te hayan enseñado algo y que te sientas a gusto compartiendo. ¿Cuál tiene el punto de cambio más claro?",
  "share": "Comparte solo la enseñanza de la historia. Reserva los detalles para ti.",
  "frames": [
   "El punto de cambio ocurre cuando ___. La enseñanza es ___."
  ],
  "vocab": [
   "arco narrativo",
   "punto de cambio",
   "enseñanza"
  ],
  "alt": "Inventa un personaje y tres momentos de su vida."
 },
 "j27": {
  "focus": "Detalles vívidos para mostrar lo que pasó al contar una historia",
  "prompt": "Reescribe «Sentía nervios» para que el público pueda ver y oír lo que pasó. Usa al menos dos sentidos.",
  "share": "Lee tu nueva versión. Tu compañero identifica los sentidos que usaste.",
  "frames": [
   "Para mostrar ___, describí ___."
  ],
  "vocab": [
   "mostrar en vez de decir",
   "detalle sensorial",
   "lenguaje vívido"
  ]
 },
 "j28": {
  "focus": "Discursos narrativos",
  "prompt": "¿Qué puede hacer quien escucha para que otra persona se sienta segura al contar una historia real? Menciona dos acciones y algo que nunca debería hacer.",
  "share": "Elijan una acción que ambos realizarán hoy.",
  "frames": [
   "Quien escucha con respeto ___ y nunca ___."
  ],
  "vocab": [
   "público respetuoso",
   "empatía",
   "confidencialidad"
  ]
 },
 "j29": {
  "focus": "Cierre de discursos, reflexión y comentarios entre compañeros",
  "prompt": "¿Qué técnica narrativa te llamó la atención esta semana y por qué funcionó? Describe la técnica sin compartir detalles privados de la persona.",
  "share": "Comparte la técnica. Tu compañero dice dónde podría usarla.",
  "frames": [
   "La técnica de ___ funcionó porque ___."
  ],
  "vocab": [
   "técnica",
   "ritmo",
   "pausa"
  ],
  "alt": "Usa una historia de una película, un libro o una serie."
 },
 "j30": {
  "focus": "Ethos, pathos y logos en un anuncio",
  "prompt": "Piensa en un anuncio que hayas visto hace poco. ¿Qué recurso persuasivo usó más? ¿Fue justo usarlo así con el público?",
  "share": "Describe el anuncio. Tu compañero intenta identificar el recurso antes de que lo nombres.",
  "frames": [
   "El anuncio usó ___ cuando ___. Me pareció justo o injusto porque ___."
  ],
  "vocab": [
   "ethos",
   "pathos",
   "logos"
  ],
  "alt": "Usa un caso de Ad Detective."
 },
 "j31": {
  "focus": "Pregunta de ProCon o, en la universidad, problema local y secuencia de Monroe",
  "prompt": "Escribe dos preguntas debatibles que podrías defender. En la universidad, identifica un problema local y a la persona con poder para resolverlo. Para cada propuesta, escribe la razón más convincente para estar en desacuerdo contigo.",
  "share": "Tu compañero elige la pregunta que más le gustaría escuchar en un debate.",
  "frames": [
   "Alguien podría estar en desacuerdo porque ___."
  ],
  "vocab": [
   "afirmación",
   "debatible",
   "persona que toma la decisión"
  ]
 },
 "j32": {
  "focus": "Tesis y tres argumentos o, en la universidad, problema y persona que decide",
  "prompt": "Escribe tu postura en una oración y enumera tres razones. ¿Cuál necesita más evidencia y de qué tipo?",
  "share": "Lee tu postura. Tu compañero dice qué razón le convenció más.",
  "frames": [
   "Creo que ___ porque ___, ___ y ___."
  ],
  "vocab": [
   "tesis",
   "razón",
   "evidencia"
  ]
 },
 "j33": {
  "focus": "Investigación en Gale",
  "prompt": "¿Qué convencería más a alguien que no está de acuerdo contigo: estadísticas, testimonios de especialistas o ejemplos? ¿Por qué?",
  "share": "Explica tu elección. Tu compañero pone en duda tu argumento y pide pruebas.",
  "frames": [
   "Una persona escéptica confiaría en ___ porque ___."
  ],
  "vocab": [
   "estadística",
   "testimonio de especialistas",
   "persona escéptica"
  ]
 },
 "j34": {
  "focus": "Razonamiento lógico y falacias",
  "prompt": "Identifica la falacia: «Todos en la escuela tienen estos zapatos, así que tú también los necesitas». Explica por qué falla el razonamiento y reescribe la frase como un argumento justo.",
  "share": "Lee tu nueva versión. Tu compañero comprueba que incluya una razón válida.",
  "frames": [
   "Esta falacia es ___ porque ___. Una versión justa sería ___."
  ],
  "vocab": [
   "falacia",
   "apelación a la mayoría",
   "razonamiento"
  ]
 },
 "j35": {
  "focus": "Detección de falacias y preparación de diapositivas para los argumentos",
  "prompt": "¿Cuál de tus tres argumentos es el más sólido en este momento? Identifica la evidencia que lo respalda y revisa qué falacia podrías cometer.",
  "share": "Presenta tu mejor argumento en 30 segundos. Tu compañero señala cualquier punto débil.",
  "frames": [
   "Mi argumento más sólido es ___ y lo respalda ___."
  ],
  "vocab": [
   "argumento",
   "respaldo",
   "falacia lógica"
  ]
 },
 "j36": {
  "focus": "Contraargumento y respuesta",
  "prompt": "Escribe el argumento más sólido en contra de tu postura. Luego escribe una respuesta respetuosa que lo refute.",
  "share": "Tu compañero lee el contraargumento y tú respondes en voz alta.",
  "frames": [
   "Algunas personas sostienen que ___. Sin embargo, ___."
  ],
  "vocab": [
   "contraargumento",
   "respuesta",
   "refutación"
  ]
 },
 "j37": {
  "focus": "Apoyos visuales, diapositiva de referencias, conclusión y petición concreta para la universidad",
  "prompt": "Escribe dos cierres memorables. Uno debe invitar a actuar y el otro debe dejar una imagen clara en la mente. ¿Cuál se adapta mejor a tu público? En la universidad, indica a quién le pides que haga qué y para cuándo.",
  "share": "Presenta tu mejor cierre. Tu compañero lo califica del 1 al 5 y explica por qué.",
  "frames": [
   "Mi cierre es ___ porque mi público ___."
  ],
  "vocab": [
   "cierre memorable",
   "llamado a la acción",
   "visualización"
  ]
 },
 "j38": {
  "focus": "Ensayo con compañeros, revisión e integridad académica",
  "prompt": "¿Qué comentario produjo el mayor cambio en tu discurso? ¿Cómo seguiste las reglas de la clase sobre fuentes e inteligencia artificial al preparar este discurso?",
  "share": "Comparte tu cambio más importante. Tu compañero comparte el suyo.",
  "frames": [
   "El cambio más importante fue ___ porque ___."
  ],
  "vocab": [
   "revisión",
   "integridad académica",
   "atribución"
  ],
  "alt": "Escribe sobre los comentarios que diste."
 },
 "j39": {
  "focus": "Discursos y reflexión sobre el semestre",
  "prompt": "Vuelve a leer el diario 1. ¿Cómo cambió tu idea de lo que significa hablar bien en público? Menciona una habilidad que has mejorado y otra que seguirás practicando.",
  "share": "Comparte tu avance. Tu compañero menciona un momento del semestre en que lo notó.",
  "frames": [
   "Al principio pensaba ___. Ahora sé ___."
  ],
  "vocab": [
   "crecimiento",
   "reflexión",
   "meta"
  ],
  "alt": "Reflexiona sobre cómo suele progresar un estudiante a lo largo del curso."
 }
};
 edit('data/journals.json',s=>{
   const data=JSON.parse(s);
   data.$comment='Spanish journal prompts for Modules 2–6 included on preview. Fluent review pending.';
   for(const [id,translations] of Object.entries(journals173)){
     const j=data.journals.find(x=>x.id===id);
     for(const [field,value] of Object.entries(translations)){
       if(!j?.[field]?.en || (Array.isArray(value)&&value.length!==j[field].en.length))throw Error('Journal mismatch '+id+' '+field);
       j[field].es=value;
     }
     j.status.es='draft';
   }
   return JSON.stringify(data,null,2);
 });
 // Run the same validation used when opening the generated lessons. A file check alone missed a timing regression.
 const guide167=readFileSync(join(site,'js/learn.js'),'utf8'),end167=guide167.indexOf('  var api = { core: core'),start167=guide167.lastIndexOf('(function (root) {',guide167.indexOf('var SCHEMA = 1;'));
 if(start167<0||end167<=start167)throw Error('Preview lesson validator could not be loaded');
 const core167=runInNewContext(guide167.slice(start167,end167)+'return core;})({})',{}, {timeout:4000});
 const files167=readdirSync(join(site,'data/learn')).filter(f=>/^u1-.*\.json$/.test(f));
 if(files167.length<10)throw Error('Module 1 lessons missing from preview');
 for(const file of files167){const l=JSON.parse(readFileSync(join(site,'data/learn',file),'utf8'));const result=core167.validateLesson(l,{file:l.id});if(result.errors.length)throw Error(file+' '+result.errors.join(', '))}
 edit('js/lesson79.js',s=>s.replace('How did your opening feel?','Which words did you start with?').replace('¿Cómo te sentiste al empezar?','¿Con qué palabras empezaste?').replace("if(traceText)add(result,'p',traceText);","if(traceText)add(result,'p',traceText);const listener168=c.num==='1.6'&&s.listener168?'\\n'+t('Listener recalled · ','La otra persona recordó · ')+s.listener168:'';if(listener168)add(result,'p',listener168);").replace('s.text.trim()+traceText+drawing165)','s.text.trim()+traceText+drawing165+listener168)'));

}
function dayPlan(){
 if(Number(GL.pieces.unit)!==1||GL.F.path==='col'||!root.SLToday)return '';
 const list=Object.entries(root.SLToday.roster).filter(([,v])=>v[0].startsWith('1.')).sort((a,b)=>Number(a[1][0].slice(2))-Number(b[1][0].slice(2)));
 const groups=[[0,5],[5,8],[8,10]];
 const titles=Lx(['Voice','Meaning','Locker','Communication','Barriers','Confidence','Delivery','PVLEGS','Ethics','Rehearsal'],['Voz','Significado','Casillero','Comunicación','Barreras','Confianza','Expresión','PVLEGS','Ética','Ensayo']);
 return '<details class="todayPrep"><summary>'+Lx('Module 1 · Daily plan and catch-up','Módulo 1 · Plan diario y repaso')+'</summary>'+groups.map(([a,b],i)=>'<p><strong>'+Lx('Class ','Clase ')+(i+1)+'</strong> · '+list.slice(a,b).map(([id,[num]],j)=>{
 const done=a+j<2?voiceStatus(id).done:a+j===2?root.SLBeta?.projectEarned?.(id):root.SL79?.earned(id);
 return '<a href="#/concept/'+id+'">'+(done?'✓ ':'')+num+' '+titles[a+j]+'</a>';
 }).join(' · ')+'</p>').join('')+'<p>'+Lx('Continue at the first unfinished lesson. Check Canvas for test and speech dates.','Sigue con la primera lección pendiente. Consulta Canvas para las fechas de examen y presentación.')+'</p></details>';
}

import { check } from "./prepublish-check.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const META = '<meta name="robots" content="noindex, nofollow">';

export function prepare(site, { tag, commit, date }) {
  if (!/^preview-[A-Za-z0-9._-]{1,50}$/.test(tag || "")) throw new Error("--tag must be a preview release tag, e.g. preview-u1-rc1");
  if (!/^[0-9a-f]{40}$/.test(commit || "")) throw new Error("--commit must be the full 40-character commit of that tag");
  date = date || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("--date must be YYYY-MM-DD");
  if (existsSync(join(site, "data/preview.json"))) throw new Error("data/preview.json already exists: start from a clean checkout");
  writeFileSync(join(site, "data/preview.json"), JSON.stringify({ channel: "preview", build: { tag, commit, date } }, null, 1) + "\n");
  // Dec 9, 2026 (Module 1 preview beta): no Learning Insights prototype; an insights/ folder is refused here.
  if (existsSync(join(site, "insights"))) throw new Error("insights/ must not be in the public preview (internal review tool)");
  // Load the shared lesson layout in the preview before Guided Learning starts.
  const layout = join(site,'js/today-pathway.js'), guided = join(site,'js/learn.js');
  if (existsSync(layout) && existsSync(guided)) {
    introduceVoice(site,layout);
    const pathway=readFileSync(layout,'utf8');
    // Keep the scene available on direct lesson pages as well as in Today's Learning.
    const sceneBlock=pathway.match(/const openingScenes=(\{[\s\S]*?\n\});/);
    if(sceneBlock){
      const scenes=JSON.parse(sceneBlock[1]);
      const applyOpening=(source,standalone)=>{
        // Studio can render success criteria immediately after the objectives.
        // The optional Kansas link must not be a prerequisite for the conversation.
        const output=source.replace("||!ks||!ks.matches('details[data-ks65],details.ksConnect')","")
          .replace("sheet.append(ex,pair,ks);","sheet.append(ex,pair);if(ks?.matches('details[data-ks65],details.ksConnect'))sheet.append(ks);");
        if(!standalone)return output;
        const subset=Object.fromEntries(Object.entries(scenes).filter(([key])=>source.includes('"'+key+'":')));
        return output.replace("pic.classList.add('pic78');",
          "const art=("+JSON.stringify(subset)+")[n];if(art){pic=make('img','');pic.src=art[0];pic.alt=art[lang+1];pic.style.setProperty('aspect-ratio','auto','important');pic.style.setProperty('height','auto','important');}pic.classList.add('pic78');");
      };
      for(const file of ['finding-your-voice.html','lesson12.html','locker55.html','speech-v43.html','lesson25.html','lesson26.html']){
        const page=join(site,file);
        if(existsSync(page))writeFileSync(page,applyOpening(readFileSync(page,'utf8'),true));
      }
      writeFileSync(guided,pathway+'\n'+applyOpening(readFileSync(guided,'utf8'),false));
    }else writeFileSync(guided,pathway+'\n'+readFileSync(guided,'utf8'));
  }
  const game=join(site,'js/vault-breakers.js'), vault=join(site,'js/lesson79.js');
  if(existsSync(game)&&existsSync(vault))writeFileSync(vault,readFileSync(vault,'utf8')+'\n'+readFileSync(game,'utf8'));
  // Bundle a single bilingual practice source into both entry points.
  const practiceFile=join(site,'js/word-practice.js');
  if(existsSync(practiceFile)){
    const shared=readFileSync(practiceFile,'utf8');
    for(const file of ['lesson79.js','vocab-standalone.js']){
      const dest=join(site,'js',file);
      if(existsSync(dest))writeFileSync(dest,shared+'\n'+readFileSync(dest,'utf8'));
    }
  }
  // One navigation component for the 10 shell routes and 5 standalone sections.
  if (existsSync(join(site, "js/course-navigation.js"))) {
    for (const name of ["index", "my-speeches", "confidence", "research", "speechtube", "heritage"]) {
      const path = join(site, name + ".html");
      if (!existsSync(path)) continue;
      let html = readFileSync(path, "utf8");
      if (name === "confidence" || name === "research") {
        html = html.replaceAll("'speakup-theme'", "'slpreview:speakup-theme'");
      }
      const bar = '<script defer src="js/course-navigation.js?v=' + commit.slice(0,12) + '"></script>';
      writeFileSync(path, html.replace(/<title[ >]/i, match => bar + match));
    }
  }
  // Use one responsive opening style in the shell and in direct and embedded lessons.
  if (existsSync(join(site, "lesson-banners.css"))) {
    const link = '<link rel="stylesheet" href="lesson-banners.css?v=' + commit.slice(0,12) + '">';
    for (const name of readdirSync(site).filter(n => /^(index|lesson[\w-]+|finding-your-voice|locker55|speech-v43)\.html$/i.test(n))) {
      const path = join(site, name);
      const html = readFileSync(path, "utf8");
      const essentials=existsSync(join(site,"js/lesson-essentials.js"))?'<script defer src="js/lesson-essentials.js?v='+commit.slice(0,12)+'"></script>':'';
      writeFileSync(path, html.replace(/<title[ >]/i, tag => link + essentials + tag));
    }
  }
  // Load the same deck in the course shell and standalone lesson frames.
  // Keep this separate from noindex because some documents omit the head tag.
  if (existsSync(join(site, "js/lesson-tv.js"))) {
    for (const name of readdirSync(site).filter(n => /^(index|confidence|ad-detective|lesson[\w-]+|finding-your-voice|locker55|speech-v43|research)\.html$/i.test(n))) {
      const path = join(site, name);
      const html = readFileSync(path, "utf8");
      const deck = '<script defer src="js/lesson-tv.js?v=' + commit.slice(0,12) + '"></script>';
      writeFileSync(path, html.replace(/<title[ >]/i, tag => deck + tag));
    }
  }
  // Gold-standard vocabulary styling for self-contained lessons (including direct preview URLs and iframe routes).
  if (existsSync(join(site, "js/vocab-standalone.js"))) {
    for (const name of ["finding-your-voice.html", "lesson12.html", "locker55.html"]) {
      const path = join(site, name);
      if (!existsSync(path)) continue;
      const html = readFileSync(path, "utf8");
      const script = '<script defer src="js/vocab-standalone.js?v=' + commit.slice(0,12) + '"></script>';
      writeFileSync(path, html.replace(/<title[ >]/i, tag => script + tag));
    }
  }
  if (existsSync(layout) && existsSync(guided)) { applyQuality(site); if(existsSync(join(site,"js/lesson79.js"))){ready(site);v160(site);
    const voice=join(site,"finding-your-voice.html");
    if(existsSync(voice))writeFileSync(voice,reviseVoice(readFileSync(voice,"utf8"),interviewArt()));} }
  // noindex in every page.
  let pages = 0;
  for (const f of walk(site).filter(f => /\.html?$/i.test(f))) {
    const t = readFileSync(f, "utf8"); if (t.includes(META)) continue;
    const m = t.match(/<head[^>]*>/i); if (!m) continue;
    writeFileSync(f, t.replace(m[0], m[0] + "\n" + META)); pages++;
  }
  // PRIVATE Phase 1 checkpoint (Dec 10, 2026): the page's own script tags (js/schedule.js, js/build.js, js/boot.js) are
  // requested with the build commit, so a browser never pairs this release's page with an earlier release's cached scripts
  // (js/boot.js versions the scripts it loads).
  // Compile the lesson data into one small, same-origin request for the Vault.
  const learnDir=join(site,'data/learn');
  if(existsSync(join(learnDir,'index.json')) && existsSync(join(site,'js/lesson79.js'))){
    const terms={};
    for(const {lesson:id} of JSON.parse(readFileSync(join(learnDir,'index.json'),'utf8')).placements){
      const path=join(learnDir,id+'.json');
      if(!existsSync(path))continue;
      const lesson=JSON.parse(readFileSync(path,'utf8'));
      const voc=terms[id]={};
      for(const {id:key,term,def,example} of lesson.vocabulary||[]){
        const block=lesson.cards.find(c=>c.terms?.includes(key));
        if(block)voc[key]={term,def,example,college:block.path==='col'};
      }
    }
    writeFileSync(join(site,'data/vault-terms.json'),JSON.stringify(terms));
  }
  const idx = join(site, "index.html");
  if (existsSync(idx)) {
    const t = readFileSync(idx, "utf8"), v = commit.slice(0, 12);
    // Dec 16: stylesheets too, so a changed stylesheet (e.g. css/expedition.css) never pairs with a cached earlier copy.
    const out = t.replace(/<script src="js\/([a-z0-9-]+)\.js"><\/script>/g, (_m, n) => `<script src="js/${n}.js?v=${v}"></script>`)
      .replace(/<link rel="stylesheet" href="css\/([a-z0-9.-]+)\.css">/g, (_m, n) => `<link rel="stylesheet" href="css/${n}.css?v=${v}">`);
    if (!/js\/build\.js\?v=/.test(out) || !/js\/boot\.js\?v=/.test(out)) throw new Error("index.html: expected js/build.js and js/boot.js script tags");
    // Use permanent paths with the commit query above. Previously cached boot scripts
    // may still request filenames from older deployments. Serve the current checked
    // bundle at those paths as well, so they use the same code as the live manifest.
    let html = out;
    // Keep the original entry points for open tabs. New loads use a distinct
    // bundle path so caches that ignore the version query cannot mix the
    // older frame styles with the synchronized theme controller.
    const loader = join(site, 'js/boot.js');
    if (existsSync(layout) && existsSync(guided) && existsSync(loader)) {
      const boot = readFileSync(loader, 'utf8');
      if (!boot.includes('"js/learn.js"')) throw new Error('Missing guided lesson entry point');
      writeFileSync(join(site, 'js/learn-guided.js'), readFileSync(guided));
      writeFileSync(join(site, 'js/boot-guided.js'), boot.replace('"js/learn.js"', '"js/learn-guided.js"'));
      html = out.replace('src="js/boot.js?v=', 'src="js/boot-guided.js?v=');
    }
    const previous = ["322ce5d1a4bb","09fdd3c64143","a3bb3665508f","98a4c5d16912","89f855d99442","0a615fa3668b"];
    for (const name of ["boot", "student", "calendar", "beta", "lesson79", "resources-v2"]) {
      const src = join(site, "js/" + name + ".js");
      if (!existsSync(src)) continue;
      const bytes = readFileSync(src);
      for (const id of previous) writeFileSync(join(site, "js/" + name + "-" + id + ".js"), bytes);
    }
    writeFileSync(idx, html);
  }
  // The nine-card lesson owns the preview page, leaving the original source available to earlier release checks.
  const introPage=join(site,'finding-your-voice.html');
  if(existsSync(introPage)){
    const html="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>1.1 · Finding Your Voice | Speak Up</title>\n<style>\n*{box-sizing:border-box}body{--bg:#f4f4fc;--paper:white;--ink:#201d3b;--soft:#5b586f;--violet:#5532b5;--edge:#dcd9eb;--lav:#f0edfc;--mint:#e0f5ee;--green:#09624e;--sun:#fff2db;--brown:#784215;--blue:#e7f0fc;--ocean:#214d81;--button:#5735be;background:var(--bg);color:var(--ink);font:17px/1.5 Inter,system-ui,sans-serif;margin:0}\nbody.night{color-scheme:dark;--bg:#11121e;--paper:#1c1e30;--ink:#f2f2ff;--soft:#c4c5da;--violet:#c5b2ff;--edge:#41435b;--lav:#302945;--mint:#173c36;--green:#9de6ce;--sun:#403222;--brown:#ffda9c;--blue:#203651;--ocean:#b5d6ff;--button:#6844cd}\n.wrap{max-width:830px;margin:auto;padding:16px 20px 50px}header,.line,footer,.tools,.bar,.brand{display:flex;align-items:center;gap:9px;flex-wrap:wrap}header,.line,footer,.bar{justify-content:space-between}.brand{font-size:20px;letter-spacing:-.7px}.logo{display:flex;align-items:center;justify-content:center;gap:3px;width:35px;height:35px;border-radius:12px;background:var(--button)}i{width:3px;background:white;border-radius:4px;height:10px}i:nth-child(2){height:22px}i:nth-child(3){height:16px}\nbutton,textarea,input{font:inherit;color:inherit}button,summary,a{cursor:pointer;touch-action:manipulation}button,textarea,input[type=text],details{border:1px solid var(--edge);background:var(--paper);border-radius:13px;padding:12px 16px}button{font-weight:680;min-height:46px;text-align:left}button:hover,details:hover{border-color:var(--violet)}button:disabled{opacity:.58;cursor:default}summary,a,.purple{color:var(--violet);font-weight:700}a{text-underline-offset:3px}summary{padding:7px 0}details{margin:12px 0;padding:7px 15px}button:focus-visible,textarea:focus-visible,summary:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #de8b26;outline-offset:3px}\n.tools button,.quiet,.sub{font-size:.87rem;min-height:40px;padding:8px 11px}.quiet{background:none;border-color:transparent;color:var(--soft)}.bar{margin:18px 0 7px;font-size:.9rem}.bar button{padding-left:0}.track{background:var(--edge);height:8px;border-radius:20px;margin-bottom:15px;overflow:hidden}.track div{height:100%;border-radius:inherit;background:linear-gradient(90deg,#137b72,#7857de)}\narticle{background:var(--paper);border-radius:24px;border:1px solid var(--edge);padding:clamp(18px,4vw,36px);box-shadow:0 8px 26px #22184d06;overflow-wrap:anywhere}\nh1,h2,h3,p{margin:0 0 12px}h1{font-size:clamp(1.85rem,5vw,2.55rem);line-height:1.1;letter-spacing:-.047em;margin-bottom:20px;outline:none}h2{font-size:1.29rem;line-height:1.22;letter-spacing:-.025em;margin-top:23px}h3{font-size:1.07rem}p:last-child{margin-bottom:0}.k{font-size:.78rem;font-weight:800;letter-spacing:.115em;color:var(--soft);text-transform:uppercase;margin-bottom:10px}.small,small{font-size:.91rem;color:var(--soft)}.photo{object-position:center 28%;display:block;width:100%;aspect-ratio:2.12;object-fit:cover;border-radius:17px;margin:0 0 18px}.talk{display:flex;gap:14px;align-items:flex-start;padding:13px 0}.talk+.talk{border-top:1px solid var(--edge)}.talk img{width:48px;height:48px;border-radius:50%;box-shadow:0 0 0 2px var(--edge)}.talk b{color:var(--violet);display:block}\n.ask{background:linear-gradient(115deg,#291954,#5a37b3);color:white;border-radius:17px;padding:20px;margin:19px 0;font-size:1.35rem;font-weight:730;line-height:1.28;letter-spacing:-.022em}.ask .k{color:#d5ccff}.box,.note,.info,.warn{padding:17px;border-radius:16px;margin:12px 0;background:var(--lav)}.box b,.note b,.info b,.warn b{display:block;color:var(--violet);margin-bottom:3px}.note{background:var(--mint)}.note b{color:var(--green)}.info{background:var(--blue)}.info b{color:var(--ocean)}.warn{background:var(--sun)}.warn b{color:var(--brown)}\nfooter{border-top:1px solid var(--edge);padding-top:18px;margin-top:22px}.primary,button[aria-pressed=true]{color:white;background:var(--button);border-color:var(--button)}.primary{text-align:center;padding:14px 22px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:10px;margin:12px 0}.stack{display:grid;gap:9px;margin:12px 0}.stack button{line-height:1.35;font-weight:560}.tile{display:flex;flex-direction:column;gap:9px;align-items:flex-start;padding:15px;font-size:1.12rem}.tile img{object-position:center 32%;width:100%;border-radius:9px;aspect-ratio:2.5;object-fit:cover}.tile span{font-weight:450;font-size:1rem}.tile small{font-size:.81rem;color:var(--violet);background:var(--lav);padding:6px 10px;border-radius:10px;box-shadow:0 0 10px #8a6de835;margin-top:auto}.tile b{color:var(--violet)}\ntextarea,input[type=text]{width:100%;display:block;min-height:94px;resize:vertical;margin:7px 0 14px;line-height:1.45;background:var(--paper)}input[type=text]{min-height:44px;font-weight:750}.field{display:block;margin:16px 0}.field small{display:block;margin-top:4px}.check{display:flex;align-items:flex-start;gap:11px;padding:12px 0;border-bottom:1px solid var(--edge);cursor:pointer}.check input{width:21px;height:21px;flex-shrink:0;accent-color:var(--button);margin-top:2px}.end{text-align:center;margin:22px auto;color:var(--soft);font-size:.84rem}.end button{display:block;margin:0 auto 9px}.quiz{margin:18px 0 24px}.reason:empty{display:none}.reason{margin-top:14px}.win{background:var(--mint);border-radius:17px;padding:20px;margin:18px 0}.win h2{margin:0 0 6px;color:var(--green)}#notice{color:var(--brown);font-size:.95rem;margin:8px 0}#status{font-size:.8rem;color:var(--soft)}.intro{font-size:1.06rem}ul,ol{padding-left:24px}li{margin-bottom:7px}#storage{background:var(--sun);padding:8px}#storage:empty{display:none}\n@media(max-width:550px){.wrap{padding:12px 12px 32px}.photo{aspect-ratio:1.76}.talk img{height:40px;width:40px}.talk{gap:10px}.bar{margin-top:10px}.brand{font-size:18px}body{font-size:16px}textarea[hidden]{display:none}.tools{gap:5px}.tools button{font-size:.83rem}footer button{padding:11px 12px}footer .primary{flex:1;padding:12px}.grid{grid-template-columns:1fr}.tile img{aspect-ratio:2.8}.ask{font-size:1.18rem}.logo{width:30px;height:30px}}\n[hidden]{display:none!important}select{display:block;background:var(--paper);color:var(--ink);border:1px solid var(--edge);border-radius:12px;font:inherit;font-size:16px;padding:13px;width:100%;margin:8px 0}select:focus-visible{outline:3px solid #de8b26}#matchResult{margin-bottom:20px}#matchResult:focus{outline:none}</style></head>\n<body><div class=\"wrap\"><header><div class=\"brand\"><span class=\"logo\" aria-hidden=\"true\"><i></i><i></i><i></i><i></i></span><b>Speak Up</b></div><div class=\"tools\"><button id=\"mode\"></button><button id=\"lang\"></button></div></header>\n<div id=\"storage\" role=\"status\"></div><div class=\"bar\"><button id=\"overview\" class=\"quiet\"></button><span id=\"status\"></span></div><div class=\"track\" aria-hidden=\"true\"><div id=\"progress\"></div></div>\n<main id=\"app\"></main><div class=\"end\"><button id=\"restart\" class=\"quiet\"></button><a target=\"_top\" href=\"index.html#/m1beta\" id=\"home\"></a></div></div>\n<script>\nconst pics=[\"media/conversations/portraits/jordan.webp\",\"media/conversations/portraits/maya.webp\",\"media/conversations/portraits/imani.webp\",\"media/conversations/portraits/mateo.webp\",\"media/learn-studio/voice177-first-day.webp\",\"media/learn-studio/voice177-camera.webp\",\"media/learn-studio/voice177-guitar.webp\",\"media/learn-studio/voice177-partners.webp\",\"media/learn-studio/voice177-interview.webp\"], names=['Jordan','Maya','Imani','Mateo'], $=id=>document.getElementById(id);\nconst key='slpreview:voice11-connections-v2',qs=new URLSearchParams(location.search);\nlet s={},available=true;\ntry{s=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{available=false}\ntry{if(!s.version){\n const prev=JSON.parse(localStorage.getItem('slpreview:voice11-connections-v1')||'{}')||{};\n for(const k of ['life','plan','feel','goal','r','es','dark','step','c0','c1','c2','c3','match0','match1','match2'])if(prev[k]!=null)s[k]=prev[k];\n if(prev.done)s.step=1;else if(s.step===9)s.step=8;\n s.version=2;\n}}catch{}\nlet es=qs.has('lang')?qs.get('lang')==='es':!!s.es, dark=qs.has('dark')?qs.get('dark')==='1':!!s.dark, step=Number.isInteger(s.step)&&s.step>=1&&s.step<=9?s.step:1;\nconst t=(a,b)=>es?b:a,esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;');\nfunction sum4(x){let h=2166136261;for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)>>>0}const A=\"ABCDEFGHJKMNPQRSTVWXYZ23456789\";let o=\"\";for(let j=0;j<4;j++){o+=A[h%A.length];h=Math.floor(h/A.length)}return o}\nfunction codeOf(s){const base='M1L01V2 '+(Number(s.a===1)+Number(s.b===0))+'/2 F0 OK';return base+' #'+sum4('sl-cc|'+base)}\nfunction evidence(v){\n if(typeof v!=='string'||/_{2,}|(?:asdf|qwer|zxcv|lorem ipsum)/i.test(v))return false;\n const s=v.normalize('NFC').toLowerCase(),words=s.match(/\\p{L}[\\p{L}\\p{M}]*/gu)||[];\n return new Set(words).size>=3&&words.some(w=>w.length>1)||new Set(s.match(/[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Thai}\\p{Script=Lao}\\p{Script=Khmer}\\p{Script=Myanmar}]/gu)||[]).size>=3;\n}\nfunction save(){s.step=step;s.es=es;s.dark=dark;try{localStorage.setItem(key,JSON.stringify(s))}catch{available=false}\n$('status').textContent=available?t('Saved on this device','Guardado aquí'):'';\n$('storage').textContent=available?'':t('Storage is unavailable. Keep this page open and copy your work before leaving.','No se puede guardar. Mantén la página abierta y copia tu trabajo antes de salir.')}\nfunction talk(i,en,sp){return '<div class=\"talk\"><img src=\"'+pics[i]+'\" alt=\"\"><p><b>'+names[i]+'</b>'+t(en,sp)+'</p></div>'}\nfunction photo(i,en,sp){return '<img class=\"photo\" src=\"'+pics[i]+'\" alt=\"'+t(en,sp)+'\">'}\nfunction block(cls,title,body){return '<div class=\"'+cls+'\"><b>'+title+'</b>'+body+'</div>'}\nfunction field(key,title,hint=''){return '<label class=\"field\"><b>'+title+'</b><small>'+hint+'</small><textarea dir=\"auto\" data-key=\"'+key+'\" id=\"'+key+'\" rows=\"3\">'+esc(s[key])+'</textarea></label>'}\nfunction fold(title,inside){return '<details><summary>'+title+'</summary><p>'+inside+'</p></details>'}\nfunction question(){return '<div class=\"ask\"><div class=\"k\">'+t('Essential question','Pregunta esencial')+'</div>'+t('How can speaking and listening help us connect with others?','¿Cómo nos ayuda hablar y escuchar a conectar con los demás?')+'</div>'}\nconst flipped=new Set();\nfunction term(id,pic,name,meaning,example){let open=flipped.has(id);return '<button class=\"tile\" data-flip=\"'+id+'\" aria-expanded=\"'+open+'\"><img alt=\"\" src=\"'+pics[pic]+'\"><b>'+name+'</b>'+(open?'<span>'+meaning+'</span><span><em>'+example+'</em></span>':'')+'<small>↻ '+(open?t('Turn back','Volver'):t('Flip card','Voltear tarjeta'))+'</small></button>'}\nfunction choice(key,ask,opts,right,why){\n let picked=s[key],answered=picked!=null,correct=picked===right;\n return '<section class=\"quiz\"><h3>'+ask+'</h3><div class=\"stack\">'+opts.map((opt,i)=>'<button data-choice=\"'+key+'\" data-n=\"'+i+'\" aria-pressed=\"'+(picked===i)+'\" '+(answered&&(key==='a'||key==='b')?'disabled style=\"opacity:1\"':'')+'>'+(picked===i&&correct?'✓ ':'')+opt+'</button>').join('')+'</div><div id=\"feedback'+key+'\" tabindex=\"-1\" role=\"status\" class=\"reason\">'+(answered?block(correct?'note':'warn',correct?t('Yes.','Así es.'):t('Look again.','Fíjate bien.'),(correct?'':t('Best answer: ','Mejor respuesta: ')+opts[right]+' ')+why):'')+'</div></section>'\n}\nconst titles=[['Finding Your Voice','Encuentra tu voz'],['You’re already doing it','Ya lo haces'],['When are you speaking in public?','¿Cuándo hablas en público?'],['Where will I use this?','¿Cuándo me servirá esto?'],['Do you have to be a natural?','¿Hay que tener un don?'],['How speakers learn','Cómo aprendemos a hablar en público'],['One detail opens a conversation','Un detalle abre una conversación'],['Meet someone new','Conoce a alguien nuevo'],['What did you hear?','¿Qué escuchaste?']];\nfunction matches(){\n const labels=[t('Instruction','Instrucción'),t('Imitation','Imitación'),t('Practice','Práctica')];\n const prompts=[t('Mateo paused and tried his introduction again, one part at a time.','Mateo hizo una pausa y volvió a ensayar su presentación, una parte a la vez.'),t('Mr. Bennett explained the three parts of an introduction.','El profesor Bennett explicó las tres partes de una presentación.'),t('Mateo watched Jordan and borrowed his pattern.','Mateo observó a Jordan y usó la misma estructura.')];\n return prompts.map((v,i)=>'<label class=\"field\"><b>'+(i+1)+'. '+v+'</b><select id=\"match'+i+'\" data-match=\"'+i+'\"><option value=\"\">'+t('Choose a term','Elige un término')+'</option>'+labels.map((l,j)=>'<option value=\"'+j+'\" '+(s['match'+i]===String(j)?'selected':'')+'>'+l+'</option>').join('')+'</select></label>').join('')+\n '<button class=\"primary\" id=\"checkMatch\">'+t('Check my matches','Revisar mis respuestas')+'</button><div id=\"matchResult\" role=\"status\" tabindex=\"-1\"></div>'\n}\nfunction showMatches(){\n const values=[s.match0,s.match1,s.match2], valid=values.every(v=>['0','1','2'].includes(v)), unique=new Set(values).size===3;\n const reasons=[t('Trying again with a change is practice.','Hacer un cambio y volver a intentarlo es práctica.'),t('An explanation from a teacher is instruction.','Aprender de una explicación es instrucción.'),t('Borrowing a technique you observed is imitation.','Usar una técnica que observaste es imitación.')];\n const hits=['2','0','1'].map((v,i)=>v===values[i]),ok=hits.every(Boolean);\n const result=$('matchResult');\n result.innerHTML=!valid||!unique?block('warn',t('Before you check','Antes de revisar'),!valid?t('Choose a term for all three actions.','Elige un término para cada acción.'):t('Use each term just once.','Usa cada término una sola vez.')):block(ok?'note':'warn',ok?t('All three match.','Las tres respuestas son correctas.'):t('Try the marked items again.','Vuelve a intentar los puntos marcados.'),reasons.map((v,i)=>'<p>'+(i+1)+(hits[i]?' ✓ ':' ↻ ')+v+'</p>').join(''));\n if(s.checkedMatch)result.focus({preventScroll:true});\n}\n\nfunction content(){switch(step){\ncase 1:return photo(4,'Mateo talks with Maya, Imani and Jordan on the first day of speech class.','Mateo habla con Maya, Imani y Jordan el primer día de clase de oratoria.')+\ntalk(3,'“I almost switched out of this class.”','«Casi me cambio de clase».')+\ntalk(1,'“Seriously? Why?”','«¿En serio? ¿Por qué?»')+\ntalk(3,'“Last year I knew my whole presentation. Then I got up there and forgot how to start.”','«El año pasado me sabía toda la presentación. Pero cuando me paré frente a la clase, se me olvidó cómo empezar».')+\ntalk(2,'“And then somebody says, ‘Just relax.’”','«Y siempre hay alguien que te dice que te relajes».')+\ntalk(0,'“Like I hadn’t thought of that.”','«Como si no se me hubiera ocurrido».')+\n'<p class=\"intro\">'+t('Ever felt that way? Today you’ll start with one person. You’ll each tell a little about yourself and find out something about the other person.','¿Te ha pasado? Hoy empezarás con una sola persona. Cada uno contará algo de sí mismo y descubrirá algo sobre la otra persona.')+'</p>'+question()+\nblock('box',t('Learning objective','Objetivo de aprendizaje'),t('I can explain what public speaking is and how people develop their communication skills.','Puedo explicar qué es hablar en público y cómo se desarrollan las habilidades de comunicación.'))+\nblock('note',t('Speaking objective','Objetivo de expresión oral'),t('I can introduce myself to someone new and share a specific detail about myself.','Puedo presentarme a alguien nuevo y compartir un detalle concreto sobre mí.'))+\nblock('info',t('Listening objective','Objetivo de escucha'),t('I can listen to a classmate and ask a relevant follow-up question.','Puedo escuchar a alguien de mi clase y hacerle una pregunta relacionada con lo que me contó.'))+\nfold(t('What does “follow-up” mean?','¿Qué es una pregunta de seguimiento?'),t('It’s a question about something you just heard. You’ll try one with a partner.','Es una pregunta sobre algo que acabas de escuchar. La practicarás en pareja.'))\n+'<h2>'+t('Check the Goal','Comprueba la meta')+'</h2>'+choice('dayGoal',t(...[\"What will you practice during today’s lesson?\",\"¿Qué vas a practicar en la lección de hoy?\"]),[[\"Organizing a formal speech using research.\",\"Organizar un discurso formal con información investigada.\"],[\"Introducing myself, listening to a classmate and asking a follow-up question.\",\"Presentarme, escuchar a alguien de mi clase y hacer una pregunta de seguimiento.\"],[\"Evaluating a speaker’s voice and pace.\",\"Evaluar la voz y el ritmo de quien habla.\"],[\"Developing an argument to persuade an audience.\",\"Preparar un argumento para convencer al público.\"]].map(x=>t(...x)),1,t(...[\"You’ll share one detail, listen for a detail and ask about it.\",\"Vas a compartir un detalle, escuchar otro y hacer una pregunta sobre lo que oíste.\"]))\ncase 2:{\n const examples=[\n [t('I’ve taught someone a game.','Le enseñé un juego a alguien.'),t('You put the steps in order. Listeners need that same order when you explain something to a group.','Ordenaste los pasos. Al explicar algo a un grupo, ese orden también ayuda.')],\n [t('I’ve told friends a funny story.','Les conté una historia graciosa a mis amigos.'),t('You chose which details to include and when to pause. That helps a group follow a story.','Elegiste qué detalles contar y cuándo hacer una pausa. Eso ayuda al grupo a seguir la historia.')],\n [t('I’ve helped someone understand an assignment.','Ayudé a alguien a entender una tarea.'),t('You found another way to say something. Speakers do that when people look confused.','Buscaste otra forma de explicar algo. Eso también sirve cuando un grupo tiene dudas.')],\n [t('I’ve listened when a friend needed to talk.','Escuché a un amigo que necesitaba hablar.'),t('You gave someone time to think. A pause can help a speaker find the next words.','Le diste tiempo para pensar. Una pausa ayuda a encontrar las palabras.')],\n [t('I’d like to try one of these.','Me gustaría probar una de estas ideas.'),t('Try listening for one detail about a classmate today. That detail can lead to your next question.','Hoy intenta captar un detalle sobre otra persona. Con ese detalle podrás hacerle una pregunta.')]];\n return talk(0,'“Mateo, you spent all of lunch teaching me that card game. I actually won a round.”','«Mateo, pasaste todo el almuerzo enseñándome ese juego de cartas. Hasta gané una ronda».')+\n '<h2>'+t('Which sounds like you?','¿Qué te resulta familiar?')+'</h2><p>'+t('Choose one to see a skill you can use in this class.','Elige una opción para descubrir qué habilidad puedes usar en esta clase.')+'</p><div class=\"stack\">'+examples.map(([x,y],i)=>'<button data-choice=\"familiar\" data-n=\"'+i+'\" aria-pressed=\"'+(s.familiar===i)+'\">'+x+'</button>').join('')+'</div><div id=\"feedbackfamiliar\" role=\"status\" tabindex=\"-1\">'+(examples[s.familiar]?block('note',t('A skill you can build on','Una habilidad para desarrollar'),examples[s.familiar][1]):'')+(examples[s.familiar]?'<p>'+[\n t('What would change if you taught that game to the whole class?','¿Qué cambiaría si le enseñaras ese juego a toda la clase?'),\n t('What would change if you told that story to the whole class?','¿Qué cambiaría si le contaras esa historia a toda la clase?'),\n t('What would change if you explained that assignment to the whole class?','¿Qué cambiaría si le explicaras esa tarea a toda la clase?'),\n t('How could you give a classmate time to think while the whole class listens?','¿Cómo podrías darle tiempo para pensar a quien habla frente a toda la clase?'),\n t('What detail could you listen for when a classmate introduces themselves?','¿En qué detalle podrías fijarte cuando alguien se presente en clase?')\n ][s.familiar]+'</p>':'')+'</div>'}\ncase 3:return photo(5,'Maya shows the class how to use her camera.','Maya le muestra a la clase cómo usar su cámara.')+\n '<p>'+t('Maya shows a friend how to focus her camera. Later, she gives the whole class a short demonstration. Same camera, same skill. This time she needs everyone to follow along.','Maya le enseña a una amiga a enfocar su cámara. Después hace una demostración para toda la clase. Es la misma cámara y la misma técnica. Esta vez todos tienen que poder seguir los pasos.')+'</p><div class=\"grid\">'+\n term('public',5,t('Public speaking','Hablar en público'),t('Sharing an organized message with a group for a reason. You might explain, tell a story or invite people to act.','Comunicar un mensaje organizado a un grupo con un propósito. Puedes explicar algo, contar una historia o invitar a actuar.'),t('Maya teaches her class how to focus a camera.','Maya enseña a su clase a enfocar una cámara.'))+\n term('aud',4,t('Audience','Público'),t('The people a speaker is addressing.','Las personas a quienes se dirige quien habla.'),t('Maya’s classmates are her audience.','Los compañeros de Maya son su público.'))+'</div>'+\n choice('demo',t('What would help the whole class follow Maya’s demonstration?','¿Qué le ayudaría a toda la clase a seguir la demostración?'),[t('Show each step where everyone can see it and pause for people to try.','Mostrar cada paso donde todos puedan verlo y darles tiempo para probarlo.'),t('Hand the camera to her friend and explain the buttons just to her.','Darle la cámara a su amiga y explicarle los botones solo a ella.'),t('Read the camera manual aloud from the first page.','Leer en voz alta el manual desde la primera página.')],0,t('Maya has to consider the people in the back as well as the person beside her.','Maya tiene que pensar tanto en quienes están atrás como en quien está a su lado.'))\ncase 4:return photo(8,'Mateo talks with a café manager at his first job interview.','Mateo conversa con el encargado de una cafetería en su primera entrevista de trabajo.')+\n talk(3,'“At my first interview, they asked me about a time I helped somebody. I wish I’d thought of that card game.”','«En mi primera entrevista me preguntaron por una vez que ayudé a alguien. Ojalá hubiera pensado en el juego de cartas».')+\n '<p>'+t('An interview with one person is a conversation. Choosing a clear example helps there, too. Watch how the same skill travels.','Una entrevista con una sola persona es una conversación. Saber elegir un ejemplo claro también ayuda ahí. Mira cómo se usa esa habilidad en otros lugares.')+'</p>'+\n fold(t('At work','En el trabajo'),t('Mateo could tell a manager how he taught the rules one turn at a time. Later he might show a group of new employees how to take an order.','Mateo podría contar cómo enseñó las reglas turno por turno. Después podría mostrarle a un grupo de empleados cómo tomar un pedido.'))+\n fold(t('With a team','En un equipo'),t('When the whole team needs a new warm-up, one player can demonstrate the first move and let everyone practice it.','Si el equipo necesita un calentamiento nuevo, alguien puede mostrar el primer movimiento y dar tiempo para practicarlo.'))+\n fold(t('At a celebration','En una celebración'),t('One funny memory can help a room full of people understand why a friend matters to you.','Un recuerdo gracioso puede ayudar a los invitados a entender por qué esa amistad es importante para ti.'))+\n field('life',t('Where could you use a speaking skill?','¿Dónde te serviría saber comunicarte mejor?'),t('Try “It would help me to ___ when ___.”','Prueba con «Me serviría saber ___ cuando ___».'))\ncase 5:{\nconst myths=[\n[t('Some people are born speakers. Everyone else is out of luck.','Hay quienes nacen para hablar en público. Los demás no tienen oportunidad.'),0,t('Even a confident speaker learns to organize ideas. A quiet speaker can learn to hold a room’s attention.','Hasta quien habla con confianza aprende a organizar ideas. Una persona reservada puede aprender a captar la atención del grupo.')],\n[t('Watching someone else can improve how I practice.','Observar a otra persona puede ayudarme a practicar mejor.'),1,t('Watching gives you something specific to try. Notice where Maya pauses, then try a pause yourself.','Observar te da algo concreto que probar. Fíjate en cuándo hace una pausa Maya y luego inténtalo.')],\n[t('If I sound confident, the details of my story hardly matter.','Si hablo con confianza, los detalles de mi historia casi no importan.'),0,t('A smooth voice can still leave people wondering what happened. Listeners need a clear idea.','Aunque hables con soltura, la gente puede quedarse sin entender qué pasó. Necesita una idea clara.')],\n[t('I can use a few notes and still talk directly to my listeners.','Puedo usar algunas notas y aun así dirigirme a quienes me escuchan.'),1,t('Reading every word can make it harder to notice reactions. A few key words can remind you what comes next.','Leer cada palabra puede dificultar que notes las reacciones. Unas palabras clave pueden recordarte cómo seguir.')]];\nreturn talk(2,'“Maya makes it look easy.”','«Maya hace que parezca fácil».')+talk(1,'“I practiced on my little sister. Three times. She knows that camera better than I do now.”','«Practiqué con mi hermanita. Tres veces. Ahora conoce la cámara mejor que yo».')+'<p>'+t('Myth or fact? A myth is a common belief that turns out to be wrong. Choose an answer to see why.','¿Mito o realidad? Un mito es una creencia común que resulta ser falsa. Elige una respuesta para descubrir por qué.')+'</p>'+\n myths.map(([q,r,w],i)=>choice('myth'+i,(i+1)+'. '+q,[t('Myth','Mito'),t('Fact','Realidad')],r,w)).join('')}\ncase 6:return talk(3,'“So what do I do if I get stuck on the first line again?”','«¿Y si me vuelvo a trabar en la primera frase?»')+\n '<p>'+t('Mateo needs a way to start and a way to keep going. Watch how three ways of learning help him do both.','Mateo necesita saber cómo empezar y cómo seguir. Fíjate en cómo le ayudan estas tres formas de aprender.')+'</p>'+\n block('box',t('1 · Instruction — Learn how to start','1 · Instrucción — Aprende a empezar'),t('Instruction is learning from someone’s explanation.','La instrucción consiste en aprender de la explicación de alguien.')+\n '<p style=\"margin-top:10px\">'+t('Mr. Bennett tells Mateo, “Remember three things: your name, an interest and a detail. If you get stuck, pause. Ask yourself which part comes next, then say just that part.”','El profesor Bennett le dice a Mateo: «Recuerda tres cosas: tu nombre, un interés y un detalle. Si te trabas, haz una pausa. Piensa en qué parte sigue y di solo esa parte».')+'</p>')+\n block('info',t('2 · Imitation — Watch and borrow a technique','2 · Imitación — Observa y prueba una técnica'),t('Imitation means trying a technique you saw someone else use.','Imitar es probar una técnica que viste usar a otra persona.')+\n talk(0,'“Hey, I’m Jordan. I love designing sneakers. I’ve filled three notebooks with my designs.”','«Hola, soy Jordan. Me encanta diseñar tenis. Ya llené tres cuadernos con mis diseños».')+\n t('Mateo borrows Jordan’s pattern and fills it in with his own ideas.','Mateo sigue el ejemplo de Jordan con sus propias ideas.')+talk(3,'“Name, Mateo. Interest, guitar. Detail, I’ve been teaching myself for six months.”','«Nombre, Mateo. Interés, la guitarra. Detalle, llevo seis meses aprendiendo por mi cuenta».'))+\n block('note',t('3 · Practice — Try, adjust and try again','3 · Práctica — Intenta, ajusta y vuelve a intentar'),t('Practice means doing the skill yourself and using what you notice to improve.','Practicar es intentar algo y usar lo que observas para mejorar.')+\n talk(3,'“Hi, I’m… um…”','«Hola, soy… eh…».')+\n t('He pauses. “What comes first? Just my name.” He starts again, one part at a time.','Hace una pausa. «¿Qué va primero? Solo mi nombre». Vuelve a empezar, una parte a la vez.')+\n talk(3,'“I’m Mateo. I enjoy playing guitar. I’ve been teaching myself for about six months.”','«Soy Mateo. Me gusta tocar la guitarra. Llevo unos seis meses aprendiendo por mi cuenta».'))+\n '<h2>'+t('What helped Mateo get past his first sentence?','¿Qué ayudó a Mateo a seguir después de la primera frase?')+'</h2><p>'+t('Match each action to one term. Use each term once, then check your matches.','Relaciona cada acción con un término. Usa cada término una vez y luego revisa tus respuestas.')+'</p>'+matches()+\n '<p>'+t('Mateo has a way to start. Next, watch how Maya listens. Then it will be his turn.','Mateo ya sabe cómo empezar. Ahora fíjate en cómo escucha Maya. Después le tocará a él.')+'</p>'\ncase 7:return photo(6,'Mateo and Maya sit face to face as they introduce themselves.','Mateo y Maya se presentan cara a cara.')+\n '<p>'+t('Mr. Bennett asks everyone to pair up. Mateo starts with the line he practiced.','El profesor Bennett les pide que formen parejas. Mateo empieza con la frase que ensayó.')+'</p>'+talk(3,'“I’m Mateo. I’ve been teaching myself guitar for about six months.”','«Soy Mateo. Llevo unos seis meses aprendiendo a tocar la guitarra por mi cuenta».')+\n talk(1,'“What made you want to learn?”','«¿Qué te animó a aprender?»')+\n talk(3,'“My older brother plays. I thought it’d be cool if we could play together.”','«Mi hermano mayor toca. Me gustaría que tocáramos juntos».')+\n talk(1,'“I’d love to hear that. I’m Maya. I’m really into photography.”','«Me encantaría escucharlos. Soy Maya. Me encanta la fotografía».')+\n '<div class=\"grid\">'+term('listen',6,t('Active listening','Escucha activa'),t('Paying attention and responding to what the other person says.','Prestar atención y responder a lo que dice la otra persona.'),t('Maya gives Mateo time to explain why he plays.','Maya le da tiempo a Mateo para explicar por qué toca.'))+term('follow',5,t('Follow-up question','Pregunta de seguimiento'),t('A question that builds on something you just heard.','Una pregunta que parte de algo que acabas de escuchar.'),t('Maya hears “guitar” and asks why he started.','Maya escucha «guitarra» y pregunta por qué empezó.'))+'</div>'+\n choice('followChoice',t('It’s Mateo’s turn to listen. Which question invites Maya to say more about her interest?','Ahora le toca escuchar a Mateo. ¿Qué pregunta invita a Maya a contar más sobre su interés?'),[t('“What class do you have next?”','«¿Qué clase tienes después?»'),t('“What do you like to photograph?”','«¿Qué te gusta fotografiar?»'),t('“Want to hear another guitar story?”','«¿Quieres escuchar otra historia de guitarra?»')],1,t('A question about photography picks up Maya’s idea and gives her the next turn.','Una pregunta sobre fotografía retoma la idea de Maya y le da el turno.'))+\n (s.followChoice!=null?talk(3,'“What do you like to photograph?”','«¿Qué te gusta fotografiar?»')+talk(1,'“My grandparents dancing in the kitchen. They always stop when they see the camera.”','«A mis abuelos cuando bailan en la cocina. Siempre dejan de bailar cuando ven la cámara».'):'')\ncase 8:return '<p class=\"intro\">'+t('Find someone in class you don’t know well. You each get a turn to speak and a turn to listen. Share only what feels comfortable.','Busca a alguien de la clase que no conozcas bien. Cada persona tendrá un turno para hablar y otro para escuchar. Comparte solo lo que quieras contar.')+'</p>'+\n field('plan',t('Plan your introduction','Prepara tu presentación'),t('Optional notes · “I’m ___. I enjoy ___. One detail about that is ___.”','Notas opcionales · «Soy ___. Me gusta ___. Un detalle que puedo contar es ___».'))+\n '<p>'+t('Try it quietly once. Aim for 15–30 seconds. No recording or timer needed.','Ensaya en voz baja una vez. Intenta hablar de 15 a 30 segundos. No hace falta grabar ni usar un cronómetro.')+'</p>'+\n block('info',t('Decide who is A and who is B. A goes first.','Decidan quién es A y quién es B. A empieza.'),t('Use any language you both understand.','Usen un idioma que ambos entiendan.')+'<ul><li>'+t('“Can you say that again, please?”','«¿Puedes repetirlo, por favor?»')+'</li><li>'+t('“What does ___ mean?”','«¿Qué significa ___?»')+'</li><li>'+t('“You mentioned ___. How did you get into that?”','«Mencionaste ___. ¿Cómo empezaste?»')+'</li></ul>')+\n block('box',t('First turn · A speaks, B listens','Primer turno · A habla y B escucha'),t('A shares a name, an interest and a detail. B lets A finish, then asks about that detail. A answers.','A comparte su nombre, un interés y un detalle. B espera a que A termine y pregunta por ese detalle. A responde.'))+\n block('note',t('Switch · B speaks, A listens','Cambio · B habla y A escucha'),t('B introduces themselves. A asks a question about something B said. Give B time to answer.','B se presenta. A pregunta sobre algo que dijo B y le da tiempo para responder.'))+\n\n fold(t('Need a different way to participate?','¿Necesitas otra forma de participar?'),t('Use a language you’re comfortable with, notes or your communication supports. If you need a partner, ask your teacher to pair you up, join a group of three or arrange an equivalent exchange.','Usa el idioma que prefieras, notas o tus apoyos de comunicación. Si necesitas pareja, pide ayuda al profesor para encontrar una, participar en un grupo de tres o hacer un intercambio equivalente.'))+\n '<h2>'+t('After both turns','Después de los dos turnos')+'</h2>'+field('asked',t('What follow-up question did you ask?','¿Qué pregunta de seguimiento hiciste?'),t('Type the question you actually asked in any language. Leave out names and private details. Your teacher will see this question with your reflection.','Escribe la pregunta que hiciste en cualquier idioma. Omite nombres y detalles privados. Tu profesor verá esta pregunta junto con tu reflexión.'))+[t('I introduced myself and shared a detail.','Me presenté y compartí un detalle.'),t('I listened to my partner.','Escuché a la otra persona.'),t('I asked a follow-up question.','Hice una pregunta de seguimiento.'),t('I learned something new about someone.','Aprendí algo nuevo sobre otra persona.')].map((v,i)=>'<label class=\"check\"><input type=\"checkbox\" data-check=\"c'+i+'\" '+(s['c'+i]?'checked':'')+'>'+v+'</label>').join('')+\n '<p class=\"small\" id=\"left\" aria-live=\"polite\"></p>'\ncase 9:return photo(7,'Imani and Jordan talk with new classmates in pairs.','Imani y Jordan conversan en parejas con nuevos compañeros.')+\n talk(3,'“I only planned to say I play guitar. Then Maya asked why, and I got to tell her about my brother.”','«Solo pensaba decir que toco la guitarra. Pero Maya me preguntó por qué y terminé contándole lo de mi hermano».')+\n question()+'<p>'+t('Think of one thing you learned about your partner. Leave out names and private details.','Piensa en algo que descubriste sobre la otra persona. No incluyas nombres ni detalles privados.')+'</p>'+\n field('r',t('How did speaking and listening help you get to know each other?','¿Cómo les ayudó hablar y escuchar a conocerse?'),t('Write one or two sentences in any language. Try “I shared ___ and my partner asked ___. Listening helped me learn ___, so we connected because ___.”','Escribe una o dos oraciones en cualquier idioma. Prueba con «Compartí ___ y la otra persona me preguntó ___. Al escuchar aprendí ___ y eso nos ayudó a conectar porque ___».'))+\n field('feel',t('How did you feel before and after?','¿Cómo te sentiste antes y después?'),t('Optional · For you to keep','Opcional · Solo para ti'))+\n field('goal',t('What skill would you like to improve this semester?','¿Qué habilidad te gustaría mejorar este semestre?'),t('Optional · For you to keep','Opcional · Solo para ti'))+\n '<h2>'+t('Quick Check','Comprobación rápida')+'</h2><p class=\"small\">'+t('Choose once for each question. Both answers count toward completion, whatever your score.','Elige una vez por pregunta. Ambas respuestas cuentan para completar la lección, sea cual sea tu puntaje.')+'</p>'+\n choice('a',t('1. Leila wants the city to fix a broken streetlight. Which is the best example of public speaking?','1. Leila quiere que la ciudad arregle un farol descompuesto. ¿Cuál es el mejor ejemplo de hablar en público?'),[t('She tells a neighbor about the light while they wait for the bus.','Le comenta el problema a un vecino mientras esperan el autobús.'),t('She asks neighbors at a community meeting to sign a repair request.','En una reunión vecinal, pide firmas para solicitar la reparación.'),t('She and three neighbors swap stories about walking home in the dark.','Ella y tres vecinos cuentan anécdotas sobre volver a casa a oscuras.')],1,t('Leila shares an organized message with a group for a reason: she wants people to act. Talking with one neighbor or swapping stories is conversation, even when several people join in.','Leila comunica un mensaje organizado a un grupo con un propósito: quiere que la gente actúe. Hablar con un vecino o contar anécdotas es conversar, aunque participen varias personas.'))+\n choice('b',t('2. Nadia is learning to lead tours at a museum. Which is the best example of imitation?','2. Nadia está aprendiendo a guiar visitas en un museo. ¿Cuál es el mejor ejemplo de imitación?'),[t('She hears a guide open with a question, then opens her own tour with a new question.','Oye a un guía empezar con una pregunta y luego empieza su propia visita con una pregunta distinta.'),t('A guide explains to her why opening with a question gets visitors interested.','Un guía le explica por qué empezar con una pregunta despierta el interés de los visitantes.'),t('She says her opening aloud twice and makes it shorter the second time.','Ensaya su introducción en voz alta dos veces y la segunda vez la hace más corta.')],0,t('Nadia borrows a technique she saw someone use and makes it her own. Learning from the guide’s explanation is instruction. Trying her opening again with a change is practice.','Nadia usa una técnica que observó en otra persona y la adapta a su manera. Aprender de la explicación del guía es instrucción. Volver a ensayar con un cambio es práctica.'))+\n '<div id=\"finishArea\"></div>'+block('info',t('Coming up · Nonverbal communication','A continuación · Comunicación no verbal'),t('What helped you know your partner was listening, even when they weren’t speaking? Next time we’ll explore messages we send without words.','¿Cómo supiste que la otra persona escuchaba, incluso cuando no hablaba? La próxima vez veremos los mensajes que enviamos sin palabras.'))\n}}\nfunction askedOK(){const v=(s.asked||'').trim();return /\\p{L}/u.test(v)&&!/__|\\.\\.\\.|…|^(?:asdf|qwerty|test|n\\/?a|none|ninguna)[?.!]*$/i.test(v)&&new Set(v.toLowerCase().match(/\\p{L}/gu)||[]).size>=2}\nfunction pending(){return [0,1,2,3].filter(i=>!s['c'+i]).length}\nfunction remaining(){\n if(step!==8)return;\n $('left').textContent=pending()?t('Check each item after you try it. Remaining: ','Marca cada punto después de intentarlo. Faltan: ')+pending():t('Both turns complete. Take a moment to reflect.','Ya terminaron los dos turnos. Ahora reflexiona.');\n if(!askedOK())$('left').textContent=t('Type your follow-up question, then check each completed action.','Escribe tu pregunta de seguimiento y marca cada acción completada.');\n $('next').disabled=!!pending()||!askedOK()\n}\nfunction submission(){return t('My follow-up question','Mi pregunta de seguimiento')+' — '+s.asked.trim()+'\\n\\n'+t('My reflection','Mi reflexión')+' — '+s.r.trim()}\nfunction finishArea(){\n const incomplete=(pending()||!askedOK())?t('Return to Card 8 to finish both turns.','Vuelve a la tarjeta 8 para terminar los dos turnos.'):s.a==null||s.b==null?t('Answer both Quick Check questions.','Responde las dos preguntas de la comprobación.'):!evidence(s.r||'')?t('Complete the first reflection with at least three different words or characters.','Completa la primera reflexión con al menos tres palabras o caracteres distintos.'):'';\n const done=s.done&&!incomplete;\n $('finishArea').innerHTML=done?'<section class=\"win\" id=\"win\" tabindex=\"-1\"><h2>'+t('✓ You made a connection','✓ Conociste a alguien')+'</h2><p>'+t('You introduced yourself and listened closely enough to ask another question.','Te presentaste y escuchaste con atención para hacer otra pregunta.')+'</p></section><label><b>'+t('Your Canvas code','Tu código de Canvas')+'</b><input type=\"text\" id=\"code\" readonly value=\"'+codeOf(s)+'\"></label><label><b>'+t('Your question and reflection','Tu pregunta y reflexión')+'</b><textarea id=\"copyText\" readonly>'+esc(submission())+'</textarea></label><div class=\"line\"><button class=\"primary\" data-copy=\"both\">'+t('Copy all for Canvas','Copiar todo para Canvas')+'</button><button data-copy=\"code\">'+t('Copy code','Copiar código')+'</button><button data-copy=\"r\">'+t('Copy question and reflection','Copiar pregunta y reflexión')+'</button></div><p id=\"copied\" role=\"status\"></p><p>'+t('In Canvas, open Modules → Speaking Lab → Assignment 1.1. Choose Start Assignment, paste your code, question and reflection into Text Entry and submit.','En Canvas, abre Módulos (Modules) → Speaking Lab → Tarea 1.1 (Assignment 1.1). Selecciona Iniciar tarea (Start Assignment), pega el código, la pregunta y la reflexión en Entrada de texto (Text Entry) y selecciona Entregar tarea (Submit Assignment).')+'</p><p><a target=\"_top\" href=\"index.html'+esc(location.search)+'#/concept/u1-respectful-audience\">'+t('Next lesson →','Siguiente lección →')+'</a></p><textarea hidden id=\"fallback\" aria-label=\"'+t('Copy manually','Copiar manualmente')+'\"></textarea>':\n '<p class=\"small\">'+t('Copy your code, follow-up question and first reflection into Canvas. Your other notes stay here.','Copia en Canvas tu código, tu pregunta de seguimiento y tu primera reflexión. Tus otras notas se quedan aquí.')+'</p><p id=\"notice\" role=\"status\">'+incomplete+'</p><button class=\"primary\" id=\"finish\" '+(incomplete?'disabled':'')+'>'+t('Get my Canvas code','Obtener mi código de Canvas')+'</button>'\n}\nfunction render(){\n $('home').href='index.html'+location.search+'#/m1beta';\n document.title='1.1 · '+t('Finding Your Voice','Encuentra tu voz')+' | Speak Up';document.documentElement.lang=es?'es':'en';document.body.classList.toggle('night',dark);\n $('lang').textContent=t('Español','English');$('mode').textContent=dark?t('☀ Light','☀ Claro'):t('◐ Dark','◐ Oscuro');\n $('overview').textContent=step===1?t('Module 1 · Speech','Módulo 1 · Oratoria'):t('← Lesson overview','← Inicio de la lección');$('overview').disabled=step===1;\n $('restart').textContent=t('Start over','Volver a empezar');$('home').textContent=t('← Back to course','← Volver al curso');\n $('progress').style.width=100*step/9+'%';\n $('app').innerHTML='<article><div class=\"k\">1.1 · '+t('Card ','Tarjeta ')+step+' / 9</div><h1 tabindex=\"-1\">'+t(...titles[step-1])+'</h1>'+content()+\n '<footer>'+(step>1?'<button id=\"back\">'+t('← Back','← Atrás')+'</button>':'<span></span>')+(step<9?'<button id=\"next\" class=\"primary\">'+(step===1?t('Let’s get started →','Empecemos →'):step===8?t('Reflect →','Reflexionar →'):t('Continue →','Continuar →'))+'</button>':'')+'</footer></article>';\n if(step===1){\n  let info=document.createElement('details');\n  info.innerHTML='<summary>'+t('Course essentials','Información del curso')+'</summary><p>'+t('This lesson draws on Matt McGarrity’s approach to learning through instruction, imitation and practice.','Esta lección se basa en el enfoque de Matt McGarrity sobre la instrucción, la imitación y la práctica.')+'</p><a target=\"_blank\" rel=\"noopener\" href=\"https://courses.lumenlearning.com/publicspeakingprinciples/chapter/another-option-for-week-one-this-chapter-is-cc-by-matt-mcgarrity-senior-lecturer-university-of-washington/\">Welcome to Public Speaking · Lumen Learning ↗</a><p>'+t('Kansas speaking and listening standards · SL.9–10.1 and SL.11–12.1 · Take turns and respond to others in discussion.','Estándares de expresión oral y escucha de Kansas · SL.9–10.1 y SL.11–12.1 · Respetar los turnos y responder a otras personas en una conversación.')+'</p>';\n  document.querySelector('article footer').before(info)\n }\n if(step===6&&s.checkedMatch)showMatches();if(step===8)remaining();\n if(step===9)finishArea();\n save();report()\n}\nfunction move(n){step=n;render();document.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0)}\nfunction refresh(){let top=window.scrollY;render();window.scrollTo(0,top)}\n$('app').addEventListener('change',e=>{if(e.target.dataset.match==null)return;s['match'+e.target.dataset.match]=e.target.value;s.checkedMatch=false;$('matchResult').replaceChildren();save()});\n$('app').addEventListener('input',e=>{\n let el=e.target,k=el.dataset.key;\n if(k){s[k]=el.value;if(k==='asked'){s.done=false;remaining();report()}if(k==='r'){s.done=false;finishArea();report()}save()}\n if(el.dataset.check){s[el.dataset.check]=el.checked;if(!el.checked)s.done=false;save();remaining();report()}\n});\n$('app').addEventListener('click',async e=>{\n const el=e.target.closest('button');if(!el)return;\n if(el.id==='checkMatch'){s.checkedMatch=true;save();showMatches();$('matchResult').scrollIntoView({block:'nearest'});return}\n if(el.id==='next'&&step<9&&!(step===8&&(pending()||!askedOK())))return move(step+1);\n if(el.id==='back')return move(step-1);\n if(el.id==='finish'&&!el.disabled){s.done=true;save();finishArea();report();$('win').focus();return}\n const {choice:k,n,flip,copy}=el.dataset;\n if(k){s[k]=Number(n);refresh();let f=$('feedback'+k);if(f){f.focus({preventScroll:true});let r=f.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)f.scrollIntoView({block:'nearest'})}return}\n if(flip){if(flipped.has(flip))flipped.delete(flip);else flipped.add(flip);refresh();document.querySelector('[data-flip=\"'+flip+'\"]').focus({preventScroll:true});return}\n if(copy){const value=copy==='code'?codeOf(s):copy==='r'?submission():codeOf(s)+'\\n\\n'+submission();\n try{await navigator.clipboard.writeText(value);$('copied').textContent=t('Copied. Paste into Canvas.','Copiado. Pégalo en Canvas.')}catch{const box=$('fallback');box.hidden=false;box.value=value;box.focus();box.select();$('copied').textContent=t('Select Copy on your device.','Selecciona Copiar en tu dispositivo.')}}\n});\n$('overview').onclick=()=>move(1);$('lang').onclick=()=>{es=!es;refresh()};$('mode').onclick=()=>{dark=!dark;refresh()};\n$('restart').onclick=()=>{if(confirm(t('Clear your answers and start this lesson again on this device?','¿Borrar tus respuestas y volver a empezar esta lección en este dispositivo?'))){s={version:2};flipped.clear();move(1)}};\nfunction report(){if(location.protocol==='file:')return;\n let prior=false;try{prior=JSON.parse(localStorage.getItem('slpreview:voice11PreviewV4')||'{}')?.S?.[0]}catch{}\n const data={wyVoice:1,step:Math.max(0,step-2),done:!!s.done,score:s.done?[[s.a===1,false],[s.b===0,false]]:null,top:report.last!==step,height:Math.ceil(document.body.getBoundingClientRect().height)+12};\n try{const old=JSON.parse(localStorage.getItem('slpreview:voice11-connections-v1')||'{}');if(old?.done)prior=old}catch{}\n if(prior?.done&&!data.done){data.done=true;data.score=[[prior.a===1,false],[prior.b===0,false]]} report.last=step;\n if(parent!==window){parent.postMessage(data,location.origin)}\n else try{localStorage.setItem('slpreview:voice-v2:u1-classroom-orientation',JSON.stringify({done:data.done,step:data.step,viewed:true,finished:data.done,score:data.score}))}catch{}\n\n}\nif(window.ResizeObserver)new ResizeObserver(report).observe(document.body);\nrender();\n</script></body></html>\n";
    writeFileSync(introPage,html.replace('</body>',()=>'<script>('+listen.toString()+')()</script></body>'));
    for(const name of ['learn.js','learn-guided.js']){
      const file=join(site,'js',name);if(!existsSync(file))continue;
      let src=readFileSync(file,'utf8').replace("vn===1?'voice11PreviewV4'","vn===1?'voice11-connections-v2'").replace("const work=vn?raw79.S?.[raw79.u]:raw79;","const work=vn===1?raw79:vn?raw79.S?.[raw79.u]:raw79;");
      writeFileSync(file,src);
    }
  }

  if(existsSync(join(site,'data/lessons.json'))&&existsSync(join(site,'data/learn/objective-checks.json'))){
    const obj={"learn": {"en": "I can explain what public speaking is and how people develop their communication skills.", "es": "Puedo explicar qué es hablar en público y cómo se desarrollan las habilidades de comunicación."}, "lang": {"en": "I can introduce myself to someone new and share a specific detail about myself.", "es": "Puedo presentarme a alguien nuevo y compartir un detalle concreto sobre mí."}, "success": {"en": ["I shared a specific detail.", "I listened and asked about something I heard.", "I explained how our exchange helped us connect."], "es": ["Compartí un detalle concreto.", "Escuché e hice una pregunta sobre lo que oí.", "Expliqué cómo nos ayudó a conectar la conversación."]}};
    const dayPath=join(site,'data/lessons.json'),checkPath=join(site,'data/learn/objective-checks.json');
    const days=JSON.parse(readFileSync(dayPath,'utf8')),checks=JSON.parse(readFileSync(checkPath,'utf8'));
    const day=days.days.w01d1,entry=checks.days.w01d1;
    Object.assign(day,obj);
    function norm(s) { return String(s == null ? "" : s).normalize("NFC").replace(/\s+/g, " ").trim(); }
  /** Script revision: FNV-1a (32-bit) of the normalized text, 8 hex digits. Same in Node and every browser. */
  function rev(s) {
    var x = 0x811c9dc5, b = unescape(encodeURIComponent(norm(s)));
    for (var i = 0; i < b.length; i++) { x ^= b.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
    return ("0000000" + x.toString(16)).slice(-8);
  }

    entry.objectivesRev=rev([day.learn.en,day.lang.en,day.col?.en].filter(Boolean).join('\n'));
    // The introduction owns the Day 1 check. Keep unrelated lesson checks.
    entry.checks=entry.checks.filter(c=>c.id!=='goal' && c.id!=='orient');
    const lessonPath=join(site,'data/learn/u1-classroom-orientation.json');
    const lesson=JSON.parse(readFileSync(lessonPath,'utf8'));
    Object.assign(lesson.objectives,obj);
    lesson.minutes={...lesson.minutes,hs:25,col:25};
    writeFileSync(lessonPath,JSON.stringify(lesson));
    for(const name of ['learn.js','learn-guided.js']){
      const file=join(site,'js',name);
      if(!existsSync(file))continue;
      const src=readFileSync(file,'utf8');
      writeFileSync(file,src.replace('if (dayList.length < 1 || dayList.length > 2)', 'if ((k !== "w01d1" && dayList.length < 1) || dayList.length > 2)'));
    }
    const audioPath=join(site,'data/narration.json');
    if(existsSync(audioPath)){
      const audio=JSON.parse(readFileSync(audioPath,'utf8'));
      for(const key of Object.keys(audio.items))if(/^objcheck:w01d1:(goal|orient)(:|$)/.test(key))delete audio.items[key];
      // Exclude only the retired checks' recordings from this staged preview.
      for(const id of ['goal','orient'])for(const lang of ['en','es']){
        rmSync(join(site,'media/narration/objcheck/w01d1',id+'.'+lang+'.mp3'),{force:true});
      }
      writeFileSync(audioPath,JSON.stringify(audio));
    }
    writeFileSync(dayPath,JSON.stringify(days));writeFileSync(checkPath,JSON.stringify(checks));
  }
  // HS preview only. Keep the college and archived lesson content intact.
  if(existsSync(join(site,'lesson12.html')) && existsSync(join(site,'js/lesson79.js'))){
    const template=readFileSync(new URL('./benefits181.html',import.meta.url),'utf8');
    writeFileSync(join(site,'lesson12.html'),template.replace('</body>',()=>'<script>('+listen.toString()+')()</script></body>'));
    writeFileSync(join(site,'media/learn-studio/benefits181.webp'),readFileSync(new URL('./banner181.webp',import.meta.url)));
    for (const name of readdirSync(join(site,'js')).filter(n=>/^(learn(-guided)?|beta(-[a-f0-9]+)?)\.js$/.test(n))){
      const file=join(site,'js',name);
      let script=readFileSync(file,'utf8')
        .replaceAll('Same Words, Different Meanings','Why Public Speaking Matters')
        .replaceAll('Mismas palabras, distintos significados','¿Para qué sirve hablar en público?')
        .replace('I can explain how a nonverbal clue can change what the same words seem to mean.','I can explain the personal, professional and public benefits of public speaking.')
        .replace('Puedo explicar cómo una pista no verbal puede cambiar el significado que les damos a las mismas palabras.','Puedo explicar los beneficios personales, profesionales y comunitarios de hablar en público.')
        .replace("'wySeven12v1'","'benefits12-v1'")
        .replace('const work=vn===1?raw79:vn?raw79.S?.[raw79.u]:raw79;','const work=raw79;')
        .replace("f.src=(num===1?", "if(num===2)q.set('v','181');f.src=(num===1?");
      writeFileSync(file,script);
    }
  }
  return { pages, result: check(site, { preview: true }) };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const a = process.argv.slice(2), opt = k => a.includes(k) ? a[a.indexOf(k) + 1] : null, site = a[0];
  if (!site || site.startsWith("--")) { console.error("usage: node tools/preview/prepare-preview.mjs SITE_DIR --tag preview-u1-rcN --commit SHA [--date YYYY-MM-DD]"); process.exit(2); }
  const { pages, result } = prepare(site, { tag: opt("--tag"), commit: opt("--commit"), date: opt("--date") });
  console.log(`preview prepared: ${opt("--tag")} (${opt("--commit").slice(0, 7)}); noindex added to ${pages} page(s)`);
  console.log(`prepublish check: ${result.files} files, ${(result.bytes / 1048576).toFixed(1)} MB`);
  if (result.fails.length) { console.error("FAILED (nothing should be published):\n  " + result.fails.join("\n  ")); process.exit(1); }
  console.log("prepublish check: passed");
}

export function reviseVoice(html,art){
 function change(from,to){
   const result=html.replace(from,()=>to);
   if(result===html)throw Error('Missing 1.1 anchor '+from);
   html=result;
 }
 function tools175(){
   const para=(a,b)=>'<p class="guide175">'+t(a,b)+'</p>';
   const field=(key,label,hint)=>'<label class="field175"><b>'+label+'</b><small>'+hint+'</small><textarea rows="3" id="'+key+'" oninput="S[u].'+key+'=this.value;save()"></textarea></label>';
   const moves=[
     t('Jordan turns a complaint into a request. What would you ask someone to change?','Jordan convierte una queja en una petición. ¿Qué cambio pedirías?'),
     t('Maya starts with one moment. What moment could you describe?','Maya empieza con un momento. ¿Qué momento podrías describir?'),
     t('Imani invites people to help. What could your listeners do?','Imani invita a los demás a ayudar. ¿Qué podría hacer tu público?'),
     t('Mateo plans his first line. What words could help you start?','Mateo planea su primera frase. ¿Con qué palabras podrías empezar?')
   ];
   const selected=()=>[...new Set(S[u].who||[])].map(i=>moves[i-45]).filter(Boolean).map(v=>'<p>'+v+'</p>').join('');
   function practice175(s){
     return spot(0,t('Mateo needs a ride after practice. I’ll help him make a case to the transportation team.','Mateo necesita transporte después del entrenamiento. Voy a ayudarlo a explicar su petición al equipo de transporte.'))+
       fold(t('Read how Jordan would open the talk','Lee cómo empezaría Jordan'),t('“Practice ends ten minutes after the last bus leaves. Some of us have to leave early. Could we try a later bus on Tuesdays and count how many students ride?”','«El entrenamiento termina diez minutos después de que sale el último autobús. Algunos tenemos que irnos antes. ¿Podríamos probar un autobús más tarde los martes y contar cuántos estudiantes lo usan?»'))+
       para('Choose the bus problem or an issue you care about. Picture someone who can help. Explain what happens, why it matters to them and what you want them to do. A specific request gives your listener a way to help.','Elige el problema del autobús u otro tema que te importe. Piensa en alguien que pueda ayudar. Explica qué pasa, por qué le importa y qué le pides que haga. Una petición concreta le da una forma de ayudar.')+
       (s.topic!=null&&s.topic<5?'<p><b>'+t('Your starting point · ','Tu punto de partida · ')+L[13+Number(es)].replace(/^\/ /,'').split(' • ')[s.topic]+'</b></p>':'')+
       (selected()?fold(t('Revisit your speaker choices','Repasa tus elecciones'),selected()):'')+
       field('plan175',t('Plan your opening','Prepara tu inicio'),t('Notes are optional. Try “I’m asking ___ to ___ because ___.”','Las notas son opcionales. Prueba con «Le pido a ___ que ___ porque ___».'))+
       '<p>'+t('Try it aloud on your own, with a partner or using your approved alternative. One sentence is enough. Then change one word or detail to make your request clearer.','Ensaya a solas, en pareja o con tu alternativa aprobada. Basta con una frase. Después cambia una palabra o un detalle para aclarar tu petición.')+'</p>'+
       '<div class="clock175"><b>'+t('Optional timer · No recording','Cronómetro opcional · Sin grabación')+'</b><div><output aria-live="off" id="clock">'+sec+' s</output><button id="play" onclick="timer()">'+(tick?t('Pause','Pausa'):sec===0?t('Try again','Otra vez'):sec===60?t('Start','Iniciar'):t('Resume','Reanudar'))+'</button>'+btn(t('Reset','Reiniciar'),'clearInterval(tick);tick=null;sec=60;render()')+'</div><span role="status" id="time175">'+(sec===0?t('Time’s up. Confirm your practice below.','Se acabó el tiempo. Confirma tu práctica abajo.'):'')+'</span></div>'+
       '<div class="finish175">'+btn(t('I practiced · Continue →','Ya practiqué · Continuar →'),'S[u].spoke=true;go(6)','on')+'</div>';
   }
 }
 const helpers=tools175.toString();
 change('function render(){',helpers.slice(helpers.indexOf('{')+1,helpers.lastIndexOf('}'))+'\nfunction render(){');
 change(/function go\(p\)\{if\(p===6[^\n]*?S\[u\]\.p=p;/,'function go(p){S[u].p=p;');
 change(/function timer\(\)\{[^\n]+/, `function timer(){
    const play=document.getElementById('play'),clock=document.getElementById('clock');
    if(tick){clearInterval(tick);tick=null;play.textContent=t('Resume','Reanudar');return}
    if(!sec)sec=60;
    clock.textContent=sec+' s';
    document.getElementById('time175').textContent='';
    play.textContent=t('Pause','Pausa');
    tick=setInterval(()=>{
      document.getElementById('clock').textContent=--sec+' s';
      if(sec===0){clearInterval(tick);tick=null;
        document.getElementById('play').textContent=t('Try again','Otra vez');
        document.getElementById('time175').textContent=t('Time’s up. Confirm your practice below.','Se acabó el tiempo. Confirma tu práctica abajo.');
      }
    },1000)
 }`);
 change('S=[{p:0},{p:0}];u=0;won=0;', 'clearInterval(tick);tick=null;sec=60;S=[{p:0},{p:0}];u=0;won=0;');
 change("+spot(3,t('“In an interview", `+'</small><figure class="photo175"><img alt="'+t('Mateo explains how he solved a problem at his first job interview.','Mateo explica cómo resolvió un problema en su primera entrevista de trabajo.')+'" src="data:image/webp;base64,${art}"><figcaption>'+t('Mateo’s first job interview','La primera entrevista de trabajo de Mateo')+'</figcaption></figure>'+spot(3,t('“In an interview`);
 change(/Inténtalo en una frase.’?['"]\)\);break;/,`Inténtalo en una frase.'))+field('interview175',t('Your one-sentence answer','Tu respuesta en una frase'),t('Think of school, home or a team. “When ___ happened, I ___, so ___.”','Piensa en la escuela, tu casa o un equipo. «Cuando pasó ___, hice ___ y así ___».'))+para('The interviewer wants to know how you solve problems. When you speak to a group, you also choose details that matter to your listeners.','Quien te entrevista quiere saber cómo resuelves problemas. Cuando hablas ante un grupo también eliges los detalles que le importan a tu público.');break;`);
 change("case 2:x='<small>'+l(43)+'</small><p>'+l(50)+'</p>'+grid",`case 2:x=para('In the interview, you used a personal example. What feels natural when you speak to a group? Pick a speaker you relate to and try one of their ideas in your own talk.','En la entrevista usaste un ejemplo personal. ¿Qué te resulta natural al hablar ante un grupo? Elige a alguien con quien te identifiques y prueba una de sus ideas en tu discurso.')+grid`);
 change("x=spot(2,t('Imani wants",`x=para('You explored ways to start. Now listen for what the speaker wants people to do. Compare a request to classmates with one to world leaders.','Ya exploraste cómo empezar. Ahora fíjate en lo que cada oradora pide a su público. Compara una petición a la clase con otra a líderes mundiales.')+spot(2,t('Imani wants`);
 change("+quiz('transfer161',",`+box('<b>'+t('Revise your first try','Revisa tu primer intento')+'</b>'+para('To revise is to change your words so your listener understands you better. First try — “The park is a mess.” What could you change so someone knows how to help?','Revisar es cambiar tus palabras para que el público te entienda mejor. Primer intento — «El parque está hecho un desastre». ¿Qué cambiarías para que alguien sepa cómo ayudar?'))+quiz('transfer161',`);
 change('Classmates could bring a friend. Governments could change education policy. Each request fits the audience.','The manager can add bins. The other versions describe the park but leave the next step unclear.');
 change('La clase podía invitar a un amigo. Los gobiernos podían cambiar la política educativa. Cada petición se adapta a su público.','El encargado puede poner botes. Las otras versiones describen el parque sin aclarar el siguiente paso.');
 change(/case 4:x=terms[^\n]+?;break;/,`case 4:x=para('Back to Mateo’s bus problem. Imani thought about who could help. Use these three cards to plan what Mateo should say, who should hear it and what he wants to happen.','Volvamos al problema del autobús de Mateo. Imani pensó en quién podía ayudar. Usa estas tres tarjetas para planear qué diría Mateo, a quién se dirigiría y qué quiere lograr.')+terms(67,3)+quiz('opening175',t('Which opening helps the transportation team understand why students miss the bus?','¿Qué inicio ayuda al equipo de transporte a entender por qué los estudiantes pierden el autobús?'),[t('Twelve teammates take the bus on Tuesday afternoons.','Doce integrantes del equipo toman el autobús los martes por la tarde.'),t('Our last bus leaves at four, but practice ends at four fifteen.','El último autobús sale a las cuatro, pero el entrenamiento termina a las cuatro y cuarto.'),t('Our team would like to discuss a change to the bus route.','Nuestro equipo quiere hablar de un cambio de ruta.')],1,t('The two times show the conflict. A count tells us how many people ride. A request to meet tells us the topic.','Las dos horas muestran el conflicto. La cifra indica cuántas personas viajan. La petición de hablar indica el tema.'));break;`);
 change('s.opening161==null','s.opening175==null');
 change(/case 5:x=spot[^\n]+?;break;/,'case 5:x=practice175(s);break;');
 change("app.innerHTML='<small>'",`if(m===2&&selected())x+=box(selected());if(m===6)x=para('The district agreed to try the bus. Now the decision has changed. Think about who needs to act next.','El distrito aceptó probar el autobús. Ahora hay otra decisión que tomar. Piensa en quién debe actuar.')+x;app.innerHTML='<small>'`);
 change("+(p===7?(s.done?", "+(p===5?'':p===7?(s.done?");
 change("if(m===3)document.getElementById('action')",`for(const key of ['interview175','plan175']){const input=document.getElementById(key);if(input)input.value=s[key]||''}if(m===3)document.getElementById('action')`);
 change('</style>',`.photo175{margin:22px 0 12px}.photo175 img{width:100%;height:auto;display:block;border-radius:16px}.photo175 figcaption{font-size:.88rem;margin-top:6px;font-weight:650}.guide175{line-height:1.55}.field175,.clock175{display:block;border:1px solid #9684ce80;border-radius:16px;padding:16px;margin:16px 0;background:#8872dd0d}.field175 small{display:block;margin:5px 0 9px;color:inherit}.field175 textarea{display:block;width:100%;font:inherit;box-sizing:border-box;resize:vertical}.clock175>div{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}.clock175 output{min-width:4ch}.finish175 button{display:block;width:100%;padding:15px;white-space:normal}.finish175{scroll-margin-bottom:80px;padding:6px 0 8px}body #app footer{padding-bottom:calc(20px + env(safe-area-inset-bottom))}</style>`);
 return html;
}

function interviewArt(){return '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'}

// Open with a natural student exchange. Keep objectives on the introduction only.
function introduceVoice(site,layout){
  const page=join(site,'finding-your-voice.html');
  if(!existsSync(page))return;
  const art=['media/learn-studio/after-practice-176.webp',
    'Mateo and Maya talk outside school as a yellow school bus pulls away.',
    'Mateo y Maya conversan afuera de la escuela mientras se aleja un autobús escolar amarillo.'];
  if(!existsSync(join(site,art[0])))throw Error('Missing after-practice scene');
  const pathway=readFileSync(layout,'utf8');
  const revised=pathway.replace(/"1\.1":\["media\/learn-studio\/mateo-later-bus\.webp"[^\n]+?\]/,()=>'"1.1":'+JSON.stringify(art));
  if(revised===pathway)throw Error('Missing 1.1 opening scene');
  writeFileSync(layout,revised);
  const lines=[
    ['Mateo','I had to leave practice early again yesterday. If I miss the last bus, I don’t have a ride home.','Ayer tuve que irme temprano del entrenamiento otra vez. Si pierdo el último autobús, no tengo cómo volver a casa.'],
    ['Maya','You know how many people have that same problem?','¿Sabes a cuánta gente le pasa lo mismo?'],
    ['Mateo','Probably a lot. But what am I supposed to do about it?','Seguro que a mucha. Pero ¿qué se supone que haga yo?'],
    ['Maya','Maybe we should say something.','Tal vez deberíamos decir algo.']
  ];
  const exchange=lang=>{
    const rows=lines.map(row=>'<div><img width="54" height="54" src="media/conversations/portraits/'+row[0].toLowerCase()+'.webp" alt=""><p><strong>'+row[0]+'</strong>'+row[lang]+'</p></div>').join('');
    const question=lang===1?'What if something as simple as speaking up could change your everyday life?':'¿Y si algo tan sencillo como decir lo que piensas pudiera cambiar tu día a día?';
    return JSON.stringify('<div data-notr class="exchange77" data-opening="1.1">'+rows+'<p style="margin:0;padding:12px 0 0;border-top:1px solid #9385b966;line-height:1.45"><b>'+question+'</b></p></div>');
  };
  const original=readFileSync(page,'utf8').replace('+targets79()+x', '+x');
  const start=original.indexOf('+t("<div data-notr class=',original.indexOf('case 0:x='));
  const end=original.indexOf('+goals(16)',start);
  if(start<0||end<start||!original.slice(start,end).includes('If I had the mic'))throw Error('Missing 1.1 dialogue');
  writeFileSync(page,original.slice(0,start)+'+t('+exchange(1)+','+exchange(2)+')'+original.slice(end));
}
