const hpLabels=[
'Choose your person|Elige a tu protagonista','Find your focus|Define tu enfoque','Collect evidence|Reúne pruebas','Build your speech|Organiza el discurso','Give credit|Cita tus fuentes','Plan your slides|Prepara tus diapositivas','Rehearse|Ensaya','Presentation day|Día de la presentación','Reflect|Reflexiona']
const hpTips=[
'Find two people whose stories interest you. Check availability with your teacher. Saving a name here does not reserve it.|Busca dos personas cuyas historias te interesen. Confirma con tu docente quién está disponible. Guardar un nombre aquí no lo reserva.',
'What should your classmates understand about this person? Turn that idea into a question your sources can answer.|¿Qué debe entender la clase sobre esta persona? Convierte esa idea en una pregunta que tus fuentes puedan responder.',
'Read one passage, look away and explain it in your own words. Look back to check what the source actually says.|Lee un fragmento, aparta la vista y explícalo con tus palabras. Vuelve a leerlo para comprobar lo que dice.',
'Give each point a job. Show where the story starts, what changed and what stood in the way. Then explain why it matters today.|Explica dónde empieza la historia, qué cambió y qué obstáculos hubo. Después explica por qué importa hoy.',
'Say the source name before the fact. A listener should know where the evidence came from without seeing a slide.|Nombra la fuente antes de dar el dato. Quien escucha debe saber de dónde viene la información sin ver la diapositiva.',
'Choose three visuals that help explain a point. Describe what each one teaches and credit its creator.|Elige tres imágenes que expliquen una idea. Describe qué enseña cada una y menciona a su autor.',
'Try the same words twice. Change one pause or emphasis. Ask your listener what stood out the second time.|Di las mismas palabras dos veces. Cambia una pausa o el énfasis. Pregunta qué se destacó la segunda vez.',
'Check the slides, then put them aside. Try your first and last lines from memory or with your usual supports.|Revisa las diapositivas y déjalas a un lado. Practica el inicio y el cierre de memoria o con tus apoyos habituales.',
'Think of one moment when someone reacted. What would you keep or change for your next audience?|Recuerda un momento en que alguien reaccionó. ¿Qué mantendrías o cambiarías para tu próximo público?']
const hpLinks=[['topic-and-purpose'],['topic-and-purpose','credible-sources'],['gale-search-strategies','reading-research-notes','supporting-evidence'],['thesis-organization','speech-outlines'],['apa-references','oral-citations'],['supporting-evidence'],['listening-peer-feedback'],['audience-analysis'],['listening-peer-feedback']]
const hpSkills=['Know your audience|Conoce al público','Listen and respond|Escucha y responde','Topic and purpose|Tema y propósito','Claims and main points|Afirmaciones e ideas principales','Check a source|Evalúa una fuente','Take research notes|Toma apuntes','APA references|Referencias APA','Oral citations|Citas orales','Organize a thesis|Organiza la tesis','Outline a speech|Esquema del discurso','Use evidence|Usa pruebas']
const hpIds=['audience-analysis','listening-peer-feedback','topic-and-purpose','credible-sources','gale-search-strategies','reading-research-notes','apa-references','oral-citations','thesis-organization','speech-outlines','supporting-evidence']
const H=x=>x.split('|')[+!!es],hpTitle=()=>H('Heritage Speech Planner|Planificador del discurso de herencia cultural'),hpPeople=()=>HERITAGE_DATA[spring?'black':'hispanic'].people
const hpCSS=`
.hp{display:grid;grid-template-columns:255px minmax(0,1fr);gap:20px;margin:20px 0;align-items:start}
.hp aside,.hp section{border-radius:22px;background:var(--card);border:1px solid var(--edge);padding:20px;min-width:0;margin:0}
.hp aside{padding:12px;display:grid;gap:5px}.hp aside button{display:flex;width:100%;text-align:left;align-items:center;gap:10px;background:transparent;color:var(--ink);padding:10px;border:1px solid transparent;justify-content:flex-start;font-size:15px;line-height:1.3}
.hp aside button[aria-current]{background:#5c35ce;color:white}.hp aside b{border:1px solid currentColor;min-width:28px;border-radius:50%;line-height:26px;text-align:center}
.hp aside progress{width:100%;accent-color:#7851e9}.hp aside div{padding:10px}.hp h2{margin:7px 0 14px}.hp h3{margin-top:18px}.hp .coach,.hp .paper{padding:16px;border-radius:15px;background:var(--soft);margin:14px 0;overflow-wrap:anywhere}.hp .paper{border-left:4px solid #23aa91;white-space:pre-wrap}.hp details{border:1px solid var(--edge);margin:12px 0;border-radius:15px;padding:14px}.hp summary{cursor:pointer;font-weight:750}.hp textarea{min-height:82px}.hp select{box-sizing:border-box;width:100%;font:inherit;padding:12px;border-radius:12px;color:var(--ink);background:var(--card);border:1px solid var(--edge)}
.hp a{color:var(--vio);font-weight:700;text-decoration:underline;text-underline-offset:3px}.hp .links{display:flex;gap:12px;flex-wrap:wrap;margin:15px 0}.hp label{display:block;margin:14px 0}.hp strong,.hp p{overflow-wrap:anywhere}.hp .row,.hpTools{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.hpTools{margin:16px 0}.hpTools small{flex:1;min-width:140px}.hp button:focus-visible,.hpTools button:focus-visible{outline:3px solid #df8918;outline-offset:2px}.hp .stage{color:var(--vio);font-weight:800;letter-spacing:.08em;font-size:13px}.hp .line{display:none}.hp .warn{border-left:5px solid #e68a33;padding:12px}
@media(max-width:800px){.hp{grid-template-columns:1fr;gap:12px}.hp aside{display:flex;flex-wrap:wrap}.hp aside div{width:100%}.hp aside button{width:auto;flex:1 1 29%;padding:6px;flex-direction:column;justify-content:flex-start;font-size:13px;text-align:center}.hp section{padding:15px}.hpTools button{font-size:14px}}
`
function hpRead(k){try{return JSON.parse(localStorage.getItem('slpreview:'+k)||sessionStorage.getItem('slpreview:'+k)||'{}')||{}}catch{return {}}}
function hpLegacy(){
 if(!spring)return []
 const a=hpRead('sl30:2.3'),b=hpRead('sl30:2.4'),c=hpRead('sl:2.6:split:v1'),rows=[]
 for(const x of [a,b]){
  let i=x.picks?.[0],who=hpOld[i];if(!who)continue
  let copy={subject0:who}
  if(x===a){copy.backup0=hpOld[x.picks[1]];copy.why0=a.notes?.['why'+i]}
  else for(let j=0;j<5;j++)copy['p'+j]=b.notes?.['p'+i+'x'+j]
  rows.push([x===a?'2.3':'2.4',copy])
 }
 let i=hpRoster.indexOf(c.person)
 if(i>=0){let r={subject0:c.person};['question0','publisher0','url0','fact0','trust0','oral0'].forEach((k,j)=>r[k]=c.notes?.['r'+i+'_'+j]);if(r.fact0||r.url0||r.question0)rows.push(['2.6',r])}
 return rows
}
function hpImport(i){
 let row=hpLegacy()[i];if(!row)return
 let copy=row[1]
 if(d.subject0&&d.subject0.trim()!==copy.subject0){alert(H('Different person. Your draft is unchanged.|Es otra persona. Tu borrador no ha cambiado.'));return}
 if(!confirm(H('Check the name and notes. Fill empty fields only for |Confirma el nombre y los apuntes. ¿Completar solo los campos vacíos para ')+copy.subject0+'?'))return
 for(let [k,v] of Object.entries(copy))if(typeof v==='string'&&v.trim()&&!d[k])d[k]=v
 save();render()
}
function hpOldWork(){
 let rows=hpLegacy()
 if(!rows.length)return ''
 return '<details><summary>'+H('Review earlier Module 2 work|Revisar trabajo anterior del módulo 2')+'</summary><p>'+H('Check the name first. Older lessons used list positions. Original notes stay in the lesson storage.|Verifica el nombre. Las lecciones anteriores usaban posiciones en la lista. Los apuntes originales se conservan.')+'</p>'+rows.map(([num,r],i)=>'<div class=paper>'+num+' · '+esc(Object.values(r).filter(Boolean).join('\n'))+'</div>'+B(H('Use empty fields only|Usar solo campos vacíos'),'hpImport('+i+')')).join('')+'</details>'
}
function hpGallery(){
 let a=hpPeople(),idx=a.findIndex(x=>x.n===d.subject0),person=a[idx]
 return '<label>'+H('Browse the gallery|Explorar la galería')+'<select onchange="hpChoose(this.value)"><option value="">'+H('Choose a profile or type a name below|Elige un perfil o escribe un nombre abajo')+'</option>'+a.map((x,i)=>'<option value="'+i+'" '+(i===idx?'selected':'')+'>'+esc(x.n)+'</option>').join('')+'</select></label>'+(person?'<div class=paper><strong>'+esc(person.n)+'</strong>\n'+esc(person.d[+!!es])+'\n<a target="_blank" rel="noopener" href="'+esc(person.u)+'">'+esc(person.s)+' ↗</a></div>':'')+heritage()+box('backup',0,H('Backup choice|Segunda opción'))+box('why',0,H('Why might my classmates care?|¿Por qué le interesaría a mi clase?'))+'<p>'+H('Register your choice in class. Each speaker needs a different person.|Registra tu elección en clase. Cada estudiante debe elegir a una persona distinta.')+'</p>'+hpOldWork()
}
function hpChoose(v){if(v==='')return;let who=hpPeople()[+v].n;if(d.subject0&&d.subject0!==who&&!confirm(H('Change the name only? Review your existing notes before using them.|¿Cambiar solo el nombre? Revisa los apuntes antes de usarlos.'))){render();return}d.subject0=who;save();render()}
const hpSrc=['Publisher or author|Editorial o autor','Title and date|Título y fecha','Link or publication details|Enlace o datos de publicación','Evidence in my own words|Pruebas con mis palabras','Why I trust it and which point it supports|Por qué confío en la fuente y qué idea respalda','APA reference|Referencia APA','What I will say aloud to give credit|Cómo citaré la fuente en voz alta']
const hpKeys=['publisher','title','url','fact','trust','apa','oral']
function hpSources(credit){
 return [0,1,2].map(i=>'<details '+(i===0?'open':'')+'><summary>'+H('Source |Fuente ')+(i+1)+' · '+esc(d['publisher'+i]||H('New entry|Nueva entrada'))+'</summary>'+(credit?'<div class=paper>'+esc(hpKeys.slice(0,4).map(k=>d[k+i]).filter(Boolean).join('\n')||H('Add evidence in stage 3.|Agrega pruebas en la etapa 3.'))+'</div>':'')+hpKeys.map((k,j)=>(j>=5)===credit?box(k,i,H(hpSrc[j])):'').join('')+'</details>').join('')
}
function hpCheck(k,label){return '<label><input type="checkbox" data-key="'+k+'" '+(d[k]?'checked':'')+'> '+label+'</label>'}
function hpPart(i){let old=t;t=i;try{return panel()}finally{t=old}}
function hpSection(j){
 switch(j){
 case 0:return hpGallery()
 case 1:return box('purpose',0,H('My purpose|Mi propósito'),H('To explain to my classmates how…|Explicar a mi clase cómo…'))+box('question',0,H('What research question will guide me?|¿Qué pregunta guiará mi investigación?'))+hpCheckpoint(1)
 case 2:return '<div class=paper>'+esc(d.question0||H('Start with your question in stage 2.|Empieza con tu pregunta en la etapa 2.'))+'</div>'+box('search',0,H('Search terms|Palabras clave'))+hpSources(false)
 case 3:return '<div class=paper>'+esc([d.purpose0,d.question0,d.fact0,d.fact1,d.fact2].filter(Boolean).join('\n')||H('Your purpose and notes will appear here.|Aquí aparecerán tu propósito y tus apuntes.'))+'</div>'+fields().slice(0,6).map((x,k)=>box('p',k,x)).join('')+hpCheckpoint(3)
 case 4:return hpSources(true)+B(H('Combine references for my slides|Reunir referencias para mis diapositivas'),'hpCombine()')+box('p',6,fields()[6])+box('p',7,fields()[7],H('Describe tools and help you used.|Describe las herramientas y la ayuda que usaste.'))
 case 5:return hpPart(2)+hpCheckpoint(5)
 case 6:return '<details><summary>'+tabs()[3]+'</summary>'+hpPart(3)+'</details><details><summary>'+tabs()[4]+'</summary>'+hpPart(4)+'</details>'+hpPart(5)+box('score',0,H('Speech score · mark a short passage|Partitura oral · marca un fragmento'),H('Use / for a pause and CAPITALS for emphasis.|Usa / para una pausa y MAYÚSCULAS para dar énfasis.'))+box('focus',0,H('One delivery change for take two|Un cambio para el segundo intento'))+box('coach',0,H('Partner or self-coaching · skill, moment and effect|Comentario propio o de tu pareja · técnica, momento y efecto'))
 case 7:return '<details><summary>'+tabs()[6]+'</summary>'+hpPart(6)+'</details>'+(es?reqES[3]:data[3].req).map((x,k)=>hpCheck('check'+k,k?esc(x):months()[term]+' · '+H('I registered my choice in class.|Registré mi elección en clase.'))).join('')+hpCheck('readyTime',H('I practiced for 3–5 minutes using my usual supports.|Practiqué de 3 a 5 minutos con mis apoyos habituales.'))+hpCheck('presented',H('I presented my speech.|Presenté mi discurso.'))
 case 8:return box('a',0,H('What worked well?|¿Qué salió bien?'))+box('moment',0,H('What did you notice or learn from your audience?|¿Qué observaste o aprendiste del público?'))+box('a',1,H('What will you try next time?|¿Qué probarás la próxima vez?'))+'<p>'+H('Review your work, then use Copy or Download. Submit the requested parts in Canvas yourself.|Revisa tu trabajo y usa Copiar o Descargar. Entrega lo solicitado en Canvas.')+'</p>'
 }}
