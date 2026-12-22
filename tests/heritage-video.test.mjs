// The small TV on Heritage Speeches cards (Dec 22, 2026; development preview): the 207 videos listed for this release, and nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = p => readFileSync(new URL("../site/" + p, import.meta.url), "utf8"), ctx = {};
vm.createContext(ctx); vm.runInContext(read("js/heritage-data.js") + read("js/heritage-videos.js") + ";this.D=HERITAGE_DATA;this.V=HERITAGE_VIDEOS;this.S=HERITAGE_SECONDS", ctx);
const { D, V, S } = ctx, all = Object.values(V).flatMap(c => Object.entries(c));
const IDS = "zgVrlx68v-0 LIy1310vNJ8 lUzlBmlMw3E wxuxFg_8nkI 49Y4cEXPtUE fhTGZBJ5cB0 D3dup5NA9Y0 c1xIWIFslGc c56CMXhQakU IPMJ9UgkBgQ XPAOVf2WUjU J0fnvQklI-4 _Tc4e1KH0UU CVSb8y8l5zs F-ZkDiOxdhg QKXhX73tFaM HUW4G_N8nns fSEj-I1S7Hs I84cCvWv1rE DvdAfRMgtUw A8yJV8AK9h4 QfLu8dPfo0s ePiZc5yP7KA UCZfNoYEJKg LRrL5gSkfzY vonv5J_Jix4 XDnryKd85Nk xNTQs4znLWM gWVrThmVfH0 73KU15FU9SM FFMz8JRg8Y8 3uRbIC27YCM swFo0J6L314 MZpIZUsyHZg R773iAXXIt0 WqDTZDLjpZI EgimID6nsNI PwPqu4xTuu0 DpfY66ccoFU cPG6rBlMPPo wckEiKzCBqc NBe5qbnkqoM 07PwNVCZCcY CDcYiyF5eLc vU_JEw14MlQ LtE2I6jsung eWynt87PaJ0 4vr_vKsk_h8 KfHHu9lhMPI UT57461TmXc OPBOVemLhO8 9ZZTYhMNy3E 0Ua4KrxODr0 PT7zmTdQ04A vYsfXkXUNsM dVcnOe0k4t4 Sp73-t-74oM o_Rnz2PI5Bc xJpbemMjqQo 3BI6P5t5VOE FlwK184i5dY 0Pyf89VsNmg CYnt8Fag1Ac Gc9g6VeVJcM sogJXiaBM8Q B9XYtPqWLB4 GuiombHG2eI 6BR6Sfl_-9Y SWSqT8kd7XA pheFazCxk00 QweBLfuNppo XmsNGrkbHm4 VMACKNh5MuY McneFCdHUn0 kAZdZFa3OkI B0vGDfuWhfI 6BHQWGw8QNY inP76rkYUso LyHqafC740Q noEF6Vlyuuk B8HftK28Y5I sIILBeUrYLk dKku0AfTs0c gnI0RhtE9jY FPflRNJAW8k NeRwyDWMxAo RTLiagZo5Aw pigfAFg6Y4M TGOEED_MexI FU0luYWpsvg sdz8XTNttdc H01lM0iB5JQ CEtvq1vjwHM wJC-p8mp0UE JX02QQXfb_o p2TUiyj3VC0 S-zA1AiFn-E TuDxSLO_EZk GqYGIWWTURk 7vfl40UVQxI SoYeuW3TVpM sxr9Py_OZ3M Bv2riS8rMUg V3NvXzFOb6w 6yHasRRpgMw 7aLzIx66IlY sFCrU8j_1u4 FUeATU_84Xk vFddM7p2zH4 iIp0SDrlYQc R-XjloOKl60 RwWCovEPkdI 32GNoW5Ey9g M9ZxmcIrYe8 O3hqXO3pIrk DcEVMs1UFp8 Xh2IU9EWwFw 4rT8-gbkqCE dZap_QlwlKw OI3zsRTgYHE xxVUB4g2IUI ZRzPx86MTsw rwzjAnrlKS0 -VE0-ynbg4A BYQXYVwa4YE NJcUnXTaCgU 07cispyOhWQ fygjGXnaV9w c-Hi5atFHEg crsf6cBksdU Ns5NMHTk-yY rjcHx_zUzSw 6Oqpl00wmBE OH48JOLfSlA oJDvnaLgev0 1ECkB2k93pU 2e0tXi8ctWo iBCEz4Y5soY TLr2ybbfoHE e3RXTWnk6qM URH5ionrwM4 kxsDz2e7Z8Q wAWwpjvY-JQ z6gwLy04e28 H_Sf8AMfAkQ b6yUyVcuCEk JEWCK4Uatyc fKMYvKAaoxQ XEdkXabqLM0 zn9yguZ6OyI eKsOSwbaOLY ms7RJ6rsZ3c RKuszWdhjks KTCUIT-ZrRk sNTRdkbqrcE UK-NGy-TDs8 8DezU-CX1iM 0mqA0H7QV1w mm4KkTOt9mk vZEB4TY-YZg 1B7h-yTETUM 57lrZZt4Cc0 Vsk31wtIp34 pBd7AJk1drY bPDIk5-hkII 1gzYIXOnX58 XjPovQpqRzM esY1WNrwtlI lAnJmeSODSQ NQ1Rg9xLz2E e3qIkXm2e1g NjO9osHbkPo 6gsK9C6y9kM fEcmAEpVZSA ym8rdtq-KBE nRWX204yeyg c5gBnjVUYC8 9tVFDCe2eHw JcQ2yOCQwoA yh4X6p_8nyI UGhk7H0n_Cc BOLmUyBFBqs _McpxHQvp_s HiEjGdnWiZU xgfytJNcHN4 UgXjLFNDQPQ 3KQAWZZcEzM q-qlS_J4Mho NE-QbDQ_ro4 5cDZEU6hlQk 8_gyL3o6dIs IWQhUedHyKk Sbmz3slZgxI cIdUmy4CyK8 dYFV9dDgbLE Z7T8yxGVsK0 5x8hjkn0cR4 GS6WufTavxI k5y85b7lYIc dtOiAE_g6R8 cj1rYOsc8Gc Ig2t8upjtn0 Idk-ZU4ciE8 cytEeIChQrg z6RHQC3WfYM rOlfH4MgiLM 3T-ijQKbmms".split(" ");
test("all 207 people have exactly one listed video, and no video is used twice", () => {
  assert.deepEqual(all.map(([, v]) => v.id).sort(), [...IDS].sort());
  for (const k in V) for (const n in V[k]) assert.ok(D[k].people.some(p => p.n === n), n);
  for (const k in D) assert.deepEqual(Object.keys(V[k]).sort(), [...D[k].people.map(p => p.n)].sort());
  assert.equal(new Set(IDS).size, 207);
  assert.equal(D.hispanic.people.length, 103); assert.equal(D.black.people.length, 104);
});
test("only videos YouTube blocks from playing here are link-only", () => {
  assert.deepEqual(all.filter(([, v]) => v.linkOnly).map(([n]) => n).sort(), ["Irene H. Ruiz", "Severo Ochoa"]);
  assert.equal(V.black["Whitney Houston"].id, "M9ZxmcIrYe8");
});
test("Clarence Lester's video is labeled as context and his own biography stays", () => {
  const x = D.black.people.find(p => p.n === "Clarence Lester"), v = V.black["Clarence Lester"];
  assert.deepEqual(all.filter(([, y]) => y.context).map(([n]) => n), ["Clarence Lester"]);
  assert.equal(v.id, "UgXjLFNDQPQ"); assert.equal(v.note.length, 2); assert.ok(x.d[0] && x.d[1] && x.u);
});
test("lengths belong to listed videos; notes come in both languages", () => {
  for (const [i, n] of Object.entries(S)) assert.ok(IDS.includes(i) && Number.isInteger(n) && n > 0, i);
  for (const [n, v] of all) { assert.ok(v.id && (v.t || v.ch || v.linkOnly), n); if (v.note) assert.ok(v.note.length === 2 && v.note.every(Boolean), n); }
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
