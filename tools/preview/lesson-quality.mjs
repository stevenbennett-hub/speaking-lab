// Shared rules for the development preview. Keep large embedded media files intact.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';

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
