// The shared Module 1 and Unit 6 writing check: what students may write, in any language, and what it explains.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const vm = await import("node:vm");
const src = readFileSync(new URL("../site/js/writing-check.js", import.meta.url), "utf8");
const box = { module: { exports: {} } }; box.globalThis = box; vm.runInNewContext(src, box);
const W = box.module.exports;
const say = (v, o) => { const r = W.check(v, o); return r.ok ? "ok" : r.reason; };

const Q = { kind: "question", hints: ["Why did you…?", "¿Por qué decidiste…?"], prompts: ["What follow-up question did you ask?", "¿Qué pregunta de seguimiento hiciste?"] };
const R = { hints: ["Today she… Write in any language.", "Hoy ella… Escribe en cualquier idioma.", "At first I thought… Now…", "Use an example. While I was speaking…"], prompts: ["What did Maya do today that would help you listen?"], models: ["“How did that help on your second try?”", "“You looked puzzled, so I’ll add that my mom handed me the key that morning.”"] };

test("genuine questions pass, however short and in any script", () => {
  for (const v of ["Why?", "¿Por qué?", "Por que", "لماذا؟", "什么？", "为什么", "Why did you pause?", "¿Por qué guardaste la llave?", "How did you know", "Tell me more about the camera", "I asked why she paused", "ဘာကြောင့်လဲ", "ເປັນຫຍັງ", "Kwa nini?", "Camera?", "ทำไม", "Tại sao bạn dừng lại?", "Maxaad u joogsatay?"])
    assert.equal(say(v, Q), "ok", v);
});
test("genuine short responses pass, however short and in any script", () => {
  for (const v of ["Today she paused.", "Hoy ella respiró.", "Hoy pausó", "She breathed first", "她停顿了", "今天她停了一下", "ယနေ့ သူမ ရပ်နားခဲ့သည်", "ມື້ນີ້ນາງຢຸດ", "توقفت اليوم", "At first I thought pauses were bad. Now I use them.", "My blue key", "Three times she stopped", "It’s clearer", "Okay so she paused"])
    assert.equal(say(v, R), "ok", v);
});
test("a quoted example stays part of the answer", () => {
  for (const v of ["Mateo asked “How did that help on your second try?” and it made me think.", "“How did that help on your second try?” That question made me slow down.", "I noticed she said today she would try again."])
    assert.equal(say(v, R), "ok", v);
});
test("blank, copied, unfinished, filler and duplicate writing is explained", () => {
  const cases = [["", "blank"], ["   ", "blank"], ["…!!", "blank"], ["Today she", "unfinished"], ["Today she…", "unfinished"], ["At first I thought… Now…", "unfinished"], ["Use an example. While I was speaking", "unfinished"], ["What did Maya do today that would help you listen?", "copied"], ["How did that help on your second try?", "copied"],
    ["This ___ matters", "unfinished"], ["blue green purple", "filler"], ["rojo azul", "filler"], ["asdf asdf", "filler"], ["aaaa bbbb", "filler"], ["ok", "filler"], ["idk", "filler"], ["I don’t know", "filler"], ["No lo sé", "filler"], ["不知道", "filler"], ["Today she idk", "filler"], ["1 2 3", "filler"], ["word word word", "filler"], ["a b c", "filler"], ["paused", "detail"]];
  for (const [v, want] of cases) assert.equal(say(v, R), want, JSON.stringify(v));
  assert.equal(say("She breathed first.", { ...R, peers: ["she breathed FIRST"] }), "duplicate");
});
test("a question field asks for a question and says how to fix it", () => {
  for (const [v, want] of [["Why did you…?", "unfinished"], ["¿Por qué decidiste…?", "unfinished"], ["What follow-up question did you ask?", "copied"], ["blue green purple", "filler"], ["my key is old", "question"], ["ok?", "ok"], ["idk", "filler"]])
    if (v !== "ok?") assert.equal(say(v, Q), want, v);
  assert.equal(say("my key is old?", Q), "ok");
  for (const v of ["¿Por qué?", "Why?"]) assert.equal(say(v, { kind: "question", hints: ["Why…?", "¿Por qué…?"] }), "ok", v);
});
test("a label can be one word, and a coaching moment comes from the opening", () => {
  const o = { kind: "label", within: "Esta llave me recuerda mi primer trabajo." };
  for (const v of ["llave", "primer trabajo", "Mi primer trabajo", "RECUERDA"]) assert.equal(say(v, o), "ok", v);
  assert.equal(say("bicicleta", o), "moment");
  assert.equal(say("钥匙", { kind: "label", within: "这把钥匙让我想起第一份工作" }), "ok");
  assert.equal(say("the coach", { kind: "label", hints: ["I would speak to…"] }), "ok");
  assert.equal(say("I would speak to", { kind: "label", hints: ["I would speak to…"] }), "unfinished");
});
test("every reason has a message in both languages", () => {
  for (const r of ["blank", "unfinished", "copied", "filler", "duplicate", "question", "detail", "moment"]) for (const es of [false, true]) assert.ok(W.message(r, es).length > 10);
  assert.notEqual(W.message("filler", false, "question"), W.message("filler", false));
});
test("finished work keeps counting while it is unchanged", () => {
  const s = W.keep({ done: true, earned: true, notice: "blue green purple" }, ["notice", "asked"]);
  assert.ok(W.kept(s, "notice")); s.notice = "blue green"; assert.ok(!W.kept(s, "notice"));
  assert.ok(!W.kept(W.keep({ notice: "x" }, ["notice"]), "notice"));
});
test("an unreadable draft is set aside, and its answers and code come back", () => {
  const mem = {}; const w2 = { module: { exports: {} }, localStorage: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } } }; w2.globalThis = w2; vm.runInNewContext(src, w2);
  mem.k = '{"notice":"She said \\"hi\\" twice","earned":true,"code":"M1L08V1 2/2 F0 OK #ABCD","marks":{"0":"P"},"learned":"cut of';
  const r = w2.module.exports.load("k");
  assert.equal(r.state.notice, 'She said "hi" twice'); assert.equal(r.state.earned, true); assert.equal(r.state.code, "M1L08V1 2/2 F0 OK #ABCD"); assert.equal(r.state.learned, undefined);
  assert.equal(mem["k:recovered"], mem.k);
  mem.k = "5"; assert.equal(JSON.stringify(w2.module.exports.load("k").state), "{}");
});

