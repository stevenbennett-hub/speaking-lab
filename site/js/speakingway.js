/* Speak Up | The Speaking Lab — The Bulldog Speaking Way (Finding 027, Mr. Bennett, Nov 29, 2026; draft candidate).
   "Six skills. One confident voice." PVLEGS (Poise, Voice, Life, Eye contact, Gestures, Speed) was created by Erik Palmer
   (Well Spoken: Teaching Speaking to All Students, Stenhouse, 2011). The Speaking Lab didn't invent it: every view credits
   him, and every explanation is original wording. The graphic is original HTML/CSS (no image from any book or poster).

   One source of words: data/speaking-way.json. Views:
   - graphic(lang)   the six-skill poster (the lesson's overview card and the quick reference);
   - coach(id, lang) Duke's coaching panel for one skill: example, common challenge, strategy, one-minute practice and
                     "your way counts";
   - strip(lang, o)  a compact reminder for later activities (Impromptu, rehearsal, reflection, Teaching Guide);
   - route #/speaking-way  the printable quick reference with all six panels;
   - precheck(lang)  Duke's Pre-Speech Check (recovered Finding 027 text, Nov 29): for each skill the student chooses
                     practicing / developing / ready / not part of my presentation plan, and gets that skill's strategy as
                     a supportive suggestion. Self-assessment only: page memory, never stored, scored, sent or turned into
                     SkillScore or a grade. Route #/speaking-way/check.
   Accommodation-aware throughout: eye contact, standing and conventional gestures are never universal requirements.
   Duke art goes through SLDuke.art (the candidate portrait only in local review; the prototype drawing otherwise) and is
   decorative (alt=""). Nothing is stored, scored or sent. The production filter removes the data until it is approved. */