function hpCombine(){let refs=[d.apa0,d.apa1,d.apa2].filter(Boolean).sort().join('\n\n');if(!refs)return;if(d.p6&&!confirm(H('Replace the reference list with these entries?|¿Reemplazar la lista de referencias con estas entradas?')))return;d.p6=refs;save();render()}
function hpCheckpoint(j){return '<div class=coach><strong>'+H('Teacher checkpoint|Revisión con tu docente')+'</strong><p>'+H('Show this draft to your teacher. Record the feedback and your next step.|Muestra el borrador a tu docente. Anota sus comentarios y tu siguiente paso.')+'</p>'+box('feedback',j,H('Feedback and revision|Comentarios y cambios'))+'</div>'}
function hpDone(x){return hpLabels.filter((_,j)=>x?.['stage'+j]).length}
function hpText(){
 const rows=[hpTitle(),months()[term]+' · '+semesterKey,meta(3),hpDone(d)+'/9 · '+H('Self-check|Autoevaluación')]
 function add(k,label){if(typeof d[k]==='string'&&d[k].trim())rows.push(label+'\n'+d[k].trim())}
 function section(j){rows.push((d['stage'+j]?'✓ ':'○ ')+(j+1)+' · '+H(hpLabels[j]))}
 section(0);add('subject0',H('Person|Persona'));add('backup0',H('Backup|Alternativa'));add('why0',H('Audience connection|Conexión con el público'))
 section(1);add('purpose0',H('Purpose|Propósito'));add('question0',H('Research question|Pregunta de investigación'));add('feedback1',H('Teacher feedback|Comentarios del docente'))
 section(2);add('search0',H('Keywords|Palabras clave'))
 function sources(start,end){for(let i=0;i<3;i++)for(let j=start;j<end;j++)add(hpKeys[j]+i,(i+1)+' · '+H(hpSrc[j]))}
 sources(0,5);section(3);fields().slice(0,6).forEach((l,j)=>add('p'+j,l));add('feedback3',H('Teacher feedback|Comentarios del docente'))
 section(4);sources(5,7);add('p6',fields()[6]);add('p7',fields()[7]);section(5)
 fields().forEach((l,j)=>{if(val('s',j))rows.push(l+'\n'+val('s',j));add('v'+j,H('Visual|Imagen'))});add('feedback5',H('Teacher feedback|Comentarios del docente'))
 section(6);fields().forEach((l,j)=>{for(let [k,name] of [['c',tabs()[3]],['w',tabs()[4]],['q',H('Delivery|Expresión oral')]])add(k+j,l+' · '+name)})
 add('score0',H('Speech score|Partitura oral'));add('focus0',H('Change|Cambio'));add('coach0',H('Feedback|Comentarios'))
 section(7);(es?reqES[3]:data[3].req).forEach((x,j)=>rows.push((d['check'+j]?'✓ ':'○ ')+x));rows.push((d.readyTime?'✓ ':'○ ')+'3–5 min',(d.presented?'✓ ':'○ ')+H('Presented|Presentado'))
 section(8);add('a0',H('Strength|Fortaleza'));add('moment0',H('Audience|Público'));add('a1',H('Next time|Próxima vez'));return rows.join('\n\n')
}
async function hpCopy(){let text=hpText();try{await navigator.clipboard.writeText(text);$('#status').textContent=H('Copied. Paste into Canvas yourself.|Copiado. Pega el texto en Canvas.')}catch{let el=$('#hpCopy');el.hidden=false;el.value=text;el.select()}}
function hpFile(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([hpText()],{type:'text/plain;charset=utf-8'}));a.download=semesterKey+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
function hpScreen(){
 let j=t,done=hpDone(d)
 let tools='<div class=hpTools>'+B('← '+H('My Speeches|Mis discursos'),'go(-1)','subtle')+'<small id=status role=status>'+statusText()+'</small>'+B(H('Copy for Canvas|Copiar para Canvas'),'hpCopy()')+B(H('Download|Descargar')+' ↓','hpFile()','primary')+'</div><textarea id=hpCopy aria-label="Canvas" hidden readonly></textarea>'
 let steps='<aside aria-label="'+hpTitle()+'"><div><strong>'+H('My progress|Mi progreso')+' · '+done+'/9</strong><progress max=9 value="'+done+'"></progress><small>'+H('Self-check · saved on this device|Autoevaluación · en este dispositivo')+'</small></div>'+hpLabels.map((l,i)=>'<button '+(i===j?'aria-current="step"':'')+' onclick="go(3,'+i+')"><b>'+(d['stage'+i]?'✓':i+1)+'</b>'+H(l)+'</button>').join('')+'</aside>'
 let links=hpLinks[j].map(k=>{let i=hpIds.indexOf(k);return '<a href="'+projectLink('index.html','#/concept/u2-'+k)+'">2.'+(i+1)+' · '+H(hpSkills[i])+' ↗</a>'}).join('')
 return tools+hero(hpTitle(),months()[term]+' · '+meta(3),3,H('My Speeches|Mis discursos')+'　/　'+H('Semester |Semestre ')+(term+1))+'<div class=hp>'+steps+'<section><div class=stage>'+H('STAGE |ETAPA ')+(j+1)+' / 9</div><h2>'+H(hpLabels[j])+'</h2>'+(j?'<strong>'+esc(d.subject0||H('Choose a person in stage 1|Elige una persona en la etapa 1'))+'</strong>':'')+'<div class=coach><strong>🐾 '+H('Duke’s tip|Consejo de Duke')+'</strong><br>'+H(hpTips[j])+'</div>'+hpSection(j)+'<hr><div class=links>'+links+'</div>'+hpCheck('stage'+j,H('I finished this stage|Terminé esta etapa'))+'<div class=row>'+(j?B(H('← Back|← Atrás'),'go(3,'+(j-1)+')'):'')+(j<8?B(H(hpLabels[j+1])+' →','go(3,'+(j+1)+')','primary'):B(H('Copy for Canvas|Copiar para Canvas'),'hpCopy()','primary'))+'</div></section></div><footer>'+H('Check Canvas for deadlines. Nothing is submitted automatically.|Consulta las fechas en Canvas. Nada se entrega automáticamente.')+'</footer>'
}
const hpStyle=document.createElement('style');hpStyle.textContent=hpCSS;document.head.append(hpStyle)
document.addEventListener('change',e=>{if(n===3&&/^stage\d$/.test(e.target.dataset.key||'')){d[e.target.dataset.key]=e.target.checked;save();render()}})
if(params.get('planner')==='heritage'||location.hash==='#heritage'){
 let target=Number(params.get('stage'));go(3,target>=1&&target<=9&&Number.isInteger(target)?target-1:db[3]?.hpStep||0)
}else render()