test('a copied prompt from another field cannot stand in for an answer',()=>{
 const book=W.book();
 book.ask('learned','What did you learn from your partner?','I learned that…');
 book.ask('changed','How did that change your thinking?','At first I thought… Now…');
 assert.equal(book.check('changed','What did you learn from your partner?').reason,'copied');
 assert.equal(book.check('changed','My partner heard the ending.').ok,true);
});
test('journal prompts in all six modules reject verbatim copies in either language',()=>{
 const source=readFileSync(new URL('../site/js/lesson79.js',import.meta.url),'utf8');
 const catalog=JSON.parse(source.split('const catalog=')[1].split('\n};')[0]+'}');
 const modules=new Set();
 for(const lesson of Object.values(catalog)){
   modules.add(lesson.num.split('.')[0]);
   for(const text of lesson.prompt)assert.equal(say(text,{prompts:lesson.prompt}),'copied',lesson.num);
   for(const text of ['Today she paused.','Hoy hizo una pausa.','她停顿了。'])assert.equal(say(text,{prompts:lesson.prompt}),'ok',lesson.num);
 }
 assert.equal(modules.size,6);
});

test("Original short responses survive the bilingual directions check", () => {
 const b=W.book();
 for(const x of ["Say it in your own words and give credit aloud.","Lee los dos papeles en voz alta."]) {
   b.ask("page",x);
   assert.equal(b.check("reflection",x).reason,"copied");
 }
 b.ask("asked","What did you ask?","¿Por qué…?");
 assert.equal(b.check("asked","¿Por qué…?",{kind:"question"}).ok,false);
 assert.equal(b.check("asked","¿Por qué?",{kind:"question"}).ok,true);
 for(const x of ["Es ruido semántico.","Es honesta.","He nodded."])assert.equal(b.check("reflection",x).ok,true);
 b.line("He looked away. She stopped.");
 assert.equal(b.check("reflection","He looked away. She stopped.").reason,"copied");
 assert.equal(b.check("reflection","He looked away. I thought he was confused.").ok,true);
});