(function (root) {
  "use strict";
  var D = null, DONE = false, SYMDONE = false;   // Dec 3: data still loading vs not available (no "Coming soon" flash while loading)
  /** Dec 3 (TA6.2c acceptance §6): a bilingual loading state (polite live region) instead of "Coming soon" while data loads;
      the page redraws itself when the data arrives. "Coming soon" only when the data really is unavailable. */
  function loadingHtml(es, title) { return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><div class="sl2-card" data-sw-loading aria-busy="true"><h1 class="sl2-h1">' + title + '</h1><p role="status" aria-live="polite">' + (es ? "Cargando…" : "Loading…") + "</p></div></div>"; }
  function redrawIf(re) { try { if (root.location && re.test(root.location.hash) && root.SL2 && root.SL2.refresh) root.SL2.refresh(); } catch (e) {} }
  var ready = (root.fetch ? root.fetch("data/speaking-way.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null))
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.letters) && d.letters.length === 6 ? d : null; DONE = true; redrawIf(/^#\/speaking-way/); return !!D; })
    // Duke's art comes from SLDuke (companion.js loads after this file): wait for its data too, never failing if it's absent.
    .then(function (ok) { return booted().then(function () { var w = root.SLDuke && root.SLDuke.ready; return w ? w.then(function () { return ok; }, function () { return ok; }) : ok; }); });
  /** Resolves once every start-up script has run (boot.js sets data-speakup-ready and fires speakup:ready). */
  function booted() {
    var d = root.document; if (!d || !d.documentElement || d.documentElement.hasAttribute("data-speakup-ready")) return Promise.resolve();
    return new Promise(function (res) { d.addEventListener("speakup:ready", function () { res(); }, { once: true }); });
  }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var curLang = function () { try { var S = typeof SL !== "undefined" ? SL : root.SL; if (S && S.isEs) return S.isEs() ? "es" : "en"; } catch (e) {} return /^es/.test(root.document && root.document.documentElement.lang || "") ? "es" : "en"; };
  var tx = function (v, l) { return v ? (l === "es" ? v.es || v.en : v.en) : ""; };
  var langAttr = function (l) { return l === "es" ? ' lang="es"' : ' lang="en"'; };
  function duke(pose, size) { try { return root.SLDuke && root.SLDuke.art ? root.SLDuke.art(pose, size) : ""; } catch (e) { return ""; } }
  function dukeOn() { try { return !root.SLDuke || !root.SLDuke.visibility || root.SLDuke.visibility() === "on"; } catch (e) { return true; } }
  function letter(id) { return D ? D.letters.filter(function (x) { return x.id === id; })[0] || null : null; }
  /* TA1-21 Supplement (Nov 30): one original line symbol per skill, drawn on one 24-unit grid with the same stroke, in
     currentColor (themes and high contrast follow the text; meaning is always in the words). Decorative next to the visible
     name (aria-hidden); the symbol's name is offered to screen readers once in the legend and on the review page. Shown only
     while data/prototypes/pvlegs-symbols.json is on (approved, or staff: preview, teacher view, local copy). */
  var SYM = null;
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("pvlegs-symbols.json") : root.fetch("data/prototypes/pvlegs-symbols.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { SYM = d && d.schema === 1 && d.symbols ? d : null; SYMDONE = true; redrawIf(/^#\/speaking-way\/symbols/); });
  var PATHS = {
    P: '<path d="M12 3l7 3v5.5c0 4.3-2.9 7.7-7 9.5-4.1-1.8-7-5.2-7-9.5V6z"/><path d="M9 12.5l2 2 4-4.5"/>',
    V: '<path d="M4 9.5h3l4.5-4v13l-4.5-4H4z"/><path d="M15 9.5a3.5 3.5 0 0 1 0 5"/><path d="M17.8 7a7 7 0 0 1 0 10"/>',
    L: '<path d="M12 3.5l1.9 5 5.1.6-3.9 3.4 1.2 5L12 14.8 7.7 17.5l1.2-5L5 9.1l5.1-.6z"/><path d="M19.5 3.5v3M18 5h3M4.5 17v3M3 18.5h3"/>',
    E: '<circle cx="6.5" cy="10" r="2.3"/><circle cx="17.5" cy="10" r="2.3"/><path d="M2.5 19c.4-2.6 2-4 4-4s3.6 1.4 4 4M13.5 19c.4-2.6 2-4 4-4s3.6 1.4 4 4"/><path d="M8.5 5.5c2-1.8 5-1.8 7 0" stroke-dasharray="2 2"/>',
    G: '<path d="M8 12.5V6.2a1.4 1.4 0 0 1 2.8 0V11"/><path d="M10.8 10.5V4.6a1.4 1.4 0 0 1 2.8 0V11"/><path d="M13.6 11V6a1.4 1.4 0 0 1 2.8 0v6.5c0 4.1-2.8 7.5-6.6 7.5-2.9 0-4.6-1.6-5.6-4l-1.3-3a1.4 1.4 0 0 1 2.4-1.4L8 13.5"/>',
    S: '<path d="M7 20.5h10L14.2 4h-4.4z"/><path d="M12 16.5l4.2-8.5"/><circle cx="15" cy="10.3" r="1.3"/><path d="M5.5 20.5h13"/>'
  };
  function symOn() { try { if (!SYM) return false; if (SYM.status === "approved") return true; if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true; var h = root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; } }
  /** The symbol for a letter as inline SVG (decorative), or "" when the prototype is off. size in px. */
  function symbol(id, size, force) {
    if ((!force && !symOn()) || !PATHS[id]) return "";
    var n = size || 22;
    return '<svg class="sw-sym" data-sw-sym="' + esc(id) + '" viewBox="0 0 24 24" width="' + n + '" height="' + n + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + PATHS[id] + "</svg>";
  }
  function symName(id, l) { return SYM && SYM.symbols[id] ? tx(SYM.symbols[id], l) : ""; }
  function layout() { return SYM && SYM.layout === "b" ? "b" : "a"; }
  /** The letter badge with its symbol in the chosen layout (a: beside; b: corner medallion). The badge letter stays. */
  function badge(id, cls, lay) {
    lay = lay || layout(); var s = symbol(id, lay === "b" ? 16 : 22);
    if (!s) return '<span class="' + cls + '" aria-hidden="true">' + esc(id) + "</span>";
    return lay === "b" ? '<span class="' + cls + ' sw-medal" aria-hidden="true">' + esc(id) + '<span class="sw-corner">' + symbol(id, 16) + "</span></span>"
      : '<span class="' + cls + '" aria-hidden="true">' + esc(id) + "</span>" + '<span class="sw-symb" aria-hidden="true">' + s + "</span>";
  }
  /** The English word for the skill, shown with the letter (the letters stay English; Spanish glosses follow). */
  function word(x, l) { return tx(x.word, l); }

  /** The poster: title, tagline, six tiles, Duke's line, "your way counts" and the credit. */
  function graphic(l, o) {
    if (!D) return ""; l = l || curLang(); o = o || {};
    var tiles = D.letters.map(function (x) {
      return '<li class="sw-tile" data-sw-letter="' + esc(x.id) + '"><span class="sw-badgerow">' + badge(x.id, "sw-big") + '</span><span class="sw-word">' + esc(word(x, l)) +
        '</span><span class="sw-line">' + esc(tx(x.line, l)) + "</span></li>";
    }).join("");
    var d = dukeOn() && !o.noDuke ? '<div class="sw-duke"><span class="sw-dukeart">' + duke("tip", "small") + '</span><p class="sw-dukesays"><b>' + esc(root.SLDuke && root.SLDuke.name ? root.SLDuke.name() || "Duke" : "Duke") + ":</b> " + esc(tx(D.duke, l)) + "</p></div>" : "";
    return '<figure class="sw-poster"' + langAttr(l) + ' role="group" aria-labelledby="sw-t-' + (o.idx || 0) + '"><div class="sw-head"><p class="sw-acr" aria-hidden="true">P · V · L · E · G · S</p><h3 class="sw-title" id="sw-t-' + (o.idx || 0) + '">' + esc(tx(D.title, l)) +
      '</h3><p class="sw-tag">' + esc(tx(D.tagline, l)) + '</p></div><ul class="sw-tiles" aria-label="' + esc(l === "es" ? "Las seis habilidades" : "The six skills") + '">' + tiles + "</ul>" + d +
      '<p class="sw-yours">' + esc(tx(D.yourWay, l)) + "</p>" +
      // Option C (Nov 29 evening): the lesson's overview card links to Duke's per-skill coaching and the Pre-Speech Check.
      (o.links ? '<p class="sw-links sl2-noprint"><a href="#/speaking-way">' + esc(l === "es" ? "El entrenamiento de Duke para cada habilidad" : "Duke's coaching for each skill") + '</a> · <a href="#/speaking-way/check">' + esc(l === "es" ? "Revisión de Duke antes de hablar" : "Duke's Pre-Speech Check") + "</a></p>" : "") +
      '<figcaption class="sw-credit">' + esc(tx(D.credit, l)) + "</figcaption></figure>";
  }
  /** Duke's coaching panel for one skill. The card body above it is the explanation ("What it means"). */
  function coach(id, l, o) {
    var x = letter(id); if (!x) return ""; l = l || curLang(); o = o || {};
    var P = D.parts, row = function (k, cls) { return '<div class="sw-part ' + cls + '"><h4 class="sw-ph">' + esc(tx(P[k], l)) + "</h4><p>" + esc(tx(x[k], l)) + "</p></div>"; };
    var art = dukeOn() && !o.forPrint ? '<span class="sw-coachart">' + duke("tip", "small") + "</span>" : "";
    return '<section class="sw-coach"' + langAttr(l) + ' data-sw-coach="' + esc(x.id) + '" aria-label="' + esc((l === "es" ? "Entrenamiento de Duke: " : "Duke's coaching: ") + word(x, l)) + '"><div class="sw-coachhead">' + art +
      '<p class="sw-coachletter"><span class="sw-big" aria-hidden="true">' + esc(x.id) + "</span> " + esc(word(x, l)) + "</p></div>" +
      row("example", "is-example") + row("challenge", "is-challenge") + row("try", "is-try") + row("practice", "is-practice") + row("your", "is-your") + "</section>";
  }
  /** A compact reminder for later activities: the six letters, an optional focus line, and a link to the quick reference. */
  function strip(l, o) {
    if (!D) return ""; l = l || curLang(); o = o || {};
    var letters = D.letters.map(function (x) { var on = o.focus && o.focus.indexOf(x.id) >= 0; return '<abbr class="sw-chip' + (on ? " is-on" : "") + '" title="' + esc(word(x, l)) + '">' + esc(x.id) + "</abbr>"; }).join("");
    return '<aside class="sw-strip"' + langAttr(l) + ' aria-label="' + esc(tx(D.title, l)) + '"><p class="sw-stripline"><span class="sw-chips">' + letters + "</span> <b>" + esc(tx(D.title, l)) + "</b> · " + esc(tx(o.line || D.feedback, l)) +
      ' <a href="#/speaking-way">' + esc(l === "es" ? "Ver las seis habilidades" : "See the six skills") + "</a>" + (o.check ? ' · <a href="#/speaking-way/check">' + esc(l === "es" ? "Revisión antes de hablar" : "Pre-Speech Check") + "</a>" : "") + "</p></aside>";
  }
  /* Duke's Pre-Speech Check. Choices live in CHK (page memory) and are cleared on a new page load. */
  var CHK = {}, LV = [["practicing", "Still practicing", "Sigo practicando"], ["developing", "Developing", "En desarrollo"], ["ready", "Ready", "Listo"], ["na", "Not part of my presentation plan", "No es parte de mi plan de presentación"]];
  function suggestion(x, v, l) {
    if (v === "practicing" || v === "developing") return '<p class="sw-sugg">' + esc(l === "es" ? "Una idea de Duke: " : "An idea from Duke: ") + esc(tx(x["try"], l)) + "</p>";
    if (v === "ready") return '<p class="sw-sugg">' + esc(l === "es" ? "Bien. Confía en tu preparación." : "Good. Trust your preparation.") + "</p>";
    if (v === "na") return '<p class="sw-sugg">' + esc(l === "es" ? "Está bien. Tu plan, aprobado por tu profesor, es tu manera de comunicarte." : "That's fine. Your plan, as your teacher agreed it, is how you communicate.") + "</p>";
    return "";
  }
  function precheck(l) {
    if (!D) return ""; l = l || curLang();
    var rows = D.letters.map(function (x) {
      var v = CHK[x.id] || "", name = "sw-pc-" + x.id;
      return '<fieldset class="sw-pcrow" data-sw-pc="' + esc(x.id) + '"><legend>' + badge(x.id, "sw-big") + " " + esc(word(x, l)) + ' <span class="sw-line">' + esc(tx(x.line, l)) + "</span></legend>" +
        LV.map(function (o) { return '<label class="sw-pcopt"><input type="radio" name="' + name + '" value="' + o[0] + '"' + (v === o[0] ? " checked" : "") + "> " + esc(l === "es" ? o[2] : o[1]) + "</label>"; }).join("") +
        '<div class="sw-pcsugg" aria-live="polite">' + suggestion(x, v, l) + "</div></fieldset>";
    }).join("");
    return '<section class="sw-precheck"' + langAttr(l) + ' aria-labelledby="sw-pc-h"><h2 class="sl2-h2" id="sw-pc-h">' + esc(l === "es" ? "Revisión de Duke antes de hablar" : "Duke's Pre-Speech Check") + "</h2>" +
      '<p class="sl2-small">' + esc(l === "es" ? "Una autoevaluación rápida antes de hablar. Nada se guarda, se califica ni se comparte. Elige \"No es parte de mi plan\" para cualquier habilidad que tu plan de presentación no incluya." : "A quick self-check before you speak. Nothing is saved, scored or shared. Choose \"Not part of my presentation plan\" for any skill your plan doesn't include.") + "</p>" + rows +
      goalsHtml(l) + '<p class="sw-yours">' + esc(tx(D.yourWay, l)) + '</p><p class="sw-credit">' + esc(tx(D.credit, l)) + "</p></section>";
  }
  /* TA1-21 (Nov 30, prototype): after the six-skill check, students name one strength and one goal letter (page memory, like
     the check). A finished check is preparation, never evidence of speaking proficiency. */
  function goalsHtml(l) {
    var es = l === "es", pick = function (k, legend) {
      return '<fieldset class="sw-sg" data-sw-sg="' + k + '"><legend>' + legend + '</legend><div class="sw-sgopts">' + D.letters.map(function (x) {
        return '<label class="sw-sgopt"><input type="radio" name="sw-sg-' + k + '" value="' + esc(x.id) + '"' + (CHK["_" + k] === x.id ? " checked" : "") + '> <b aria-hidden="true">' + esc(x.id) + "</b> " + esc(word(x, l)) + "</label>"; }).join("") + "</div></fieldset>"; };
    var s1 = CHK._strength && letter(CHK._strength), g1 = CHK._goal && letter(CHK._goal);
    return '<section class="sw-goals" aria-labelledby="sw-sg-h"><h3 class="sl2-h3" id="sw-sg-h">' + (es ? "Tu fortaleza y tu meta" : "Your strength and your goal") + "</h3>" +
      pick("strength", es ? "Una letra que ya es una fortaleza para ti" : "One letter that is already a strength for you") + pick("goal", es ? "Una letra para mejorar en este discurso" : "One letter to grow in this speech") +
      '<p class="sw-sgsum" aria-live="polite">' + (s1 && g1 ? esc(es ? "Fortaleza: " + word(s1, l) + ". Meta: " + word(g1, l) + ". Una idea: " + tx(g1["try"], l) : "Strength: " + word(s1, l) + ". Goal: " + word(g1, l) + ". One idea: " + tx(g1["try"], l)) : "") + "</p>" +
      '<p class="sl2-small">' + (es ? "Usa esta revisión con tu discurso de presentación, el improvisado, el narrativo, el informativo y el persuasivo, la retroalimentación entre compañeros, After the Podium y tu portafolio. Completarla te prepara; no demuestra competencia al hablar." : "Use this check with your Self-Introduction, Impromptu, Narrative, Informative and Persuasive speeches, peer feedback, After the Podium and your portfolio. Completing it helps you prepare; it does not show speaking proficiency.") + "</p></section>";
  }
  function checkView() {
    var l = curLang();
    if (!D) return view();
    return '<div class="wrap sl2 app-view sw-page" id="sl2-main" data-notr><nav class="sl2-back app-crumbs" aria-label="' + (l === "es" ? "Ruta" : "Breadcrumb") + '"><a href="#/speaking-way">' + esc(tx(D.title, l)) + "</a></nav>" + precheck(l) + "</div>";
  }
  if (root.document) root.document.addEventListener("change", function (e) {
    var t = e.target, f = t && t.closest ? (t.closest("[data-sw-pc]") || t.closest("[data-sw-sg]")) : null; if (!f || t.type !== "radio") return;
    var g = t.closest("[data-sw-sg]"); if (g) { CHK["_" + g.getAttribute("data-sw-sg")] = t.value; var sec = t.closest(".sw-goals"), l2 = t.closest("[lang]") && t.closest("[lang]").getAttribute("lang") === "es" ? "es" : "en", tmp = root.document.createElement("div"); tmp.innerHTML = goalsHtml(l2); sec.querySelector(".sw-sgsum").innerHTML = tmp.querySelector(".sw-sgsum").innerHTML; return; }
    var id = f.getAttribute("data-sw-pc"), x = letter(id); CHK[id] = t.value;
    var box = f.querySelector(".sw-pcsugg"); if (box && x) box.innerHTML = suggestion(x, t.value, f.closest("[lang]") && f.closest("[lang]").getAttribute("lang") === "es" ? "es" : "en");
  });
  /** The quick-reference page (printable): the poster and all six coaching panels. */
  function view() {
    var l = curLang();
    if (!D && !DONE) return loadingHtml(l === "es", l === "es" ? "La manera Bulldog de hablar" : "The Bulldog Speaking Way");
    if (!D) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><div class="sl2-card"><h1 class="sl2-h1">' + (l === "es" ? "Próximamente" : "Coming soon") + "</h1></div></div>";
    return '<div class="wrap sl2 app-view sw-page" id="sl2-main" data-notr><h1 class="sl2-h1">' + esc(tx(D.title, l)) + ' <span class="sw-tagh">· ' + esc(tx(D.tagline, l)) + "</span></h1>" +
      '<p class="sl2-small no-print"><button type="button" class="btn" data-sw-print>' + (l === "es" ? "Imprimir" : "Print") + "</button> " + (l === "es" ? "Una guía rápida para cada discurso del semestre." : "A quick reference for every speech this semester.") + ' <a href="#/speaking-way/check">' + (l === "es" ? "Revisión de Duke antes de hablar" : "Duke's Pre-Speech Check") + "</a></p>" +
      graphic(l, { idx: 1 }) + '<h2 class="sl2-h2">' + (l === "es" ? "El entrenamiento de Duke, habilidad por habilidad" : "Duke's coaching, skill by skill") + "</h2>" +
      D.letters.map(function (x) { return '<div class="sw-pagecard"><p class="sw-pagedef">' + symbol(x.id, 20) + ' <b>' + esc(x.id + " · " + word(x, l)) + ":</b> " + esc(tx(x.line, l)) + "</p>" + coach(x.id, l, { forPrint: false }) + "</div>"; }).join("") +
      '<h2 class="sl2-h2">' + (l === "es" ? "Dónde la usarás" : "Where you'll use it") + '</h2><ul class="sw-sem">' + (D.semester || []).map(function (s) { return "<li><b>" + esc(tx(s.where, l)) + ":</b> " + esc(tx(s.use, l)) + "</li>"; }).join("") + "</ul></div>";
  }
  /* RC9 (Nov 29 night; Mr. Bennett approved the real-text poster placements for local development). Posters are optional
     reference material: a link under a card, never a step, a check or a task, and never in print. The same placements
     list makes PVLEGS a recurring reference on every major speech's rehearsal lesson. */
  // RC10 §1: a poster the instructor excludes from publication carries status "held": no page and no link anywhere.
  function poster(id) { return D && D.posters ? D.posters.filter(function (x) { return x.id === id && x.status !== "held"; })[0] || null : null; }
  function asides(lesson, card, l) {
    if (!D || !Array.isArray(D.placements)) return ""; l = l || curLang();
    var es = l === "es", rows = D.placements.filter(function (p) { return p.lesson === lesson && p.card === card; });
    if (!rows.length) return "";
    var parts = rows.map(function (p) {
      if (p.kind === "poster") { var P = poster(p.poster); return P ? '<a href="#/speaking-way/poster/' + esc(P.id) + '">' + esc((es ? "Ver el póster (versión de texto): " : "See the poster (text version): ") + tx(P.title, l)) + "</a>" : ""; }
      if (p.kind === "print") return '<a href="#/speaking-way">' + esc(es ? "Imprime el póster para tu salón o tu carpeta" : "Print the poster for your classroom or folder") + "</a>";
      if (p.kind === "speech") return esc((es ? "Tu " : "Your ") + tx(p.speech, l) + (es ? ": elige una letra de PVLEGS para tu ensayo y " : ": choose one PVLEGS focus letter for this rehearsal, then ")) + '<a href="#/speaking-way/check">' + esc(es ? "haz la revisión de Duke antes de hablar" : "run Duke's Pre-Speech Check") + "</a>.";
      if (p.kind === "feedback") return esc(es ? "Retroalimentación entre compañeros: nombra una letra de PVLEGS que salió fuerte y una para intentar. " : "Peer feedback: name one PVLEGS letter that was strong and one to try. ") + '<a href="#/speaking-way">' + esc(tx(D.title, l)) + "</a>";
      if (p.kind === "methods") return esc(es ? "Compara PVLEGS en cada método: ¿qué letra cambia más? " : "Compare PVLEGS across the methods: which letter changes most? ") + '<a href="#/speaking-way">' + esc(tx(D.title, l)) + "</a>";
      return "";
    }).filter(Boolean);
    return parts.length ? '<aside class="sw-aside sl2-noprint"' + langAttr(l) + ' aria-label="' + esc(tx(D.title, l)) + '"><span class="sw-asidechip" aria-hidden="true">PVLEGS</span> ' + parts.join(" · ") + "</aside>" : "";
  }
  function posterView(id) {
    var l = curLang(), es = l === "es", P = poster(id);
    if (!P) return view();
    var lv = D.posterLevels || {};
    var items = P.items.map(function (x) { return "<li><b>" + esc(tx(x.label, l)) + "</b>" + (x.level && lv[x.level] ? ' <span class="sw-plevel">(' + esc(tx(lv[x.level], l)) + ")</span>" : "") + ": " + esc(tx(x.text, l)) + "</li>"; }).join("");
    return '<div class="wrap sl2 app-view sw-page" id="sl2-main" data-notr><nav class="sl2-back app-crumbs no-print" aria-label="' + (es ? "Ruta" : "Breadcrumb") + '"><a href="#/speaking-way">' + esc(tx(D.title, l)) + "</a></nav>" +
      '<article class="sw-textposter"' + langAttr(l) + ' aria-labelledby="swp-h"><h1 class="sl2-h1" id="swp-h">' + esc(tx(P.title, l)) + '</h1><p class="sw-plede">' + esc(tx(P.lede, l)) + "</p>" +
      (P.first ? '<p class="sw-pfirst"><b>' + esc(tx(P.first, l)) + "</b></p>" : "") + '<ul class="sw-plist">' + items + "</ul>" +
      (P.always ? '<p class="sw-palways">' + esc(tx(P.always, l)) + "</p>" : "") + '<p class="sw-pfoot"><i>' + esc(tx(P.footer, l)) + "</i></p>" +
      (P.levelNote ? '<p class="sl2-small">' + esc(tx(P.levelNote, l)) + "</p>" : "") + "</article>" +
      '<p class="no-print"><button type="button" class="btn" data-sw-print>' + (es ? "Imprimir" : "Print") + "</button> " + esc(es ? "Opcional: una guía para tu carpeta o el salón." : "Optional: a reference for your folder or the classroom.") + "</p></div>";
  }
  if (root.document) root.document.addEventListener("click", function (e) { var t = e.target && e.target.closest ? e.target.closest("[data-sw-print]") : null; if (t) root.print(); });
  var X = root.SL2;
  if (X && X.addRoute) {
    X.addRoute("speaking-way", { view: function (r) { var a = r && r.args || []; return a[0] === "check" ? checkView() : a[0] === "symbols" ? symbolsView() : a[0] === "poster" ? posterView(a[1]) : view(); } });
    ready.then(function () { try { var r = X.route && X.route(); if (r && r.name === "speaking-way" && X.refresh) X.refresh(); } catch (e) {} });
  }

  /* TA1-26 (Mr. Bennett, Nov 30, 2026): the interactive takeaway on "Take the Bulldog Speaking Way with you" (u1-speaking-way
     c06). Six symbol tiles (buttons), a personal speaking focus (meaning, strategy, exercise, reflection question, peer
     starter: the approved speaking-way.json texts plus data/prototypes/sw-takeaway.json), an optional peer-feedback helper
     (one strength, one thing to try, by letter), real-world uses and the emphasized "Your way counts". Page memory only:
     nothing is saved, scored or required, and nothing locks. Off (the card keeps its list) until the prototype is approved,
     except on the preview, in teacher view or on a local copy. */
  var TK = null, TKF = { focus: null, strong: "", next: "" };
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("sw-takeaway.json") : root.fetch("data/prototypes/sw-takeaway.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { TK = d && d.schema === 1 && d.letters ? d : null; var b = root.document && root.document.querySelector("[data-swt]"); if (b) redrawTake(b); });
  function takeOn() { try { if (!TK || !D) return false; if (TK.status === "approved") return true; if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true; var h = root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; } }
  function takeawayHtml(lessonId, cardId, l) {
    if (!takeOn() || TK.card !== lessonId + ":" + cardId) return "";
    l = l === "es" ? "es" : "en"; var es = l === "es", qo = es ? "«" : "“", qc = es ? "»" : "”", F = TKF.focus ? letter(TKF.focus) : null, T = F ? TK.letters[F.id] || {} : {};
    var tiles = '<ul class="swt-tiles" role="list">' + D.letters.map(function (x) {
      var on = TKF.focus === x.id;
      return '<li><button type="button" class="swt-tile' + (on ? " is-on" : "") + '" data-swt-letter="' + esc(x.id) + '" aria-pressed="' + on + '">' +
        '<span class="swt-top"><span class="sw-big" aria-hidden="true">' + esc(x.id) + "</span>" + symbol(x.id, 26, true) + "</span>" +
        '<span class="swt-name">' + esc(word(x, l)) + '</span><span class="swt-line">' + esc(tx(x.line, l)) + "</span>" +
        '<span class="swt-pick">' + (on ? (es ? "✓ Mi enfoque" : "✓ My focus") : (es ? "Elegir como mi enfoque" : "Choose as my focus")) + "</span></button></li>"; }).join("") + "</ul>";
    var focus = '<section class="swt-focus" aria-labelledby="swt-fh" role="region" aria-live="polite"><h3 class="swt-h" id="swt-fh">' + (es ? "Mi enfoque al hablar" : "My speaking focus") + "</h3>" +
      (F ? '<p class="swt-ftitle">' + symbol(F.id, 22, true) + " <b>" + esc(F.id + " · " + word(F, l)) + "</b></p><dl class=\"swt-dl\">" +
        "<dt>" + (es ? "Qué significa" : "What it means") + "</dt><dd>" + esc(tx(F.line, l)) + "</dd>" +
        "<dt>" + (es ? "Una estrategia para probar" : "One strategy to try") + "</dt><dd>" + esc(tx(F.try, l)) + "</dd>" +
        "<dt>" + (es ? "Ejercicio breve" : "A short exercise") + "</dt><dd>" + esc(tx(F.practice, l)) + "</dd>" +
        "<dt>" + (es ? "Pregunta para reflexionar" : "Reflect") + "</dt><dd>" + esc(tx(T.reflect, l)) + "</dd>" +
        "<dt>" + (es ? "Para tu compañero" : "For your partner") + "</dt><dd>" + qo + esc(tx(T.peer, l)) + qc + "</dd></dl>" +
        '<p class="swt-way"><b>' + (es ? "Tu manera cuenta: " : "Your way counts: ") + "</b>" + esc(tx(F.your, l)) + "</p>" +
        '<p class="swt-links"><a href="#/speaking-way/check">' + (es ? "Usa este enfoque en la revisión de Duke antes de hablar" : "Use this focus in Duke's Pre-Speech Check") + '</a> · <a href="#/speaking-portfolio">' + (es ? "Mi portafolio de expresión oral" : "My Speaking Portfolio") + "</a></p>"
        : '<p class="sl2-small">' + (es ? "Elige una letra arriba para ver una estrategia, un ejercicio breve y una pregunta para reflexionar. Puedes cambiarla cuando quieras." : "Choose one letter above to see a strategy, a short exercise and a reflection question. You can change it any time.") + "</p>") + "</section>";
    var opt = function (sel) { return '<option value="">' + (es ? "Elige una letra" : "Choose a letter") + "</option>" + D.letters.map(function (x) { return '<option value="' + x.id + '"' + (sel === x.id ? " selected" : "") + ">" + esc(x.id + " · " + word(x, l)) + "</option>"; }).join(""); };
    var fb = '<details class="swt-fb"' + (TKF.strong || TKF.next ? " open" : "") + '><summary>' + (es ? "Retroalimentación entre compañeros: una fortaleza, algo para intentar (opcional)" : "Peer feedback: one strength, one thing to try (optional)") + "</summary>" +
      '<div class="swt-fbrow"><label>' + (es ? "Una fortaleza (letra)" : "One strength (letter)") + ' <select data-swt-fb="strong">' + opt(TKF.strong) + '</select></label><label>' + (es ? "Algo para intentar (letra)" : "One thing to try (letter)") + ' <select data-swt-fb="next">' + opt(TKF.next || TKF.focus || "") + "</select></label></div>" +
      '<ul class="swt-starters">' + TK.starters.map(function (x) { return "<li>" + qo + esc(tx(x, l)) + qc + "</li>"; }).join("") + "</ul>" +
      (TKF.strong ? '<p class="swt-tip"><b>' + esc(TKF.strong) + ":</b> " + qo + esc(tx((TK.letters[TKF.strong] || {}).peer, l)) + qc + "</p>" : "") +
      (TKF.next ? '<p class="swt-tip"><b>' + esc(TKF.next) + ":</b> " + qo + (es ? "Algo para intentar la próxima vez es… " : "One thing to try next time is… ") + esc(tx((letter(TKF.next) || {}).try, l)) + qc + "</p>" : "") +
      '<p class="sl2-small">' + (es ? "Sé concreto y amable, y habla de la letra elegida. Nada se guarda ni se califica; puedes decirlo en voz alta o escribirlo a mano." : "Be specific and kind, and talk about the chosen letter. Nothing is saved or graded; say it aloud or write it by hand.") + "</p></details>";
    var uses = '<details class="swt-uses"><summary>' + (es ? "Dónde usarla" : "Where to use it") + '</summary><ul class="swt-usel">' + TK.uses.map(function (u) { return "<li><b>" + esc(tx(u.where, l)) + ":</b> " + esc(tx(u.how, l)) + "</li>"; }).join("") + "</ul></details>";
    var dk = dukeOn() && TK.duke ? '<p class="swt-duke">' + '<span class="swt-dukeart">' + duke("tip", "small") + "</span><span><b>Duke:</b> " + esc(tx(TK.duke, l)) + "</span></p>" : "";
    return '<div class="swt" data-swt="' + esc(lessonId + ":" + cardId) + '" data-swt-lang="' + l + '"><p class="swt-way swt-banner"><b>' + (es ? "Tu manera cuenta:" : "Your way counts:") + "</b> " + (es ? "cada letra tiene más de una forma correcta." : "every letter has more than one right way.") + "</p>" +
      '<p class="swt-lead">' + (es ? "P-V-L-E-G-S. Toca una letra para elegir tu enfoque de práctica." : "P-V-L-E-G-S. Tap a letter to choose your practice focus.") + "</p>" + tiles + focus + fb + uses + dk +
      '<p class="sl2-small swt-credit">' + esc(tx(D.credit, l)) + "</p></div>";
  }
  function redrawTake(box, focusSel) {
    var k = box.getAttribute("data-swt").split(":"), h = takeawayHtml(k[0], k[1], box.getAttribute("data-swt-lang"));
    if (!h) return; var t = root.document.createElement("div"); t.innerHTML = h; box.replaceWith(t.firstChild);
    if (focusSel) { var f = root.document.querySelector("[data-swt] " + focusSel); if (f) f.focus(); }
  }
  if (root.document) {
    root.document.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("[data-swt-letter]") : null; if (!b) return;
      var id = b.getAttribute("data-swt-letter"); TKF.focus = TKF.focus === id ? null : id; redrawTake(b.closest("[data-swt]"), '[data-swt-letter="' + id + '"]');
    });
    root.document.addEventListener("change", function (ev) {
      var s = ev.target && ev.target.closest ? ev.target.closest("[data-swt-fb]") : null; if (!s) return;
      TKF[s.getAttribute("data-swt-fb")] = s.value; redrawTake(s.closest("[data-swt]"), '[data-swt-fb="' + s.getAttribute("data-swt-fb") + '"]');
    });
  }
  /** TA1-21 Supplement: the review page for Mr. Bennett (#/speaking-way/symbols): both layouts with all six symbols. */
  function symbolsView() {
    var l = curLang(), es = l === "es";
    if ((!D && !DONE) || (!SYM && !SYMDONE)) return loadingHtml(es, "PVLEGS");
    if (!D || !SYM || !symOn()) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><h1 class="sl2-h1">PVLEGS</h1><p>' + (es ? "Próximamente." : "Coming soon.") + "</p></div>";
    var opt = function (lay, title, note) {
      return '<section class="sl2-card sw-symopt" aria-labelledby="sw-opt-' + lay + '"><h2 class="sl2-h2" id="sw-opt-' + lay + '">' + title + '</h2><p class="sl2-small">' + note + '</p><ul class="sw-tiles sw-symgrid">' + D.letters.map(function (x) {
        return '<li class="sw-tile" data-sw-letter="' + esc(x.id) + '"><span class="sw-badgerow">' + badge(x.id, "sw-big", lay) + '</span><span class="sw-word">' + esc(word(x, l)) + '</span><span class="sw-line">' + esc(tx(x.line, l)) + '</span><span class="sw-symname">' + (es ? "Símbolo: " : "Symbol: ") + esc(symName(x.id, l)) + "</span></li>"; }).join("") + "</ul></section>";
    };
    return '<div class="wrap sl2 app-view sw-symview" id="sl2-main" data-notr><p class="app-eyebrow">' + (es ? "Para revisión del profesor · borrador" : "For instructor review · draft") + '</p><h1 class="sl2-h1" tabindex="-1">' + (es ? "Símbolos de la manera Bulldog de hablar" : "Bulldog Speaking Way symbols") + "</h1>" +
      "<p>" + (es ? "Un símbolo sencillo por habilidad, siempre junto a la letra, el nombre y la explicación. Los símbolos usan el color del texto: el significado nunca depende del color. Contacto visual usa dos personas conectadas (conexión, no mirar fijamente)." : "One simple symbol per skill, always with the letter, the name and the explanation. The symbols use the text color, so meaning never depends on color. Eye contact shows two people connected (connection, not staring).") + "</p>" +
      opt("a", es ? "Opción A · símbolo junto a la letra" : "Option A · symbol beside the letter", es ? "Más fácil de leer en una MacBook; el símbolo y la letra tienen el mismo peso." : "Easiest to read on a MacBook; the symbol and the letter carry equal weight.") +
      opt("b", es ? "Opción B · medalla en la esquina de la letra" : "Option B · medallion on the letter's corner", es ? "Más compacta; la letra sigue siendo lo principal." : "More compact; the letter stays the main mark.") +
      "</div>";
  }
  root.SLSpeakingWay = { takeawayHtml: takeawayHtml, symbol: symbol, symName: symName, symOn: symOn, badge: badge, symbolsView: symbolsView, ready: ready, graphic: graphic, coach: coach, strip: strip, view: view, precheck: precheck, letter: letter, asides: asides, poster: poster, posterView: posterView, data: function () { return D; } };
})(typeof window !== "undefined" ? window : this);
