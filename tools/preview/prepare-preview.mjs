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
 nav.append(read,stop);document.body.append(nav);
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
 for(const [k,label] of [['round1',t('I tried my introduction or approved alternative.','Ensayé mi presentación o mi alternativa aprobada.')],['change',t('Which cue did you change?','¿Qué pista cambiaste?')],['round2',t('I tried again with my revised card.','Volví a ensayar con la tarjeta revisada.')]]){
 const l=document.createElement('label'),input=document.createElement('input');l.style.display='block';l.style.margin='12px';panel.append(l);l.append(label,' ',input);
 if(k==='change'){input.maxLength=160;input.value=s[k]||''}else{input.type='checkbox';input.checked=!!s[k]}
 input.oninput=()=>{s[k]=k==='change'?input.value:input.checked;save();sync()};
 }
 const confirm=card.querySelector('.practice79 button');panel.before(document.createElement('hr'));panel.after(confirm.parentNode);
 function sync(){confirm.disabled=!s.code&&!s.tried&&!(s.round1&&s.round2&&/\p{L}/u.test(s.change||''))}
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
 s=s.replace('I can give a short pitch from keywords and ask a listener to repeat my main idea.',speak.en).replace(/Puedo presentar una propuesta [^"]+/,speak.es).replace('I fit my whole pitch on one card.','I fit my whole introduction on one card.');
 return s;
 });
 const bank=[
 [
  [
   [
    "A classmate squints at your map as you point. What feedback can you use immediately?",
    "Un compañero entrecierra los ojos al ver tu mapa. ¿Qué respuesta puedes usar de inmediato?"
   ],
   [
    [
     "The route you marked",
     "The change in their expression",
     "The angle of the projector"
    ],
    [
     "La ruta que marcaste",
     "El cambio de expresión",
     "El ángulo del proyector"
    ]
   ],
   1,
   [
    "A listener can signal confusion while you speak.",
    "Una persona puede indicar confusión mientras hablas."
   ]
  ],
  [
   [
    "Both partners say “meet at the gym” but wait at different doors. What should they compare?",
    "Ambos dicen «en el gimnasio» y esperan en puertas distintas. ¿Qué deben comparar?"
   ],
   [
    [
     "Which entrance each pictured",
     "Which partner spoke first",
     "Which message arrived last"
    ],
    [
     "La entrada que imaginó cada uno",
     "Quién habló primero",
     "Qué mensaje llegó al final"
    ]
   ],
   0,
   [
    "The same words led to different mental images.",
    "Las mismas palabras crearon imágenes distintas."
   ]
  ]
 ],
 [
  [
   [
    "Two drawings disagree after “put the star on the left.” What should you ask first?",
    "Dos dibujos difieren después de «pon la estrella a la izquierda». ¿Qué preguntas primero?"
   ],
   [
    [
     "Did you draw the star first?",
     "How large is your star?",
     "Whose left did you use?"
    ],
    [
     "¿Dibujaste la estrella primero?",
     "¿De qué tamaño es la estrella?",
     "¿La izquierda de quién usaste?"
    ]
   ],
   2,
   [
    "Check the reference point before changing the directions.",
    "Aclara el punto de referencia antes de cambiar las instrucciones."
   ]
  ],
  [
   [
    "Your partner correctly repeats the words but draws the wrong shape. What gives useful feedback?",
    "Tu compañero repite bien las palabras pero dibuja otra figura. ¿Qué te ayuda a entender el problema?"
   ],
   [
    [
     "Have them describe their drawing",
     "Have them repeat the words slowly",
     "Have them rate your volume"
    ],
    [
     "Pídele que describa su dibujo",
     "Pídele que repita las palabras despacio",
     "Pídele que evalúe tu volumen"
    ]
   ],
   0,
   [
    "The drawing reveals how the words were interpreted.",
    "El dibujo revela cómo interpretó las palabras."
   ]
  ]
 ],
 [
  [
   [
    "You know the content but rush your opening. What should you rehearse next?",
    "Dominas el tema pero aceleras al empezar. ¿Qué ensayas ahora?"
   ],
   [
    [
     "The closing with a timer",
     "The first line with a planned pause",
     "The middle with shorter notes"
    ],
    [
     "El cierre con cronómetro",
     "La primera frase con una pausa",
     "El desarrollo con notas breves"
    ]
   ],
   1,
   [
    "Practice the moment where the pace changes.",
    "Practica el momento en que cambia el ritmo."
   ]
  ],
  [
   [
    "You can speak alone but freeze in front of a group. What is the smallest step toward an audience?",
    "Puedes hablar a solas pero te bloqueas en grupo. ¿Cuál es el paso más pequeño hacia un público?"
   ],
   [
    [
     "Read the entire script silently",
     "Record another solo practice",
     "Try one line with a trusted listener"
    ],
    [
     "Leer todo en silencio",
     "Grabar otro ensayo a solas",
     "Decir una frase a alguien de confianza"
    ]
   ],
   2,
   [
    "Add one listener while keeping the task short.",
    "Agrega un oyente y mantén breve la tarea."
   ]
  ]
 ],
 [
  [
   [
    "Listeners remember the room but miss the new start time. Which change targets that detail?",
    "Recuerdan el salón pero olvidan la nueva hora. ¿Qué cambio destaca ese dato?"
   ],
   [
    [
     "Pause before the time",
     "Gesture toward the room",
     "Raise your volume throughout"
    ],
    [
     "Haz una pausa antes de la hora",
     "Señala el salón",
     "Sube el volumen durante todo el anuncio"
    ]
   ],
   0,
   [
    "A pause draws attention to the next words.",
    "Una pausa destaca las palabras siguientes."
   ]
  ],
  [
   [
    "You want to know whether a gesture helped. What should stay the same in both tries?",
    "Quieres saber si ayudó un gesto. ¿Qué debes mantener igual en ambos intentos?"
   ],
   [
    [
     "The size of the gesture",
     "The words and emphasis",
     "The direction of your hands"
    ],
    [
     "El tamaño del gesto",
     "Las palabras y el énfasis",
     "La dirección de las manos"
    ]
   ],
   1,
   [
    "Keep vocal delivery steady to compare gestures.",
    "Mantén la misma voz para comparar gestos."
   ]
  ]
 ],
 [
  [
   [
    "The back row hears each word but cannot tell when the story gets exciting. Which skill should you target?",
    "La última fila oye todo pero no percibe la emoción. ¿Qué destreza conviene practicar?"
   ],
   [
    [
     "Voice",
     "Eye contact",
     "Life"
    ],
    [
     "Voz",
     "Contacto visual",
     "Expresividad"
    ]
   ],
   2,
   [
    "Life adds expression when volume is already sufficient.",
    "La expresividad transmite emoción cuando ya te oyen."
   ]
  ],
  [
   [
    "You look up often but lose listeners between points. Which change tests speed?",
    "Miras al público pero se pierde entre ideas. ¿Qué cambio pone a prueba el ritmo?"
   ],
   [
    [
     "Leave a beat between ideas",
     "Look at a different section",
     "Use one gesture per idea"
    ],
    [
     "Deja una pausa entre ideas",
     "Mira otra sección",
     "Usa un gesto por idea"
    ]
   ],
   0,
   [
    "The beat gives listeners processing time.",
    "La pausa da tiempo para procesar."
   ]
  ]
 ],
 [
  [
   [
    "You paraphrase the bike club’s survey. What should the audience hear?",
    "Parafraseas una encuesta del club de ciclismo. ¿Qué debe oír el público?"
   ],
   [
    [
     "Who ran the survey and when",
     "How long you edited the slide",
     "Which app drew the chart"
    ],
    [
     "Quién hizo la encuesta y cuándo",
     "Cuánto tardaste en editar",
     "Qué aplicación dibujó la gráfica"
    ]
   ],
   0,
   [
    "A paraphrase still depends on the source.",
    "Una paráfrasis también depende de la fuente."
   ]
  ],
  [
   [
    "A writing tool offers a new personal story. What preserves authorship under class rules?",
    "Una herramienta propone una anécdota. ¿Qué respeta la autoría según las reglas de clase?"
   ],
   [
    [
     "Adapt its story and mention the tool",
     "Use your own memory and check spelling",
     "Translate its story and change the names"
    ],
    [
     "Adaptarla y mencionar la herramienta",
     "Usar tu recuerdo y revisar la ortografía",
     "Traducirla y cambiar los nombres"
    ]
   ],
   1,
   [
    "Proofreading your own story keeps the thinking yours.",
    "Revisar tu propio texto conserva tus ideas."
   ]
  ]
 ],
 [
  [
   [
    "A guitar, whisk and ball each remind you of a failed first attempt. Which opening connects the stories?",
    "Una guitarra, un batidor y un balón te recuerdan intentos fallidos. ¿Qué inicio conecta las historias?"
   ],
   [
    [
     "Here are three hobbies I enjoy.",
     "Which of these objects costs the most?",
     "Each of these taught me to try again."
    ],
    [
     "Estos son tres pasatiempos que disfruto.",
     "¿Cuál cuesta más?",
     "Cada uno me enseñó a volver a intentar."
    ]
   ],
   2,
   [
    "A central idea tells us why the examples belong together.",
    "La idea central explica qué une los ejemplos."
   ]
  ],
  [
   [
    "You forgot why the whisk mattered. Which cue helps you recover the story without reading a script?",
    "Olvidaste por qué importaba el batidor. ¿Qué pista te ayuda a recordar la historia sin leer un guion?"
   ],
   [
    [
     "Whisk · pancakes · mix less",
     "Kitchen · ball · music",
     "Opening · details · closing"
    ],
    [
     "Batidor · panqueques · batir menos",
     "Cocina · balón · música",
     "Inicio · detalles · cierre"
    ]
   ],
   0,
   [
    "The cue connects the item to an event and lesson.",
    "La pista une el objeto con un evento y una lección."
   ]
  ]
 ]
];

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
 ['Hook, three clear parts (where from, interest, goal), memorable ending','Hook, three connected locker stories, memorable ending','Inicio atractivo, tres historias conectadas y un cierre memorable'],
 ['Object shown and clearly explained; it reveals something real about you','Slide with 10+ items. Three stories explain what the items mean to you.','Diapositiva con 10 objetos o más. Tres historias explican su significado.'],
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
 s=swap(s,"case 6:let i=95;", "case 6:x=quiz('a',t('Your team needs a later bus every week. Who can approve a schedule change?','Tu equipo necesita un autobús más tarde cada semana. ¿Quién puede aprobar el cambio?'),[t('The team captain','El capitán'),t('The transportation coordinator','La persona que coordina el transporte'),t('The student council president','Quien preside el consejo estudiantil')],1,t('Choose the person who manages routes.','Elige a quien gestiona las rutas.'))+quiz('b',t('What would help that listener decide?','¿Qué ayudaría a esa persona a decidir?'),[t('How many riders need which days','Cuántas personas necesitan cada día'),t('How long the team has practiced','Cuánto tiempo lleva entrenando el equipo'),t('Which players are team leaders','Quiénes lideran el equipo')],0,t('Numbers and days help plan a route.','Las cifras y los días ayudan a planificar.'));break;case -1:let i=95;");
 return s+support;
 });
 edit('locker55.html',s=>{
 s=swap(s,'function getCode79(){',"function getCode79(){if(!st.rehearsed&&!st.finished){document.getElementById('notice').textContent=lang?'Vuelve al ensayo y confirma tu práctica.':'Return to rehearsal and confirm your practice.';return}");
 s=swap(s,"if(!mode)body+='<nav>'", "if(!mode&&n===6)body+='<p>'+t("+JSON.stringify(task.en)+","+JSON.stringify(task.es)+")+'</p><label><input type=checkbox '+(st.rehearsed?'checked':'')+' onchange=\"update({rehearsed:this.checked})\">'+t('I made my slide and rehearsed three stories or used my approved alternative.','Preparé la diapositiva y ensayé tres historias o usé mi alternativa aprobada.')+'</label>';if(!mode)body+='<nav>'");
 s=s.replace('Your choice can affect your score. Check the rubric with Mr. Bennett.','You can participate in your home language. The voice rubric includes English delivery.').replace('Introduce yourself to the class and explain your items. You must present to earn the speech points.','Explain three items in 1–2 minutes with one keyword card or use your approved alternative.').replace('Preséntate ante la clase y explica tus objetos.','Explica tres objetos en 1–2 minutos con una tarjeta de palabras clave.');
 return s.replace('Tu elección puede afectar la nota. Revisa la rúbrica con el Sr. Bennett.','Puedes participar en tu idioma. La rúbrica evalúa el uso del inglés.').replace('Debes exponer para recibir los puntos de la presentación.','Puedes usar tu alternativa aprobada.')+support;
 });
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
  if (existsSync(layout) && existsSync(guided)) { applyQuality(site); if(existsSync(join(site,"js/lesson79.js"))) ready(site); }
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
