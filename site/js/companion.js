/* Speak Up | The Speaking Lab — Duke, the learning companion (Finding 015, Nov 29, 2026; prototype, draft).
   One reusable component for an original Bulldog companion ("Duke" is a working name, set in data/companion.json).
   - Poses: welcome, tip, encourage, journal, breathe, prepare, module, badge, advanced, mastery. art(pose) draws the
     supplied original artwork when data/companion.json lists a reviewed file for that pose, otherwise the prototype SVG
     (SLSkill.bulldogSvg). Duke is decorative (aria-hidden): the words carry the meaning.
   - Messages: a bilingual bank by category (welcome, goalSuccess, encourageWrong, journal, confidence, impromptuPrep,
     impromptuDone, skill80/90/100, moduleComplete) plus one optional tip per lesson. Variants rotate by day and never
     repeat back to back on a page.
   - Rules: Duke never reveals an answer (messages are general; tests check the bank against every option), never
     interrupts narration or a timer (cards are inline and static; nothing appears on a timer or plays sound), never covers
     learning material (no overlays; celebrations keep their own dismissible behavior), and needs no animation.
   - Visibility (Preferences): "on" (default), "celebrate" (achievements only) or "off", saved in speakup-prefs-v1 through
     SLSound. A card's × hides that kind of message for this page visit only (page memory).
   - Stores nothing else. The production filter removes data/companion.json until it is approved; without it Duke stays away. */
