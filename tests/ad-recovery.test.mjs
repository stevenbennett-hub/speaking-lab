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
       assert.ok(html.includes('media/ad-detective/'+c.file+'.webp'));
       assert.ok(readFileSync(new URL('../site/media/ad-detective/'+c.file+'.webp',import.meta.url)).length>1000);
       assert.match(html,lang==='es'?/class="pic78"[^>]+alt="[^"]*(sostiene|se prueba|muestra|señala|maneja)/:/class="pic78"[^>]+alt="[^"]*(holds|tries|shows|points|operates)/);
       assert.equal((html.match(/media\/conversations\/portraits\//g)||[]).length,2);
       assert.ok(html.includes(lang==='es'?'Objetivo de expresión oral':'Speaking objective'));
       assert.equal((html.match(/class="start78" data-step/g)||[]).length,1);
       assert.ok(!html.includes('data-begin'));
       const order=['meter78','sheet78','label78','title78','pic78','exchange77','goalpair-learn','goalpair-speak','ks77','ready78','foot78','notes78','lr-sources'];
       let last=-1;
       for(const k of order){const pos=html.indexOf('class="'+k+'"');assert.ok(pos>last,k);last=pos}
       assert.ok(html.includes(lang==='es'?'Conexión con los estándares de Kansas':'How this connects to Kansas standards'));
       assert.ok(html.includes('SL.9–10.3 / SL.11–12.3'));
       assert.ok(html.includes('https://www.ksde.gov/docs/default-source/csas/ela-standards-horizontal-document.pdf'));
       assert.equal((html.split('class="ready78"')[1].split('</ul>')[0].match(/<li>/g)||[]).length,2);
       assert.ok(!html.includes('class="steps"'));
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
 assert.match(go('case/3'),/Back to Lesson 6\.9/);
 assert.equal(ctx.document.documentElement.dataset.theme,'dark');
 click({step:'1'});
 assert.match(go(''),/href="#\/case\/3">Continue where you left off/);
 assert.match(boot('es',store,'resources').go('case/2'),/Volver a Recursos/);
 assert.match(boot('en',store,'unknown').go('case/2'),/Back to Module 6 labs/);
});

test('Ad Detective keeps the master lesson cover styles in both themes and at the phone breakpoint',()=>{
 const source=read('js/learn.js');
 const start=source.indexOf('body .cover78{--ink78:');
 const end=source.indexOf('\\n}\\n@media print',start);
 assert.ok(start>=0&&end>start);
 const css=source.slice(start,end).replaceAll('\\n','\n');
 assert.ok(css.includes('--learn78:') && css.includes('--speak78:') && css.includes('pair78') && css.includes('data-theme=dark'));
 assert.ok(read('ad-detective.html').includes(css),'Compare the Ad Detective cover against the current lesson template');
});

test('Three paired investigations keep native navigation, lesson numbers and credit separate',()=>{
 const context={SLBuild:{preview:true},addEventListener(){},SLCardChecks:{code:(id)=>id},document:{createElement:()=>({}),head:{append(){},appendChild(){}}}};
 context.window=context;
 vm.runInNewContext(read('js/lesson79.js'),context);
 vm.runInNewContext(read('js/learn.js'),{window:context});
 const core=context.SLLearn.core,flow=context.SL79,manifest=JSON.parse(read('data/learn/index.json'));
 assert.deepEqual([...core.validateManifest(manifest,{}).errors],[]);
 const ids=manifest.placements.filter(p=>p.lesson.startsWith('u6-')&&p.kind==='initial').sort((a,b)=>a.key.localeCompare(b.key)||a.order-b.order).map(p=>p.lesson);
 assert.equal(ids.length,13);
 for(let i=6;i<13;i++){
   const id=ids[i],cfg=flow.catalog[id];
   assert.equal(cfg.num,'6.'+(i+3));
   if(i<12)assert.equal(cfg.next,ids[i+1]);
   if(i>8)continue;
   const L=JSON.parse(read('data/learn/'+id+'.json'));
   assert.equal(core.validateLesson(L,{file:id}).errors.length,0);
   assert.deepEqual([...core.cardsFor(L,'hs')].map(card=>card.id),['c01','c02','c03','c04','c05','c09','c07']);
   const s={a:[0,0],text:'I compared the ads.',tried:true,cases:{}};
   assert.equal(flow.generate(cfg,s),false);
   const [a,b]=cfg.cases;
   assert.equal(a,2*(i-6)+1);assert.equal(b,a+1);
   s.cases[a]=true;assert.equal(flow.generate(cfg,s),false);
   s.cases[b]=true;assert.equal(flow.generate(cfg,s),true);
   assert.equal(s.code,['M6L09','M6L10','M6L11'][i-6]);
 }
});

for(const lang of ['en','es'])test('Embedded case handoff, notebook and revision recovery '+lang,()=>{
 const saved=new Map();
 function open(id){
  const events={},reports=[],app={querySelectorAll(){return []}},ctx={URLSearchParams,location:{origin:'https://school.example',search:'?inline='+id+'&lang='+lang,hash:'#/case/'+id},
   localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
   parent:{postMessage:(m,origin)=>{assert.equal(origin,'https://school.example');reports.push(m)}},
   document:{body:{classList:{add(){}}},documentElement:{dataset:{}},querySelector:s=>s==='#app'?app:null,addEventListener:(k,f)=>events[k]=f},scrollTo(){},addEventListener:(k,f)=>events[k]=f};
  ctx.window=ctx;for(const script of scripts)vm.runInNewContext(script,ctx);
  function send(type,dataset,value){events[type]({target:{dataset,value,closest(){return this}}})}
  return {app,reports,ctx,click:d=>send('click',d),input:(d,v)=>send('input',d,v),change:(d,v)=>send('change',d,v)};
 }
 const sentence='We can make a fairer claim by giving the comparison group and describing exactly what changed in the experiment.';
 for(let id=1;id<=6;id++){
   const {ctx,app,reports,click,input,change}=open(id),c=ctx.AD.CASES[id-1];
   assert.equal(reports.at(-1).missing,0);
   assert.ok(app.innerHTML.includes(c.file+'.webp'));
   assert.doesNotMatch(app.innerHTML,/class="meter78"|class="ks77"|class="ready78"/);
   click({step:'1'});assert.ok(app.innerHTML.includes(c.file+'.mp4'));click({watched:''});click({step:'2'});
   for(let i=0;i<3;i++){click({tag:c.moments[i].tags[0],m:String(i)});click({cmp:String(i)});assert.ok(!ctx.__AD.state().cases[id].cmp[i]);input({why:String(i)},"My own evidence explains this choice.");click({cmp:String(i)});assert.ok(ctx.__AD.state().cases[id].cmp[i])}
   assert.equal(reports.at(-1).missing,3);click({step:'3'});
   for(const [index,it] of c.analyze.entries()){
     const i=String(index);
     if(it.type==='mc')change({mc:i},String(it.o.findIndex(x=>x[2])));
     if(['sort','judge'].includes(it.type))it.items.forEach((v,j)=>change({grid:i,j:String(j)},v[1]));
     if(['option','rewrite'].includes(it.type)){input({text:i},'Case '+id+' alternative\nStudy with friends\nUse a paper calendar and review notes');click({rev:i})}
     if(it.type==='inspect')it.items.forEach((x,j)=>{input({need:i,j:String(j)},'Case '+id+' sample size please');click({insp:i,j:String(j)})});
   }
   if(c.workspace){c.moments.forEach((m,j)=>change({ws:String(j)},m.tags[0]));for(const wsw of ['p1','p2','rw','cc'])input({wsw},'Case '+id+' pitch '+sentence)}
   click({step:'4'});input({w:'eval'},'too short');assert.equal(reports.at(-1).missing,4);
   input({w:'eval'},'Evaluation '+id+' '+sentence);assert.equal(reports.at(-1).missing,-1);
   assert.equal(open(id).reports.at(-1).missing,-1);
 }
 for(const pair of [1,3,5]){
   const session=boot(lang,saved,'lesson&pair='+pair);
   const shown=session.go('notebook');
   for(let i=1;i<=6;i++){
     const here=i===pair||i===pair+1;
     assert.equal(shown.includes('Evaluation '+i),here);
     assert.equal(session.ctx.__AD.nbText().includes('Evaluation '+i),here);
   }
   assert.ok(session.click({showpairs:''}).includes('Evaluation 6'));
   assert.ok(session.ctx.__AD.nbText().includes('Evaluation 1'));
 }
 const nb=boot(lang,saved).go('notebook');
 for(let i=1;i<=6;i++)assert.ok(nb.includes('Evaluation '+i));
 for(const str of ['Case 4 alternative','Case 5 sample size','Case 6 pitch'])assert.ok(nb.includes(str));
});

test('All twelve illustrated terms have distinct artwork and bilingual descriptions',()=>{
 const source=read('js/lesson79.js'),match=source.match(/const vocabArt=(\{[\s\S]*?\});\nfunction teachingPair/);
 assert.ok(match,'term illustration registry');
 const art=JSON.parse(match[1]),used=new Set();
 for(const id of ['u6-fallacies-ads','u6-ad-social-pressure','u6-ad-ethical-persuasion']){
   const lesson=JSON.parse(read('data/learn/'+id+'.json'));
   const terms=lesson.cards.find(c=>c.id==='c02').terms;
   assert.equal(terms.length,4);
   assert.deepEqual(Object.keys(art[id]).sort(),[...terms].sort());
   for(const term of terms){
     const [slug,en,es]=art[id][term];
     assert.ok(en.length>10 && es.length>10 && en!==es);
     assert.ok(!used.has(slug));used.add(slug);
     const b=readFileSync(new URL('../site/media/vocabulary/'+slug+'.webp',import.meta.url));
     assert.equal(b.toString('ascii',0,4),'RIFF');
     assert.equal(b.toString('ascii',8,12),'WEBP');
     assert.ok(b.length<100000,'optimized for student devices');
   }
 }
 assert.equal(used.size,12);
});
