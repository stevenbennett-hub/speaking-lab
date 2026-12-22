/* Theory Library: one small original mark per entry (Dec 22, 2026; development preview). Inline vectors, no files.
   Decorative only: hidden from screen readers, because the title and definition say it in words. Colours are the same
   classes the Rhetoric in Action marks use (css/rhetoric.css), so both themes work. */
(function (root) {
  "use strict";
  var r = function (c, x, y, w, h, q) { return '<rect class="' + c + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q == null ? h / 2 : q) + '"/>'; };
  var o = function (c, x, y, q) { return '<circle class="' + c + '" cx="' + x + '" cy="' + y + '" r="' + q + '"/>'; };
  var p = function (c, d) { return '<path class="' + c + '" d="' + d + '"/>'; };
  var person = function (c, x, y) { return o(c, x, y, 8) + p(c, "M" + (x - 14) + " " + (y + 26) + "a14 14 0 0 1 28 0z"); };
  var ART = {
    // both people send and receive at the same time
    transactional: o("v", 20, 36, 12) + o("t", 100, 36, 12) + p("s-k", "M42 27h34M69 20l7 7-7 7") + p("s-a", "M78 45H44M51 38l-7 7 7 7"),
    // a smooth signal with interference in the middle
    noise: p("s-t", "M8 36q7-20 14 0t14 0") + p("s-a", "M36 36l6-20 8 42 8-46 8 48 8-40 6 16") + p("s-t", "M80 36q7-20 14 0t14 0"),
    // thought on top; symbol and referent joined only indirectly
    "semantic-triangle": p("s-k", "M26 56L60 16l34 40") + p("s-k dash", "M36 56h50") + o("v", 60, 16, 9) + o("t", 26, 56, 9) + o("a", 94, 56, 9),
    // the dictionary page and the feeling
    "denotation-connotation": r("w s-k", 14, 12, 38, 48, 5) + r("v", 22, 22, 16, 5) + r("kl", 22, 33, 22, 4) + r("kl", 22, 43, 18, 4) + p("s-k dash", "M62 14v46") + p("a", "M90 58L74 41a10 10 0 0 1 16-13 10 10 0 0 1 16 13z"),
    // an eye
    perception: p("w s-k", "M16 36q44-42 88 0-44 42-88 0z") + o("v", 60, 36, 13) + o("w", 65, 31, 4),
    // a person and a mirror
    "self-concept": person("v", 32, 26) + r("w s-t", 66, 8, 38, 56, 19) + person("tl", 85, 26),
    // a microphone with a flutter on both sides
    apprehension: r("v", 51, 8, 18, 32, 9) + p("s-k", "M43 30q0 18 17 18t17-18M60 48v14M49 62h22") + p("s-a", "M30 18q-8 6 0 12t0 12M90 18q8 6 0 12t0 12"),
    // an ear taking in sound
    listening: p("s-v", "M34 28a18 18 0 1 1 35 6c-3 8-10 10-11 18-2 11-16 12-19 2M44 30a8 8 0 1 1 13 6") + p("s-t", "M84 22q9 13 0 27M96 14q15 21 0 43"),
    // six skills in one message
    pvlegs: p("w s-k", "M26 8h68a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H54L42 66V56H26a10 10 0 0 1-10-10V18A10 10 0 0 1 26 8z") + [36, 60, 84].map(function (x, i) { return o(["v", "t", "a"][i], x, 23, 6) + o(["a", "v", "t"][i], x, 41, 6); }).join(""),
    // three different listeners
    audience: person("t", 24, 26) + person("a", 96, 26) + person("v", 60, 32),
    // a page under a magnifier
    "information-literacy": r("w s-k", 18, 8, 42, 54, 5) + r("vl", 26, 19, 26, 5) + r("vl", 26, 30, 20, 5) + r("vl", 26, 41, 24, 5) + o("w s-v", 78, 36, 17) + p("s-v", "M91 49l12 12") + p("s-t", "M70 36l6 6 11-12"),
    // a paw
    paws: p("t", "M60 34c12 0 22 12 22 21 0 11-12 9-22 9s-22 2-22-9c0-9 10-21 22-21z") + o("v", 32, 34, 7) + o("a", 47, 19, 7) + o("v", 73, 19, 7) + o("a", 88, 34, 7),
    // two worlds and what they share
    intercultural: o("vl", 45, 36, 25) + o("tl", 75, 36, 25) + p("a", "M60 16a25 25 0 0 1 0 40 25 25 0 0 1 0-40z"),
    // broad idea at the top, one exact thing at the bottom
    abstraction: r("vl", 12, 8, 96, 11, 4) + r("v", 26, 24, 68, 11, 4) + r("t", 40, 40, 40, 11, 4) + r("a", 52, 56, 16, 11, 4),
    // a picture made of words
    figurative: r("w s-k", 14, 8, 92, 56, 8) + o("a", 84, 25, 8) + p("t", "M22 58l22-30 17 20 9-9 20 19z"),
    // an open book
    narrative: p("w s-k", "M60 18q-20-11-44-5v44q24-6 44 6 20-12 44-6V13q-24-6-44 5zM60 18v45") + r("vl", 26, 25, 22, 5) + r("vl", 26, 36, 18, 5) + p("a", "M82 22l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"),
    // three pillars hold up one message
    rhetoric: p("k", "M60 4l42 17H18z") + r("v", 27, 26, 14, 30, 3) + r("t", 53, 26, 14, 30, 3) + r("a", 79, 26, 14, 30, 3) + r("k", 18, 60, 84, 7, 3),
    // grounds lead to a claim, held up by a warrant
    toulmin: r("t", 8, 12, 36, 22, 5) + r("v", 76, 12, 36, 22, 5) + p("s-k", "M50 23h18M62 17l6 6-6 6M60 46V30") + r("a", 40, 48, 40, 17, 5),
    // a careful route and a quick route
    elm: p("s-v", "M22 32Q50 4 88 18") + p("s-a dash", "M22 42Q50 66 88 54") + o("k", 16, 37, 8) + o("v", 99, 20, 9) + o("a", 99, 54, 9),
    // the frame picks what you notice
    framing: o("kl", 16, 36, 8) + o("kl", 104, 36, 8) + o("a", 60, 36, 12) + p("s-v", "M36 24V10h14M70 10h14v14M84 48v14H70M50 62H36V48"),
    // a chain with a broken link
    fallacies: r("s-v", 8, 25, 40, 22, 11) + r("s-t", 72, 25, 40, 22, 11) + p("s-a", "M60 8v12M50 12l4 9M70 12l-4 9M60 64V52M50 60l4-9M70 60l-4-9"),
    // five steps that build to action
    monroe: [["vl", 14], ["v", 24], ["tl", 34], ["t", 44], ["a", 56]].map(function (a, i) { return r(a[0], 12 + i * 20, 66 - a[1], 16, a[1], 4); }).join("")
  };
  var TINT = { theory: "a", model: "t", concept: "v", framework: "a", skill: "t" };
  root.SLTheoryArt = { ids: Object.keys(ART), html: function (id, kind) { return ART[id] ? '<span class="tl-mark rh-t' + (TINT[kind] || "v") + '" aria-hidden="true"><svg viewBox="0 0 120 72" focusable="false">' + ART[id] + "</svg></span>" : ""; } };
})(typeof window !== "undefined" ? window : this);
