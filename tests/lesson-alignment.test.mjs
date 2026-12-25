// Lessons 1.4–1.8 carry one name, one time and one set of words everywhere (Dec 25, 2026 repairs).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MODULE_ONE, PVLEGS_WORDS } from "../tools/preview/lesson-alignment.mjs";
const at = p => fileURLToPath(new URL("../" + p, import.meta.url)), read = p => readFileSync(at(p), "utf8");

test("each lesson page opens with the catalog’s own title, in both languages", () => {
  for (const x of Object.values(MODULE_ONE)) { const page = read("site/lesson" + x.num.replace(".", "") + ".html"); for (const l of ["en", "es"]) { assert.ok(page.includes("'" + x.title[l] + "'"), x.num + " " + x.title[l]); assert.ok(page.includes(x.question[l]), x.num + " " + x.question[l]); if (x.learn) for (const g of [x.learn[l], x.speak[l]]) assert.ok(page.includes(g), x.num + " goal: " + g); } }
});
test("college minutes include the high school minutes, so no lesson is dropped from the course", () => {
  for (const x of Object.values(MODULE_ONE)) assert.ok(x.minutes.col >= x.minutes.hs);
});
test("the PVLEGS words are complete, have permanent ids and reuse approved art", () => {
  assert.deepEqual(PVLEGS_WORDS.map(w => w[0]), ["pvlegs-poise", "pvlegs-voice", "pvlegs-life", "pvlegs-eye-contact", "pvlegs-gestures", "pvlegs-speed"]);
  for (const [, slug, art, ...text] of PVLEGS_WORDS) {
    assert.ok(existsSync(at(art.startsWith("portrait:") ? "site/media/conversations/portraits/" + art.slice(9) + ".webp" : "site/media/vocabulary/" + art + ".webp")), slug);
    for (const x of text) assert.ok(x.en && x.es); assert.ok(text[3].en.includes("___") && text[3].es.includes("___"));
  }
});
test("all seven lesson pages load the shared check and parse", async () => {
  const { Script } = await import("node:vm");
  for (const f of ["lesson14", "lesson15", "lesson16", "lesson17", "lesson18", "lesson19", "lesson110", "why-speak-now", "two-voices"]) {
    const page = read("site/" + f + ".html"); assert.equal(page.split('src="js/writing-check.js"').length, 2, f);
    for (const [, js] of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(js, { filename: f });
    assert.ok(!/three different words|tres palabras distintas/i.test(page), f + " still asks for a word count");
  }
});

test("1.7 changes only the silence between the same two voices", () => {
  for (const [language, split] of [["en", 24720], ["es", 25800]]) {
    const pcm = letter => {
      const wav = readFileSync(at("site/media/delivery17/pause-" + language + "-" + letter + ".wav"));
      assert.equal(wav.toString("ascii", 36, 40), "data");
      assert.equal(wav.readUInt32LE(24), 24000);
      assert.equal(wav.readUInt16LE(22), 1);
      assert.equal(wav.readUInt16LE(34), 16);
      return wav.subarray(44);
    };
    const a = pcm("a");
    assert.ok(a.length > split * 2);
    for (const [letter, seconds] of [["b", 2], ["c", 3]]) {
      const expected = Buffer.concat([a.subarray(0, split * 2), Buffer.alloc(48000 * seconds), a.subarray(split * 2)]);
      assert.ok(pcm(letter).equals(expected), language + " take " + letter);
    }
  }
});
