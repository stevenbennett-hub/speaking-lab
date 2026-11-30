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
  var D = null;
  var ready = (root.fetch ? root.fetch("data/speaking-way.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null))
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.letters) && d.letters.length === 6 ? d : null; return !!D; })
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
  /** The English word for the skill, shown with the letter (the letters stay English; Spanish glosses follow). */
  function word(x, l) { return tx(x.word, l); }

  /** The poster: title, tagline, six tiles, Duke's line, "your way counts" and the credit. */
  function graphic(l, o) {
    if (!D) return ""; l = l || curLang(); o = o || {};
    var tiles = D.letters.map(function (x) {
      return '<li class="sw-tile" data-sw-letter="' + esc(x.id) + '"><span class="sw-big" aria-hidden="true">' + esc(x.id) + '</span><span class="sw-word">' + esc(word(x, l)) +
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
      return '<fieldset class="sw-pcrow" data-sw-pc="' + esc(x.id) + '"><legend><span class="sw-big" aria-hidden="true">' + esc(x.id) + "</span> " + esc(word(x, l)) + ' <span class="sw-line">' + esc(tx(x.line, l)) + "</span></legend>" +
        LV.map(function (o) { return '<label class="sw-pcopt"><input type="radio" name="' + name + '" value="' + o[0] + '"' + (v === o[0] ? " checked" : "") + "> " + esc(l === "es" ? o[2] : o[1]) + "</label>"; }).join("") +
        '<div class="sw-pcsugg" aria-live="polite">' + suggestion(x, v, l) + "</div></fieldset>";
    }).join("");
    return '<section class="sw-precheck"' + langAttr(l) + ' aria-labelledby="sw-pc-h"><h2 class="sl2-h2" id="sw-pc-h">' + esc(l === "es" ? "Revisión de Duke antes de hablar" : "Duke's Pre-Speech Check") + "</h2>" +
      '<p class="sl2-small">' + esc(l === "es" ? "Una autoevaluación rápida antes de hablar. Nada se guarda, se califica ni se comparte. Elige \"No es parte de mi plan\" para cualquier habilidad que tu plan de presentación no incluya." : "A quick self-check before you speak. Nothing is saved, scored or shared. Choose \"Not part of my presentation plan\" for any skill your plan doesn't include.") + "</p>" + rows +
      '<p class="sw-yours">' + esc(tx(D.yourWay, l)) + '</p><p class="sw-credit">' + esc(tx(D.credit, l)) + "</p></section>";
  }
  function checkView() {
    var l = curLang();
    if (!D) return view();
    return '<div class="wrap sl2 app-view sw-page" id="sl2-main" data-notr><nav class="sl2-back app-crumbs" aria-label="' + (l === "es" ? "Ruta" : "Breadcrumb") + '"><a href="#/speaking-way">' + esc(tx(D.title, l)) + "</a></nav>" + precheck(l) + "</div>";
  }
  if (root.document) root.document.addEventListener("change", function (e) {
    var t = e.target, f = t && t.closest ? t.closest("[data-sw-pc]") : null; if (!f || t.type !== "radio") return;
    var id = f.getAttribute("data-sw-pc"), x = letter(id); CHK[id] = t.value;
    var box = f.querySelector(".sw-pcsugg"); if (box && x) box.innerHTML = suggestion(x, t.value, f.closest("[lang]") && f.closest("[lang]").getAttribute("lang") === "es" ? "es" : "en");
  });
  /** The quick-reference page (printable): the poster and all six coaching panels. */
  function view() {
    var l = curLang();
    if (!D) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><div class="sl2-card"><h1 class="sl2-h1">' + (l === "es" ? "Próximamente" : "Coming soon") + "</h1></div></div>";
    return '<div class="wrap sl2 app-view sw-page" id="sl2-main" data-notr><h1 class="sl2-h1">' + esc(tx(D.title, l)) + ' <span class="sw-tagh">· ' + esc(tx(D.tagline, l)) + "</span></h1>" +
      '<p class="sl2-small no-print"><button type="button" class="btn" data-sw-print>' + (l === "es" ? "Imprimir" : "Print") + "</button> " + (l === "es" ? "Una guía rápida para cada discurso del semestre." : "A quick reference for every speech this semester.") + ' <a href="#/speaking-way/check">' + (l === "es" ? "Revisión de Duke antes de hablar" : "Duke's Pre-Speech Check") + "</a></p>" +
      graphic(l, { idx: 1 }) + '<h2 class="sl2-h2">' + (l === "es" ? "El entrenamiento de Duke, habilidad por habilidad" : "Duke's coaching, skill by skill") + "</h2>" +
      D.letters.map(function (x) { return '<div class="sw-pagecard"><p class="sw-pagedef"><b>' + esc(x.id + " · " + word(x, l)) + ":</b> " + esc(tx(x.line, l)) + "</p>" + coach(x.id, l, { forPrint: false }) + "</div>"; }).join("") +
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
    X.addRoute("speaking-way", { view: function (r) { var a = r && r.args || []; return a[0] === "check" ? checkView() : a[0] === "poster" ? posterView(a[1]) : view(); } });
    ready.then(function () { try { var r = X.route && X.route(); if (r && r.name === "speaking-way" && X.refresh) X.refresh(); } catch (e) {} });
  }
  root.SLSpeakingWay = { ready: ready, graphic: graphic, coach: coach, strip: strip, view: view, precheck: precheck, letter: letter, asides: asides, poster: poster, posterView: posterView, data: function () { return D; } };
})(typeof window !== "undefined" ? window : this);
