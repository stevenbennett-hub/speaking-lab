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

import {ready} from "./module1.mjs";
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