test("earlier answers keep counting box by box, and never move to another box", () => {
 const KEYS=["asked","learned","why"];
 const s={done:true,code:"M1L04V2 0/2 F0 OK #AAAA",asked:"ok",learned:"",why:"because"};
 W.keep(s,KEYS);
 assert.equal(W.kept(s,"asked"),true);
 s.why="ok"; assert.equal(W.kept(s,"why"),false,"text kept for one box does not count in another");
 s.why="because"; assert.equal(W.kept(s,"why"),true);
 assert.equal(W.kept({...s,done:false,earned:false},"asked"),false);
 // Lists saved by the earlier version turn into boxes, in order, and do not credit a changed box.
 const list={earned:true,asked:"ok",learned:"new words",why:"ok",kept:["ok","old words","because"]};
 W.keep(list,KEYS);
 assert.deepEqual({...list.kept},{asked:"ok"});
 assert.equal(W.kept(list,"why"),false);
 assert.equal(s.code,"M1L04V2 0/2 F0 OK #AAAA");
});
test("copied card text is explained with any label, in either language", () => {
 const b=W.book();
 b.ask("asked","What follow-up question did you ask?","Why did you…?");
 b.page("<h2>Your turn</h2><p>To explain to my classmates how Maya fixed the bike.</p>","Explicar a mi clase cómo Maya arregló la bicicleta.");
 for(const x of ["To explain to my classmates how Maya fixed the bike.","Purpose · To explain to my classmates how Maya fixed the bike.","Best answer: To explain to my classmates how Maya fixed the bike","Maya said: “To explain to my classmates how Maya fixed the bike.”","Propósito · Explicar a mi clase cómo Maya arregló la bicicleta.","ok To explain to my classmates how Maya fixed the bike."])
   assert.equal(b.check("why",x).reason,"copied",x);
 for(const x of ["“To explain to my classmates how Maya fixed the bike.” My grandfather taught me that too.","Maya fixed the bike.","Mi clase quiere saber más.","她修好了自行车","She fixed it"])
   assert.equal(b.check("why",x).ok,true,x);
 assert.equal(b.check("why","M1L09V1 2/2 F0 OK #7KQ2").reason,"copied");
 b.page("What happened?");
 assert.equal(b.check("asked","What happened?",{kind:"question"}).ok,true,"a real question may also appear on a card");
 assert.equal(b.check("name","To explain to my classmates how Maya fixed the bike.",{kind:"label",cards:false}).ok,true);
});
test("priming a lesson never shows the check a student’s writing", () => {
 const s=W.showing({solo:true},["asked","why"],2,{cue:0});
 assert.deepEqual([s.solo,s.asked,s.why,s.done,s.kept,s.open1,s.q1,s.cue],[true,"","",undefined,undefined,true,2,0]);
});
test("Module 1, 2.1 and Unit 6 lessons register their cards with the shared check", () => {
 for(const f of ["lesson14","lesson15","lesson16","lesson17","lesson18","lesson19","lesson110","lesson21","lesson27","lesson28","two-voices","why-speak-now"]){
   const page=readFileSync(new URL(`../site/${f}.html`,import.meta.url),"utf8");
   assert.match(page,/\.watch\(/,f); assert.match(page,/\.keep\(/,f); assert.match(page,/\.kept\(/,f);
 }
});
test("a question starter plus the student’s own words is a question, even when a button uses the same words", () => {
 const b=W.book();
 b.ask("asked","What did you ask?","Why did you…?");b.ask("asked","¿Qué preguntaste?","¿Por qué…?");b.ask("notice","What did you notice?","She… because…");
 b.page("<button>Pause</button><button>Slow down</button><h2>Stop</h2><p>Haz una pausa</p>","Why did you wait before the last word?","She paused before the last word because");
 for(const x of ["Why did you pause?","Why did you slow down?","Why did you stop?","¿Por qué haz una pausa?"])assert.equal(b.check("asked",x,{kind:"question"}).ok,true,x);
 for(const x of ["Why did you wait before the last word?","Why did you…?","Slow down","Best question: Why did you wait before the last word?"])assert.equal(b.check("asked",x,{kind:"question"}).ok,false,x);
 assert.equal(b.check("notice","She paused before the last word because").ok,false);
});
test("a model shown after writing: a full copy is explained, shared words are not", () => {
 const b=W.book();b.page("Your purpose");b.exact("To explain to new students how a neighbor helped start the garden.");
 for(const x of ["To explain to new students how a neighbor helped start the garden.","Purpose · To explain to new students how a neighbor helped start the garden","Your purpose. To explain to new students how a neighbor helped start the garden."])assert.equal(b.check("p",x).reason,"copied",x);
 for(const x of ["To explain to new students how a neighbor helped.","How a neighbor helped start the garden with seeds."])assert.equal(b.check("p",x).ok,true,x);
});
