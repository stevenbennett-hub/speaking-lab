// C10.3 (Nov 26, 2026): Mr. Bennett's narrators (Adam, English; Marto, Spanish; Multilingual v2) are recorded in the
// narration manifest; every recording must use them; scripts are made speakable; whole-unit plans cover everything once.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { C, ROOT, SITE, LEARN_DIR, narrationData, readJson, lessonFiles } from "./tools/learn-lib.mjs";

const N = readJson(join(SITE, "data/narration.json"));
const LEARN = Object.fromEntries(lessonFiles().map(f => readJson(join(LEARN_DIR, f))).map(L => [L.id, L]));
const D = narrationData(LEARN, readJson(join(SITE, "data/learn/objective-checks.json")), N);

test("manifest: the approved narrators, model and settings; no recordings yet", () => {
  const P = N.production;
  assert.equal(P.model, "eleven_multilingual_v2"); assert.deepEqual(P.approved, { by: "Mr. Bennett", date: "2026-11-26" });
  assert.equal(P.narrators.en.voice, "s3TPKV1kjDlVtZbl4Ksh"); assert.match(P.narrators.en.name, /^Adam/);
  assert.equal(P.narrators.es.voice, "ojGau167OE7nUATM1xDa"); assert.match(P.narrators.es.name, /^Marto/);
  assert.deepEqual(P.reserved, ["character dialogue", "fictional scenarios", "model speeches", "Beyond the Podium"]);
  assert.deepEqual(N.items, {});
  const prof = JSON.parse(readFileSync(join(ROOT, "tools/narration/profiles/production-multilingual-v2.json"), "utf8"));
  for (const lg of ["en", "es"]) {
    assert.equal(prof.voices[lg], P.narrators[lg].voice); assert.equal(prof.settings_id[lg], P.narrators[lg].settings);
    assert.deepEqual(prof.voice_settings[lg], P.settings[P.narrators[lg].settings]);
  }
  assert.doesNotMatch(JSON.stringify(N) + JSON.stringify(prof), /4rgssJ1pg3E9c0U78Iid|NGYAv6uk8AhPMVNpqTUg|Carolyn|Alma/, "Carolyn and Alma are out of production");
  assert.deepEqual(C.validateNarration(N, D, {}).errors, []);
});

test("validator: a recording in another voice, model or settings is an error; credits and characters are whole numbers", () => {
  const id = "vocab:u1-speech-anxiety:speech-anxiety", s = C.scriptFor(id, "en", D);
  const rec = x => ({ ...N, items: { [id]: { en: Object.assign({ present: true, reviewed: true, rev: C.rev(s), voice: "s3TPKV1kjDlVtZbl4Ksh", model: "eleven_multilingual_v2", settings: "en-2026-11-26", chars: s.length, credits: s.length, recorded: "2026-11-27" }, x) } } });
  assert.deepEqual(C.validateNarration(rec({}), D, {}).errors, []);
  const errs = x => C.validateNarration(rec(x), D, {}).errors.map(e => e.where || e.path || JSON.stringify(e)).join(" ");
  assert.match(errs({ voice: "4rgssJ1pg3E9c0U78Iid" }), /voice/); assert.match(errs({ model: "eleven_flash_v2_5" }), /model/);
  assert.match(errs({ settings: "en-2026-12-01" }), /settings/); assert.match(errs({ credits: 1.5 }), /credits/); assert.match(errs({ recorded: "Nov 27" }), /recorded/);
  const bad = JSON.parse(JSON.stringify(N)); bad.production.settings["en-2026-11-26"].speed = 2;
  assert.ok(C.validateNarration(bad, D, {}).errors.length > 0, "speed out of range");
});

test("speakable scripts: no bold marks, number ranges read as one, on-screen text unchanged", () => {
  const inv = readFileSync(join(ROOT, "docs/learn/narration/narration-inventory.csv"), "utf8") + readFileSync(join(ROOT, "docs/learn/narration/narration-daily-inventory.csv"), "utf8");
  assert.doesNotMatch(inv, /\*\*/); assert.doesNotMatch(inv, /\d\s*–\s*\d/);
  assert.match(C.scriptFor("day:w02d3:learn", "en", D), /a 1 to 2 minute self-introduction/);
  assert.match(C.scriptFor("day:w02d3:learn", "es", D), /1 a 2 minutos/);
  const L = readJson(join(SITE, "data/learn/u1-transactional-communication.json"));
  assert.match(L.cards.find(c => c.id === "c01").body.en[0], /\*\*transactional communication\*\*/, "the lesson keeps its bold text");
  assert.match(C.scriptFor("concept:u1-transactional-communication:c01", "en", D), /This is transactional communication, not simply/);
});
