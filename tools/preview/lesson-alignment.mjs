// Dec 25, 2026 · Repairs from the Duet review of preview v205-1 (issues #8 and #11). Applied last, to the preview copy only.
// One place names Lessons 1.4–1.8, so My Modules, Today, Review, SkillScore Arena and the Vault always agree.
import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const T = (en, es) => ({ en, es });
export const MODULE_ONE = {
  "u1-keyword-rehearsal": {"num":"1.10","title":{"en":"Say It, Don’t Read It","es":"Dilo sin leerlo"},"question":{"en":"How can a few words help me give a whole speech?","es":"¿Cómo pueden unas pocas palabras ayudarme a dar un discurso completo?"},"learn":{"en":"I can turn my speech into brief cues that help me remember each idea.","es":"Puedo convertir mi discurso en pistas breves que me ayuden a recordar cada idea."},"speak":{"en":"I can rehearse with one card, change one cue and explain what improved.","es":"Puedo ensayar con una sola tarjeta, cambiar una pista y explicar qué mejoró."},"minutes":{"hs":32,"col":32}},
  "u1-ethical-communication": {"num":"1.9","title":{"en":"What makes someone a trustworthy speaker?","es":"¿Qué hace que confiemos en quien habla?"},"question":{"en":"What makes someone a trustworthy speaker?","es":"¿Qué hace que confiemos en quien habla?"},"learn":{"en":"I can explain how my choice of words, sources and AI help affects trust.","es":"Puedo explicar cómo influyen mis palabras, mis fuentes y el uso de la IA en la confianza del público."},"speak":{"en":"I can explain an idea in my own words and give credit aloud for a borrowed fact.","es":"Puedo explicar una idea con mis palabras y citar en voz alta la fuente de un dato ajeno."},"minutes":{"hs":25,"col":25}},
  "u1-transactional-communication": { num: "1.4", title: T("Are You Listening?", "¿Me estás escuchando?"), minutes: { hs: 25, col: 27 },
    question: T("How do speakers and listeners work together to create meaning?", "¿Cómo colaboran quienes hablan y quienes escuchan para construir el significado?"),
    learn: T("I can trace how two people send and receive messages at the same time.", "Puedo describir paso a paso cómo dos personas envían y reciben mensajes al mismo tiempo."),
    speak: T("I can tell a short story, check what my listener understood and adjust one detail.", "Puedo contar una historia breve, comprobar qué entendió quien me escucha y ajustar un detalle.") },
  "u1-communication-barriers": { num: "1.5", title: T("Did My Message Get Through?", "¿Se entendió mi mensaje?"), minutes: { hs: 25, col: 27 },
    question: T("What can I do when my audience doesn’t understand what I mean?", "¿Qué puedo hacer si mi público no entiende lo que quiero decir?") },
  "u1-speech-anxiety": { num: "1.6", title: T("What If I Get Nervous?", "¿Y si siento nervios?"), minutes: { hs: 25, col: 27 },
    question: T("How can I speak with confidence even when I feel nervous?", "¿Cómo puedo hablar con confianza aunque sienta nervios?"),
    learn: T("I can use evidence to turn a worried thought into a realistic plan.", "Puedo usar evidencia para transformar una preocupación en un plan realista."),
    speak: T("I can use my plan to practice my opening twice, even with nerves.", "Puedo usar mi plan para ensayar el inicio dos veces aunque sienta nervios.") },
  "u1-delivery-fundamentals": { num: "1.7", title: T("Same Words, Different Meanings", "Mismas palabras, distintos significados"), minutes: { hs: 25, col: 27 },
    question: T("How can the way I deliver a message change what someone understands?", "¿Cómo puede mi forma de dar un mensaje cambiar lo que entiende la otra persona?"),
    learn: T("I can explain how a change in voice or body language affects what a listener understands.", "Puedo explicar cómo un cambio de voz o de lenguaje corporal influye en lo que entiende quien escucha."),
    speak: T("I can deliver the same opening twice, change one thing and check what stood out.", "Puedo presentar el mismo inicio dos veces, cambiar un detalle y comprobar qué se destacó.") },
  "u1-speaking-way": { num: "1.8", title: T("PVLEGS: The Bulldog Speaking Way", "PVLEGS: La manera Bulldog de hablar"), minutes: { hs: 25, col: 25 },
    question: T("What makes a speaker easy to listen to?", "¿Qué hace que sea fácil escuchar a un orador?"),
    learn: T("I can use PVLEGS to mark my opening and choose one skill to make stronger.", "Puedo usar PVLEGS para marcar mi inicio y elegir una habilidad para mejorar."),
    speak: T("I can perform my opening and tell a partner one strength and one skill to try next.", "Puedo presentar mi inicio y decirle a un compañero un acierto y una habilidad para probar.") }
};

