// The small TV on Heritage Speeches cards (Dec 22, 2026; development preview): the 130 videos listed for this release, and nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = p => readFileSync(new URL("../site/" + p, import.meta.url), "utf8"), ctx = {};
vm.createContext(ctx); vm.runInContext(read("js/heritage-data.js") + read("js/heritage-videos.js") + ";this.D=HERITAGE_DATA;this.V=HERITAGE_VIDEOS", ctx);
const { D, V } = ctx, all = Object.values(V).flatMap(c => Object.entries(c));
const IDS = "zgVrlx68v-0 LIy1310vNJ8 lUzlBmlMw3E wxuxFg_8nkI 49Y4cEXPtUE fhTGZBJ5cB0 D3dup5NA9Y0 c1xIWIFslGc c56CMXhQakU IPMJ9UgkBgQ XPAOVf2WUjU J0fnvQklI-4 _Tc4e1KH0UU CVSb8y8l5zs F-ZkDiOxdhg QKXhX73tFaM HUW4G_N8nns fSEj-I1S7Hs I84cCvWv1rE DvdAfRMgtUw A8yJV8AK9h4 QfLu8dPfo0s ePiZc5yP7KA UCZfNoYEJKg LRrL5gSkfzY vonv5J_Jix4 XDnryKd85Nk xNTQs4znLWM gWVrThmVfH0 73KU15FU9SM FFMz8JRg8Y8 3uRbIC27YCM swFo0J6L314 MZpIZUsyHZg R773iAXXIt0 WqDTZDLjpZI EgimID6nsNI PwPqu4xTuu0 DpfY66ccoFU cPG6rBlMPPo wckEiKzCBqc NBe5qbnkqoM 07PwNVCZCcY CDcYiyF5eLc vU_JEw14MlQ LtE2I6jsung eWynt87PaJ0 4vr_vKsk_h8 KfHHu9lhMPI UT57461TmXc OPBOVemLhO8 9ZZTYhMNy3E 0Ua4KrxODr0 PT7zmTdQ04A vYsfXkXUNsM dVcnOe0k4t4 Sp73-t-74oM o_Rnz2PI5Bc xJpbemMjqQo 3BI6P5t5VOE FlwK184i5dY 0Pyf89VsNmg CYnt8Fag1Ac Gc9g6VeVJcM sogJXiaBM8Q B9XYtPqWLB4 GuiombHG2eI 6BR6Sfl_-9Y SWSqT8kd7XA pheFazCxk00 QweBLfuNppo XmsNGrkbHm4 VMACKNh5MuY McneFCdHUn0 kAZdZFa3OkI B0vGDfuWhfI 6BHQWGw8QNY inP76rkYUso LyHqafC740Q noEF6Vlyuuk B8HftK28Y5I sIILBeUrYLk dKku0AfTs0c gnI0RhtE9jY FPflRNJAW8k NeRwyDWMxAo RTLiagZo5Aw pigfAFg6Y4M TGOEED_MexI FU0luYWpsvg sdz8XTNttdc H01lM0iB5JQ CEtvq1vjwHM wJC-p8mp0UE JX02QQXfb_o p2TUiyj3VC0 S-zA1AiFn-E TuDxSLO_EZk GqYGIWWTURk 7vfl40UVQxI SoYeuW3TVpM sxr9Py_OZ3M Bv2riS8rMUg V3NvXzFOb6w 6yHasRRpgMw 7aLzIx66IlY sFCrU8j_1u4 FUeATU_84Xk vFddM7p2zH4 iIp0SDrlYQc R-XjloOKl60 RwWCovEPkdI 32GNoW5Ey9g M9ZxmcIrYe8 O3hqXO3pIrk DcEVMs1UFp8 Xh2IU9EWwFw 4rT8-gbkqCE dZap_QlwlKw OI3zsRTgYHE xxVUB4g2IUI ZRzPx86MTsw rwzjAnrlKS0 -VE0-ynbg4A BYQXYVwa4YE NJcUnXTaCgU 07cispyOhWQ fygjGXnaV9w c-Hi5atFHEg crsf6cBksdU".split(" ");
test("exactly the 130 listed videos, each on a person in its collection; all 207 people remain", () => {
  assert.deepEqual(all.map(([, v]) => v.id).sort(), [...IDS].sort());
  for (const k in V) for (const n in V[k]) assert.ok(D[k].people.some(p => p.n === n), n);
  assert.equal(D.hispanic.people.length, 103); assert.equal(D.black.people.length, 104);
});
test("only videos YouTube blocks from playing here are link-only", () => {
  assert.deepEqual(all.filter(([, v]) => v.linkOnly).map(([n]) => n).sort(), ["Irene H. Ruiz", "Severo Ochoa"]);
  assert.equal(V.black["Whitney Houston"].id, "M9ZxmcIrYe8");
});
test("excerpts: only the listed seconds", () => {
  const T = Object.fromEntries(all.filter(([, v]) => v.start || v.end).map(([n, v]) => [n, [v.start, v.end]]));
  assert.deepEqual(T, { "Martin Luther King Jr.": [91, 153], "Malcolm X": [162, 308], "Michael Jackson": [39, undefined], "Barack Obama": [71, 247] });
});
test("a notebook link appears only when SpeechTube has the same video", () => {
  const page = read("speechtube.html"), tapes = Object.fromEntries([...page.matchAll(/"k":"([^"]+)"[^\n]*?"id":"([^"]+)"/g)].map(m => [m[2], m[1]]));
  for (const [n, v] of all) assert.equal(v.tape, tapes[v.id], n);
});
test("no approval or review notes ship; YouTube only through the privacy-enhanced player", () => {
  assert.doesNotMatch(read("js/heritage-videos.js").replace("On Being A Teacher", ""), /approv|district|kckps|batch|teacher/i);
  assert.match(read("js/heritage.js"), /https:\/\/www\.youtube-nocookie\.com\/embed\//); assert.doesNotMatch(read("heritage.html"), /<iframe|ytimg/);
});
