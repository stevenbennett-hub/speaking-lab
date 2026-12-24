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
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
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
  if (existsSync(layout) && existsSync(guided)) { applyQuality(site); if(existsSync(join(site,"js/lesson79.js"))){ready(site);v160(site);} }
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
