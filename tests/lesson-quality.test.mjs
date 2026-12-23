import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reflectionReady,lockerGoal,guided,shared,standalone,players} from '../tools/preview/lesson-quality.mjs';
const read=p=>readFileSync(new URL('../site/'+p,import.meta.url),'utf8');

test('Locker goal is bilingual, specific and independent of the day goal',()=>{
 const goal=lockerGoal('w01d1',{id:'u1-symbols-and-meaning'});
 assert.equal(goal.check.options.filter(o=>o.correct).length,1);
 for(const lang of ['en','es']){
   assert.ok(goal.data.objectives.learn[lang] && goal.data.objectives.lang[lang]);
   assert.match(goal.check.prompt[lang],/Virtual Locker|casillero virtual/);
   for(const o of goal.check.options) assert.ok(o.feedback[lang] && o.text[lang]);
 }
 const s=guided(read('js/learn.js'));
 new Function(s);
 assert.ok(s.includes('checks:[locker.check]'));
});
test('Reflection requirements cover embedded lessons and brief multilingual responses',()=>{
 for(const s of [undefined,'','x','  é ','___','My idea ___','!!!','xxx xxx','123'])assert.equal(reflectionReady(s),false);
 for(const s of ['I paused.','Más pausas.','停顿','قرأت ببطء'])assert.equal(reflectionReady(s),true);
 for(const p of players){
   const html=standalone(p,read(p));
   const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.includes('function reflectionReady'));
   assert.ok(scripts.length,p);
   for(const script of scripts)new Function(script);
 }
});
test('Every shared lesson separates feedback, reflection and practice credit',()=>{
 const source=shared(read('js/lesson79.js'));
 new Function(source);
 const start=source.indexOf('const catalog='),end=source.indexOf('const caseBuild=');
 assert.ok(start>=0 && end>start);
 const {catalog,generate}=new Function('w',source.slice(start,end)+';return {catalog,generate}')({SLCardChecks:{code:(id,r)=>({id,...r})}});
 assert.ok(Object.keys(catalog).length>=45);
 for(const c of Object.values(catalog)){
   assert.equal(c.qs.length,2);
   for(const [prompt,choices,key,why] of c.qs)for(const l of [0,1]){
     assert.ok(prompt[l] && choices[l][key] && why[l],c.num);
     assert.doesNotMatch(why[l],/^\s*¡?(?:Yes|Sí|Correct|Correcto)[.! ,]/i,c.num);
   }
   const state={tried:true,cases:Object.fromEntries((c.cases||[]).map(n=>[n,true])),a:c.qs.map(q=>q[2]),text:'I paused.'};
   for(const text of ['','x','I ___'])assert.equal(generate(c,{...state,text}),false,c.num);
   assert.equal(generate(c,{...state,a:[0]}),false);
   if(c.cases)assert.equal(generate(c,{...state,cases:{}}),false);
   for(let right=0;right<=2;right++){
     const student={...state,a:c.qs.map((q,i)=>i<right?q[2]:(q[2]+1)%q[1][0].length)};
     assert.equal(generate(c,student),true,c.num);
     assert.equal(student.code.right,right);
   }
 }
});
