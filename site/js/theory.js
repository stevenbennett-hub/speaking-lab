/* Speak Up | The Speaking Lab — Communication Theory Library (Finding 031, Mr. Bennett, Nov 29, 2026; local candidate,
   draft). An optional, searchable academic reference students can revisit across all six modules. It complements
   Guided Learning: it is never a required sequence, never records anything, never scores or rewards reading, and never
   opens a lesson. Seed content: ChatGPT's handoff (docs/c12/theory-library/handoff/), built into data/theory-library.json
   by tests/tools/theory-build.py; the entry wording is ChatGPT's draft.

   Routes: #/theory (search and filters) · #/theory/<id> (one entry, printable).
   - Pathway: high school hides college-only entries and every college lens; college shows the lens in an expandable
     section. Textbook links follow the pathway (high school LibreTexts 4e, college Manifold 4.2).
   - Classification: kind (theory, model, concept, framework, skill) and origin (communication scholarship, professional
     framework, instructional framework, proposed Speaking Lab method). PVLEGS and PAWS are never shown as theories.
   - Related lessons: students see the lesson titles only (no lesson routes, so nothing is bypassed or revealed); teacher
     view links them. "Explore the Theory" links in lessons remember where the student came from (page memory only)
     and offer "Back to your lesson".
   - Search: English and Spanish, accent-insensitive, with aliases. No storage, no network beyond its data file and the
     source links a student chooses to open. Validation (core.validate) runs in Node for the tests. */
