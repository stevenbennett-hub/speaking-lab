// 2.7 Building APA 7 References: real sources, the usual Canvas code, optional tools, nothing from the Heritage project.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const read = f => readFileSync(new URL("../site/" + f, import.meta.url), "utf8"), page = read("lesson27.html"), js = page.slice(page.indexOf("const V="));

test("2.7 keeps its code, its earlier record and its Canvas text", () => {
  assert.match(js, /b='M2L07 '\+/);
  assert.match(js, /canvas=\(\)=>s\.code\+'\\n\\n'\+\(s\.reflection\|\|''\)\.trim\(\)/);
  assert.doesNotMatch(js, /(setItem|removeItem)\('slpreview:lesson79:/);
  assert.doesNotMatch(js, /heritage-planner|slMySpeeches/);
});
test("references follow APA and match the records checked", () => {
  for (const x of ["author:'Calacal, C.',date:'(2025, May 23)'", "author:'Echlin, G.',date:'(2024, April 6)'", "Alexander, K. (2014). <em>The crossover</em>.", "<em>Science Advances</em>, <em>4</em>(12), Article eaau6200.", "https://doi.org/10.1126/sciadv.aau6200</span></p>"]) assert.ok(js.includes(x), x);
  assert.doesNotMatch(js, /<i>/, "the page's <i> style belongs to the logo and hides italic text in dark theme");
});
test("every picture 2.7 uses is already in the course", () => {
  for (const f of ["media/learn-studio/scene-2-7.webp", ...["reference-maya", "author-imani", "doi-mateo"].map(x => `media/vocabulary/m2-7-${x}.webp`), ...["mateo", "imani"].map(x => `media/conversations/portraits/${x}.webp`)]) assert.ok(existsSync(new URL("../site/" + f, import.meta.url)), f);
});
test("the course opens 2.7 from its own address and still knows the earlier work", () => {
  const learn = read("js/learn.js"), l79 = read("js/lesson79.js");
  assert.match(learn, /num===27\?'lesson27\.html'/);
  assert.match(l79, /if\(read14\(id\)\.done\)return true;/);
  assert.match(l79, /return !!read\(id\)\.code/);
});
test("2.7 shows KCUR's update line, teaches sentence case and keeps addresses out of Listen", () => {
  assert.match(js, /Updated: May 23, 2025 at 4:10 PM CDT/);
  assert.match(js, /capitalization\/sentence-case/);
  assert.doesNotMatch(js, /Copy the headline as it appears/);
  assert.equal((js.match(/class="url"(?! data-own)/g) || []).length, 0);
});
test("headings and buttons are refused in every 2.7 box; details from the source are not", () => {
  assert.match(js, /reason:'detail27'/); assert.match(js, /BOOK\.page\(furniture\(\)\)/); assert.match(js, /pageLine\(s\[k\]\)/);
});
