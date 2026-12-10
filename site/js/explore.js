/* Speak Up | The Speaking Lab — Remember & Explore (TA1-15, Mr. Bennett, Nov 30, 2026): interactive key-idea review cards.
   A reusable component for a lesson's takeaways card ("Remember these ideas"). An isolated prototype: shown on the
   development preview, a local copy or in teacher view until Mr. Bennett approves data/prototypes/explore-cards.json (the
   production filter removes the file, so students see the original takeaways list until then; print always shows it).
   Front: the lesson's own takeaway (word for word), an icon and an invitation. Back: an explanation, an example, a strategy,
   an optional college extension, related vocabulary and Theory Library links. Flip one card, Reveal all or Reset.
   Nothing is stored (page memory only), nothing is required, nothing is scored, and Continue and the SkillScore Challenge
   that follows are untouched. Narration (explore:<lesson>:<n>:front|back) appears only when an approved recording of the
   current script exists; the proposed scripts are listed in docs/learn/narration/narration-explore-proposed.csv. */
(function (root) {
  "use strict";
  var D = null, doc = root.document, ST = {};   // ST: flipped cards, page memory only
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fmt = function (s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); };
  var ICON = {
   shield: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
   list: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5" cy="18" r="1.3" fill="currentColor"/></svg>',
   mic: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
   idea: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
  };
  var UI = {
    kick: ["Remember & Explore", "Recuerda y explora"], lead: ["Flip a card to go deeper. Open as many as you like; you can continue at any time.", "Voltea una tarjeta para profundizar. Abre las que quieras; puedes continuar en cualquier momento."],
    open: ["Explore", "Explorar"], back: ["Flip back", "Voltear"], all: ["Reveal all", "Mostrar todas"], reset: ["Reset", "Reiniciar"],
    what: ["What it means", "Qué significa"], ex: ["For example", "Por ejemplo"], try_: ["Try this", "Prueba esto"], col: ["College extension", "Extensión universitaria"],
    words: ["Words to know", "Palabras clave"], tkick: ["Explore the Tip", "Explora el consejo"], topen: ["Explore the tip", "Explorar el consejo"],
    why: ["Why it works", "Por qué funciona"], less: ["Less effective", "Menos eficaz"], more: ["More effective", "Más eficaz"],
    tlead: ["Each tip opens to why it works, an example and a side-by-side comparison. Open as many as you like; nothing is required.", "Cada consejo se abre para mostrar por qué funciona, un ejemplo y una comparación. Abre los que quieras; nada es obligatorio."], theory: ["Explore the Theory", "Explora la teoría"], of: ["Card {n} of {t}", "Tarjeta {n} de {t}"],
    shown: ["All cards are showing their explanations.", "Todas las tarjetas muestran su explicación."], hid: ["All cards are back to their key ideas.", "Todas las tarjetas volvieron a su idea clave."]
  };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function forLesson(id) { return D && D.lessons && D.lessons[id] && (D.status === "approved" || staff()) ? D.lessons[id] : null; }
  /** The narration script for one side of a card (pure; the proposed inventory uses the same text). */
  function script(L, X, n, side, lang) {
    var c = X.cards[n], tk = (L.cards.find(function (k) { return k.id === X.card; }) || {}).points || {}, pt = (tk[lang] || tk.en || [])[c.point] || "";
    var g = function (v) { return v ? v[lang] || v.en || "" : ""; };
    var out = side === "front" ? [pt, g(c.invite)] : [g(c.why), g(c.explain), g(c.example), g(c.strategy)];
    return out.filter(Boolean).join(" ").replace(/\*\*/g, "");
  }
  function narr(id, text, lang, subj) {
    try {
      var S = root.SLLearn, N = root.SLNarration, it = S && S.narration && S.narration.items && S.narration.items[id], a = it && it[lang];
      if (!a || !a.present || !N || !N.html) return "";
      var cur = S.core.rev(text), st = { id: id, lang: lang, src: S.core.narrationPath(id, lang), rev: cur, script: text };
      if (a.rev !== cur) return ""; if (!a.reviewed && !(root.location.hostname === "localhost" || root.location.hostname === "127.0.0.1" || root.location.protocol === "file:")) return "";
      return N.html(Object.assign(st, { state: a.reviewed ? "ok" : "unreviewed", playable: true }), { lang: lang, kind: "mini", subject: subj });
    } catch (e) { return ""; }
  }
  /** The takeaways card as Remember & Explore cards, or "" (the original list stays) when there are none for this lesson. */
  function html(L, c, o) {
    var X = L && forLesson(L.id); if (!X || X.card !== c.id || !Array.isArray(c.points && c.points.en)) return "";
    var lang = o && o.lang === "es" ? "es" : "en", ui = function (k) { return UI[k][lang === "es" ? 1 : 0]; }, g = function (v) { return v ? v[lang] || v.en || "" : ""; };
    var pts = c.points[lang] || c.points.en, st = ST[L.id] || (ST[L.id] = {}), col = o && o.path === "col", tip = X.kind === "tip";
    var V = {}; (L.vocabulary || []).forEach(function (v) { V[v.id] = v; });
    var T = root.SLTheory && root.SLTheory.data ? root.SLTheory.data() : null, TE = {}; if (T && T.entries) T.entries.forEach(function (e) { TE[e.id] = e; });
    var cards = X.cards.map(function (x, n) {
      var on = !!st[n], fid = "ex-" + L.id + "-" + n, pt = pts[x.point] || "";
      // TA1-28: the shared vocabulary language-support rule (conversations.js termHelp), from the global preference.
      var H = root.SLTermHelp, lv = o && o.support || (root.SL2 && root.SL2.supportLevel ? root.SL2.supportLevel() : "supported");
      var vocab = (x.vocab || []).map(function (id) { var v = V[id]; return v ? "<li><b>" + esc(g(v.term)) + "</b>" + (H ? H.gloss(v.term, lang, lv) : "") + ": " + esc(g(v.def)) + "</li>" : ""; }).join("");
      var vfold = vocab && H ? H.fold((x.vocab || []).map(function (id) { return V[id] && V[id].term; }).filter(Boolean), lang, lv) : "";
      var theory = (x.theory || []).filter(function (id) { return TE[id]; }).map(function (id) { return '<li><a href="#/theory/' + esc(id) + '" data-tl-from="' + esc(root.location ? root.location.hash : "") + '">' + esc(g(TE[id].title)) + "</a></li>"; }).join("");
      return '<li class="ex-card' + (on ? " is-flipped" : "") + '" data-ex-card="' + n + '">' +
        '<div class="ex-front"' + (on ? " hidden" : "") + '><span class="ex-icon">' + (ICON[x.icon] || ICON.idea) + '</span><p class="ex-point">' + fmt(pt) + "</p>" +
          '<p class="ex-invite">' + esc(g(x.invite)) + "</p>" + narr("explore:" + L.id + ":" + (n + 1) + ":front", script(L, X, n, "front", lang), lang, pt) +
          '<button type="button" class="btn ex-flip" data-ex-flip="' + n + '" aria-expanded="false" aria-controls="' + fid + '">' + ui(tip ? "topen" : "open") + '<span class="sr"> · ' + esc(pt) + "</span></button></div>" +
        '<div class="ex-back" id="' + fid + '" role="region" aria-label="' + esc(pt) + '"' + (on ? "" : " hidden") + ">" +
          '<p class="ex-backpt"><span class="ex-icon sm">' + (ICON[x.icon] || ICON.idea) + "</span> " + fmt(pt) + "</p>" + narr("explore:" + L.id + ":" + (n + 1) + ":back", script(L, X, n, "back", lang), lang, pt) +
          (x.why ? '<p><b class="ex-k">' + ui("why") + "</b> " + esc(g(x.why)) + "</p>" : "") +
          '<p><b class="ex-k">' + ui("what") + "</b> " + esc(g(x.explain)) + "</p>" +
          (x.example ? '<p><b class="ex-k">' + ui("ex") + "</b> " + esc(g(x.example)) + "</p>" : "") +
          (x.less && x.more ? '<div class="ex-cmp"><p class="ex-less"><b class="ex-k"><span aria-hidden="true">✕ </span>' + ui("less") + "</b> " + esc(g(x.less)) + '</p><p class="ex-more2"><b class="ex-k"><span aria-hidden="true">✓ </span>' + ui("more") + "</b> " + esc(g(x.more)) + "</p></div>" : "") +
          (x.strategy ? '<p class="ex-try"><b class="ex-k">' + ui("try_") + "</b> " + esc(g(x.strategy)) + "</p>" : "") +
          (x.college && col ? '<p class="ex-col"><b class="ex-k">' + ui("col") + "</b> " + esc(g(x.college)) + "</p>" : "") +
          (vocab ? '<details class="ex-more"><summary>' + ui("words") + "</summary><ul>" + vocab + "</ul>" + vfold + "</details>" : "") +
          (theory ? '<details class="ex-more"><summary>' + ui("theory") + "</summary><ul>" + theory + "</ul></details>" : "") +
          '<button type="button" class="btn ex-flip" data-ex-flip="' + n + '" aria-expanded="true" aria-controls="' + fid + '">' + ui("back") + "</button></div></li>";
    }).join("");
    return '<section class="ex-wrap' + (tip ? " is-tip" : "") + '" data-ex-lesson="' + esc(L.id) + '" data-ex-lang="' + lang + '" data-ex-path="' + (col ? "col" : "hs") + '"><p class="ex-kick">' + ui(tip ? "tkick" : "kick") + "</p><p class=\"ex-lead\">" + ui(tip ? "tlead" : "lead") + "</p>" +
      '<p class="ex-acts"><button type="button" class="btn" data-ex-all>' + ui("all") + '</button> <button type="button" class="btn" data-ex-reset>' + ui("reset") + "</button></p>" +
      '<ul class="ex-grid">' + cards + '</ul><p class="sr" role="status" aria-live="polite" data-ex-live></p></section>';
  }
  function redraw(w, focusSel) {
    var id = w.getAttribute("data-ex-lesson");
    var s = ST[id] || {};
    w.querySelectorAll("[data-ex-card]").forEach(function (li) {
      var n = Number(li.getAttribute("data-ex-card")), on = !!s[n];
      li.classList.toggle("is-flipped", on);
      li.querySelector(".ex-front").hidden = on; li.querySelector(".ex-back").hidden = !on;
    });
    if (focusSel) { var f = w.querySelector(focusSel); if (f) f.focus(); }
  }
  if (doc) doc.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-ex-flip],[data-ex-all],[data-ex-reset]") : null; if (!b) return;
    var w = b.closest(".ex-wrap"); if (!w) return;
    var id = w.getAttribute("data-ex-lesson"), s = ST[id] || (ST[id] = {}), es = w.getAttribute("data-ex-lang") === "es", live = w.querySelector("[data-ex-live]");
    if (b.hasAttribute("data-ex-flip")) { var n = Number(b.getAttribute("data-ex-flip")); s[n] = !s[n]; redraw(w, '[data-ex-card="' + n + '"] ' + (s[n] ? ".ex-back .ex-flip" : ".ex-front .ex-flip")); if (s[n]) { var bk = w.querySelector('[data-ex-card="' + n + '"] .ex-back'); if (bk) { bk.setAttribute("tabindex", "-1"); bk.focus(); } } return; }
    var all = b.hasAttribute("data-ex-all");
    w.querySelectorAll("[data-ex-card]").forEach(function (li) { s[Number(li.getAttribute("data-ex-card"))] = all; });
    redraw(w); if (live) live.textContent = UI[all ? "shown" : "hid"][es ? 1 : 0];
  });
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("explore-cards.json") : root.fetch("data/prototypes/explore-cards.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && d.lessons ? d : null; if (D && root.SLLearn && root.SLLearn.redraw) root.SLLearn.redraw(); });
  root.SLExplore = { html: html, data: function () { return D; }, core: { script: script, ICON: ICON }, state: ST };
})(typeof window !== "undefined" ? window : globalThis);
