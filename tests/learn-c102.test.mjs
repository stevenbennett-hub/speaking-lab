// C10.2 (Nov 25, 2026): daily-lesson narration. Every step of the daily lesson can be narrated with the one L4 player
// (optional, never autoplays, pause/replay), the daily scripts have their own generated inventory for the toolkit, step
// descriptions narrate exactly what is on screen, and sentence-frame blanks are read as a word. No recordings exist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { C, ROOT, SITE, narrationData } from "./tools/learn-lib.mjs";
import vm from "node:vm";

const csv = f => readFileSync(join(ROOT, "docs/learn/narration", f), "utf8");
const data = narrationData({}, { schema: 1, days: {} }, { schema: 1, items: {} });

test("daily narration inventory is the validator's --daily output and covers the seven daily steps", () => {
  const out = execFileSync("node", ["tests/tools/learn-validate.mjs", "--scripts", "--daily"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
  assert.equal(out, csv("narration-daily-inventory.csv"));
  const rows = out.trim().split("\n").slice(1), ids = rows.map(r => r.split(",")[0].replace(/"/g, ""));
  assert.equal(rows.length, 810);
  for (const re of [/^day:w\d\dd[1-5]:learn$/, /^day:w\d\dd[1-5]:lang$/, /^day:w\d\dd[1-5]:success$/, /^journal:[a-z0-9-]+:prompt$/, /^journal:[a-z0-9-]+:frames$/, /^journal:[a-z0-9-]+:share$/])
    assert.ok(ids.some(i => re.test(i)), String(re));
  for (const k of Object.keys(C.EXPECT)) assert.ok(ids.includes("stage:" + C.expectId(k) + ":expect"), k);
  assert.ok(!/___/.test(out), "blanks are read as a word");
  assert.equal(csv("narration-inventory.csv"), execFileSync("node", ["tests/tools/learn-validate.mjs", "--scripts"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }), "the lesson inventory is unchanged");
  assert.ok(!existsSync(join(SITE, "media/narration")), "still no recordings in the site");
});

test("step descriptions: each stage names the EXPECT text it shows, and its narration id reads exactly that text", () => {
  const S = C.stages({ journal: true, objchecks: [{}], speech: true, apply: true, concepts: [
    { id: "a@w01d1", kind: "initial" }, { id: "b@w01d1", kind: "review" }, { id: "c@w01d1", kind: "initial", repeat: { finished: true, first: "x" } },
    { id: "d@w01d1", kind: "initial", repeat: { finished: false, first: "x" } }, { id: "e@w02d1", kind: "initial", fallback: "w02d1" }] });
  for (const st of S) {
    assert.deepEqual(st.expect, C.EXPECT[st.expectKey], st.id);
    const id = "stage:" + C.expectId(st.expectKey) + ":expect";
    for (const lg of ["en", "es"]) assert.equal(C.audioState(id, lg, data, {}).script, st.expect[lg], id + " " + lg);
  }
  assert.deepEqual(S.map(s => s.expectKey), ["objectives", "objcheck", "journal", "share", "speech", "concept", "review", "revisitDone", "revisitOpen", "fallback", "apply", "reflect"]);
  assert.equal(C.expectKey("revisit-done"), "revisitDone"); assert.equal(C.expectId("revisitOpen"), "revisit-open");
  // The Guided Learning view narrates the stage's own description (before C10.2 a review step read the concept description).
  // Updated Nov 28, 2026 (class meeting redesign): the heading block narrates the screen's own description; the class
  // wrap-up reads the reflect text it shows, and a speech day's agenda the speech text (same rule, new code).
  assert.match(readFileSync(join(SITE, "js/learn.js"), "utf8"), /narrDay\("stage:" \+ expectId\(s\.screen === "agenda" && GL\.pieces\.speech \? "speech" : s\.screen === "wrap" \? "reflect" : s\.expectKey \|\| s\.kind \|\| s\.screen\) \+ ":expect"/);
});

test("sentence frames: blanks are read as 'blank' / 'espacio en blanco' (updated C10.4: Mr. Bennett's wording) in objectives and journal starters", () => {
  const D = { lessons: { w01d4: { lang: { en: "Say \"When I feel ___, I can ___.\"", es: "Di «Cuando me siento ___, puedo ___»." } } }, journals: [{ id: "j1", frames: { en: ["___ helps because ___."], es: ["___ ayuda porque ___."] } }], narration: { items: {} } };
  assert.equal(C.audioState("day:w01d4:lang", "en", D, {}).script, "Say \"When I feel blank, I can blank.\"");
  assert.equal(C.audioState("day:w01d4:lang", "es", D, {}).script, "Di «Cuando me siento espacio en blanco, puedo espacio en blanco».");
  assert.equal(C.audioState("journal:j1:frames", "en", D, {}).script, "blank helps because blank.");
});

test("player: optional and simple: a mini control has one visible button until it starts, then Pause and Replay from the start", () => {
  const ctx = {}; vm.runInNewContext(readFileSync(join(SITE, "js/narration.js"), "utf8"), ctx);
  const st = { id: "day:w01d4:learn", lang: "en", src: "media/narration/day/w01d4/learn.en.mp3", state: "ok", playable: true };
  const m = ctx.SLNarration.html(st, { kind: "mini", subject: "the learning objective" });
  assert.equal((m.match(/<button(?![^>]*\bhidden\b)/g) || []).length, 1);
  assert.match(m, /data-nr-act="replay" hidden>.*Replay from the start \(the learning objective\)/);
  const src = readFileSync(join(SITE, "js/narration.js"), "utf8");
  assert.match(src, /again\.hidden = b !== box\(\)/); assert.doesNotMatch(src, /\.autoplay\s*=|autoplay="/, "never autoplays");
  assert.match(readFileSync(join(SITE, "css/app.css"), "utf8"), /\.nr-mini \.nr-again\[hidden\] \{ display: none; \}/);
});

test("protect narration: image-only changes (adding, replacing or removing a picture, its alt text or caption) never change a script revision", async () => {
  const { lessonFiles, readJson, LEARN_DIR } = await import("./tools/learn-lib.mjs");
  let cards = 0, withImage = 0;
  for (const f of lessonFiles()) {
    const L = readJson(join(LEARN_DIR, f));
    const strip = JSON.parse(JSON.stringify(L)), swap = JSON.parse(JSON.stringify(L));
    for (const c of strip.cards) delete c.image;
    for (const c of swap.cards) c.image = { src: { en: "media/learn/x/new.en.svg", es: "media/learn/x/new.es.svg" }, present: true, kind: "diagram", alt: { en: "Different alt", es: "Otro texto" }, caption: { en: "New caption", es: "Nuevo pie" }, layout: "inline" };
    for (const c of L.cards) {
      cards++; if (c.image) withImage++;
      const id = `concept:${L.id}:${c.id}`;
      for (const lg of ["en", "es"]) {
        const rev = D => C.audioState(id, lg, narrationData({ [L.id]: D }, { schema: 1, days: {} }, { schema: 1, items: {} }), {}).rev;
        assert.equal(rev(strip), rev(L), id + " " + lg); assert.equal(rev(swap), rev(L), id + " " + lg);
      }
    }
  }
  assert.ok(cards > 400 && withImage > 50, `${cards} cards, ${withImage} with pictures`);
});