(function (root) {
  "use strict";
  var KINDS = ["theory", "model", "concept", "framework", "skill"], ORIGINS = ["scholarly", "professional", "instructional", "local"], PATHS = ["both", "college"];
  var REVIEW = ["academic", "es", "rights", "alignment"];
  var norm = function (s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  var isObj = function (o) { return o && typeof o === "object" && !Array.isArray(o); };
  var both = function (v) { return isObj(v) && typeof v.en === "string" && v.en.trim() && typeof v.es === "string" && v.es.trim(); };

  /** Validate the registry against the current curriculum. ctx: { lessonIds: [...], chapterIds: [...] }. Returns errors. */
  function validate(D, ctx) {
    var E = [], err = function (m) { E.push(m); }; ctx = ctx || {};
    if (!isObj(D) || D.schema !== 1 || !Array.isArray(D.entries)) return ["registry: schema 1 with entries[] required"];
    var src = D.sources || {}, ch = D.textbookChapters || {}, ids = {};
    Object.keys(src).forEach(function (k) {
      var s = src[k]; if (!isObj(s) || !s.label) err("source " + k + ": label required");
      if (s && s.url) { if (!/^https:\/\/[^\s<>"]+$/.test(s.url)) err("source " + k + ": url must be https"); if (/%25/.test(s.url)) err("source " + k + ": url is double-encoded"); }
      else if (k !== "local") err("source " + k + ": url required (only the local Speaking Lab method may have none)");
    });
    D.entries.forEach(function (e, i) {
      var w = "entry " + (e && e.id || i);
      if (!e || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.id || "")) return err(w + ": id must be lowercase-hyphen");
      if (ids[e.id]) err(w + ": duplicate id"); ids[e.id] = 1;
      if (KINDS.indexOf(e.kind) < 0) err(w + ": kind must be one of " + KINDS.join(", "));
      if (ORIGINS.indexOf(e.origin) < 0) err(w + ": origin must be one of " + ORIGINS.join(", "));
      if ((e.id === "pvlegs" || e.id === "paws") && (e.kind === "theory" || e.origin === "scholarly")) err(w + ": an instructional framework is never a theory");
      if (PATHS.indexOf(e.pathway) < 0) err(w + ": pathway must be both or college");
      ["title", "definition", "example", "caution", "practice", "collegeLens"].forEach(function (k) { if (!both(e[k])) err(w + ": " + k + " needs English and Spanish"); });
      if (!(Number.isInteger(e.primaryModule) && e.primaryModule >= 1 && e.primaryModule <= 6)) err(w + ": primaryModule 1–6");
      (e.revisitModules || []).forEach(function (m) { if (!(Number.isInteger(m) && m >= 1 && m <= 6) || m === e.primaryModule) err(w + ": revisit module " + m); });
      if (!Array.isArray(e.sourceIds) || !e.sourceIds.length) err(w + ": at least one source");
      (e.sourceIds || []).forEach(function (s) { if (!src[s]) err(w + ": unknown source " + s); });
      (e.chapters || []).forEach(function (c) { if (!ch[String(c)] || (ctx.chapterIds && ctx.chapterIds.indexOf(String(c)) < 0)) err(w + ": unknown textbook chapter " + c); });
      (e.relatedRC6Lessons || []).forEach(function (l) { if (!l || !l.id || (ctx.lessonIds && ctx.lessonIds.indexOf(l.id) < 0)) err(w + ": unknown lesson " + (l && l.id)); });
      if (e.status !== "draft" && e.status !== "approved") err(w + ": status draft or approved");
      if (!isObj(e.review) || REVIEW.some(function (k) { return typeof e.review[k] !== "string"; })) err(w + ": review needs " + REVIEW.join(", "));
      if (e.status === "approved" && ["academic", "es", "rights"].some(function (k) { return e.review[k] !== "approved"; })) err(w + ": approved only after academic, Spanish and rights review");
      if (!Array.isArray(e.aliases)) err(w + ": aliases[] required");
    });
    return E;
  }
  /** Entries a viewer may see, filtered and searched. f: { q, module, kind, origin, path: hs|col, teacher }. */
  function filter(D, f) {
    f = f || {}; var q = norm(f.q).trim(), m = f.module ? Number(f.module) : 0;
    return D.entries.filter(function (e) {
      if (f.path !== "col" && !f.teacher && e.pathway === "college") return false;
      if (m && e.primaryModule !== m && (e.revisitModules || []).indexOf(m) < 0) return false;
      if (f.kind && e.kind !== f.kind) return false;
      if (f.origin && e.origin !== f.origin) return false;
      if (!q) return true;
      var hay = norm([e.title.en, e.title.es, e.definition.en, e.definition.es, attrText(e.attribution, "en"), attrText(e.attribution, "es"), e.kind].concat(e.aliases || []).join(" "));
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    });
  }
  /** Entries that relate to a lesson (for "Explore the Theory"). */
  function forLesson(D, lessonId, path) { return D ? D.entries.filter(function (e) { return (e.relatedRC6Lessons || []).some(function (l) { return l.id === lessonId; }) && (path === "col" || e.pathway !== "college"); }) : []; }
  /** Attribution: the seed has an English string; the build adds { en, es } (Nov 29 evening). */
  function attrText(a, l) { return a && typeof a === "object" ? (l === "es" ? a.es || a.en : a.en) : String(a || ""); }
  var core = { validate: validate, filter: filter, forLesson: forLesson, norm: norm, attrText: attrText, KINDS: KINDS, ORIGINS: ORIGINS };

  /* ---------------- browser ---------------- */
  var D = null, X = root.SL2, F = { q: "", module: "", kind: "", origin: "" }, RETURN = null;
  var ready = (root.fetch ? root.fetch("data/theory-library.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null))
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.entries) ? d : null; return !!D; });
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var lang = function () { try { var S = typeof SL !== "undefined" ? SL : root.SL; if (S && S.isEs) return S.isEs() ? "es" : "en"; } catch (e) {} return /^es/.test(root.document && root.document.documentElement.lang || "") ? "es" : "en"; };
  var tx = function (v) { return v ? (lang() === "es" ? v.es || v.en : v.en) : ""; };
  var E = function (en, es) { return lang() === "es" ? es : en; };
  // Same rule as learn.js opts(): college only when the classic page's level is col AND the college pathway is unlocked.
  var path = function () { try { return typeof level !== "undefined" && level === "col" && X && X.colUnlocked && X.colUnlocked() ? "col" : "hs"; } catch (e) { return "hs"; } };
  var teacher = function () { try { return !!(X && X.teacherOn && X.teacherOn()); } catch (e) { return false; } };
  // TA1-24: review status, proposed revisits and draft notices are teacher instructional notes (teacher code, or Master Tester
  // Mode with "Show teacher notes"); the development preview alone shows a student's view.
  var notes = function () { try { return teacher() || !!(root.SLTester && root.SLTester.notes && root.SLTester.notes()); } catch (e) { return false; } };
  var KN = { theory: ["Theory", "Teoría"], model: ["Model", "Modelo"], concept: ["Concept", "Concepto"], framework: ["Framework", "Marco"], skill: ["Skill", "Habilidad"] };
  function chip(k) { var n = KN[k] || [k, k]; return '<span class="tl-chip tl-' + esc(k) + '">' + esc(lang() === "es" ? n[1] : n[0]) + "</span>"; }
  function originChip(o) { return D.origins && D.origins[o] ? '<span class="tl-chip tl-o-' + esc(o) + '">' + esc(tx(D.origins[o])) + "</span>" : ""; }
  function dukeTip() { try { var on = root.SLDuke && root.SLDuke.visibility && root.SLDuke.visibility() === "on"; if (!on) return ""; return '<p class="tl-duke">' + (root.SLDuke.art ? '<span class="tl-dukeart">' + root.SLDuke.art("tip", "small") + "</span>" : "") + "<span><b>Duke:</b> " + esc(E("Theories explain why communication works. Read one, then try it in your next practice.", "Las teorías explican por qué funciona la comunicación. Lee una y pruébala en tu próxima práctica.")) + "</span></p>"; } catch (e) { return ""; } }

  /* Original schematic diagrams from ChatGPT's prototype (handoff index.html), with a text equivalent for each. */
  function diagram(e) {
    var L = lang(), inner = "", text = "";
    if (e.id === "semantic-triangle") { var a = L === "en" ? ["Thought", "Symbol", "Referent"] : ["Pensamiento", "Símbolo", "Referente"];
      inner = '<path class="arrow" d="M125 148 L260 48 L395 148"/><path class="arrow" stroke-dasharray="6 5" d="M125 148H395"/>' + [[260, 35], [125, 155], [395, 155]].map(function (p, i) { return '<rect class="node" x="' + (p[0] - 70) + '" y="' + (p[1] - 20) + '" width="140" height="40" rx="10"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle">' + a[i] + "</text>"; }).join("") + '<text x="260" y="199" text-anchor="middle">' + (L === "en" ? "Indirect symbol–referent relationship" : "Relación indirecta símbolo–referente") + "</text>";
      text = L === "en" ? "Thought is at the top. Symbol and referent are at the bottom corners, each connected to thought; the dashed line between symbol and referent shows that their relationship is indirect." : "El pensamiento está arriba. El símbolo y el referente están en las esquinas inferiores, cada uno unido al pensamiento; la línea punteada entre símbolo y referente muestra que su relación es indirecta."; }
    else if (e.id === "abstraction") { var b = L === "en" ? ["Materials", "Paper", "Cardstock", "One sheet for this demo"] : ["Materiales", "Papel", "Cartulina", "Una hoja para esta demostración"];
      inner = b.map(function (s, i) { return '<rect class="node" x="' + (45 + i * 38) + '" y="' + (14 + i * 48) + '" width="' + (430 - i * 76) + '" height="37" rx="7"/><text x="260" y="' + (37 + i * 48) + '" text-anchor="middle">' + s + "</text>"; }).join("");
      text = (L === "en" ? "From most abstract to most concrete: " : "De lo más abstracto a lo más concreto: ") + b.join(" → ") + "."; }
    else if (e.id === "transactional") {
      /* Nov 29 evening (review): simultaneous sending and receiving inside a shared context, not alternating turns. Both
         communicators sit inside one context frame; one two-headed band carries messages and feedback at the same time. */
      var c = L === "en" ? ["Communicator A", "Communicator B", "sends + receives", "Messages and feedback flow both ways at the same time", "Shared context (setting, culture, relationship) and noise"] : ["Comunicante A", "Comunicante B", "envía + recibe", "Mensajes y retroalimentación en ambas direcciones a la vez", "Contexto compartido (lugar, cultura, relación) e interferencias"];
      inner = '<rect class="ctx" x="4" y="4" width="512" height="212" rx="16"/><text x="260" y="26" text-anchor="middle" class="sm">' + c[4] + '</text>' +
        '<rect class="node" x="22" y="62" width="150" height="76" rx="12"/><rect class="node" x="348" y="62" width="150" height="76" rx="12"/>' +
        '<text x="97" y="96" text-anchor="middle">' + c[0] + '</text><text x="97" y="118" text-anchor="middle" class="sm">' + c[2] + '</text><text x="423" y="96" text-anchor="middle">' + c[1] + '</text><text x="423" y="118" text-anchor="middle" class="sm">' + c[2] + '</text>' +
        '<path class="band" d="M184 100H336"/><path class="arrow" d="M184 100l14-10m-14 10 14 10M336 100l-14-10m14 10-14 10"/><text x="260" y="176" text-anchor="middle" class="sm">' + c[3] + "</text>";
      text = L === "en" ? "Both communicators are inside one shared context with noise. Each one sends and receives at the same time: messages and feedback flow in both directions at once, not in turns." : "Ambos comunicantes están dentro de un mismo contexto compartido con interferencias. Cada uno envía y recibe al mismo tiempo: los mensajes y la retroalimentación fluyen en ambas direcciones a la vez, no por turnos."; }
    else if (e.id === "toulmin") {
      /* Nov 29 evening (review): the qualifier (how strongly the claim holds, e.g. "usually") and the rebuttal (conditions
         under which it would not hold, "unless …") are separate parts, each attached to the claim. */
      var d = L === "en" ? ["Grounds", "Claim", "Warrant", "Backing", "Qualifier: how sure? (\u201cusually\u201d)", "Rebuttal: unless \u2026"] : ["Datos", "Afirmación", "Garantía", "Respaldo", "Modalizador: ¿qué tan seguro? («por lo general»)", "Refutación: a menos que \u2026"];
      inner = '<path class="arrow" d="M150 70H360l-10-7m10 7-10 7M255 112V70M255 166V140M430 51V34M430 89V140"/>' +
        [[80, 70, 140, 0], [430, 70, 140, 1], [255, 126, 140, 2], [255, 184, 140, 3]].map(function (p) { return '<rect class="node" x="' + (p[0] - p[2] / 2) + '" y="' + (p[1] - 19) + '" width="' + p[2] + '" height="38" rx="8"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle">' + d[p[3]] + "</text>"; }).join("") +
        '<rect class="node q" x="320" y="4" width="196" height="30" rx="8"/><text x="418" y="24" text-anchor="middle" class="sm">' + d[4] + '</text>' +
        '<rect class="node r" x="350" y="140" width="166" height="34" rx="8"/><text x="433" y="162" text-anchor="middle" class="sm">' + d[5] + "</text>";
      text = L === "en" ? "Grounds lead to a claim, and the warrant explains why the grounds support it; backing supports the warrant. Two separate parts attach to the claim: the qualifier says how strongly it holds (for example, \u201cusually\u201d), and the rebuttal names the conditions under which it would not hold (\u201cunless \u2026\u201d)." : "Los datos llevan a una afirmación, y la garantía explica por qué los datos la sostienen; el respaldo sostiene la garantía. Dos partes separadas se unen a la afirmación: el modalizador indica qué tan fuerte es (por ejemplo, «por lo general») y la refutación nombra las condiciones en las que no se cumpliría («a menos que…»)."; }
    else return "";
    return '<figure class="tl-figure"><svg role="img" aria-labelledby="tl-dg-' + e.id + '" viewBox="0 0 520 220"><title id="tl-dg-' + e.id + '">' + esc(tx(e.title)) + "</title>" + inner + '</svg><figcaption class="sl2-small">' + esc(E("Text version: ", "Versión en texto: ")) + esc(text) + " " + esc(E("Original schematic illustration.", "Ilustración esquemática original.")) + "</figcaption></figure>";
  }
  function chapterLinks(e) {
    var ed = path() === "col" ? "manifold-4.2" : "libretexts-4e";
    return (e.chapters || []).map(function (c) { var C = D.textbookChapters[String(c)], x = C && C[ed]; return x ? '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(E("Chapter ", "Capítulo ") + c + ": " + x.title) + "</a></li>" : ""; }).join("");
  }
  function modulesLine(e) {
    var M = D.modules || {}, n = function (m) { return E("Module ", "Módulo ") + m + (M[m] ? " · " + tx(M[m]) : ""); };
    // TA1-21: students see the module; proposed revisits are development planning (teacher view only).
    return "<p class=\"sl2-small\"><b>" + E("Primary:", "Principal:") + "</b> " + esc(n(e.primaryModule)) + (notes() && (e.revisitModules || []).length ? " · <b>" + E("Proposed revisits:", "Repasos propuestos:") + "</b> " + esc((e.revisitModules || []).map(function (m) { return E("Module ", "Módulo ") + m; }).join(", ")) : "") + "</p>";
  }
  function reviewChips(e) { return notes() ? '<p class="tl-review sl2-small">' + REVIEW.map(function (k) { return "<span>" + k + ": <b>" + esc(e.review[k]) + "</b></span>"; }).join(" · ") + "</p>" : ""; }
  /* TA1-21 (Nov 30, prototype): the Theory Library redesign pilot. The reusable entry order is: visual introduction, what
     it means, why it matters, real-world examples, common misconceptions, try it, related lessons, optional college
     analysis, sources and attribution. The Bulldog Speaking Way is the first entry built this way (data/prototypes/
     theory-pilot.json); its six skills are interactive cards built from the approved speaking-way.json texts. */
  var PILOT = null, PSEL = null;
  // TA1-21 Supplement: the PVLEGS symbol beside each letter (js/speakingway.js; "" when that prototype is off).
  function swSym(id, n) { try { return root.SLSpeakingWay && root.SLSpeakingWay.symbol ? root.SLSpeakingWay.symbol(id, n) : ""; } catch (e) { return ""; } }
  function pilotOn() { try { return !!(PILOT && (PILOT.status === "approved" || (root.SLBuild && root.SLBuild.preview) || teacher() || /^(localhost|127\.0\.0\.1)$/.test(root.location.hostname) || root.location.protocol === "file:")); } catch (x) { return false; } }
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("theory-pilot.json") : root.fetch("data/prototypes/theory-pilot.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { PILOT = d && d.schema === 1 && d.entries ? d : null; redrawPilot(); });
  /** Draw the pilot entry in place once both its data and the library are ready (either can arrive last). */
  function redrawPilot() {
    try { var m = /^#\/theory\/([a-z0-9-]+)/.exec(root.location.hash || ""), el = root.document.getElementById("sl2-main");
      if (!m || !el || !D || !PILOT || !PILOT.entries[m[1]] || !pilotOn() || el.classList.contains("tp")) return;
      var e = D.entries.filter(function (x) { return x.id === m[1]; })[0]; if (!e) return;
      var h = pilotHtml(e, PILOT.entries[m[1]]); if (!h) { if (root.setTimeout) root.setTimeout(redrawPilot, 300); return; }
      var t = root.document.createElement("div"); t.innerHTML = h; el.replaceWith(t.firstChild); } catch (x) {}
  }
  ready.then(function () { if (root.setTimeout) root.setTimeout(redrawPilot, 0); });
  function pilotHtml(e, P) {
    var S = root.SLSpeakingWay && root.SLSpeakingWay.data ? root.SLSpeakingWay.data() : null; if (!S) return "";
    var l = lang(), es = l === "es", col = path() === "col" || teacher(), sel = PSEL || "P";
    var sec = function (n, h, body, cls) { return '<section class="tp-sec ' + (cls || "") + '" aria-labelledby="tp-h' + n + '"><h2 class="sl2-h2" id="tp-h' + n + '"><span class="tp-n" aria-hidden="true">' + n + "</span> " + esc(h) + "</h2>" + body + "</section>"; };
    var X0 = S.letters.filter(function (x) { return x.id === sel; })[0], K = P.skills[sel] || {};
    var skill = '<div class="tp-skills" role="group" aria-label="' + E("The six skills", "Las seis habilidades") + '">' + S.letters.map(function (x) {
      return '<button type="button" class="tp-skill' + (x.id === sel ? " is-on" : "") + '" data-tp-skill="' + x.id + '" aria-pressed="' + (x.id === sel) + '"><span class="tp-letter" aria-hidden="true">' + x.id + '</span>' + swSym(x.id, 20) + '<span class="tp-sname">' + esc(x.word.en.split(" ·")[0]) + '</span><span class="tp-ses" lang="es">' + esc(P.names[x.id]) + "</span></button>"; }).join("") + "</div>" +
      '<div class="tp-panel" role="region" aria-live="polite" aria-label="' + esc(X0.word.en) + '"><div class="tp-ill" aria-hidden="true"><span>' + X0.id + "</span>" + swSym(X0.id, 56) + "</div>" +
        '<div class="tp-body"><h3 class="tp-h3">' + esc(X0.id + " · " + X0.word.en.split(" ·")[0]) + ' <span class="tp-ses" lang="es">· ' + esc(P.names[X0.id]) + "</span></h3>" +
        "<p>" + esc(tx(X0.line)) + "</p>" +
        '<p><b class="tp-k">' + E("In class", "En clase") + "</b> " + esc(tx(X0.example)) + "</p>" +
        '<p><b class="tp-k">' + E("In real life", "En la vida real") + "</b> " + esc(tx(K.world)) + "</p>" +
        '<p class="tp-myth"><b class="tp-k">' + E("Common misconception", "Error común") + "</b> " + esc(tx(K.myth)) + "</p>" +
        '<p class="tp-try"><b class="tp-k">' + E("Try it", "Pruébalo") + "</b> " + esc(tx(X0.practice)) + "</p>" +
        '<p class="tp-your"><b class="tp-k">' + E("Your way", "A tu manera") + "</b> " + esc(tx(X0.your)) + "</p></div></div>";
    var rel = P.related.map(function (r) { var nm = es ? r.es : r.en; return "<li>" + (/^#\/concept\//.test(r.href) && !teacher() ? esc(nm) : '<a href="' + esc(r.href) + '">' + esc(nm) + "</a>") + "</li>"; }).join("");
    var back = RETURN ? '<a class="btn" href="' + esc(RETURN) + '" data-tl-back>← ' + E("Back to your lesson", "Volver a tu lección") + "</a> " : "";
    return '<div class="wrap sl2 app-view tl tp" id="sl2-main" data-notr><nav class="sl2-back app-crumbs sl2-noprint" aria-label="' + E("Breadcrumb", "Ruta") + '">' + back + '<a href="#/theory">' + E("Theory Library", "Biblioteca de teorías") + "</a></nav>" +
      '<p class="app-eyebrow">' + chip(e.kind) + " " + originChip(e.origin) + '</p><h1 class="sl2-h1" tabindex="-1">' + esc(tx(e.title)) + '</h1><p class="tl-attr">' + esc(attrText(e.attribution, l)) + "</p>" + reviewChips(e) +
      sec(1, E("See it", "Míralo"), (root.SLSpeakingWay.graphic ? root.SLSpeakingWay.graphic(l, { idx: 9 }) : "")) +
      sec(2, E("What it means", "Qué significa"), "<p>" + esc(tx(e.definition)) + "</p>") +
      sec(3, E("Why it matters", "Por qué importa"), "<p>" + esc(tx(P.why)) + "</p>") +
      sec(4, E("The six skills: examples, misconceptions and practice", "Las seis habilidades: ejemplos, errores comunes y práctica"), '<p class="sl2-small">' + E("Choose a skill.", "Elige una habilidad.") + "</p>" + skill) +
      sec(5, E("Try it before your next speech", "Pruébalo antes de tu próximo discurso"), '<p><a class="btn primary" href="#/speaking-way/check">' + E("Duke's Pre-Speech Check", "Revisión de Duke antes de hablar") + "</a></p><ul>" + P.uses.map(function (u) { return "<li>" + esc(es ? u.es : u.en) + "</li>"; }).join("") + "</ul>") +
      sec(6, E("Related lessons", "Lecciones relacionadas"), "<ul>" + rel + "</ul>") +
      (col ? '<details class="tl-col-lens"' + (path() === "col" ? " open" : "") + '><summary>' + E("College lens: theoretical analysis (optional)", "Enfoque universitario: análisis teórico (opcional)") + "</summary><p>" + esc(tx(e.collegeLens)) + "</p></details>" : "") +
      sec(7, E("Sources and attribution", "Fuentes y atribución"), "<p>" + esc(tx(P.original)) + "</p><p>" + esc(tx(P.adaptation)) + '</p><ul class="tl-sources">' + e.sourceIds.map(function (s) { var Sx = D.sources[s]; return Sx ? "<li>" + (Sx.url ? '<a href="' + esc(Sx.url) + '" target="_blank" rel="noopener">' + esc(Sx.label) + "</a>" : esc(Sx.label)) + (teacher() && Sx.verification ? ' <span class="sl2-small">(' + esc(Sx.verification) + ")</span>" : "") + "</li>" : ""; }).join("") + "</ul>") +
      '<p class="sl2-small">' + E("Reading this page is never recorded or scored. Knowing PVLEGS is not the same as a speaking performance; your teacher assesses your speeches.", "Leer esta página nunca se registra ni se califica. Conocer PVLEGS no es lo mismo que una presentación oral; tu profesor evalúa tus discursos.") + "</p></div>";
  }
  if (root.document) root.document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-tp-skill]") : null; if (!b) return;
    PSEL = b.getAttribute("data-tp-skill"); var m = root.document.getElementById("sl2-main"), e = D && D.entries.filter(function (x) { return x.id === "pvlegs"; })[0];
    if (m && e && PILOT) { var y = root.scrollY, t = root.document.createElement("div"); t.innerHTML = pilotHtml(e, PILOT.entries.pvlegs); m.replaceWith(t.firstChild); root.scrollTo(0, y); var nb = root.document.querySelector('[data-tp-skill="' + PSEL + '"]'); if (nb) nb.focus(); }
  });
  function entryHtml(e) {
    if (pilotOn() && PILOT.entries[e.id]) { var ph = pilotHtml(e, PILOT.entries[e.id]); if (ph) return ph; }
    var col = path() === "col" || teacher(), back = RETURN ? '<a class="btn" href="' + esc(RETURN) + '" data-tl-back>← ' + E("Back to your lesson", "Volver a tu lección") + "</a> " : "";
    var block = function (h, v, cls) { return '<section class="tl-block ' + (cls || "") + '"><h2 class="sl2-h3">' + esc(h) + "</h2><p>" + esc(tx(v)) + "</p></section>"; };
    var lessons = (e.relatedRC6Lessons || []).map(function (l) { return "<li>" + (teacher() ? '<a href="#/concept/' + esc(l.id) + '">' + esc(tx(l.title)) + "</a>" : esc(tx(l.title))) + "</li>"; }).join("");
    return '<div class="wrap sl2 app-view tl" id="sl2-main" data-notr><nav class="sl2-back app-crumbs sl2-noprint" aria-label="' + E("Breadcrumb", "Ruta") + '">' + back + '<a href="#/theory">' + E("Theory Library", "Biblioteca de teorías") + "</a></nav>" +
      '<p class="app-eyebrow">' + chip(e.kind) + " " + originChip(e.origin) + (e.pathway === "college" ? ' <span class="tl-chip tl-col">' + E("College", "Universidad") + "</span>" : "") + '</p><h1 class="sl2-h1">' + esc(tx(e.title)) + '</h1><p class="tl-attr">' + esc(attrText(e.attribution, lang())) + "</p>" + reviewChips(e) +
      block(E("What it means", "Qué significa"), e.definition) + diagram(e) + block(E("Example", "Ejemplo"), e.example) + block(E("Common misconception or caution", "Error común o precaución"), e.caution, "tl-caution") + block(E("Try it", "Pruébalo"), e.practice, "tl-try") +
      (col ? '<details class="tl-col-lens"' + (path() === "col" ? " open" : "") + '><summary>' + E("College lens: theoretical analysis (optional)", "Enfoque universitario: análisis teórico (opcional)") + "</summary><p>" + esc(tx(e.collegeLens)) + "</p></details>" : "") +
      modulesLine(e) + (lessons ? '<h2 class="sl2-h3">' + E("Where you meet it", "Dónde lo encuentras") + '</h2><ul class="tl-lessons">' + lessons + "</ul>" : "") +
      '<h2 class="sl2-h3">' + E("Read more", "Leer más") + '</h2><ul class="tl-sources">' + chapterLinks(e) + e.sourceIds.map(function (s) { var S = D.sources[s]; return S ? "<li>" + (S.url ? '<a href="' + esc(S.url) + '" target="_blank" rel="noopener">' + esc(S.label) + "</a>" : esc(S.label)) + ' <span class="sl2-small">(' + esc(S.scope || "") + ")</span>" + (teacher() && S.verification ? ' <span class="tl-chip tl-ver tl-ver-' + esc(S.verification.status) + '">' + E("source check: ", "revisión de la fuente: ") + esc(S.verification.status) + "</span>" : "") + "</li>" : ""; }).join("") + "</ul>" +
      // TA1-21: review status is development metadata; students see only that reading is never recorded, plus a draft
      // notice on draft entries (which only teacher view and the preview show).
      '<p class="sl2-small">' + (e.status !== "approved" && notes() ? E("Draft reference for review. ", "Referencia en borrador para revisión. ") : "") + E("Reading this page is never recorded or scored.", "Leer esta página nunca se registra ni se califica.") + '</p><p class="sl2-btns sl2-noprint"><button type="button" class="btn" data-tl-print>' + E("Print this entry", "Imprimir esta entrada") + "</button></p></div>";
  }
  /** Entry tiles, shared with the preview's Resources page (js/beta.js). h: heading level; more(e): an extra chip. */
  function tiles(L, h, more) {
    return '<ul class="tl-tiles rh">' + L.map(function (e) {
      return '<li class="tl-item"><div class="tl-top">' + (root.SLTheoryArt ? root.SLTheoryArt.html(e.id, e.kind) : "") + '<p class="tl-chips">' + chip(e.kind) + " " + originChip(e.origin) + (more ? more(e) : "") + "</p></div><" + h + ' class="sl2-h3"><a href="#/theory/' + esc(encodeURIComponent(e.id)) + '">' + esc(tx(e.title)) + "</a></" + h + "><p>" + esc(tx(e.definition)) + "</p></li>"; }).join("") + "</ul>";
  }
  function listHtml() {
    var p = path(), L = filter(D, { q: F.q, module: F.module, kind: F.kind, origin: F.origin, path: p, teacher: teacher() });
    var opt = function (v, t, cur) { return '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? " selected" : "") + ">" + esc(t) + "</option>"; };
    var back = RETURN ? '<p class="sl2-noprint"><a class="btn" href="' + esc(RETURN) + '" data-tl-back>← ' + E("Back to your lesson", "Volver a tu lección") + "</a></p>" : "";
    return '<div class="wrap sl2 app-view tl" id="sl2-main" data-notr>' + back + '<p class="app-eyebrow">' + E("Reference · optional", "Consulta · opcional") + '</p><h1 class="sl2-h1">' + E("Communication Theory Library", "Biblioteca de teorías de la comunicación") + '</h1><p class="sl2-lead">' +
      E("The ideas behind the skills: theories, models, concepts and frameworks you'll meet across all six modules. Search any time; nothing here is required or scored.", "Las ideas detrás de las habilidades: teorías, modelos, conceptos y marcos que encontrarás en los seis módulos. Busca cuando quieras; nada aquí es obligatorio ni se califica.") + "</p>" + rhetoricDoor() + dukeTip() +
      '<div class="tl-filters sl2-noprint"><label>' + E("Search", "Buscar") + ' <input type="search" id="tl-q" data-tl="q" value="' + esc(F.q) + '" autocomplete="off" placeholder="' + E("e.g. warrant, framing, escucha", "p. ej., garantía, encuadre, listening") + '"></label>' +
      '<label>' + E("Module", "Módulo") + ' <select data-tl="module">' + opt("", E("All modules", "Todos los módulos"), F.module) + [1, 2, 3, 4, 5, 6].map(function (m) { return opt(m, E("Module ", "Módulo ") + m + (D.modules[m] ? ": " + tx(D.modules[m]) : ""), F.module); }).join("") + "</select></label>" +
      '<label>' + E("Type", "Tipo") + ' <select data-tl="kind">' + opt("", E("All types", "Todos los tipos"), F.kind) + KINDS.map(function (k) { return opt(k, lang() === "es" ? KN[k][1] : KN[k][0], F.kind); }).join("") + "</select></label>" +
      '<label>' + E("Origin", "Origen") + ' <select data-tl="origin">' + opt("", E("All origins", "Todos los orígenes"), F.origin) + ORIGINS.map(function (o) { return opt(o, tx(D.origins[o]), F.origin); }).join("") + "</select></label></div>" +
      '<p class="sl2-small" role="status" id="tl-count">' + E(L.length + " entries", L.length + " entradas") + (p === "hs" && !teacher() ? " · " + E("High school view: college-only entries are hidden.", "Vista de preparatoria: las entradas solo para universidad están ocultas.") : "") + (F.module && notes() ? " · " + E("A module shows entries taught there first and entries proposed for review there.", "Un módulo muestra las entradas que se enseñan allí primero y las propuestas para repasar allí.") : "") + "</p>" +
      (L.length ? tiles(L, "h2", function (e) { return F.module && e.primaryModule !== Number(F.module) ? ' <span class="tl-chip tl-rev">' + E("Proposed revisit", "Repaso propuesto") + "</span>" : ""; })
        : '<p role="status">' + E("No entries match. Try another word, or clear a filter.", "Ninguna entrada coincide. Prueba otra palabra o quita un filtro.") + "</p>") +
      '<p class="sl2-small">' + (notes() ? E("Draft library prepared for Mr. Bennett's review. ", "Biblioteca en borrador para la revisión del Sr. Bennett. ") : "") + E("Established communication scholarship is labeled separately from instructional frameworks such as PVLEGS.", "La investigación en comunicación se distingue de los marcos didácticos como PVLEGS.") + "</p></div>";
  }
  /* Dec 22: Rhetoric in Action (js/rhetoric.js) is a collection inside this library; preview only. */
  function rhetoric() { return root.SLRhetoric && root.SLRhetoric.on() ? root.SLRhetoric : null; }
  function rhetoricDoor() { return rhetoric() ? '<a class="rh-door" href="' + rhetoric().base + '"><img src="' + rhetoric().banner + '" alt="" width="1200" height="800" decoding="async"><span class="rh-door-copy"><b>' + E("Rhetoric in Action", "Retórica en acción") + "</b> <span>" + E("Twelve devices to find in real speeches.", "Doce recursos para buscar en discursos reales.") + '</span></span><svg class="rh-go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' : ""; }
  function view(r) {
    if (r && r.args && r.args[0] === "rhetoric-in-action" && rhetoric()) return rhetoric().view(r.args[1]);
    if (!D) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><p class="sl2-small">' + E("The Theory Library isn't available.", "La biblioteca de teorías no está disponible.") + "</p></div>";
    var id = r && r.args && r.args[0], e = id ? D.entries.filter(function (x) { return x.id === id; })[0] : null;
    if (e && e.pathway === "college" && path() !== "col" && !teacher()) e = null;   // college-only entries stay off the high school pathway
    if (id && !e) return '<div class="wrap sl2 app-view tl" id="sl2-main" data-notr><h1 class="sl2-h1">' + E("Entry not found", "Entrada no encontrada") + '</h1><p><a class="btn" href="#/theory">← ' + E("Theory Library", "Biblioteca de teorías") + "</a></p></div>";
    return e ? entryHtml(e) : listHtml();
  }
  /** "Explore the Theory" for a lesson card. Links carry the return location (page memory when clicked). */
  function exploreHtml(lessonId, l, ret, p) {
    var L = forLesson(D, lessonId, p); if (!L.length) return "";
    var t = function (v) { return v ? (l === "es" ? v.es || v.en : v.en) : ""; };
    return '<aside class="tl-explore" lang="' + (l === "es" ? "es" : "en") + '"><p class="tl-exh">' + (l === "es" ? "Explora la teoría (opcional)" : "Explore the Theory (optional)") + "</p><ul>" +
      L.map(function (e) { return '<li><a href="#/theory/' + esc(e.id) + '" data-tl-from="' + esc(ret || "") + '">' + esc(t(e.title)) + "</a></li>"; }).join("") + "</ul></aside>";
  }
  if (root.document) {
    root.document.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("[data-tl-from],[data-tl-print],[data-tl-back]") : null; if (!a) return;
      if (a.hasAttribute("data-tl-from")) { RETURN = a.getAttribute("data-tl-from") || (root.location && root.location.hash) || null; return; }
      if (a.hasAttribute("data-tl-print")) { root.print(); return; }
      if (a.hasAttribute("data-tl-back")) { var to = RETURN; RETURN = null; if (to) { ev.preventDefault(); root.location.hash = to; } }
    });
    var refreshList = function () { var m = root.document.getElementById("sl2-main"); if (m && m.classList.contains("tl")) { var tmp = root.document.createElement("div"); tmp.innerHTML = listHtml(); m.replaceWith(tmp.firstChild); } };
    root.document.addEventListener("input", function (ev) { var t = ev.target; if (t && t.getAttribute && t.getAttribute("data-tl") === "q") { F.q = t.value; var pos = t.selectionStart; refreshList(); var n = root.document.getElementById("tl-q"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } } });
    root.document.addEventListener("change", function (ev) { var t = ev.target, k = t && t.getAttribute && t.getAttribute("data-tl"); if (k && k !== "q") { F[k] = t.value; refreshList(); var n = root.document.querySelector('[data-tl="' + k + '"]'); if (n) n.focus(); } });
  }
  if (X && X.addRoute) {
    X.addRoute("theory", { view: view });
    ready.then(function () { try { var r = X.route && X.route(); if (r && (r.name === "theory" || (r.name === "resources" && !(r.args && r.args[0]))) && X.refresh) X.refresh(); /* Resources lists the library once its data is here */ } catch (e) {} });
  }
  root.SLTheory = { rhetoricDoor: rhetoricDoor, tiles: tiles, ready: ready, data: function () { return D; }, core: core, exploreHtml: exploreHtml, returnTo: function () { return RETURN; }, pilot: function () { return PILOT; }, pilotOn: function () { return pilotOn(); } };
})(typeof window !== "undefined" ? window : this);