(function (root) {
  "use strict";
  var DATA = null, HIDDEN = {}, LAST = {}, CHOSEN = {};   // CHOSEN: the variant picked for a context stays put on redraws
  var ready = root.fetch ? root.fetch("data/companion.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { DATA = d && d.schema === 1 && d.categories ? d : null; try { root.document.dispatchEvent(new root.CustomEvent("sl-duke-ready")); } catch (e) {} return !!DATA; }) : Promise.resolve(false);
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var CELEB = { skill80: 1, skill90: 1, skill100: 1, moduleComplete: 1 };
  function visibility() { try { var p = root.SLSound && root.SLSound.prefs ? root.SLSound.prefs() : {}; return p.companion === "off" || p.companion === "celebrate" ? p.companion : "on"; } catch (e) { return "on"; } }
  function shows(cat) { var v = visibility(); return !!DATA && !HIDDEN[cat] && (v === "on" || (v === "celebrate" && CELEB[cat])); }
  function lang(l) { return l === "es" ? "es" : "en"; }
  function dayIndex() { try { var t = root.SL2 && root.SL2.today ? root.SL2.today() : new Date().toISOString().slice(0, 10); return Math.floor(Date.parse(t + "T12:00:00Z") / 864e5); } catch (e) { return 0; } }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  /** One message (text in the chosen language) for a category, or a lesson's tip. Deterministic per day and context,
      and never the same variant twice in a row on this page. */
  function say(cat, o) {
    o = o || {}; if (!DATA) return null;
    var list = cat === "tip" ? (DATA.tips || {})[o.lesson] : (DATA.categories[cat] || {}).messages;
    if (!list || !list.length) return null;
    var key = cat + ":" + (o.context || o.lesson || ""), i = CHOSEN[key];
    if (i == null) { i = (dayIndex() + hash(key)) % list.length; if (list.length > 1 && LAST[cat] === i) i = (i + 1) % list.length; CHOSEN[key] = LAST[cat] = i; }
    return list[i][lang(o.lang)] || list[i].en;
  }
  /* Duke design handoff (Nov 29): the red-and-white portrait. A reviewed file shows everywhere; a "candidate" file shows
     only in local review (this computer or an instructor review build), never on a published site, until Mr. Bennett
     approves it. The image is decorative (alt=""), sized by its slot (small inline, large celebration), keeps its aspect
     ratio (no layout shift) and falls back to the prototype drawing if it can't load (no broken-image icon). */
  function reviewOnly() {
    try { if (root.SLBuild && root.SLBuild.reviewBuild && root.SLBuild.reviewBuild()) return true;
      return root.location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname); } catch (e) { return false; }
  }
  function art(pose, size) {
    var a = DATA && DATA.art && DATA.art[pose], big = size === "large";
    var c = a && a.candidate, src = a && a.src && a.reviewed === true ? a.src : c && reviewOnly() ? (big ? c.large : c.small) : null;
    if (src) return '<img class="duke-img duke-portrait' + (big ? " is-large" : "") + (a.reviewed === true ? "" : " is-candidate") + '" src="' + esc(src) + '" alt="" width="' + (big ? 640 : 256) + '" height="' + (big ? 640 : 256) + '" decoding="async" data-duke-pose="' + esc(pose) + '" onerror="this.replaceWith(SLDuke.fallback(\'' + esc(pose) + '\'))">';
    return root.SLSkill && root.SLSkill.bulldogSvg ? root.SLSkill.bulldogSvg(pose) : "";
  }
  /** The prototype drawing as a DOM node (used when the portrait fails to load). */
  function fallback(pose) { var d = root.document.createElement("span"); d.innerHTML = root.SLSkill && root.SLSkill.bulldogSvg ? root.SLSkill.bulldogSvg(pose) : ""; return d.firstChild || d; }
  function name() { return DATA ? DATA.name : null; }
  /** An inline companion card. o: { lang, pose, lesson, context, compact, tip }. Returns "" when Duke is off, hidden or
      not loaded. A tip is a closed <details> the student may open (optional). */
  function html(cat, o) {
    o = o || {}; if (!shows(cat === "tip" ? "tip" : cat)) return "";
    var L = lang(o.lang), text = say(cat, o); if (!text) return "";
    var pose = o.pose || (cat === "tip" ? "tip" : (DATA.categories[cat] || {}).pose) || "encourage";
    var who = '<span class="duke-name">' + esc(DATA.name) + "</span>";
    var close = '<button type="button" class="duke-x" data-duke-hide="' + esc(cat) + '" aria-label="' + (L === "es" ? "Ocultar a " : "Hide ") + esc(DATA.name) + (L === "es" ? " por ahora" : " for now") + '">×</button>';
    if (cat === "tip") return '<details class="duke duke-tip sl2-noprint" data-duke="tip"><summary><span class="duke-art duke-art-s" aria-hidden="true">' + art(pose) + "</span>" +
      (L === "es" ? "Un consejo de " : "A tip from ") + esc(DATA.name) + ' <span class="sl2-small">(' + (L === "es" ? "opcional" : "optional") + ")</span></summary><p>" + esc(text) + "</p></details>";
    return '<aside class="duke duke-' + esc(cat) + (o.compact ? " is-compact" : "") + ' sl2-noprint" data-duke="' + esc(cat) + '" aria-label="' + esc(DATA.name) + ", " + esc(DATA.role[L]) + '">' +
      '<span class="duke-art" aria-hidden="true">' + art(pose) + '</span><p class="duke-msg">' + who + " " + esc(text) + "</p>" + close + "</aside>";
  }
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-duke-hide]") : null; if (!t) return;
    HIDDEN[t.getAttribute("data-duke-hide")] = true;
    var card = t.closest(".duke"), next = card && (card.nextElementSibling || card.parentElement);
    if (card) card.remove();
    if (next && next.focus) { if (!next.hasAttribute("tabindex")) next.setAttribute("tabindex", "-1"); next.focus(); }
  });
  root.SLDuke = { ready: ready, say: say, html: html, art: art, fallback: fallback, reviewOnly: reviewOnly, name: name, shows: shows, visibility: visibility,
    data: function () { return DATA; }, reset: function () { HIDDEN = {}; LAST = {}; CHOSEN = {}; } };
})(typeof window !== "undefined" ? window : this);