// PVLEGS words for the Vault, SkillScore Arena and Smart Heist. IDs are permanent: saved favorites and confidence use them.
// The pictures are approved art already used on the 1.8 flip cards.
export const PVLEGS_WORDS = [
  ["pvlegs-poise", "m1-8-poise-imani", "m1-7-posture-imani", T("poise", "compostura"), T("Settling before you begin and recovering calmly if you lose your place.", "Prepararte antes de empezar y recuperar el hilo con calma si te pierdes."),
    T("Imani breathes, finds her next word and keeps going.", "Imani respira, encuentra la siguiente palabra y continúa."), T("To settle before I speak, I can ___.", "Para prepararme antes de hablar, puedo ___.")],
  ["pvlegs-voice", "m1-8-voice-jordan", "m1-7-vocal-delivery-jordan", T("voice", "voz"), T("Speaking clearly enough for the back row to hear every word.", "Hablar con claridad para que se oiga cada palabra hasta el fondo."),
    T("Jordan keeps his last word as strong as his first.", "Jordan dice la última palabra con la misma fuerza que la primera."), T("The back row needs to hear me say ___.", "La última fila necesita oírme decir ___.")],
  ["pvlegs-life", "m1-8-life-mateo", "portrait:mateo", T("life", "expresión"), T("Using your tone to show how you feel about an idea.", "Usar el tono para mostrar lo que sientes sobre una idea."),
    T("Mateo sounds proud when he names the person who taught him to cook.", "A Mateo se le nota el orgullo cuando nombra a quien le enseñó a cocinar."), T("I want listeners to feel ___ when I say ___.", "Quiero que el público sienta ___ cuando diga ___.")],
  ["pvlegs-eye-contact", "m1-8-eye-contact-maya", "m1-7-eye-contact-maya", T("eye contact", "mirada"), T("Directing your message toward different parts of the room. Direct eye contact is optional.", "Dirigir tu mensaje a distintas zonas del salón. El contacto visual directo es opcional."),
    T("Maya checks one word in her notes, then turns toward the left side of the room.", "Maya mira una palabra en sus notas y luego se orienta hacia el lado izquierdo del salón."), T("I’ll look up when I say ___.", "Levantaré la vista cuando diga ___.")],
  ["pvlegs-gestures", "m1-8-gestures-imani", "m2-2-feedback-imani", T("gestures", "gestos"), T("Using movement to help people picture an idea.", "Usar movimientos para que el público imagine una idea."),
    T("Imani opens her hand as she offers a choice.", "Imani abre la mano al ofrecer una opción."), T("A gesture for ___ could be ___.", "Un gesto para ___ podría ser ___.")],
  ["pvlegs-speed", "m1-8-speed-mateo", "m1-7-pace-mateo", T("speed", "ritmo"), T("Choosing when to slow down, speed up or pause.", "Elegir cuándo hablar más despacio, acelerar o hacer una pausa."),
    T("Mateo waits a beat after his question so people can think.", "Mateo espera un momento después de su pregunta para que el público piense."), T("I’ll pause after ___ so listeners can ___.", "Haré una pausa después de ___ para que el público pueda ___.")]
];

