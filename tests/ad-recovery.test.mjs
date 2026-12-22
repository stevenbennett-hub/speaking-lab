import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read = p=>readFileSync(new URL('../site/'+p,import.meta.url),'utf8');
const scripts = [...read('ad-detective.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function boot(lang,store,from="labs"){
 const events={},app={focus(){},setAttribute(){}};
 const ctx={URLSearchParams,location:{search:'?lang='+lang+'&from='+from,hash:'#/'},
   localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
   document:{documentElement:{dataset:{}},querySelector:s=>['#app','#main'].includes(s)?app:null,addEventListener:(k,f)=>events[k]=f},
   scrollTo(){},addEventListener:(k,f)=>events[k]=f};
 ctx.window=ctx;
 for(const script of scripts)vm.runInNewContext(script,ctx);
 const go=hash=>{ctx.location.hash='#/'+hash;events.hashchange();return app.innerHTML};
 const click=dataset=>{events.click({target:{closest:()=>({dataset})}});return app.innerHTML};
 return {ctx,go,click};
}
for(const lang of ['en','es']) test('Ad Detective preview '+lang,()=>{
 const store=new Map([['addetective-v1','student'],['addetective-mastery-v1','production']]);
 const {ctx,go,click}=boot(lang,store);
 assert.equal(ctx.document.documentElement.lang,lang);
 assert.equal(ctx.AD.CASES.length,6);
 for(const c of ctx.AD.CASES){
   go('case/'+c.id);
   for(const step of ['0','1','2','3','4']){
     const html=click({step});
     if(step==='0'){
       assert.equal((html.match(/class="adLine"/g)||[]).length,2);
       assert.ok(html.includes(lang==='es'?'Objetivo de expresión oral':'Speaking objective'));
       assert.equal((html.match(/class="btn primary" data-step/g)||[]).length,1);
       assert.ok(!html.includes('data-begin'));
     }
     if(step==='1'){
       assert.ok(html.includes('/ad-detective/assets/videos/'+c.file+'.mp4'));
       for(const code of ['en','es'])assert.ok(html.includes(c.file+'.'+code+'.vtt'));
     }
     if(step==='4')assert.match(html,/<textarea/);
   }
 }
 const dates=()=>JSON.parse(store.get('slpreview:addetective-mastery-v1')).cases;
 assert.deepEqual(dates(),{});
 for(const page of ['notebook','report','glossary','teacher'])assert.match(go(page),/<main/);
 go('case/1');click({step:'3'});
 const state=ctx.__AD.state();
 for(const c of ctx.AD.CASES){
   const a=state.cases[c.id].a;
   if(c.workspace)a.ws={v:c.moments.map(m=>m.tags[0])};
   else c.analyze.forEach((q,i)=>{
     if(q.type==='mc')a[i]={ok:true,sel:q.o.findIndex(o=>o[2])};
     if(['sort','judge'].includes(q.type))a[i]={v:q.items.map(it=>it[1])};
   });
 }
 click({showans:'0'});
 assert.equal(Object.keys(dates()).length,5);
 assert.ok(!dates()[1]);
 click({retrymc:'0'});
 assert.ok(!dates()[1]);
 state.cases[1].a[0]={ok:true};click({step:'4'});
 assert.equal(Object.keys(dates()).length,6);
 assert.equal(boot(lang,store).ctx.__AD.state().cases[1].step,4);
 assert.equal(store.get('addetective-v1'),'student');
 assert.equal(store.get('addetective-mastery-v1'),'production');
});
test('All three entry points target the preview copy',()=>{
 const studio=JSON.parse(read('data/studios.json')).experiences.find(e=>e.id==='ad-detective');
 assert.equal(studio.status,'available');assert.equal(studio.href,'ad-detective.html');
 for(const name of ['resources-v2','learn','student','build']){
  const src=read('js/'+name+'.js');new vm.Script(src);assert.match(src,/ad-detective\.html/);
 }
});

test('Course handoff, saved case and shared theme',()=>{
 const store=new Map([['slpreview:speakup-theme','dark']]);
 const {go,click,ctx}=boot('en',store,'lesson');
 assert.match(go('case/3'),/Back to Lesson 6.7/);
 assert.equal(ctx.document.documentElement.dataset.theme,'dark');
 click({step:'1'});
 assert.match(go(''),/href="#\/case\/3">Continue where you left off/);
 assert.match(boot('es',store,'resources').go('case/2'),/Volver a Recursos/);
 assert.match(boot('en',store,'unknown').go('case/2'),/Back to Module 6 labs/);
});
