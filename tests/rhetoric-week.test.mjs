// Rhetoric in Action and Speech of the Week (Dec 22, 2026; development preview).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
const S = new URL("../site/", import.meta.url), read = p => readFileSync(new URL(p, S), "utf8");
const ctx = { Intl, Date }; vm.createContext(ctx);
for (const f of ["js/schedule.js", "js/rhetoric.js", "js/speech-week.js"]) vm.runInContext(read(f), ctx);
const D = ctx.SLRhetoric.devices, W = ctx.SLSpeechWeek, page = read("speechtube.html"), keys = [...page.matchAll(/^ ?\{"k":"([^"]+)"/gm)].map(m => m[1]);
const pair = (v, at) => { assert.equal(v.length, 2, at); v.forEach(x => assert.ok(typeof x === "string" && x.trim(), at)); };

test("Rhetoric in Action: twelve bilingual devices, one answer each, spread positions and speakers", () => {
  assert.equal(D.length, 12); assert.equal(new Set(D.map(d => d.id)).size, 12);
  const who = {}, best = [0, 0, 0];
  for (const d of D) {
    for (const k of ["name", "def", "ex", "find", "notice", "why"]) pair(d[k], d.id + " " + k);
    assert.equal(d.opts.length, 3, d.id); d.opts.forEach(o => pair(o, d.id + " option"));
    for (const l of [0, 1]) assert.equal(new Set(d.opts.map(o => o[l])).size, 3, d.id);
    assert.ok([0, 1, 2].includes(d.best)); best[d.best]++; who[d.who] = (who[d.who] || 0) + 1;
    assert.ok(existsSync(new URL("media/conversations/portraits/" + d.who.toLowerCase() + ".webp", S)));
    assert.ok(keys.includes(d.tape), d.id + ": " + d.tape + " is not a tape"); assert.match(d.src, /^https:\/\//);
  }
  assert.deepEqual(best, [4, 4, 4]); assert.deepEqual(who, { Jordan: 3, Maya: 3, Imani: 3, Mateo: 3 });
});
test("Rhetoric in Action: no storage, no network, no video of its own", () => {
  for (const f of ["js/rhetoric.js", "js/speech-week.js"]) assert.doesNotMatch(read(f), /localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon|youtu/i, f);
  assert.match(read("js/rhetoric.js"), /https:\/\/www\.americanrhetoric\.com\//);
});
test("Speech of the Week: same speech all week, Monday change, repeats after eight weeks", () => {
  const at = d => W.weekOf(d).item.k, want = ["gettysburg", "moon", "dream", "sotomayor", "douglass", "maathai", "santos", "vargas-llosa"];
  const add = ctx.SLSchedule.addDays;
  assert.deepEqual([...W.list].map(x => x.k), want);
  want.forEach((k, i) => { const mon = add("2027-01-04", i * 7); for (let j = 0; j < 7; j++) assert.equal(at(add(mon, j)), k); assert.equal(at(add(mon, 56)), k); });
  assert.equal(at("2027-01-03"), "vargas-llosa"); assert.equal(at("2026-12-22"), "santos");
  assert.equal(at("2027-03-14"), at("2027-03-08")); assert.notEqual(at("2027-03-15"), at("2027-03-14"));   // daylight saving week
  assert.equal(W.current("2027-01-06").item.k, "gettysburg");
  for (const x of W.list) { assert.ok(keys.includes(x.k), x.k); pair(x.about, x.k); pair(x.ask, x.k); if (x.device) assert.ok(ctx.SLRhetoric.byId(x.device), x.device); }
});
test("Speech of the Week: the week turns at midnight Central Time", () => {
  const today = iso => { ctx.SLSchedule.setPreviewDate(null); return W.weekOf(ctx.SLSchedule.chicagoToday(new Date(iso))).item.k; };
  assert.equal(today("2027-01-11T05:59:00Z"), "gettysburg"); assert.equal(today("2027-01-11T06:00:00Z"), "moon");
});
test("Navigation still has twelve tabs and no new one", () => { assert.doesNotMatch(read("js/student.js") + page.match(/const items=\[.*\];/)[0], /rhetoric/i); });
test("Rhetoric in Action loads before the Theory Library draws", () => { const b = read("js/boot.js"); assert.ok(b.indexOf('"js/rhetoric.js"') > 0 && b.indexOf('"js/rhetoric.js"') < b.indexOf('"js/theory.js"')); });
test("Rhetoric in Action: every device has its own decorative mark, drawn in the page", () => {
  vm.runInContext(read("js/rhetoric-art.js"), ctx); const A = ctx.SLRhetoricArt;
  assert.deepEqual([...A.ids], [...D].map(d => d.id)); const seen = new Set();
  for (const d of D) { const h = A.html(d.id, "rh-art"); seen.add(h); assert.match(h, /^<span[^>]* aria-hidden="true"><svg /); assert.doesNotMatch(h, /<text|<image|<title|href|url\(|NaN|undefined/); }
  assert.equal(seen.size, 12);
});
test("Rhetoric in Action: the approved banner is on the page and on the Theory Library tile", () => {
  const at = "media/phase1/rhetoric-banner-v1.webp"; assert.equal(ctx.SLRhetoric.banner, at); assert.ok(existsSync(new URL(at, S)));
  assert.match(read("js/rhetoric.js"), /<header class="rh-hero">.*<h1 class="sl2-h1">/); assert.match(read("js/theory.js"), /class="rh-door".*rhetoric\(\)\.banner \+ '" alt=""/);
});
test("Theory Library: all 22 entries have their own decorative mark, and college-only entries stay off the high school list", () => {
  vm.runInContext(read("js/theory-art.js"), ctx); vm.runInContext(read("js/theory.js"), ctx);
  const L = JSON.parse(read("data/theory-library.json")), A = ctx.SLTheoryArt, seen = new Set();
  assert.equal(L.entries.length, 22); assert.deepEqual([...A.ids].sort(), L.entries.map(e => e.id).sort());
  for (const e of L.entries) { const h = A.html(e.id, e.kind); seen.add(h); assert.match(h, /^<span class="tl-mark rh-t[vta]" aria-hidden="true"><svg /); assert.doesNotMatch(h, /<text|<image|<title|href|url\(|NaN|undefined/); }
  assert.equal(seen.size, 22);
  const f = path => ctx.SLTheory.core.filter(L, { path }).map(e => e.id);
  assert.equal(f("col").length, 22); assert.equal(f("hs").length, 18); for (const id of ["narrative", "toulmin", "elm", "framing"]) assert.ok(!f("hs").includes(id));
  const b = read("js/boot.js"); assert.ok(b.indexOf('"js/theory-art.js"') > 0 && b.indexOf('"js/theory-art.js"') < b.indexOf('"js/theory.js"'));
});
