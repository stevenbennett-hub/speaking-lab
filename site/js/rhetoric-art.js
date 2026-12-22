/* Rhetoric in Action: twelve original marks, one per device (Dec 22, 2026; development preview). Drawn as inline vectors, no files.
   Each picture shows how the device works. Decorative only: hidden from screen readers, because the title and example say it in words.
   Colours are classes in css/rhetoric.css (v violet, t teal, a amber, k ink, w paper; "l" = the soft shade; s- = outline), so both themes work. */
(function (root) {
  "use strict";
  var r = function (c, x, y, w, h, q) { return '<rect class="' + c + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q == null ? h / 2 : q) + '"/>'; };
  var o = function (c, x, y, q) { return '<circle class="' + c + '" cx="' + x + '" cy="' + y + '" r="' + q + '"/>'; };
  var p = function (c, d) { return '<path class="' + c + '" d="' + d + '"/>'; };
  var ART = {
    // three phrases, one shared beginning
    anaphora: [[22, 104], [58, 70], [94, 88]].map(function (a) { return r("v", 34, a[0], 58, 18) + r("kl", 100, a[0], a[1], 18); }).join(""),
    // dark and light, pulling apart
    antithesis: p("k", "M116 24a42 42 0 0 0 0 84z") + p("w s-k", "M124 24a42 42 0 0 1 0 84z") + p("s-v", "M62 66H24M38 50L22 66l16 16") + p("s-a", "M178 66h38M202 50l16 16-16 16"),
    // a compass rising out of a speech bubble
    metaphor: o("w s-k", 120, 53, 38) + p("a", "M136 25l-9 32-14-8z") + p("vl", "M104 81l9-32 14 8z") + o("k", 120, 53, 4) + p("t", "M64 72h112a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14H104l-16 12v-12H64a14 14 0 0 1-14-14V86a14 14 0 0 1 14-14z") + r("w", 68, 86, 84, 7) + r("w", 68, 101, 54, 7),
    // an outline and a map, joined by a bridge
    simile: r("w s-k", 22, 36, 56, 70, 7) + r("v", 32, 48, 26, 7) + r("vl", 40, 62, 28, 6) + r("vl", 40, 74, 22, 6) + r("vl", 40, 86, 26, 6) + p("tl s-k", "M158 44l20-8 20 8 20-8v62l-20 8-20-8-20 8z") + p("s-w", "M178 36v62M198 44v62") + p("s-a dash", "M166 88q14-22 24-12t18-20") + o("a", 209, 54, 6) + p("s-v", "M84 62q34-44 68 0") + p("s-v thin", "M104 74q7-7 14 0t14 0M104 86q7-7 14 0t14 0"),
    // the same first sound in three words
    alliteration: [48, 120, 192].map(function (x) { return o("s-v thin f2", x, 48, 30) + o("s-v thin f1", x, 48, 20) + o("v", x, 48, 10) + r("kl", x - 28, 94, 56, 14) + p("v", "M" + (x - 21) + " 94h11v14h-11a7 7 0 0 1 0-14z"); }).join(""),
    // a tiny person and an enormous pile of tasks
    hyperbole: [[5, 90], [4, 72], [3, 54], [2, 36], [1, 18]].map(function (a, i) { var s = ""; for (var j = 0; j < a[0]; j++) { var x = 82 + i * 14 + j * 28; s += r(["v", "tl", "a", "vl", "t"][(i * 2 + j) % 5], x, a[1], 25, 15, 4) + p("s-k hair", "M" + (x + 6) + " " + (a[1] + 7.5) + "h13"); } return s; }).join("") + o("k", 48, 80, 5) + p("s-k", "M48 88v9M48 97l-5 9M48 97l5 9M41 85l7 5 7-5") + p("s-k thin", "M24 109h198"),
    // different beginnings, one matching pattern
    parallelism: [26, 66, 106].map(function (y, i) { return [o("v", 47, y, 12), r("a", 35, y - 12, 24, 24, 5), p("t", "M47 " + (y - 13) + "l14 25H33z")][i] + r("kl", 74, y - 7, 48, 14) + o("s-k thin", 138, y, 7) + r("kl", 154, y - 7, 52, 14); }).join(""),
    // a question that ripples outward instead of coming back
    "rhetorical-question": '<ellipse class="s-t thin f2" cx="120" cy="110" rx="88" ry="15"/><ellipse class="s-t thin f1" cx="120" cy="110" rx="58" ry="10"/><ellipse class="t" cx="120" cy="110" rx="28" ry="5"/>' + p("v", "M88 10h64a16 16 0 0 1 16 16v38a16 16 0 0 1-16 16h-20l-12 16-12-16H88a16 16 0 0 1-16-16V26a16 16 0 0 1 16-16z") + p("s-w", "M108 34q2-11 13-11 12 0 12 11 0 8-13 12v6") + o("w", 120, 65, 4),
    // notes lead to a speech as training leads to a finish line
    analogy: '<g transform="translate(-12 -20) scale(1.2)">' + r("w s-k", 18, 60, 28, 32, 4) + p("s-v hair", "M25 70h14M25 77h14M25 84h9") + p("s-k thin", "M52 76h11M58 71l5 5-5 5") + r("v", 76, 48, 14, 26, 7) + p("s-k thin", "M71 66q0 15 12 15t12-15M83 81v11M76 92h14") + '</g><g transform="translate(-40 -20) scale(1.2)">' + o("w s-k", 160, 77, 15) + p("s-k thin", "M160 62v-6M155 55h10") + p("s-t thin", "M160 77v-8M160 77l6 4") + p("s-k thin", "M182 76h11M188 71l5 5-5 5") + p("s-k", "M204 50v42") + p("a", "M206 50h20l-6 8 6 8h-20z") + "</g>" + r("v", 10, 100, 92, 9) + r("t", 138, 100, 92, 9) + p("s-a", "M56 28Q120-6 184 28") + o("a", 56, 28, 6) + o("a", 184, 28, 6),
    // three equal beats, one step at a time
    tricolon: p("s-k thin dash", "M62 58q26-32 54-20M122 36q26-32 54-20") + r("v", 34, 70, 48, 44, 10) + r("t", 96, 48, 48, 44, 10) + r("a", 158, 26, 48, 44, 10) + p("s-k thin", "M34 122h48M96 100h48M158 78h48"),
    // a clock with a worried look, waving everyone along
    personification: p("s-k", "M84 62L56 40M156 62l28-22M104 104l-8 16M136 104l8 16") + o("a", 54, 38, 6) + o("a", 186, 38, 6) + p("v", "M86 26a14 14 0 0 1 22-13L90 32zM154 26a14 14 0 0 0-22-13l18 19z") + o("w s-k", 120, 64, 43) + p("s-vl thin", "M120 28v6M120 94v6M84 64h6M150 64h6") + p("s-k thin", "M99 43l11-4M141 43l-11-4") + o("k", 106, 54, 4.5) + o("k", 134, 54, 4.5) + p("s-v", "M120 68V54M120 68l13 5") + '<ellipse class="k" cx="120" cy="86" rx="7" ry="5"/>',
    // first and second trade places
    antimetabole: p("s-v", "M88 40C120 50 122 82 148 91M136 97l14-5-8-13") + p("s-a", "M152 40C120 50 118 82 92 91M98 79l-8 13 14 5") + o("v", 62, 32, 19) + r("a", 160, 14, 36, 36, 8) + r("a", 44, 82, 36, 36, 8) + o("v", 178, 100, 19)
  };
  var TINT = ["v", "t", "a"], KEYS = Object.keys(ART);
  /** The mark in its tinted panel; cls sizes it ("rh-art" on a card, "rh-mark" beside a page title). */
  root.SLRhetoricArt = { ids: KEYS, html: function (id, cls) { return ART[id] ? '<span class="' + cls + " rh-t" + TINT[KEYS.indexOf(id) % 3] + '" aria-hidden="true"><svg viewBox="0 0 240 132" focusable="false">' + ART[id] + "</svg></span>" : ""; } };
})(typeof window !== "undefined" ? window : this);