// Lesson 1.5 practice questions. Question and answer-choice ids stay, and the right choice keeps its id,
// so earlier attempts, scores and badges read exactly as they did.
const NOISE = {
  contextual: T("Contextual noise", "Ruido contextual"), physical: T("Physical noise", "Ruido físico"),
  psychological: T("Psychological noise", "Ruido psicológico"), semantic: T("Semantic noise", "Ruido semántico")
};
const BANK = {
  q01: { options: { a: NOISE.contextual, c: NOISE.psychological, d: NOISE.physical } },
  q02: { prompt: T("Which is an example of contextual noise?", "¿Cuál es un ejemplo de ruido contextual?"),
    explain: T("Contextual noise comes from the surroundings, such as other voices or a loud fan.", "El ruido contextual viene del entorno, como otras voces o un ventilador ruidoso."),
    options: { d: T("Feeling too tired to follow the directions", "Sentir demasiado cansancio para seguir las instrucciones") } },
  q03: { options: { a: NOISE.contextual, d: NOISE.physical } },
  q16: { options: { d: T("That sounds in the room distracted the listener", "Que los sonidos del salón distrajeron a quien escuchaba") } },
  q19: { options: { a: NOISE.contextual, c: NOISE.physical },
    explain: T("Hunger comes from the body, so it is physical noise. Some books call it physiological noise.", "El hambre viene del cuerpo, así que es ruido físico. Algunos libros lo llaman ruido fisiológico.") },
  // The old question matched a textbook’s names to ours. The names now agree, so it asks about a new situation instead.
  q20: { prompt: T("Construction outside the window covers the last part of Imani’s directions. What kind of noise is this?", "Una obra afuera de la ventana tapa la última parte de las instrucciones de Imani. ¿Qué tipo de ruido es este?"),
    options: { a: NOISE.contextual, b: NOISE.physical },
    explain: T("The sound comes from the surroundings, so it is contextual noise. Imani could pause and repeat her last sentence.", "El sonido viene del entorno, así que es ruido contextual. Imani podría hacer una pausa y repetir la última oración.") }
};

