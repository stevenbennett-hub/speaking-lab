// Preview lesson controls. Run after the standalone templates and guided scripts have been built.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'

// Keep the student's work in the existing lesson state. Read it at click time.
function exportTools(anchor,number,t,read,needCopy=true){
 if(!anchor)return
 const host=anchor.parentElement
 let row=host.querySelector('.lessonExports')
 if(row&&row.dataset.hasCopy===String(needCopy)&&row.dataset.number===number)return
 row?.remove()
 row=document.createElement('div')
 row.className='lessonExports'
 row.dataset.hasCopy=String(needCopy);row.dataset.number=number
 row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0;max-width:100%'
 const status=document.createElement('small')
 status.role='status'
 const button=(label,action)=>{
  const b=document.createElement('button')
  b.type='button';b.className='btn';b.textContent=label;b.onclick=action
  b.style.cssText='min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere'
  row.append(b)
 }
 if(needCopy)button(t('Copy my work','Copiar mi trabajo'),async()=>{
  const text=read()
  try{await navigator.clipboard.writeText(text);status.textContent=t('Copied.','Se copió.')}
  catch{
   const field=document.createElement('textarea')
   field.readOnly=true;field.value=text;field.setAttribute('aria-label',t('Copy my work','Copiar mi trabajo'))
   status.replaceChildren(t('Select Copy on your device.','Elige Copiar en tu dispositivo.'),field);field.select()
  }
 })
 button(t('Download','Descargar'),()=>{
  const file=document.createElement('a')
  file.href=URL.createObjectURL(new Blob([read()],{type:'text/plain;charset=utf-8'}))
  file.download='Speaking-Lab-'+number+'.txt';file.click()
  setTimeout(()=>URL.revokeObjectURL(file.href),4000)
 })
 row.append(status);anchor.before(row)
}
function fieldText(data,keys){
 return keys.map(k=>data[k]).filter(v=>typeof v==='string'&&v.trim()).join('\n\n')
}
const helpers=exportTools.toString()+'\n'+fieldText.toString()+'\n'
function edit(site,path,fn){
 const file=join(site,path);if(!existsSync(file))return
 const src=readFileSync(file,'utf8'),next=fn(src)
 if(next!==src)writeFileSync(file,next)
}
function early(html,num,last,keys){
 // Existing Canvas-specific buttons retain their limited submission scope.
 const mins=num==='1.3'?45:25
 return html.replace("t('Course essentials','Información del curso')", "t('Course essentials · "+mins+" minutes','Información del curso · "+mins+" minutos')")
 .replace('function save(){',()=>helpers+'function save(){')
 .replace("$('status').textContent=available?",()=>`if(step===${last}||!available){
 const footer=document.querySelector('article footer')
 exportTools(footer,'${num}',t,()=>{
  const record=$('record')?.value||[$('code')?.value,$('copyText')?.value].filter(Boolean).join('\\n')
  return record||[t('Draft','Borrador'),fieldText(s,${JSON.stringify(keys)})].join('\\n\\n')
 },!$('code'))
}
$('status').textContent=available?`)
}
function voices(html){
 return html.replace("$('footer').innerHTML='<details>", "$('footer').innerHTML=d.i!==0?'':'<details>")
 .replace(/if\(!stored&&d.i!==8\)\$\('footer'\).innerHTML\+=button\('copy'.*?;if\(focus===true\)/,'if(focus===true)')
 .replace("$('#saved').textContent=stored?",()=>`const prior=document.getElementById('recoveryTools')
 if(stored||d.i===8)prior?.remove()
 else if(!prior)$('footer').insertAdjacentHTML('beforeend','<div id="recoveryTools" class="actions">'+button('copy',t('Copy draft','Copiar borrador'))+button('download',t('Download','Descargar'))+'<div id="copyResult" role="status"></div></div>')
$('#saved').textContent=stored?`)
 .replace("mode(),d.code,...evidence()", "mode(),d.done?d.code:t('Draft','Borrador'),...evidence()")
 .replace('.flip em{font-size:.94rem;color:var(--muted)}','.flip em{font-size:1rem;color:inherit}')
}
function research(html,num){
 return html.replace("+(s.k?targets79():'')+page()",'+page()')
 .replace(/\+'<div class="chips">'\+B\(T\('Copy research notes'.*?\+'<\/div>'/g,'')
 .replace("function save(){",()=>helpers+"function save(){")
 .replace("D('saved').textContent=ok?",()=>`const footer=D('app')?.querySelector('footer')
 if(footer){
  if(!ok||s.k===7)exportTools(footer,'${num}',T,()=>[
   s.finished&&hasReflection()?result():T('Draft','Borrador'),
   textNotes(),note('judgment'),note('reflection')
  ].filter(Boolean).join('\\n\\n'))
  else footer.parentElement.querySelector('.lessonExports')?.remove()
 }
 D('saved').textContent=ok?`)
}
function speech(html){
 return html.replace('+targets79()+content()', '+content()')
 .replace('+tools30())',')').replace('+wrap(tools30())','')
 .replace("+button(L('Download notes|Descargar notas'),'file30()')+'</div></section>", "+'</div></section>")
 .replace("function save(){",()=>helpers+"function save(){")
 .replace("const note=document.getElementById('saved')",()=>`const footer=document.querySelector('#app footer')||document.querySelector('footer')
 if(footer){
  if(n===7||!saved)exportTools(footer,num,T,()=>[
   complete?token:T('Draft','Borrador'),
   ((plan&&picks.length)||picks.length>=2)?export30():picks.map(i=>people[i].n).join('\\n'),
   fieldText(notes,Object.keys(notes).filter(k=>!k.startsWith('why')&&!/^p[0-9]+x/.test(k)))
  ].filter(Boolean).join('\\n\\n'))
  else footer.parentElement.querySelector('.lessonExports')?.remove()
 }
 const note=document.getElementById('saved')`)
}
function shared(js){
 // Keep each lesson's state in memory if a browser starts refusing writes mid-lesson.
 return js.replace('const memory={}, key=id=>',()=>helpers+`
const failedSaves=new Set()
function workTools79(id,state,failed){
 const box=document.querySelector('.lesson79[data-lr-lesson="'+id+'"]')
 const nav=box?.querySelector('.lr-nav')
 if(!nav||!catalog[id])return
 const es=document.documentElement.lang==='es',t=(a,b)=>es?b:a
 const final=!!box.querySelector('.final79')
 if(!final&&!failed){box.querySelector('.lessonExports')?.remove();return}
 exportTools(nav,catalog[id].num,t,()=>[
  state.code||t('Draft','Borrador'),
  fieldText(state,['text','tryA','tryB','change','opening','closing']),
  ...(state.times||[]).map(String)
 ].filter(Boolean).join('\\n\\n'),!box.querySelector('.result79 code'))
 const row=box.querySelector('.lessonExports')
 if(row){
  row.style.order='-3'
  if(failed&&!row.querySelector('.saveFailure')){
   const warn=document.createElement('p');warn.className='saveFailure';warn.role='status'
   warn.textContent=t('Saving is unavailable. Copy or download before leaving.','No se puede guardar. Copia o descarga tu trabajo antes de salir.')
   row.prepend(warn)
  }else if(!failed)row.querySelector('.saveFailure')?.remove()
 }
}
const memory={}, key=id=>`)
 .replace('try{return JSON.parse(localStorage.getItem(key(id))', 'if(failedSaves.has(id))return memory[id];try{return JSON.parse(localStorage.getItem(key(id))')
 .replace("try{localStorage.setItem(key(id),JSON.stringify(s));return true}catch{return false}",`try{localStorage.setItem(key(id),JSON.stringify(s));failedSaves.delete(id)}catch{failedSaves.add(id)}
 if(typeof document!=='undefined'&&document.querySelector&&typeof queueMicrotask==='function')queueMicrotask(()=>workTools79(id,s,failedSaves.has(id)))
 return !failedSaves.has(id)`)
 .replace('stage.before(top);',`if(i>0||box.querySelector('.openingGoals77,.cover78,.stu-objectives'))objectives.remove()
 if(i===0&&L.minutes?.hs)box.dataset.lessonMinutes=String(L.minutes.hs)
 stage.before(top);`)
 .replaceAll('.adFlip .adMeaning{font-size:18px;', '.adFlip .adMeaning{color:var(--fcInk);font-size:18px;')
}
export function applyControls(site){
 for(const [name,num,last,keys] of [
  ['finding-your-voice','1.1',9,['life','plan','asked','r','feel','goal']],
  ['lesson12','1.2',9,['thanks','work','board','asked','heardBack','change','reflection']],
  ['locker55','1.3',10,['detail','homeThought','first','list','story1','story2','story3','asked']]
 ])edit(site,name+'.html',s=>early(s,num,last,keys))
 for(const n of ['why-speak-now','two-voices'])edit(site,n+'.html',voices)
 for(const n of [5,6])edit(site,'lesson2'+n+'.html',s=>research(s,'2.'+n))
 edit(site,'speech-v43.html',speech)
 edit(site,'js/lesson79.js',shared)
 for(const file of ['learn','learn-guided'])edit(site,'js/'+file+'.js',s=>s
  .replace("cover.append(bar,sheet);sheet.append(label,title);","if(lr?.dataset.lessonMinutes)label.textContent+=' · '+lr.dataset.lessonMinutes+tx(' minutes',' minutos');cover.append(bar,sheet);sheet.append(label,title);")
  .replace("links.style.padding='8px 0';","links.style.padding='8px 0';links.className='overviewLinks';")
  .replace('f.style.height=Math.max(360,Math.min(10000,d.height))', "if(f.nextElementSibling?.classList.contains('overviewLinks'))f.nextElementSibling.hidden=!d.intro;f.style.height=Math.max(360,Math.min(10000,d.height))"))
 for(const file of ['finding-your-voice','lesson12'])edit(site,file+'.html',s=>s.replace('{wyVoice:', '{intro:step===1,wyVoice:'))
}
