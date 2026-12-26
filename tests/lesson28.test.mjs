// 2.8 Citing Sources Out Loud: one real source, everything else marked as made up, the usual Canvas code, no project needed.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const read = f => readFileSync(new URL("../site/" + f, import.meta.url), "utf8"), page = read("lesson28.html"), js = page.slice(page.indexOf("const V="));

test("2.8 keeps its code, its earlier record and its Canvas text", () => {
  assert.match(js, /b='M2L08 '\+/);
  assert.match(js, /canvas=\(\)=>s\.code\+'\\n\\n'\+\(s\.reflection\|\|''\)\.trim\(\)/);
  assert.doesNotMatch(js, /(setItem|removeItem)\('slpreview:lesson79:/);
  assert.doesNotMatch(js, /heritage-planner|slMySpeeches/);
});
test("invented sources share one made-up town and carry their label", () => {
  assert.doesNotMatch(js, /Northfield|Silver Creek|Parkview|Greenway/, "those names belong to real places");
  assert.match(js, /const record=\(a,b,rows\)=>'<div class="record">'\+made\(\)/);
  assert.match(js, /Made up for practice · not real research/);
  assert.match(js, /Inventado para practicar · no es una investigación real/);
});
test("every picture 2.8 uses is already in the course", () => {
  for (const f of ["media/learn-studio/scene-2-8.webp", ...["attribution-jordan", "expertise-imani", "oral-citation-maya"].map(x => `media/vocabulary/m2-8-${x}.webp`), ...["imani", "jordan"].map(x => `media/conversations/portraits/${x}.webp`)]) assert.ok(existsSync(new URL("../site/" + f, import.meta.url)), f);
});
test("the course opens 2.8 from its own address and still knows the earlier work", () => {
  const learn = read("js/learn.js"), l79 = read("js/lesson79.js");
  assert.match(learn, /num===28\?'lesson28\.html'/);
  assert.match(l79, /if\(read14\(id\)\.done\)return true;/);
  assert.match(l79, /return !!read\(id\)\.code/);
});
test("2.8 knows the written reference on card 2 and every page label", () => {
  assert.match(js, /BOOK\.page\(seen,names,KCUR,'Echlin, G\. \(2024, April 6\)\./); assert.match(js, /BOOK\.page\(furniture\(\)\)/);
});
test("on card 8 the names of the clues are a real answer", () => {
  assert.match(js, /const CLUES=new Set\('who why where when/);
  assert.match(js, /if\(k==='heard'&&s\[k\]/);
});
