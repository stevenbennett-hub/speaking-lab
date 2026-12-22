// The small TV on Heritage Speeches cards (Dec 22, 2026; development preview): the 25 videos listed for this release, and nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = p => readFileSync(new URL("../site/" + p, import.meta.url), "utf8"), ctx = {};
vm.createContext(ctx); vm.runInContext(read("js/heritage-data.js") + read("js/heritage-videos.js") + ";this.D=HERITAGE_DATA;this.V=HERITAGE_VIDEOS", ctx);
const { D, V } = ctx, all = Object.values(V).flatMap(c => Object.entries(c));
const IDS = "zgVrlx68v-0 LIy1310vNJ8 lUzlBmlMw3E wxuxFg_8nkI 49Y4cEXPtUE fhTGZBJ5cB0 D3dup5NA9Y0 c1xIWIFslGc c56CMXhQakU IPMJ9UgkBgQ XPAOVf2WUjU J0fnvQklI-4 _Tc4e1KH0UU CVSb8y8l5zs F-ZkDiOxdhg QKXhX73tFaM HUW4G_N8nns fSEj-I1S7Hs I84cCvWv1rE DvdAfRMgtUw A8yJV8AK9h4 QfLu8dPfo0s ePiZc5yP7KA UCZfNoYEJKg LRrL5gSkfzY".split(" ");
test("exactly the 25 listed videos, each on a person in its collection; all 207 people remain", () => {
  assert.deepEqual(all.map(([, v]) => v.id).sort(), [...IDS].sort());
  for (const k in V) for (const n in V[k]) assert.ok(D[k].people.some(p => p.n === n), n);
  assert.equal(D.hispanic.people.length, 103); assert.equal(D.black.people.length, 104);
});
test("excerpts: only the listed seconds", () => {
  const T = Object.fromEntries(all.filter(([, v]) => v.start || v.end).map(([n, v]) => [n, [v.start, v.end]]));
  assert.deepEqual(T, { "Martin Luther King Jr.": [91, 153], "Malcolm X": [162, 308], "Michael Jackson": [39, undefined] });
});
test("a notebook link appears only when SpeechTube has the same video", () => {
  const page = read("speechtube.html"), tapes = Object.fromEntries([...page.matchAll(/"k":"([^"]+)"[^\n]*?"id":"([^"]+)"/g)].map(m => [m[2], m[1]]));
  for (const [n, v] of all) assert.equal(v.tape, tapes[v.id], n);
});
test("no approval or review notes ship; YouTube only through the privacy-enhanced player", () => {
  assert.doesNotMatch(read("js/heritage-videos.js"), /approv|district|kckps|batch|teacher/i);
  assert.match(read("js/heritage.js"), /https:\/\/www\.youtube-nocookie\.com\/embed\//); assert.doesNotMatch(read("heritage.html"), /<iframe|ytimg/);
});