export function alignLessons(site) {
  const at = p => join(site, p), has = p => existsSync(at(p)), read = p => readFileSync(at(p), "utf8");
  const write = (p, x) => writeFileSync(at(p), typeof x === "string" ? x : JSON.stringify(x));
  const need = (ok, what) => { if (!ok) throw Error("Lesson alignment: " + what); };
  if (!has("lesson18.html") || !has("data/learn/u1-speaking-way.json")) return;
  const scripts = readdirSync(at("js")).filter(n => /^(learn(-guided)?|beta(-[a-f0-9]+)?|lesson79|supports|toolkit)\.js$/.test(n)).map(n => "js/" + n);

  /* ---- names, goals and times ---- */
  const old = [];
  for (const [id, x] of Object.entries(MODULE_ONE)) {
    const file = "data/learn/" + id + ".json", L = JSON.parse(read(file));
    if (L.title.en !== x.title.en) old.push([L.title, x.title]);
    L.title = x.title; L.essentialQuestion = x.question; L.minutes = { ...L.minutes, ...x.minutes };
    if (x.learn) L.objectives = { ...L.objectives, learn: x.learn, lang: x.speak };
    write(file, L);
  }
  old.push([T("The Bulldog Speaking Way · PVLEGS", "La manera Bulldog de hablar · PVLEGS"), MODULE_ONE["u1-speaking-way"].title]);
  old.push([T("Keyword Rehearsal", "Ensayo con palabras clave"), MODULE_ONE["u1-keyword-rehearsal"].title]);
  const rename = s => old.reduce((y, [a, b]) => y.replaceAll(a.en, b.en).replaceAll(a.es, b.es), s);
  for (const f of ["data/theory-library.json", "data/learn/conversations/registry.json", "data/learn/objective-checks.json", "data/finish.json", ...scripts]) if (has(f)) write(f, rename(read(f)));
  // The lesson cover repeats the same two goals a student sees inside the lesson.
  for (const name of ["learn", "learn-guided"]) {
    const f = "js/" + name + ".js"; if (!has(f)) continue;
    let s = read(f);
    for (const id of ["u1-delivery-fundamentals", "u1-speaking-way"]) {
      const re = new RegExp('("' + id + '": ?)\\["I can [^\\]]*\\](?=,"u1-|, "u1-)');
      need(re.test(s), id + " speaking goal"); s = s.replace(re, (_, k) => k + JSON.stringify([MODULE_ONE[id].speak.en, MODULE_ONE[id].speak.es]));
    }
    for (const id of ["u1-speech-anxiety", "u1-delivery-fundamentals", "u1-speaking-way"]) {
      const n = MODULE_ONE[id].num.slice(2), re = new RegExp("(if\\(voiceNumber\\(L\\.id\\)===" + n + "\\)L\\.summary=)\\{[^}]*\\}");
      need(re.test(s), id + " summary"); s = s.replace(re, (_, k) => k + JSON.stringify(MODULE_ONE[id].learn));
    }
    write(f, s);
  }

  // Preserve the earlier translation checks. Apply the lesson vocabulary to their reviewed output.
  const review19 = "data/learn/review/u1.json";
  if (has(review19)) {
    const revised = read(review19)
      .replaceAll("¿Qué afirmación distingue correctamente entre citar una fuente, explicar el uso de una herramienta y pedir permiso?", "¿Qué afirmación distingue correctamente la atribución, la declaración de uso y el permiso?")
      .replaceAll("Explicar qué herramienta usaste sustituye tanto la cita como el permiso.", "La declaración de uso sustituye tanto la cita como el permiso.")
      .replaceAll("Citar una fuente y explicar qué herramienta usaste significan lo mismo.", "La atribución y la declaración de uso significan lo mismo.");
    JSON.parse(revised);
    write(review19, revised);
  }

  /* ---- 1.5 practice bank uses the lesson’s four names ---- */
  const bankFile = "data/learn/skills/u1-communication-barriers.json";
  if (has(bankFile)) {
    const B = JSON.parse(read(bankFile));
    for (const [id, fix] of Object.entries(BANK)) {
      const q = B.questions.find(x => x.id === id); need(q, "question " + id);
      if (fix.prompt) q.prompt = fix.prompt; if (fix.explain) q.explain = fix.explain;
      for (const [k, text] of Object.entries(fix.options)) q.options.find(o => o.id === k).text = text;
    }
    B.version = "0.2.0"; write(bankFile, B);
  }

  /* ---- PVLEGS joins the Vault and its games ---- */
  if (has("data/vault-terms.json") && has("js/word-practice.js")) {
    const terms = JSON.parse(read("data/vault-terms.json")), row = terms["u1-speaking-way"] = {}, index = {}, words = {};
    for (const [id, slug, art, term, def, example, starter] of PVLEGS_WORDS) {
      copyFileSync(at(art.startsWith("portrait:") ? "media/conversations/portraits/" + art.slice(9) + ".webp" : "media/vocabulary/" + art + ".webp"), at("media/vocabulary/" + slug + ".webp"));
      row[id] = { term, def, example, college: false }; index[id] = [slug, "c02", false]; words[id] = { example, starter };
    }
    // Let 1.9 students find the speaker sense of credibility under the same saved term as 2.4.
    const ethicsId = "u1-ethical-communication";
    const ethicsWords = {};
    for (const [id,slug,art,term,def,example,starter] of [
      ["credibility","m1-9-credibility-mateo","m2-4-credibility-mateo",T("credibility","credibilidad"),T("How believable you are to your audience.","La confianza que inspiras en tu público."),T("Jordan can explain each word in his speech.","Jordan puede explicar cada palabra de su discurso."),T("I trust this speaker because…","Confío en esta persona porque…")],
      ["ethics","m1-9-ethics-imani","m1-9-attribution-imani",T("ethics","ética"),T("Principles that guide honest and fair choices.","Principios que guían las decisiones honestas y justas."),T("Maya says where she found the number.","Maya dice de dónde sacó la cifra."),T("I can be fair to my source by…","Puedo ser justo con mi fuente si…")]
    ]) {
      terms[ethicsId][id] = {term,def,example,college:false};
      ethicsWords[id] = {example,starter};
      copyFileSync(at("media/vocabulary/"+art+".webp"),at("media/vocabulary/"+slug+".webp"));
    }
    write("data/vault-terms.json", terms);
    const key = ' "u1-ethical-communication": {\n  "num": "1.9",';
    for (const f of scripts.filter(x => x.endsWith("lesson79.js"))) { const s = read(f); need(s.split(key).length === 2, "Vault index"); write(f, s.replace(key, () => ' "u1-speaking-way": ' + JSON.stringify({ num: "1.8", terms: index }) + ",\n" + key)); }
    // The same idea keeps one saved star and one confidence level across lessons.
    const groups = "\n const sharedTerms={\n";
    // Near neighbors never compete as answers to one clue, because more than one could be right.
    const pool = "const pool=mix(unique(rows)).filter(x=>x.key!==c.key&&";
    const near = [["m2-4-credibility-mateo","m1-9-credibility-mateo"], ["m1-8-poise-imani", "m1-7-posture-imani"], ["m1-8-voice-jordan", "m1-7-vocal-delivery-jordan"], ["m1-8-life-mateo", "m1-7-vocal-delivery-jordan"], ["m1-8-speed-mateo", "m1-7-pace-mateo"]];
    for (const f of ["js/lesson79.js", "js/vault-breakers.js"]) if (has(f)) {
      let s = read(f); need(s.includes(pool), "game answers in " + f);
      s = s.replace(pool, () => pool + "!NEAR.some(n=>n.includes(x.slug)&&n.includes(c.slug))&&").replace("function challenge(c,kind,rows,l){", () => "const NEAR=" + JSON.stringify(near) + ";\nfunction challenge(c,kind,rows,l){");
      if (f.endsWith("lesson79.js")) { need(s.includes(groups), "shared words"); s = s.replace(groups, () => groups + '  "credibility": ["m2-4-credibility-mateo","m1-9-credibility-mateo"],\n  "eye-contact": ["m1-7-eye-contact-maya","m1-8-eye-contact-maya"],\n  "gesture": ["m4-5-gesture-maya","m1-8-gestures-imani"],\n'); }
      write(f, s);
    }
    // The builder copies the practice sentences into both entry points, so each copy gets the same six.
    const mark = /( "u1-ethical-communication": \{\s+"plagiarism": \{\s+"example")/;
    for (const f of ["js/word-practice.js", "js/lesson79.js", "js/vocab-standalone.js"]) if (has(f)) {
      const s = read(f); need(mark.test(s), "practice sentences in " + f);
      write(f, s.replace(mark, m => ' "u1-speaking-way": ' + JSON.stringify(words) + ",\n" + m.replace('"plagiarism"',JSON.stringify(ethicsWords).slice(1,-1)+', "plagiarism"')));
    }
  }

  /* ---- a finished lesson never loses its first-attempt score to a later empty report ---- */
  for (const name of ["learn", "learn-guided"]) {
    const f = "js/" + name + ".js"; if (!has(f)) continue;
    const s = read(f), a = "score:done?d.score:null}", b = /if\(\(id==='u1-transactional-communication'(?:\|\|id==='[a-z0-9-]+')+\)&&!done&&voiceStatus\(id\)\.done\)done=true;/;
    need(s.includes(a) && b.test(s), "saved score");
    write(f, s.replace(b, "if(!done&&voiceStatus(id).done)done=true;").replace(a, "score:done?(d.score||voiceStatus(id).score||null):null}"));
  }

  /* ---- 1.1–1.3 use the shared writing check ---- */
  const ask = `function askedOK(){return test('asked').ok}`;
  for (const [file, keys, last] of [["finding-your-voice.html", ["life", "plan", "asked", "r"], 9], ["lesson12.html", ["asked"], 9], ["locker55.html", ["asked"], 10]]) {
    if (!has(file)) continue;
    let s = read(file); const swap = (a, b) => { need(typeof a === "string" ? s.includes(a) : a.test(s), file + " · " + String(a).slice(0, 60)); s = s.replace(a, typeof b === "string" ? () => b : b); };
    swap("<script>\n", '<script src="js/writing-check.js"></script>\n<script>\n');
    swap(/function askedOK\(\)\{[\s\S]*?\n\}/, ask);
    swap("function field(key,title,hint=''){return", "function field(key,title,hint=''){BOOK.ask(key,title,key==='r'||key==='asked'?hint:'');return");
    swap(" Use at least 3 words, or 3 characters if your language doesn’t use spaces.", "");
    swap(" Usa al menos 3 palabras, o 3 caracteres si tu idioma no usa espacios.", "");
    swap(/(function (?:fieldText|exportTools)\()/, m => `const BOOK=SLWriting.book()
function test(k){return SLWriting.kept(s,k)?{ok:true}:BOOK.check(k,s[k],{kind:k==='asked'?'question':'response'})}
${m}`);
    if (file === "finding-your-voice.html") {
      swap("!evidence(s.r||'')", "!test('r').ok");
      swap("Complete the first reflection with at least three different words or characters.", "Answer the first reflection in your own words.");
      swap("Completa la primera reflexión con al menos tres palabras o caracteres distintos.", "Responde la primera reflexión con tus propias palabras.");
    }
    // Starting over after finishing keeps the two first answers, so the code stays the same.
    swap(/\{s=(\{\}|\{version:2\});/, (_, empty) => "{s=Object.assign(" + empty + ",s.done?{a:s.a,b:s.b,fastA:s.fastA,fastB:s.fastB}:{});");
    // Drafts load through the shared reader, and finished work keeps counting while it is unchanged.
    swap("try{s=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{available=false}", "{const saved=SLWriting.load(key);s=saved.state;available=saved.available;SLWriting.keep(s," + JSON.stringify(keys) + ")}");
    s = s.replace(/esc\(s\.asked\)\)/g, () => "'<span data-own>'+esc(s.asked)+'</span>')");
    s = s.replace("(document.querySelector('.cover78:not([hidden])')||document.querySelector('#root, #app, main')||document.body).innerText", "SLWriting.spoken(document.querySelector('.cover78:not([hidden])')||document.querySelector('#root, #app, main')||document.body)");
    swap("</script><script>(function listen(){", "SLWriting.feedback({root:$('app'),es:()=>es,test:k=>k==='asked'||k==='r'?test(k):{ok:true},kind:k=>k==='asked'?'question':'response'})\n</script><script>(function listen(){");
    write(file, s);
  }
  installHeritage(site);
}

function heritageFile(name) {
 return readFileSync(new URL('./heritage/'+name,import.meta.url),'utf8');
}
// Freeze the original sl30 index order. The profile gallery uses a different order.
const plannerSource='const hpOld='+heritageFile('legacy-names.json')+',hpRoster=hpOld;\n'+heritageFile('planner.js');
const practiceSource=heritageFile('practice.js');
const researchSource=heritageFile('research.js');
function installHeritage(site) {
 const patch=(file,fn)=>{let path=join(site,file);if(!existsSync(path))return;let html=readFileSync(path,'utf8');if(html.includes('<!--hp215-->'))return
 let change=(a,b)=>{if(typeof a==='string'&&!html.includes(a))throw Error(file+' missing '+a.slice(0,55));html=html.replace(a,()=>b)}
 fn(change);writeFileSync(path,html.replace('</html>','<!--hp215--></html>'))}
 patch('my-speeches.html',r=>{
 r('<script src="js/speech-word.js"', '<script src="js/heritage-data.js?v=215"></script><script src="js/speech-word.js"')
 r("Object.defineProperty(db,'3',{get(){return db[semesterKey]},set(v){db[semesterKey]=v}});",`
const hpKey='slpreview:heritage-planner:v1:'+semesterKey
let hpRaw=null,hpData,hpFault=false
try{hpRaw=localStorage.getItem(hpKey);hpData=hpRaw===null?(db[semesterKey]?JSON.parse(JSON.stringify(db[semesterKey])):undefined):JSON.parse(hpRaw)
if(hpData!==undefined&&(!hpData||typeof hpData!=='object'||Array.isArray(hpData)))throw Error('draft')
}catch{hpFault=true;hpData=undefined}
Object.defineProperty(db,'3',{get(){return hpData},set(v){hpData=v}})
function hpSave(){
 try{
 if(hpFault||localStorage.getItem(hpKey)!==hpRaw)throw Error('changed')
 const raw=JSON.stringify(hpData);localStorage.setItem(hpKey,raw);hpRaw=raw;ok=true
 }catch{ok=false}
 if($('#status'))$('#status').textContent=statusText()
}
`)

 r('function save(){try{','function save(){if(n===3)return hpSave();try{')
 r("function go(i,tab=0){","function go(i,tab=0){if(i===3&&(!Number.isInteger(tab)||tab<0||tab>8))tab=0;")
 r('Saving unavailable. Download a copy.','Save unavailable or changed in another tab. Download this draft before reloading.')
 r("if(t===5&&running)","if((n===3?t===6:t===5)&&running)")
 r('d.tab=t;db.last=n;', 'if(n===3)d.hpStep=t;else d.tab=t;db.last=n;')
 r("let last=db.last,foot=", "if(n===3){$('main').innerHTML=hpScreen();tick();return}\nlet last=db[3]?.hpStep!=null&&db.last==null?3:db.last,foot=")
 r("+db[last].tab+", "+(last===3?db[3].hpStep||0:db[last].tab)+")
 r("let name=names()[i];","let name=i===3?hpTitle():names()[i];")
 r("i===3?L(' Speech',''):L(' Speaking','')","i===3?'':L(' Speaking','')")
 r("let count=data[i].req.filter","let count=i===3?hpDone(db[3]):data[i].req.filter")
 r("+(count?'<small>'", "+(i===3?'<small>'+months()[term]+' · '+count+'/9 '+H('stages checked|etapas marcadas')+'</small><div class=marks><div style=\"width:'+count/9*100+'%\"></div></div>':count?'<small>'")
 r("+(db[i]?.tab||0)+", "+(i===3?db[3]?.hpStep||0:db[i]?.tab||0)+")
 r(/\nrender\(\)\s*<\/script>/,'\n'+plannerSource+'\n</script>')
 })
 patch('speech-v43.html',r=>{
 r("if(plan&&n<7)return planning()", "")
 r("if(complete)return grid(box(T('Lesson complete'", "if(complete&&n===7)return grid(box(T('Lesson complete'")

 r('function lesson79(){',practiceSource+'\nfunction lesson79(){\nif(n<7&&(plan||n>=2))return hpPractice()')
 r('function content(){return lesson79()', "function content(){return lesson79()+(n===7?hpBridge():'')")
 r("if(!plan&&i>2&&picks.length!==2)i=2","")
 r("!plan&&dest>2&&picks.length!==2?2:dest","dest")
 r("!plan&&state.n>2&&picks.length!==2?2:state.n","state.n")
 r("if(backState&&(!plan&&backState.n>2?picks.length===2:true))","if(backState)")
 r("if(plan&&!picks.length)picks=(prior.picks||[]).filter(i=>people[i])","")
 r("if(!plan&&n===2){document.getElementById('find').value=filter;searchPeople(filter)}","")
 r("if(!plan&&n===2){\n  for(const i of resumeView.expanded", "if(!plan&&n===2&&document.querySelector('.people')){\n  for(const i of resumeView.expanded")

 r("for(let id of [1,3,4,5,6,7,8,9])","for(let id of [1,2,3,4,5,6,7,8,9])")
 r(/let req=n===7\?\[8,9\].*?req.every\(k=>answers\[k\]!=null\);/,"let req=n===7?[8,9]:plan?(n===1?[1]:n===2?[3,4,5,7]:n===3?[6]:[]):n===0?[1]:n===3?[2]:n===4?[3]:[],ready=req.every(k=>answers[k]!=null);")
 r(/ready\?'':plan&&n===0\?L\(.*?:T\('Make a choice for each question\.'/,"ready?'':T('Make a choice for each question.'")
 r("let req=n===7?", `titles= (plan?['Can I say that?|¿Puedo decir eso?','What does the evidence show?|¿Qué demuestran los datos?','Sort the evidence|Clasifica las pruebas','What lasts?|¿Qué perdura?','One central idea|Una idea central','Preview the points|Anticipa los puntos','Try it aloud|Practica en voz alta']:['Narrow your topic|Delimita tu tema','Words you’ll use|Palabras clave','Topic to purpose|Del tema al propósito','Focus the purpose|Precisa el propósito','Ask a research question|Haz una pregunta de investigación','Practice with a new story|Practica con otra historia','Try it with a partner|Practica en pareja']).map(L).concat(titles[7])
let req=n===7?`)
 r("In February, you’ll give a 3–5 minute informative speech for Black History Month.|En febrero darás un discurso informativo de 3 a 5 minutos para el Mes de la Historia Afroamericana.","Maya has three minutes for a practice speech. Listen for the problem with her topic.|Maya tiene tres minutos para practicar un discurso. Identifica el problema con su tema.")
 r(/I can choose a person and a backup[^']+/,'I can narrow a topic to one purpose and a research question.|Puedo delimitar un tema y formular un propósito y una pregunta de investigación.')
 r(/I can tell a partner why I chose this person[^']+/,'I can explain my focus to a partner and revise it.|Puedo explicar mi enfoque a otra persona y mejorarlo.')
 r(/p\(plan\?L\('Keep your copy of the slides.*?\)\),'hero'/,"p(T('Your practice stays here. Your project is in My Speeches.','Tu práctica se guarda aquí. Tu proyecto está en Mis discursos.')),'hero'")
 r("Start 2.4 · Build your speech plan|Empezar 2.4 · Planifica tu discurso","Start 2.4 · Can I say that?|Empezar 2.4 · ¿Puedo decir eso?")
 r(/const ask=plan\?T\('How do your three main points.*?\n/,"const ask=plan?T('How can you check that a detail supports your main idea?','¿Cómo verificas que un detalle respalda tu idea central?'):T('How did a narrower purpose help you ask a better question?','¿Cómo te ayudó un propósito más preciso a formular una mejor pregunta?')\n")
 r(/\(\(plan&&picks.length\)\|\|picks.length>=2\)\?export30\(\):picks.map\(i=>people\[i\].n\).join\('.*?'\)/,"''")
 r(/fieldText\(notes,Object.keys\(notes\).filter\(k=>!k.startsWith\('why'\).*?\)\)\)/,"fieldText(notes,Object.keys(notes).filter(k=>k.startsWith('skill215_')||k==='reflection79'))")
 r(/"2\.3": \{"t": \["Discover Your Person".*?"size": 8\}/,JSON.stringify({"2.3":{t:["Narrow your topic","Delimita tu tema"],pic:"media/art/m1/maya-presents-960.webp",alt:["Maya","Maya"],r:[["I narrow a topic to one purpose.","I share a research question."],["Delimito un tema y defino un propósito.","Comparto una pregunta de investigación."]],size:8}}).slice(1,-1))
 r('"Build Your Speech Plan", "Planifica tu discurso"','"Can I say that?", "¿Puedo decir eso?"')
 })
 for(let j of [5,6])patch('lesson2'+j+'.html',r=>{
 r("function page(){switch(s.k){",(j===6?researchSource+'\n':'')+"function page(){"+(j===6?"if(s.k>=3&&s.k<=6)return hpResearch();":"")+"switch(s.k){")
 r("+page()+'<footer>'",`+page()+(s.k===7?'<p><a class="link" href="my-speeches.html'+courseQuery()+'&amp;planner=heritage&amp;stage=3">'+T('My Speeches · Heritage Speech Planner →','Mis discursos · Planificador de herencia cultural →')+'</a></p>':'')+'<footer>'`)
 if(j===6){
 r(/function allowed\(\)\{[^\n]+/,"function allowed(){return s.k===1?s.answers[0]!=null:s.k>=3&&s.k<=6?ready('lab215'+(s.k-3)):true}")
 r(/function lock\(\)\{if\(s.k===4\).*?;if\(D\('next'\)\)/,"function lock(){if(D('next'))")
 r("Choose a person, finish your question and add a keyword.","Add search terms for the library question.")
 r("Elige a alguien, completa tu pregunta y añade una palabra clave.","Añade palabras clave para la pregunta sobre la biblioteca.")
 r(/function textNotes\(\)\{[^\n]+/,"function textNotes(){return [0,1,2,3].map(i=>L(titles[i+3])+'\\n'+note('lab215'+i)).join('\\n\\n')}")
 r(' You can reconnect your 2.4 plan in Step 4.','')
 r(' Podrás recuperar tu plan de 2.4 en el paso 4.','')
 r("draw();restorePlace()","draw()")
 r("Find a new source|Busca una fuente nueva","Compare results|Compara los resultados")
 }
 })
 for (const name of readdirSync(join(site,'js')).filter(x=>/^beta(-[a-f0-9]+)?\.js$/.test(x))){
 const f=join(site,'js',name),s=readFileSync(f,'utf8')
 writeFileSync(f,s.replaceAll('Discover Your Person','Narrow Your Topic').replaceAll('Descubre a tu protagonista','Delimita tu tema').replaceAll('Build Your Speech Plan','Can I Say That?').replaceAll('Planifica tu discurso','¿Puedo decir eso?'))
 }
 const path=join(site,'js','lesson79.js')
 if(existsSync(path)){
 const js=readFileSync(path,'utf8')
 if(!js.includes('hpLink215'))writeFileSync(path,js.replace("const assigned=box.querySelector('.lr-assigned');",()=>`
 if(end&&id.startsWith('u2-')){
  const hpLink215=add(top,'a',t('Apply this skill later · Heritage Speech Planner →','Aplica esta habilidad después · Planificador de herencia cultural →'))
  const params=new URLSearchParams(location.search)
  params.set('lang',o.lang);params.set('planner','heritage')
  params.set('stage',({'2.1':1,'2.2':7,'2.7':5,'2.8':5,'2.9':4,'2.10':4,'2.11':3})[c.num]||1)
  hpLink215.href='my-speeches.html?'+params.toString()
 }
 const assigned=box.querySelector('.lr-assigned');`).replace("const field=add(area,'textarea');field.id='journal79';",()=>`
 if(id.startsWith('u2-'))add(area,'p',t('Use the lesson example for practice. Save your presentation work in My Speeches.','Practica con el ejemplo de la lección. Guarda el trabajo de tu presentación en Mis discursos.'))
 const field=add(area,'textarea');field.id='journal79';`))
 }
}
