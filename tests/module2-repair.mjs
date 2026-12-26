import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function audit(files,assert){
 const src=files['js/lesson79.js'], cover=files['js/learn.js'];
 const w={};
 new Function('window',files['js/writing-check.js'])(w);
 assert(files['js/boot.js'].includes('"js/writing-check.js", "js/lesson79.js"'),'writing check dependency');
 const check=new Function('w',src.slice(src.indexOf('function m2Check'),src.indexOf('function generate(c,s)'))+'return m2Check')(w);
 const en=['Which example helped you understand the claim?','My listener remembered the number of books.','I now see why the date matters.','A number is clearer when I explain who was counted.'];
 const es=['¿Qué parte te ayudó a entender la idea?','Mi compañero recordó la fecha.','Ahora sé por qué importa el contexto.','Un ejemplo ayuda al público a entender la idea.'];
 for(const input of [en,es]){
  assert(!check({journal:input},[]),'valid journal');
  for(let i=0;i<4;i++)for(const bad of ['','x','___']){
   const journal=input.slice();journal[i]=bad;
   assert(check({journal},[])?.i===i,'incomplete field '+i);
  }
  assert(check({journal:[...input.slice(0,3),input[1]]},[])?.reason==='duplicate','duplicate');
 }
 const questions=JSON.parse(cover.split('const moduleQuestions=')[1].split(';')[0]);
 const block=cover.slice(cover.indexOf(' if(moduleQuestions[n]){\n  const checks='),cover.indexOf(' sheet.append(ready,foot);foot.append(go);'));
 for(const n of ['2.2','2.9','2.10','2.11'])for(const lang of [0,1]){
  assert(questions[n].en&&questions[n].es,'question '+n);
  const go={},els=[],ready={append:e=>els.push(e)};
  new Function('n','moduleQuestions','ready','make','go','tx',block)(n,questions,ready,(tag,cls,label)=>({tag,style:{},setAttribute(){},label}),go,(...a)=>a[lang]);
  assert(go.disabled,'unanswered '+n);
  const valid=els.filter(e=>e.tag==='button').map(b=>{b.onclick();return !go.disabled});
  assert(valid.length===2&&valid.filter(Boolean).length===1,'goal '+n);
 }
 for(const [name,source] of Object.entries(files)){
  if(name.endsWith('.js'))new Function(source);
  else for(const part of source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new Function(part[1]);
 }
 for(const n of [27,28]){
  const html=files['lesson'+n+'.html'];
  for(const key of ['insight','revision','reflection'])assert(html.includes("F('"+key+"')")&&html.includes("w('"+key+"')"),'journal '+n+key);
  assert(html.includes('const canvas=()=>output()'),'complete Canvas text');
 }
 assert(files['lesson21.html'].includes('d.tryGoal=true'),'2.1 retry');
}
const paths=["js/writing-check.js","lesson28.html","lesson27.html","lesson21.html","js/boot.js","js/lesson79.js","js/learn.js"];
audit(Object.fromEntries(paths.map(p=>[p,readFileSync(new URL('../site/'+p,import.meta.url),'utf8')])),assert);
console.log('Module 2 targeted checks passed. Browser and instructional review still required.');
