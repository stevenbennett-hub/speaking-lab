/* Heritage Speeches (heritage.html): year-round, optional, ungraded practice. No Canvas code, no submission. No network calls until a
   student presses Play on a card with a video (js/heritage-videos.js), which opens YouTube's privacy-enhanced player.
   Views by address: #  landing · #hispanic / #black  people · #hispanic/1/3  Part 1 (Topic) or 2 (Plan), step 1–8.
   Each collection keeps its own work in this browser: slpreview:heritage:<collection>:1. Lessons 2.3 and 2.4 are separate
   (speech-v43.html); nothing here reads or writes their saved work. New Spanish is awaiting fluent review. */
(function(){
"use strict";
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const norm=x=>x.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/['’.]/g,"").replace(/[^\p{L}\d]+/gu," ").trim();
let es=q.get("lang")==="es",toastTimer;
try{if(!q.has("lang"))es=localStorage.getItem("slpreview:speakup-lang")==="es";document.body.classList.toggle("dark",q.get("dark")==="1"||(!q.has("dark")&&localStorage.getItem("slpreview:speakup-theme")==="dark"))}catch{}
const t=(a,b)=>es?b:a,two=a=>a[+es];

/* ---- collections ---- */
const COLORS=["#ffd9c2","#d8e6ff","#cdf0e3","#e6dcff","#ffd6e4","#fff0b8","#d3f1f7","#e2efc6","#ead9cc"];
const TALK={maya:"Maya",mateo:"Mateo",imani:"Imani"};
const COLL={
 hispanic:{
  title:["Hispanic Heritage","Herencia hispana"],
  blurb:["Explore 103 people in science, music, sports, civil rights and more. Three are from the Kansas City area.","Conoce a 103 personas de la ciencia, la música, el deporte, los derechos civiles y más. Tres son del área de Kansas City."],
  example:"Ellen Ochoa",tryIt:["Try science, baseball or Kansas City","Prueba ciencia, béisbol o Kansas City"],
  word:[["Hispanic, Latino or Latina?","¿Hispano, latino o latina?"],[["Hispanic usually describes people connected to Spanish-speaking countries, including Spain. Latino or Latina usually describes people with roots in Latin America.","Hispano suele referirse a personas vinculadas con países de habla hispana, incluida España. Latino o latina suele referirse a personas con raíces en América Latina."],["Many people prefer a specific word, such as Mexican, Puerto Rican or Chicana. Use the word your person uses.","Muchas prefieren una palabra más específica, como mexicana, puertorriqueño o chicana. Usa la palabra que usa tu protagonista."]]],
  talk:[[["mateo","Whose story are you telling?","¿De quién vas a hablar?"],["maya","Ellen Ochoa’s. But four spaceflights won’t fit in one short speech.","De Ellen Ochoa. Pero cuatro vuelos espaciales no caben en un discurso breve."]],
        [["imani","Her first flight was in 1993. Why should our class care today?","Su primer vuelo fue en 1993. ¿Por qué debería importarle a la clase hoy?"],["maya","Good question. My thesis has to answer it.","Buena pregunta. Mi tesis tiene que responderla."]]],
  start:["Maya loves space, but she only has a few minutes. Tap each term to see what it means.","A Maya le encanta el espacio, pero solo tiene unos minutos. Toca cada término para ver su significado."],
  heads:[["Early Life & Background","Primeros años y contexto"],["Career & Major Contributions","Carrera y principales contribuciones"],["Impact & Legacy","Impacto y legado"],["Conclusion","Conclusión"]],
  slides:["2–3","4–5","6–7","8"],
  angles:[["Which place or experience shaped them? Try a hometown, a language or a teacher.","¿Qué lugar o experiencia influyó en su vida? Piensa en su pueblo, un idioma o un maestro."],["What did they create or change? Look for a project, performance or discovery.","¿Qué crearon o cambiaron? Busca un proyecto, una actuación o un descubrimiento."],["Who benefited? Find one change that lasted.","¿Quién se benefició? Busca un cambio que perdure."],["What one idea should listeners remember?","¿Qué idea quieres que el público recuerde?"]],
  stems:n=>[t(`Growing up, ___ shaped ${n}.`,`Durante su infancia, ___ influyó en ${n}.`),t(`${n} accomplished ___ by ___.`,`${n} logró ___ al ___.`),t(`The work of ${n} helped ___ by ___.`,`El trabajo de ${n} ayudó a ___ al ___.`),t(`Remember ${n} because ___.`,`Recuerden a ${n} porque ___.`)],
  intro:[["Hook","Gancho","Catch our attention. “What would you study if Earth were outside your window?”","Capta la atención. «¿Qué estudiarías si vieras la Tierra desde tu ventana?»"],["Thesis","Tesis","Say your big idea. “Ellen Ochoa’s first flight broke a barrier for Hispanic women in space exploration.”","Di tu idea central. «El primer vuelo de Ellen Ochoa rompió una barrera para las mujeres hispanas en la exploración espacial»."],["Preview","Avance","Name the points in order. “We’ll explore her early life, career and legacy.”","Anuncia los puntos en orden. «Exploraremos sus primeros años, su carrera y su legado»."]],
  sources:{lead:["Both practice pages say Ellen Ochoa flew in space in 1993. Open each clue before you decide.","Ambas páginas de práctica dicen que Ellen Ochoa viajó al espacio en 1993. Abre cada pista antes de decidir."],
   pages:[["nasa.gov",["Ellen Ochoa","Ellen Ochoa"],["NASA profile · Mission STS-56","Perfil de la NASA · Misión STS-56"],["The agency describes the mission and what the crew studied.","La agencia describe la misión y lo que estudió la tripulación."],["https://www.nasa.gov/people/ellen-ochoa/","NASA"]],
          ["spacefan.example",["A flight to remember","Un vuelo memorable"],["@spacefan · 2,500 ♥","@spacefan · 2,500 ♥"],["Fictional post. No author credentials or link to a mission record.","Publicación ficticia. Sin datos del autor ni enlace al informe de la misión."]]]},
  sortLead:["Sort three notes about Ellen Ochoa. Pick the best heading for each.","Clasifica tres apuntes sobre Ellen Ochoa. Elige el mejor título para cada uno."],
  sortLinks:[["https://www.nasa.gov/people/ellen-ochoa/","NASA"],["https://exhibits.sos.ca.gov/s/breaking-barriers-women-shaping-california/page/ellen-ochoa","California State Archives"]],
  sort:[2,3,4],
  month:[["It runs from September 15 to October 15 and celebrates many histories and cultures.","Va del 15 de septiembre al 15 de octubre y celebra muchas historias y culturas."],["https://latino.si.edu/learn/teaching-and-learning-resources/hispanic-heritage-month-resources/hispanic-heritage-month","Smithsonian"]]
 },
 black:{
  title:["Black History","Historia afroamericana"],
  blurb:["Explore 104 people, from Frederick Douglass to Simone Biles. Many have ties to Kansas or Kansas City.","Conoce a 104 personas, desde Frederick Douglass hasta Simone Biles. Muchas tienen vínculos con Kansas o Kansas City."],
  example:"Jackie Robinson",tryIt:["Try jazz, NASA, voting or baseball","Prueba jazz, NASA, voto o béisbol"],
  talk:[[["mateo","You’ve got three minutes. What’s your topic?","Tienes tres minutos. ¿Cuál es tu tema?"],["maya","The entire history of baseball in Kansas City. Too much?","Toda la historia del béisbol en Kansas City. ¿Será demasiado?"]],
        [["imani","I shuffled your three cards. Which one comes first?","Mezclé tus tres tarjetas. ¿Cuál va primero?"],["maya","It depends on what I want everyone to remember about Jackie Robinson.","Depende de lo que quiero que todos recuerden sobre Jackie Robinson."]]],
  start:["Maya wants to cover all of Kansas City baseball, but she only has a few minutes. Tap each term to see what it means.","Maya quiere contar toda la historia del béisbol en Kansas City, pero solo tiene unos minutos. Toca cada término para ver su significado."],
  heads:[["Early Life & Roots","Primeros años y raíces"],["Achievements","Logros"],["Challenges Overcome","Retos superados"],["Legacy","Legado"]],
  angles:[["What shaped them growing up?","¿Qué influyó en su infancia?"],["What did they accomplish?","¿Qué logró?"],["What stood in their way? How did they respond?","¿Qué obstáculo enfrentó? ¿Cómo respondió?"],["Why should our class care today?","¿Por qué debería importarle a la clase hoy?"]],
  stems:n=>[t(`${n} grew up in ___.`,`${n} creció en ___.`),t(`${n} is best known for ___.`,`${n} se destacó por ___.`),t(`One obstacle ${n} faced was ___.`,`Un obstáculo que enfrentó ${n} fue ___.`),t(`Because of ${n}, today we ___.`,`Gracias a ${n}, hoy podemos ___.`)],
  intro:[["Hook","Gancho","Make people want to listen. “What if you earned a spot on a team but were turned away because of your skin color?”","Despierta el interés. «¿Y si te ganaras un puesto en un equipo pero te rechazaran por el color de tu piel?»"],["Thesis","Tesis","Say who and why. “Jackie Robinson opened doors for Black players by breaking baseball’s color barrier.”","Di quién y por qué. «Jackie Robinson abrió puertas a los jugadores negros al romper la barrera racial del béisbol»."],["Preview","Avance","List your points in order. “I’ll cover Jackie’s early life, his historic debut and how he faced racism.”","Presenta tus puntos en orden. «Hablaré de la infancia de Jackie, su debut histórico y cómo enfrentó el racismo»."]],
  sample:[["Jackie Robinson opened doors for Black players by breaking baseball’s color barrier.","Jackie Robinson abrió puertas a los jugadores negros al romper la barrera racial del béisbol."],["Jackie grew up in Pasadena and played several sports.","Jackie creció en Pasadena y practicó varios deportes."],["In 1947, Jackie broke the color barrier in Major League Baseball.","En 1947, Jackie rompió la barrera racial de las Grandes Ligas."],["Jackie continued playing despite racist abuse from spectators.","Jackie siguió jugando a pesar de los insultos racistas del público."],["Jackie helped open doors for later generations of Black baseball players.","Jackie ayudó a abrir puertas a nuevas generaciones de jugadores negros de béisbol."]],
  sources:{lead:["Both practice pages say Jackie Robinson made his major league debut on April 15, 1947. Open each clue before you decide.","Ambas páginas de práctica dicen que Jackie Robinson debutó en las Grandes Ligas el 15 de abril de 1947. Abre cada pista antes de decidir."],
   pages:[["biography.com",["Jackie Robinson","Jackie Robinson"],["Biography.com Editors & Tyler Piccotti","Equipo editorial de Biography.com y Tyler Piccotti"],["The byline names the writers. You can check their work and see when the article was updated.","La firma identifica a los autores. Puedes investigar su trabajo y ver cuándo se actualizó el artículo."],["https://www.biography.com/athletes/jackie-robinson","Biography.com"]],
          ["dugoutdaily.example",["A day that changed baseball","Un día que cambió el béisbol"],["BaseballFan42 · 215 shares","BaseballFan42 · 215 veces compartido"],["Fictional post. It gives no source for the date.","Publicación ficticia. No indica la fuente de la fecha."]]]},
  sortLead:["Sort notes about pilot Bessie Coleman. Pick the best heading for each.","Clasifica unos apuntes sobre la piloto Bessie Coleman. Elige el mejor título para cada uno."],
  sortLinks:[["https://www.womenshistory.org/stories/biographies/bessie-coleman","National Women’s History Museum"]],
  sort:[2,3,4,6],
  month:[["It is celebrated every February in the United States.","Se celebra cada febrero en Estados Unidos."],["https://www.blackhistorymonth.gov/","blackhistorymonth.gov"]]
 }
};
/* Practice questions: [question, options, right one, why]. 8–11 are about no one person, so both collections use them. */
const HEADS=COLL.black.heads,sortQ=(line,best,why)=>[line,HEADS,best,[HEADS[best][0]+". "+why[0],HEADS[best][1]+". "+why[1]]];
HERITAGE_DATA.black.q=[
 [["What should Maya do first?","¿Qué debería hacer Maya primero?"],[["List every team and season in the city.","Enumerar todos los equipos y temporadas de la ciudad."],["Choose one person and a turning point in their life.","Elegir a una persona y un momento clave de su vida."]],1,["One person gives her room to explain why a moment mattered.","Con una persona puede explicar por qué importó ese momento."]],
 [["Which page would you check first, and why?","¿Qué página consultarías primero y por qué?"],[["215 people shared the Dugout Daily post.","215 personas compartieron la publicación de Dugout Daily."],["Biography.com names its writers and shows when the article was updated.","Biography.com nombra a sus autores e indica cuándo se actualizó el artículo."],["Both pages give the same date, so either one works.","Las dos páginas dan la misma fecha, así que cualquiera sirve."]],1,["You can check the writers’ work. Then compare the date with another source, such as the Baseball Hall of Fame.","Puedes investigar el trabajo de los autores. Después compara la fecha con otra fuente, como el Salón de la Fama del Béisbol."]],
 sortQ(["When discrimination kept her out of U.S. flight schools, Coleman went to France to train.","Cuando la discriminación le cerró las puertas de las escuelas de aviación en EE. UU., Coleman se fue a Francia para formarse."],2,["The note describes a barrier and how she responded.","La nota explica un obstáculo y cómo respondió."]),
 sortQ(["Coleman grew up in Texas in a family with Black and Indigenous roots.","Coleman creció en Texas en una familia de raíces negras e indígenas."],0,["Her family and childhood tell us where she came from.","Su familia y su infancia nos hablan de sus raíces."]),
 sortQ(["In 1921, Coleman earned an international pilot’s license.","En 1921, Coleman obtuvo una licencia internacional de piloto."],1,["Earning a license was a goal she reached.","Obtener la licencia fue una meta que alcanzó."]),
 [["Which question would help you research a musician’s legacy?","¿Qué pregunta te ayudaría a investigar el legado de una cantante?"],[["How did her music influence artists who came later?","¿Cómo influyó su música en artistas posteriores?"],["Which song earned her a first national award?","¿Con qué canción ganó su primer premio nacional?"]],0,["Influence on later artists is a lasting effect. An award is an achievement.","La influencia en otros artistas es un efecto duradero. Un premio es un logro."]],
 sortQ(["Her story still inspires people who want to become pilots.","Su historia sigue inspirando a quienes quieren ser pilotos."],3,["The impact continues beyond her lifetime.","Su influencia continúa después de su muerte."]),
 null,...HERITAGE_DATA.hispanic.q.slice(8)];
const STEPS=[[["Choose a story","Elige una historia"],["From a topic to a purpose","Del tema al propósito"],["Find your person","Elige a tu protagonista"],["Read and compare","Lee y compara"],["Which source would you trust?","¿En qué fuente confiarías?"],["Make your choice","Toma tu decisión"],["Share your plan","Comparte tu plan"],["Quick Check","Comprobación rápida"]],
 [["Build your speech plan","Prepara tu discurso"],["Three main points","Tres puntos principales"],["Where does the detail belong?","¿Dónde va cada detalle?"],["What lasts?","¿Qué perdura?"],["Write your thesis","Escribe tu tesis"],["Add keywords","Añade palabras clave"],["Your speech plan","Tu plan de discurso"],["Quick Check","Comprobación rápida"]]];
const TERMS=[["Topic","Tema","Who or what you speak about.","La persona o el asunto del que hablas."],["Turning point","Momento decisivo","A moment that changed what came next.","Un momento que cambió lo que vino después."],["Specific purpose","Propósito específico","What you want classmates to understand.","Lo que quieres que tus compañeros entiendan."]];

/* ---- saved work: one record per collection, people stored by a key made from their name ---- */
const slug=n=>norm(n).replace(/ /g,"-"),WORK={},storeKey=k=>"slpreview:heritage:"+k+":1";
let saveOk=true;
for(const [k,c] of Object.entries(COLL)){
 c.k=k;Object.assign(c,HERITAGE_DATA[k]);c.by={};
 c.people.forEach(p=>{p.id=slug(p.n);c.by[p.id]=p;p.words=norm([p.n,p.k,...p.d,p.s,...c.cats[p.c],c.catWords[p.c]].join(" ")).split(" ")});
 c.starred=new Set(c.featured.map(slug));
 let r={};try{r=JSON.parse(localStorage.getItem(storeKey(k))||"{}")||{}}catch{}
 const obj=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{};r=obj(r);
 WORK[k]={ids:[...new Set(Array.isArray(r.ids)?r.ids:[])].filter(i=>c.by[i]).slice(0,2),answers:Object.fromEntries(Object.entries(obj(r.answers)).filter(([i,a])=>c.q[i]&&c.q[i][1][a])),notes:Object.fromEntries(Object.entries(obj(r.notes)).filter(([,v])=>typeof v==="string")),at:typeof r.at==="string"?r.at:""};
}
let C=null,s=null,part=0,step=0,view="home",search="",cat="star",limit=24,open=new Set();
function save(){try{localStorage.setItem(storeKey(C.k),JSON.stringify(s));saveOk=true}catch{saveOk=false}savedLine()}
function savedLine(){const e=$("#saved");if(e)e.textContent=saveOk?t("Saved in this browser on this device. Download your notes before switching devices.","Guardado en este navegador y dispositivo. Descarga tus notas antes de cambiar de dispositivo."):t("Saving is unavailable. Download your notes before leaving.","No se puede guardar. Descarga tus notas antes de salir.")}
const say=x=>{$("#toast").textContent=x;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").textContent="",3500)};
const me=()=>C.by[s.ids[0]],who=()=>me()?me().n:"___",key=(k,id=s.ids[0])=>id+":"+k,note=k=>s.notes[k]||"";
const filled=k=>/[\p{L}\d]/u.test(note(k))&&!note(k).includes("___"),done=k=>s.answers[k]!=null;
const starter=()=>!!(s.ids.length||Object.keys(s.answers).length||Object.keys(s.notes).length);
function allowed(p,k){return !!(p?[true,true,C.sort.every(done),done(5),filled(key("thesis")),[0,1,2,3].every(i=>filled(key("k"+i))),true,done(10)&&done(11)]
 :[true,done(0),s.ids.length===2,s.ids.length===2&&s.ids.every(i=>filled(key("moment",i))),done(1),filled(key("purpose")),true,done(8)&&done(9)])[k]}
const reach=p=>{for(let k=0;k<8;k++)if(!allowed(p,k))return k;return 7};
const canPlan=()=>reach(0)===7&&allowed(0,7);

/* ---- shared header (same bar as the other centers) ---- */
function centerLink(file,hash=""){const u=new URL(file,location.href);u.search="";for(const k of ["date","v"])if(q.has(k))u.searchParams.set(k,q.get(k));u.searchParams.set("lang",es?"es":"en");u.hash=hash;return u.href}
function header(){
 const items=[["m1beta","My Modules","Mis módulos"],["today","Today’s Learning","El aprendizaje de hoy"],["progress","My Progress","Mi progreso"],["arena","SkillScore Arena","Arena SkillScore"],["resources","Resources","Recursos"],["confidence","Confidence Center","Centro de confianza"],["research","Research Center","Centro de investigación"],["speechtube","SpeechTube","SpeechTube"],["heritage","Heritage Speeches","Discursos de herencia"],["games","Games","Juegos"],["about","About","Acerca de"]];
 $("header").innerHTML=`<nav class="center-nav"><button type="button" data-toggle74 aria-expanded="false">${t("Menu","Menú")}</button>${items.map(([id,a,b])=>`<a ${id==="heritage"?'aria-current="page" ':""}href="${esc(/^(research|confidence|speechtube|heritage)$/.test(id)?centerLink(id+".html"):centerLink("index.html","/"+id))}">${t(a,b)}</a>`).join("")}</nav><button type="button" id="lang" lang="${es?"en":"es"}">${es?"English":"Español"}</button><button type="button" id="mode">${t("Light / dark","Claro / oscuro")}</button>`;
 const tg=$("[data-toggle74]");tg.onclick=()=>tg.setAttribute("aria-expanded",String(tg.getAttribute("aria-expanded")!=="true"));
 $(".center-nav").onkeydown=e=>{if(e.key==="Escape"&&tg.getAttribute("aria-expanded")==="true"){tg.setAttribute("aria-expanded","false");tg.focus()}};
 $("#lang").onclick=()=>{es=!es;q.set("lang",es?"es":"en");try{localStorage.setItem("slpreview:speakup-lang",q.get("lang"))}catch{}history.replaceState(null,"","?"+q+location.hash);header();draw(false);$("#lang").focus()};
 $("#mode").onclick=()=>{const on=document.body.classList.toggle("dark");try{localStorage.setItem("slpreview:speakup-theme",on?"dark":"light")}catch{}};
}

/* ---- pieces ---- */
const p=(x,c="")=>`<p${c?` class="${c}"`:""}>${x}</p>`,h=x=>`<h2>${x}</h2>`,box=(x,c="")=>`<div class="box ${c}">${x}</div>`,pair=(...x)=>`<div class="pair">${x.join("")}</div>`,fold=(a,b)=>`<details><summary>${a}</summary>${b}</details>`;
const btn=(label,act,c="",more="")=>`<button type="button" class="${c}" data-act="${act}" ${more}>${label}</button>`;
const link=(u,l,c="")=>`<a ${c?`class="${c}" `:""}href="${esc(u)}" target="_blank" rel="noopener noreferrer">${l} ↗</a>`;
const read=x=>link(x.u,t("Read","Leer")+" · "+esc(x.s),"btn");
function face(x){
 const pic=HERITAGE_PORTRAITS[C.k][x.n];
 if(pic)return `<span class="face"><img src="${esc(pic.src)}" alt="" loading="lazy"></span>`;
 const w=x.n.replace(/[“(][^”)]*[”)]/g,"").replace(/,? Jr\.?$/,"").trim().split(/\s+/);
 return `<span class="face" aria-hidden="true" style="--fc:${COLORS[x.c%COLORS.length]}">${esc(w[0][0]+(w.length>1?w[w.length-1][0]:""))}</span>`;
}
const ES_CREDIT={"Public domain":"Dominio público","No known copyright restrictions":"Sin restricciones de derechos de autor conocidas","NASA image guidelines":"Normas de uso de imágenes de la NASA"};
function artLabel(x){const d=HERITAGE_PORTRAITS[C.k][x.n];return d?.ai?(d.symbol?t("AI symbol","Símbolo de IA"):t("AI illustration","Ilustración con IA")):d?.historic?t("Historical artwork","Obra histórica"):""}
function credit(x){const c=HERITAGE_PORTRAITS[C.k][x.n];if(!c)return "";if(c.ai)return p(artLabel(x)+" · Speaking Lab / OpenAI ImageGen · "+(c.symbol?t("A symbol of their story.","Símbolo de su historia."):t("An interpretation. Appearance may differ.","Interpretación artística. El aspecto puede variar.")),"credit");const l=esc(t(c.license,ES_CREDIT[c.license]||c.license)),ch=[c.cropped&&t("cropped","recortada"),c.resized&&t("resized","tamaño modificado"),c.colorized&&t("colorized","coloreada")].filter(Boolean).join(", ");return p(`${t("Image","Imagen")} · ${esc(t(c.credit,c.credit.replace(/^Unknown photographer/,"Fotógrafo desconocido")))} · ${c.licenseUrl?link(c.licenseUrl,l):l} · ${link(c.page,t("Source","Fuente"))}${ch?" · "+ch:""}`,"credit")}
const caution=x=>C.notes&&C.notes[x.n]?box(`<b>${t("Teacher note","Nota del docente")}</b>`+p(two(C.notes[x.n])),"amber"):"";
function field(k,label,hint,stems=[]){
 return `<label for="f-${esc(k)}">${label}<span>${hint||""}</span></label><textarea id="f-${esc(k)}" data-note="${esc(k)}" maxlength="1200">${esc(note(k))}</textarea>${stems.length?fold(t("Need a sentence starter?","¿Cómo empiezo?"),`<div class="row">${stems.map(x=>btn(esc(x),"stem","",`data-k="${esc(k)}"`)).join("")}</div>`):""}`;
}
const flips=list=>`<div class="terms">${list.map(x=>`<button type="button" data-act="flip" aria-pressed="false"><b>${es?x[1]:x[0]} ＋</b><span hidden>${es?x[3]:x[2]}</span></button>`).join("")}</div>`;
function ask(k,label=""){
 const [title,opts,best,why]=C.q[k],a=s.answers[k],did=a!=null;
 return `<div class="ask" id="q${k}" role="group" aria-labelledby="t${k}"><h3 id="t${k}">${label}${two(title)}</h3>${opts.map((o,i)=>`<button type="button" data-act="answer" data-q="${k}" data-i="${i}" ${did?"disabled":""} class="${did?i===best?"yes":i===a?"no":"":""}"><b>${"ABCD"[i]}</b><span>${did&&(i===best||i===a)?two(o).replace(/\.$/,""):two(o)}${did&&i===best?` · <b>${t("Best answer","Mejor respuesta")}</b>`:did&&i===a?` · <b>${t("Your answer","Tu respuesta")}</b>`:""}</span></button>`).join("")}<div id="w${k}" role="status" tabindex="-1">${did?box(`<b>${a===best?t("Right.","Correcto."):t("Not quite.","No exactamente.")}</b> ${two(why)}`,a===best?"mint":"amber"):""}</div></div>`;
}

/* ---- landing ---- */
function home(){
 return `<h1 tabindex="-1">${t("Heritage Speeches","Discursos de herencia")}</h1>${SLBanner.html("heritage",{es})}
 <div class="shelf">${Object.values(COLL).map((c,i)=>{C=c;s=WORK[c.k];const r=starter();return `<a href="#${c.k}" aria-labelledby="t-${c.k}" aria-describedby="d-${c.k}" style="--tone:var(--c-${i?"mint":"violet"})"><span class="art"><img src="media/heritage/cover-${c.k}.webp" alt="" width="1254" height="627"></span><h2 id="t-${c.k}">${two(c.title)}</h2><p id="d-${c.k}">${two(c.blurb)}</p><span class="go">${r?t("Continue →","Continuar →"):t("Explore people →","Conocer a las personas →")}</span></a>`}).join("")}</div>
 ${fold(t("When are the heritage months?","¿Cuándo son los meses de la herencia?"),Object.values(COLL).map(c=>p(`<b>${two(c.title)}.</b> ${two(c.month[0])} ${link(...c.month[1])}`)).join("")+p(t("You can use this page all year. Tell one person’s story without speaking for a whole community.","Puedes usar esta página todo el año. Cuenta la historia de una persona sin hablar por toda una comunidad.")))}
 ${fold(t("Is this graded?","¿Se califica?"),p(t("No. This is extra practice, and there is nothing to submit. For an assigned lesson, go to My Modules.","No. Es práctica adicional y no hay nada que entregar. Para una lección asignada, ve a Mis módulos.")))}`;
}

/* ---- the small TV on a card: a still set until Play; one plays at a time; closing the card stops it ---- */
const clip=x=>HERITAGE_VIDEOS[C.k][x.n],TV="https://www.youtube-nocookie.com/embed/";
const clipTitle=(x,v)=>v.t?`<span lang="${v.es?"es":"en"}">${esc(v.t)}</span>`:esc(x.n);
const clock=n=>Math.floor(n/60)+":"+String(n%60).padStart(2,"0"),clipSec=v=>v.start||v.end?0:HERITAGE_SECONDS[v.id]||0;
const playLabel=x=>esc(t("Play the video about ","Reproducir el video sobre ")+x.n);
const still=x=>btn('<span aria-hidden="true">▶</span>',"play","",`data-id="${x.id}" aria-label="${playLabel(x)}"`);
function tv(x){
 const v=clip(x);if(!v)return "";
 return `<div class="tv" role="group" aria-labelledby="tv-${x.id}"><p class="tvh"><b>SpeechTube</b> <span id="tv-${x.id}">${clipTitle(x,v)}</span></p>
 ${window.SLViewing(v.id,es)}
 ${v.linkOnly?p(t("This one plays only on YouTube.","Este video solo se ve en YouTube.")):`<div class="glass" data-tv="${x.id}">${still(x)}</div>`}
 ${v.context?`<p class="tvl"><b>${t("Historical context","Contexto histórico")}</b></p>`:""}<p class="tvl">${v.ch?esc(v.ch)+" · ":""}${clipSec(v)?clock(clipSec(v))+" · ":""}${link("https://www.youtube.com/watch?v="+v.id+(v.start?"&t="+v.start+"s":""),t("Watch on YouTube","Ver en YouTube"))}</p>${v.note?p(two(v.note)):""}${v.long||clipSec(v)>=600?p(t("Long video. Pick a short part to study.","Video largo. Elige una parte breve para estudiar.")):""}
 ${p(`<b>${t("While you watch","Mientras miras")}</b> `+esc(t(`Find one moment that would help classmates understand this person. Could you build a speech around it?`,`Busca un momento que ayude a la clase a entender a esta persona. ¿Podrías basar un discurso en él?`)))}
 ${v.tape?`<p class="tvl"><a href="${esc(centerLink("speechtube.html",v.tape))}">${t("Take notes in SpeechTube","Tomar notas en SpeechTube")}</a></p>`:""}
 <p class="soft">${t("If the video or its captions don’t work, use the reading below.","Si el video o los subtítulos no funcionan, usa la lectura de abajo.")}</p></div>`;
}
function stopTv(id){document.querySelectorAll("[data-tv]").forEach(g=>{if((!id||g.dataset.tv===id)&&g.querySelector("iframe")){g.innerHTML=still(C.by[g.dataset.tv])}})}
function playTv(b){
 const x=C.by[b.dataset.id],v=clip(x),g=b.closest("[data-tv]"),f=document.createElement("iframe"),lg=es?"es":"en";stopTv();
 const a={autoplay:1,rel:0,playsinline:1,cc_load_policy:1,cc_lang_pref:lg,hl:lg};if(v.start)a.start=v.start;if(v.end)a.end=v.end;
 f.title=x.n+": "+(v.t||"")+" (YouTube)";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";
 f.src=TV+v.id+"?"+new URLSearchParams(a);g.replaceChildren(f);f.focus();
}

/* ---- people ---- */
const chips=()=>[["star",["Featured 12","12 destacados"]],["all",[`All ${C.people.length}`,`Todas (${C.people.length})`]],["tv",["▶ SpeechTube","▶ SpeechTube"]],...(C.people.some(x=>x.ks)?[["ks",["Kansas City & Kansas","Kansas City y Kansas"]]]:[]),...C.cats.map((c,i)=>[String(i),c]).filter(([i])=>C.people.filter(x=>x.c===+i).length>1)];
// Gallery ordering only. Keep the original roster and saved IDs stable.
const familyKeys={
 "Helen Rodríguez Trías":"Rodríguez Trías","Santiago Ramón y Cajal":"Ramón y Cajal",
 "Guillermo González Camarena":"González Camarena","Gabriel García Márquez":"García Márquez",
 "Pam Muñoz Ryan":"Muñoz Ryan","Guillermo del Toro":"del Toro","Oscar De La Hoya":"De La Hoya",
 "W. E. B. Du Bois":"Du Bois","Sojourner Truth":"Truth","Martin Luther King Jr.":"King",
 "Levi Watkins Jr.":"Watkins","Malcolm X":"X","Bad Bunny":"Bad Bunny","Juan Gabriel":"Juan Gabriel",
 "Shakira":"Shakira","Prince":"Prince","Marc Anthony":"Anthony","Ketanji Brown Jackson":"Jackson"
};
const familyKey=n=>familyKeys[n]||n.replace(/,? Jr\.?$/,"").split(" ").pop();
const surnameOrder=new Intl.Collator("en",{sensitivity:"base",ignorePunctuation:true});
const byName=(a,b)=>surnameOrder.compare(familyKey(a.n),familyKey(b.n))||surnameOrder.compare(a.n,b.n);
const hits=()=>{const w=norm(search).split(" ").filter(Boolean);const matches=C.people.filter(x=>(cat==="all"||(cat==="star"?w.length||C.starred.has(x.id):cat==="ks"?x.ks:cat==="tv"?clip(x):x.c===+cat))&&w.every(k=>x.words.some(y=>y.startsWith(k))));return cat==="star"&&!w.length?matches:matches.sort(byName)};
function gallery(){
 return `<label for="find">${t(`Search all ${C.people.length} by name, interest or place`,`Busca entre ${C.people.length} personas por nombre, interés o lugar`)}</label><input id="find" type="search" autocomplete="off" value="${esc(search)}" placeholder="${esc(two(C.tryIt))}"><div class="chips" id="chips" role="group" aria-label="${t("Filter by interest","Filtrar por interés")}"></div><div id="tray"></div><p id="count" role="status" class="soft"></p><ul class="people" id="people"></ul><div id="more"></div>`;
}
function person(x){
 const j=s.ids.indexOf(x.id),full=j<0&&s.ids.length>1;
 return `<li class="${j>=0?"on":""}"><details data-id="${x.id}" ${open.has(x.id)?"open":""}><summary id="s-${x.id}">${face(x)}<span><b>${esc(x.n)}</b>${artLabel(x)?'<small class="kind">'+artLabel(x)+'</small>':''}<small>${j>=0?`✓ ${j?t("Backup","Alternativa"):t("First choice","Primera opción")}`:two(C.cats[x.c])}</small>${clip(x)?`<small class="tvb"><span aria-hidden="true">▶</span> SpeechTube</small>`:""}</span></summary>${caution(x)}${p(two(x.d))}${tv(x)}${read(x)}${full?p(t("You have two people. Remove one to choose someone else.","Ya tienes dos personas. Quita una para elegir a otra."),"soft"):btn(j>=0?t("Remove","Quitar"):s.ids.length?t("Choose as backup","Elegir como alternativa"):t("Choose first","Elegir primero"),"pick",j<0?"main":"",`data-id="${x.id}"`)}${credit(x)}</details></li>`;
}
function people(){
 const all=hits(),list=all.slice(0,limit);
 $("#chips").innerHTML=chips().map(([k,l])=>`<button type="button" data-act="cat" data-c="${k}" aria-pressed="${cat===k&&!(k==="star"&&search.trim())}">${two(l)}</button>`).join("");
 $("#tray").className=s.ids.length?"box tray":"";
 $("#tray").innerHTML=s.ids.length?`<div class="row">${s.ids.map((i,j)=>btn(`${j?t("Backup","Alternativa"):t("First choice","Primera opción")} · ${esc(C.by[i].n)} ×`,"pick","",`data-id="${i}" aria-label="${esc(t("Remove ","Quitar a ")+C.by[i].n)}"`)).join("")}${view==="people"&&s.ids.length===2?`<a class="btn main" href="${resume()}">${t("Plan my speech →","Preparar mi discurso →")}</a>`:""}</div>`:"";
 $("#count").textContent=all.length?all.length+(all.length===1?t(" person"," persona"):t(" people"," personas")):t("No matches. Try a different word or choose All.","Sin resultados. Prueba otra palabra o elige Todas.");
 $("#people").innerHTML=list.map(person).join("");
 $("#more").innerHTML=all.length>list.length?btn(t(`Show ${Math.min(24,all.length-list.length)} more`,`Mostrar ${Math.min(24,all.length-list.length)} más`),"more"):"";
 foot();
}
const resume=()=>{const m=/^([12])\/([1-8])$/.exec(s.at);if(!m)return `#${C.k}/1/1`;const a=+m[1]-1&&canPlan()?1:0;return `#${C.k}/${a+1}/${Math.min(+m[2]-1,reach(a))+1}`};
function browse(){
 const r=starter()&&s.at;
 return `<p class="back"><a href="#">← ${t("Heritage Speeches","Discursos de herencia")}</a></p><section><h1 tabindex="-1">${two(C.title)}</h1><div class="row lead">${p(t("Open a name to meet someone new. When you’re ready, plan a short speech about one person.","Abre un nombre para conocer a alguien. Cuando quieras, prepara un discurso breve sobre una persona."))}<a class="btn main" href="${resume()}">${r?t("Continue my speech plan →","Continuar mi plan →"):t("Plan a speech →","Preparar un discurso →")}</a></div>${gallery()}${C.word?fold(two(C.word[0]),C.word[1].map(x=>p(two(x))).join("")):""}${starter()?`<div class="noprint">${btn(t("Clear my plan and start over","Borrar mi plan y empezar de nuevo"),"clear")}</div>`:""}</section>`;
}

/* ---- workshop ---- */
const goals=()=>pair(box(h(t("Learning objective","Objetivo de aprendizaje"))+p(part?t("I can organize my research into three main points and explain a legacy.","Puedo organizar mi investigación en tres puntos y explicar un legado."):t("I can narrow a topic to one moment and check a source.","Puedo enfocar mi tema en un momento y evaluar una fuente."))),box(h(t("Speaking objective","Objetivo de expresión oral"))+p(part?t("I can say my thesis and preview my three points aloud.","Puedo decir mi tesis y anticipar mis tres puntos en voz alta."):t("I can tell a partner who I chose and why.","Puedo contarle a un compañero a quién elegí y por qué.")),"mint"));
function cover(){
 const ks=part?["Practice this skill. Say your thesis and preview your three main points in order. Ask a partner to repeat the order.","Practica esta habilidad. Di tu tesis y anuncia tus tres puntos principales en orden. Pide a un compañero que repita el orden.","SL.9–10.4 / SL.11–12.4"]:["You narrow a broad topic to one person and a question you can research.","Delimitas un tema amplio al elegir a una persona y una pregunta que puedas investigar.","W.9–10.7 / W.11–12.7"];
 const ready=part?[["I organize three points that support my thesis.","Organizo tres ideas que apoyan mi tesis."],["I introduce my thesis and preview the points in order.","Presento mi tesis y anticipo las tres ideas en orden."]]:[["I choose a person, a backup and a first source.","Elijo una persona, otra opción y una primera fuente."],["I explain why my first choice interests me.","Explico por qué me interesa mi primera opción."]];
 return `<img class="cover" src="media/art/m1/maya-presents-960.webp" alt="${t("Maya speaks to a group of classmates.","Maya habla ante sus compañeros.")}"><div class="talk">${C.talk[part].map(([a,x,y])=>`<div><img src="media/conversations/portraits/${a}.webp" alt=""><p><strong>${TALK[a]}</strong>${t(x,y)}</p></div>`).join("")}</div>${goals()}${fold(t("How this connects to Kansas standards","Conexión con los estándares de Kansas"),p(t(ks[0],ks[1]))+link("https://www.ksde.gov/docs/default-source/csas/ela-standards-horizontal-document.pdf","KSDE · "+ks[2]))}<div class="ready">${h(t("I’m ready when…","Puedo avanzar cuando…"))}<ul>${ready.map(x=>`<li>${two(x)}</li>`).join("")}</ul></div>`;
}
function slide(i){const [sec,title,...rest]=C.deck[+es][i];return `<div class="slide" tabindex="-1"><small>${i+1} / 9 · ${esc(sec)}</small>${h(esc(title))}${rest.map(x=>x.startsWith("https://")?p(link(x,t("Open source","Abrir fuente"))):p(esc(x))).join("")}</div><div class="chips" role="group" aria-label="${t("Slides","Diapositivas")}">${C.deck[0].map((_,j)=>`<button type="button" data-act="slide" data-i="${j}" aria-pressed="${i===j}" aria-label="${t("Slide","Diapositiva")} ${j+1}">${j+1}</button>`).join("")}</div>`}
const model=()=>C.deck?fold(t("See Ellen Ochoa’s 9 slides","Ver las 9 diapositivas de Ellen Ochoa"),`<div id="deck">${slide(0)}</div>`)
 :fold(t("See Maya’s plan for Jackie Robinson","Ver el plan de Maya sobre Jackie Robinson"),`<dl class="plan">${[["Thesis","Tesis"],...C.heads].map((x,i)=>`<dt>${two(x)}</dt><dd>${two(C.sample[i])}</dd>`).join("")}</dl>`);
const headAt=i=>two(C.heads[i])+(C.slides?` · ${t(i===3?"Slide":"Slides",i===3?"Diapositiva":"Diapositivas")} ${C.slides[i]}`:"");
const first=()=>me()?me().n+" — "+me().s+"\n"+me().u:"";
function report(){
 return part?[[t("My person","Mi protagonista"),who()],[t("Thesis","Tesis"),note(key("thesis"))],...C.heads.map((_,i)=>[headAt(i),note(key("k"+i))]),[t("First source","Primera fuente"),first()]]
 :[[t("First choice","Primera opción"),who()],[t("Backup","Alternativa"),C.by[s.ids[1]]?.n],[t("Moment","Momento"),note(key("moment"))],[t("Purpose","Propósito"),note(key("purpose"))],[t("First source","Primera fuente"),first()]];
}
const text=()=>[two(C.title)+" · "+two(STEPS[part][6]),...report().map(([a,b])=>a+"\n"+(b||"—")),...(note(key("reflect"+part))?[t("Reflection","Reflexión")+"\n"+note(key("reflect"+part))]:[])].join("\n\n");
const sheet=()=>`<div class="panel"><dl class="plan" id="plan">${report().map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b||"—")}</dd>`).join("")}</dl></div><div class="row noprint">${btn(t("Copy my plan","Copiar mi plan"),"copy")}${btn(t("Download","Descargar"),"download")}${btn(t("Print","Imprimir"),"print")}</div>`;
const quick=(a,label)=>p(t("This is ungraded practice. Answer both questions, then write a short reflection.","Esta práctica no se califica. Responde ambas preguntas y escribe una reflexión breve."))+ask(a,"1 · ")+(done(a)?ask(a+1,"2 · "):"")+(done(a)&&done(a+1)?field(key("reflect"+part),t("Reflection","Reflexión"),label[0],label[1])+btn(t("Copy my plan and reflection","Copiar mi plan y mi reflexión"),"copy"):"");
function body(){
 const n=esc(who());
 if(!step)return cover();
 if(!part)switch(step){
 case 1:return p(two(C.start))+flips(TERMS)+ask(0);
 case 2:return p(t(`${C.example} is the example. Choose two people for your own speech, a first choice and a backup.`,`${C.example} es el ejemplo. Elige a dos personas para tu discurso, una primera opción y una alternativa.`))+gallery();
 case 3:return p(t("Read about each person, then come back to this tab. Write one moment you might explore for each.","Lee sobre cada persona y vuelve a esta pestaña. Escribe un momento que podrías investigar de cada una."))+pair(...s.ids.map(i=>{const x=C.by[i];return `<div class="panel" style="margin:0">${h(esc(x.n))}${caution(x)}${p(read(x))}${field(key("moment",i),t("A moment worth exploring","Un momento para investigar"),t("Keywords are enough.","Bastan palabras clave."))}</div>`}))+p(t("Check each fact in a second source before you use it.","Verifica cada dato en otra fuente antes de usarlo."),"soft");
 case 4:return p(two(C.sources.lead))+pair(...C.sources.pages.map(([site,title,by,why,u])=>`<div class="box web"><small>${site}</small>${h(two(title))}${p(two(by))}${fold(t("Inspect evidence","Examinar pruebas"),p(two(why))+(u?link(...u):""))}</div>`))+ask(1)+fold(t("What makes a source trustworthy?","¿Cómo sé si una fuente es confiable?"),p(t("Who wrote it? What evidence can you check? Does an independent source agree?","¿Quién la escribió? ¿Qué pruebas puedes verificar? ¿Coincide otra fuente independiente?")));
 case 5:return p(t("Which story do you want to tell? The other person stays as your backup.","¿Qué historia quieres contar? La otra persona será tu alternativa."))+pair(...s.ids.map((i,j)=>box(p(`<b>${j?t("Backup","Alternativa"):"✓ "+t("First choice","Primera opción")}</b>`)+h(esc(C.by[i].n))+p(esc(note(key("moment",i))))+(j?btn(t("Make this my first choice","Hacerla mi primera opción"),"swap"):""),j?"blue":"mint")))+field(key("purpose"),t("What should your classmates understand?","¿Qué quieres que entienda tu clase?"),n,[t(`I want my class to understand how ${who()} faced ___ and why it mattered.`,`Quiero que mi clase entienda cómo ${who()} afrontó ___ y por qué fue importante.`)]);
 case 6:return p(t("Save these notes in your class journal. This doesn’t reserve your topic.","Guarda estos apuntes en tu diario de clase. Esto no reserva tu tema."))+sheet()+box(h(t("Tell a partner","Díselo a un compañero"))+p(t("In 20 seconds, name your person and explain why you picked this moment. Ask what your partner wants to know next.","En 20 segundos, di a quién elegiste y por qué elegiste ese momento. Pregunta qué más quiere saber tu compañero.")),"mint");
 default:return quick(8,[t("What did you learn about choosing a topic or source? Write one or two sentences.","¿Qué aprendiste al elegir un tema o una fuente? Escribe una o dos oraciones."),[t("I narrowed my topic by ___.","Delimité mi tema al ___."),t("I trusted this source because ___.","Confié en esta fuente porque ___.")]])}
 switch(step){
 case 1:return p(t("A main point is one big idea that supports your thesis. A detail is a fact or example that helps explain it.","Un punto principal es una idea que apoya tu tesis. Un detalle es un dato o ejemplo que ayuda a explicarla."))+C.heads.map((_,i)=>fold((i<3?i+1+" · ":t("To finish · ","Para terminar · "))+headAt(i),p(two(C.angles[i])))).join("")+model();
 case 2:return p(two(C.sortLead))+C.sort.map((k,i)=>ask(k,i+1+" · ")).join("")+p(t("Sources · ","Fuentes · ")+C.sortLinks.map(x=>link(...x)).join(" · "),"soft");
 case 3:return box(p(t("What continues because of someone’s work? Winning a prize is an achievement. A program that keeps helping students years later can be a legacy.","¿Qué perdura gracias al trabajo de alguien? Ganar un premio es un logro. Un programa que sigue ayudando a estudiantes años después puede ser un legado.")),"mint")+ask(5);
 case 4:return p(t("Your speech opens with three parts. Tap each one, then write your thesis first.","Tu discurso empieza con tres partes. Toca cada una y escribe primero tu tesis."))+flips(C.intro)+box(h(n)+p(esc(note(key("purpose")))))+field(key("thesis"),t("My thesis","Mi tesis"),t("One sentence. Who is your person, and why does their work matter?","Una oración. ¿Quién es tu protagonista y por qué importa su trabajo?"),[t(`${who()} changed ___ by ___.`,`${who()} cambió ___ al ___.`),t(`The story of ${who()} matters because ___.`,`La historia de ${who()} importa porque ___.`)]);
 case 5:return box(h(n)+p(esc(note(key("thesis")))))+p(t("Write keywords or a research question in each space.","Escribe palabras clave o una pregunta de investigación en cada espacio."))+C.heads.map((x,i)=>field(key("k"+i),two(x),two(C.angles[i]),[C.stems(who())[i]])).join("");
 case 6:return p(C.deck?t("Use this outline when you build your slides. Put your name and topic on Slide 1 and your sources on Slide 9.","Usa este esquema al crear tus diapositivas. Pon tu nombre y el tema en la diapositiva 1 y tus fuentes en la 9."):t("Use this outline when you build your slides. Give each main point a slide and a visual.","Usa este esquema al crear tus diapositivas. Dedica a cada punto una diapositiva y una imagen."))+sheet()+model()+fold(t("Find 3 trustworthy sources","Busca 3 fuentes confiables"),p(t("Use Wikipedia for background, then check the original sources it lists. Wikipedia doesn’t count as one of your three.","Usa Wikipedia para orientarte y revisa las fuentes originales que cita. Wikipedia no cuenta entre tus tres fuentes."))+p(read(me())))+box(p(t("Look up. Say your thesis and preview your three points to a partner without reading the whole plan.","Levanta la vista. Di tu tesis y anuncia los tres puntos a un compañero sin leer todo el plan.")),"mint");
 default:return quick(10,[t("What did rehearsing your plan teach you? Write one or two sentences.","¿Qué aprendiste al ensayar tu plan? Escribe una o dos oraciones."),[t("When I said my thesis aloud, I noticed ___.","Al decir mi tesis en voz alta, noté ___."),t("I still need evidence for ___.","Aún necesito pruebas de ___.")]])}
}
const at=(a,b)=>`#${C.k}/${a+1}/${b+1}`;
function foot(){
 const f=$("#foot");if(!f)return;
 const ok=allowed(part,step),next=step<7?at(part,step+1):part?`#${C.k}`:at(1,0);
 const label=step===0?t("Let’s get started →","Empecemos →"):step===6?t("Quick Check →","Comprobación rápida →"):step<7?t("Continue →","Continuar →"):part?t("Finish →","Terminar →"):t("Open Part 2 →","Abrir la parte 2 →");
 const hint=ok?"":!part&&step===2?t("Choose two people.","Elige a dos personas."):(part?[4,5]:[3,5]).includes(step)?t("Fill each space and replace any ___.","Completa cada espacio y reemplaza los ___."):t("Answer each question to continue.","Responde cada pregunta para continuar.");
 const had=document.activeElement&&f.contains(document.activeElement);
 if(f.dataset.state===String(ok)+hint)return;f.dataset.state=String(ok)+hint;
 f.innerHTML=`<a class="btn" href="${step?at(part,step-1):part?at(0,7):`#${C.k}`}">${t("← Back","← Atrás")}</a><span role="status">${hint}</span>${btn(label,"next","main",`id="next" data-to="${next}" ${ok?"":"disabled"}`)}`;
 if(had)$("#next").focus();
}
function workshop(){
 return `<p class="back"><a href="#${C.k}">← ${two(C.title)}</a></p><section class="sheet"><div class="meter" aria-hidden="true"><i style="width:${(step+1)*12.5}%"></i></div><p class="eyebrow">${part?t("Part 2 · Plan","Parte 2 · Plan"):t("Part 1 · Topic","Parte 1 · Tema")} · ${t("Step","Paso")} ${step+1} / 8</p><h1 tabindex="-1">${two(STEPS[part][step])}</h1>${body()}<div class="foot" id="foot"></div></section><p id="saved" class="soft sheet"></p>`;
}

/* ---- drawing and addresses ---- */
function route(){
 const m=/^#(hispanic|black)(?:\/([12])\/([1-8]))?$/.exec(location.hash),was=C&&C.k;
 if(!m){view="home";C=s=null}
 else{
  C=COLL[m[1]];s=WORK[m[1]];if(was!==C.k){search="";cat="star";limit=24;open.clear();
    const person=C.people.find(x=>x.n===q.get("person"));
    if(person){cat="all";search=person.n;open.add(person.id)}
  }
  if(m[2]){
   view="step";part=+m[2]-1;step=+m[3]-1;
   if(part&&!canPlan()){part=0;step=7}
   const far=reach(part);if(step>far)step=far;
   if(location.hash!==at(part,step))history.replaceState(null,"",location.pathname+location.search+at(part,step));
   s.at=`${part+1}/${step+1}`;
  }else view="people";
 }
}
function draw(focus=true){
 document.documentElement.lang=es?"es":"en";
 const keepC=C,keepS=s;$("#main").innerHTML=view==="home"?home():view==="people"?browse():workshop();C=keepC;s=keepS;
 document.title="Speak Up · "+(C?two(C.title)+(view==="step"?" · "+two(STEPS[part][step]):""):t("Heritage Speeches","Discursos de herencia"));
 if($("#people"))people();else foot();
 if(view==="step")save();
 if(focus){window.scrollTo(0,0);$("h1").focus({preventScroll:true})}
}
const focusOn=id=>{const e=document.getElementById(id);if(e)e.focus({preventScroll:true});return e};
function writeNote(el){s.notes[el.dataset.note]=el.value;if(!el.value)delete s.notes[el.dataset.note];save();foot()}
const ACT={
 next:b=>{location.hash=b.dataset.to},
 play:playTv,
 more:()=>{const n=limit;limit+=24;people();$("#people").children[n]?.querySelector("summary").focus()},
 cat:b=>{cat=b.dataset.c;search="";$("#find").value="";limit=24;people();$(`[data-c="${cat}"]`).focus({preventScroll:true})},
 pick:b=>{const i=b.dataset.id,inTray=!!b.closest("#tray");s.ids=s.ids.includes(i)?s.ids.filter(x=>x!==i):[...s.ids,i].slice(0,2);save();people();if(inTray||!focusOn("s-"+i))$("#find").focus({preventScroll:true});say(s.ids.length+t(" of 2 chosen"," de 2 elegidas"))},
 swap:()=>{s.ids.reverse();save();draw(false);$("#main h1").focus({preventScroll:true});say(t("First choice · ","Primera opción · ")+who())},
 answer:b=>{const k=b.dataset.q;if(done(k))return;s.answers[k]=+b.dataset.i;save();if(step===7)draw(false);else{const e=document.createElement("div");const label=C.sort.includes(+k)&&part?C.sort.indexOf(+k)+1+" · ":"";e.innerHTML=ask(k,label);$("#q"+k).replaceWith(e.firstElementChild);foot()}focusOn("w"+k)?.scrollIntoView({block:"nearest"})},
 flip:b=>{const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);b.lastElementChild.hidden=!on},
 stem:b=>{const el=document.getElementById("f-"+b.dataset.k),x=b.textContent;el.value=(el.value.trim()?el.value.trimEnd()+"\n":"")+x;el.value=el.value.slice(0,1200);writeNote(el);el.focus();const j=el.value.indexOf("___");if(j>=0)el.setSelectionRange(j,j+3)},
 slide:b=>{$("#deck").innerHTML=slide(+b.dataset.i);$(".slide").focus()},
 copy:async()=>{try{await navigator.clipboard.writeText(text());say(t("Copied","Copiado"))}catch{prompt(t("Select and copy","Selecciona y copia"),text())}},
 download:()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text()],{type:"text/plain;charset=utf-8"}));a.download=`Heritage-Speeches-${C.k}-part-${part+1}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
 print:()=>window.print(),
 clear:()=>{if(!confirm(t("Clear your choices, notes and answers for this collection? This can’t be undone.","¿Borrar tus opciones, apuntes y respuestas de esta colección? No se puede deshacer.")))return;Object.assign(s,{ids:[],answers:{},notes:{},at:""});try{localStorage.removeItem(storeKey(C.k))}catch{}draw()}
};
document.addEventListener("click",e=>{const b=e.target.closest("#main [data-act]");if(b&&!b.disabled)ACT[b.dataset.act](b)});
document.addEventListener("input",e=>{if(e.target.id==="find"){search=e.target.value;limit=24;people()}else if(e.target.dataset.note)writeNote(e.target)});
document.addEventListener("toggle",e=>{const d=e.target;if(d.isConnected&&d.dataset&&d.dataset.id){if(d.open)open.add(d.dataset.id);else{open.delete(d.dataset.id);if(C)stopTv(d.dataset.id)}}},true);
/* a cover that cannot load leaves its plain color panel, never a broken picture */
document.addEventListener("error",e=>{if(e.target.matches&&e.target.matches(".art img"))e.target.remove()},true);
window.addEventListener("hashchange",()=>{route();draw()});
header();route();draw(false);savedLine();
})();
