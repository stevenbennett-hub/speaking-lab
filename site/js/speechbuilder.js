/* Speak Up | The Speaking Lab — Speech Builder Lab and Note Card Builder (TA1-29 and TA1-30, Mr. Bennett, Nov 30, 2026).
   Prototype. One reusable component for every speech (Self-Introduction, Narrative, Informative, Persuasive, other):
     #/speech-builder  build the outline: topic, purposes, central idea, pattern, main points, supporting details,
                       transitions, opening and conclusion, sources; review it as an outline (formal on the college path).
     #/note-cards      condense it into cues the student chooses (tap words or type), with optional source-credit and
                       PVLEGS reminders; live preview on 1 to many cards; copy, print, export (.txt).
   Lesson hooks (data/prototypes/speech-builder.json "hooks"): Rehearsing from Keywords c03 shows a realistic guitar
   note card (replacing the old graphic on screen), the scripted-versus-keyword comparison and links; c07 (college)
   shows a preparation outline beside a speaking outline.
   Students write every word: nothing here generates, rewrites, scores, grades or locks. Their work is kept only in this
   browser (speakup-speechbuilder-v1) and can be cleared. AI use follows the assignment's permission. Shown on the preview,
   in teacher view or on a local copy until the data file is approved (the production filter removes it). */
(function (root) {
  "use strict";
  var D = null, doc = root.document, KEY = "speakup-speechbuilder-v1", MEM = null, SAVE_T = null, SEL = {};
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var lang = function () { return /^es/.test((doc && doc.documentElement.lang) || "") ? "es" : "en"; };
  var L2 = function (en, es) { return lang() === "es" ? es : en; };
  var t = function (v) { return v ? (lang() === "es" ? v.es || v.en : v.en) : ""; };
  var arr = function (a) { return Array.isArray(a) ? a : []; };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  function col() { try { return !!(root.SL2 && root.SL2.path && root.SL2.path() === "col"); } catch (e) { return false; } }

  /* ---------- the student's work (this browser only) ---------- */
  function blank(type) {
    var sp = arr(D && D.speeches).filter(function (x) { return x.id === type; })[0] || { pattern: "topical", points: 3 };
    var pts = []; for (var i = 0; i < (sp.points || 3); i++) pts.push({ text: "", details: "", trans: "" });
    return { speech: type || "self-intro", title: "", topic: "", gp: "", sp: "", idea: "", pattern: sp.pattern, attention: "", credibility: "", preview: "", points: pts, signal: "", restate: "", clincher: "", sources: "", pvlegs: [], cues: {}, layout: "sections" };
  }
  function load() {
    if (MEM) return MEM;
    var r = null; try { r = JSON.parse(root.localStorage.getItem(KEY) || "null"); } catch (e) {}
    MEM = r && r.v === 1 && r.work && typeof r.work === "object" ? r : { v: 1, work: null };
    if (!MEM.work) MEM.work = blank("self-intro");
    if (!Array.isArray(MEM.work.points) || !MEM.work.points.length) MEM.work.points = [{ text: "", details: "", trans: "" }];
    MEM.work.cues = MEM.work.cues || {}; MEM.work.pvlegs = arr(MEM.work.pvlegs);
    return MEM;
  }
  function save() { clearTimeout(SAVE_T); SAVE_T = setTimeout(function () { try { root.localStorage.setItem(KEY, JSON.stringify(MEM)); } catch (e) {} }, 250); }
  function W() { return load().work; }

  /* ---------- outline and cue model (pure; tested) ---------- */
  /** The sections of a speech in delivery order: [{ key, label, text }] (points and their details and transitions included). */
  function sections(w, es) {
    var L = function (en, sp) { return es ? sp : en; }, out = [];
    var add = function (key, label, text, part) { if (String(text || "").trim()) out.push({ key: key, label: label, text: String(text).trim(), part: part }); };
    add("attention", L("Open", "Inicio"), w.attention, "open"); add("credibility", L("Connect", "Conexión"), w.credibility, "open");
    add("idea", L("Central idea", "Idea central"), w.idea, "open"); add("preview", L("Preview", "Adelanto"), w.preview, "open");
    arr(w.points).forEach(function (p, i) {
      add("p" + i, String(i + 1) + ".", p.text, "body");
      String(p.details || "").split(/\n+/).filter(function (x) { return x.trim(); }).forEach(function (d, j) { add("p" + i + "d" + j, "·", d, "body"); });
      if (i < w.points.length - 1) add("t" + i, "→", p.trans, "body");
    });
    add("signal", L("End", "Final"), w.signal, "close"); add("restate", L("Restate", "Repaso"), w.restate, "close"); add("clincher", L("Clincher", "Frase final"), w.clincher, "close");
    String(w.sources || "").split(/\n+/).filter(function (x) { return x.trim(); }).forEach(function (s, j) { add("src" + j, L("Credit", "Crédito"), s, "credit"); });
    return out;
  }
  /** A section's cue: what the student chose (typed or tapped). Empty until the student makes one: never auto-written. */
  function cueOf(w, key) { return String((w.cues || {})[key] || "").trim(); }
  /** Split the cue rows into cards: "one" (a single card), "sections" (opening / body / closing) or "points" (one per main point). */
  function cardsOf(w, es) {
    var rows = sections(w, es).map(function (s) { return { key: s.key, label: s.label, cue: cueOf(w, s.key), part: s.part }; }).filter(function (r) { return r.cue; });
    var del = arr(w.pvlegs).length ? [{ key: "pvlegs", label: "PVLEGS", cue: w.pvlegs.join(" · "), part: "close" }] : [];
    var L = function (en, sp) { return es ? sp : en; };
    if (w.layout === "one") return [{ label: L("Card 1", "Tarjeta 1"), rows: rows.concat(del) }];
    if (w.layout === "points") {
      var cards = [{ label: L("Opening", "Inicio"), rows: rows.filter(function (r) { return r.part === "open"; }) }];
      arr(w.points).forEach(function (p, i) { cards.push({ label: L("Point ", "Punto ") + (i + 1), rows: rows.filter(function (r) { return new RegExp("^[pt]" + i + "(d\\d+)?$").test(r.key); }) }); });
      cards.push({ label: L("Closing", "Cierre"), rows: rows.filter(function (r) { return r.part === "close" || r.part === "credit"; }).concat(del) });
      return cards.filter(function (c) { return c.rows.length; }).map(function (c, n) { return { label: L("Card ", "Tarjeta ") + (n + 1) + " · " + c.label, rows: c.rows }; });
    }
    var parts = [["open", L("Opening", "Inicio")], ["body", L("Body", "Desarrollo")], ["close", L("Closing", "Cierre")]];
    return parts.map(function (p) { return { label: p[1], rows: rows.filter(function (r) { return r.part === p[0] || (p[0] === "close" && r.part === "credit"); }).concat(p[0] === "close" ? del : []) }; })
      .filter(function (c) { return c.rows.length; }).map(function (c, n) { return { label: L("Card ", "Tarjeta ") + (n + 1) + " · " + c.label, rows: c.rows }; });
  }
  /** The outline as plain text (formal = college hierarchy I./A./1.). */
  function outlineText(w, es, formal) {
    var L = function (en, sp) { return es ? sp : en; }, R = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"], A = "ABCDEFGH", o = [];
    var line = function (lbl, v) { if (String(v || "").trim()) o.push(lbl + " " + String(v).trim()); };
    o.push(w.title || L("My speech", "Mi discurso"));
    if (formal) { line(L("Topic:", "Tema:"), w.topic); line(L("General purpose:", "Propósito general:"), w.gp); line(L("Specific purpose:", "Propósito específico:"), w.sp); }
    o.push(""); o.push(L("Introduction", "Introducción"));
    line("  " + L("Attention:", "Atención:"), w.attention); line("  " + L("Credibility/rapport:", "Credibilidad/conexión:"), w.credibility); line("  " + L("Central idea:", "Idea central:"), w.idea); line("  " + L("Preview:", "Adelanto:"), w.preview);
    o.push(""); o.push(L("Body", "Desarrollo") + (w.pattern ? " (" + w.pattern + ")" : ""));
    arr(w.points).forEach(function (p, i) {
      line("  " + (formal ? R[i] + "." : (i + 1) + "."), p.text || "…");
      String(p.details || "").split(/\n+/).filter(function (x) { return x.trim(); }).forEach(function (d, j) { line("     " + (formal ? A[j] + "." : "-"), d); });
      if (i < w.points.length - 1 && String(p.trans || "").trim()) line("  " + L("Transition:", "Transición:"), p.trans);
    });
    o.push(""); o.push(L("Conclusion", "Conclusión")); line("  " + L("Signal the end:", "Señal de cierre:"), w.signal); line("  " + L("Restate main points:", "Repaso de puntos:"), w.restate); line("  " + L("Clincher:", "Frase final:"), w.clincher);
    if (String(w.sources || "").trim()) { o.push(""); o.push(L("Sources", "Fuentes")); String(w.sources).split(/\n+/).filter(function (x) { return x.trim(); }).forEach(function (s) { o.push("  " + s.trim()); }); }
    return o.join("\n");
  }
  function cardsText(w, es) { return cardsOf(w, es).map(function (c) { return c.label + "\n" + c.rows.map(function (r) { return "  " + r.label + " " + r.cue; }).join("\n"); }).join("\n\n"); }

  /* ---------- shared pieces ---------- */
  function noteCardHtml(card, cls) {
    return '<figure class="nc-card ' + (cls || "") + '"><figcaption class="nc-lab">' + esc(card.label) + '</figcaption><ul class="nc-rows">' + card.rows.map(function (r) {
      return '<li class="nc-row nc-' + esc(r.k || r.part || "") + '"><span class="nc-l">' + esc(r.label || "") + "</span> " + esc(r.cue || r.text || "") + "</li>"; }).join("") + "</ul></figure>";
  }
  function privacy() { return '<p class="sl2-small sb-priv">' + L2("Saved only in this browser, never sent anywhere or graded. You write every word; AI use follows your assignment's AI permission (Today's Lesson shows it).", "Se guarda solo en este navegador; nunca se envía ni se califica. Tú escribes cada palabra; el uso de IA sigue el permiso de IA de tu tarea (lo muestra la lección de hoy).") + "</p>"; }
  function linksHtml() { return '<p class="sb-links">' + arr(D.links).map(function (l) { return '<a href="' + esc(l.href) + '">' + esc(t(l)) + "</a>"; }).join(" · ") + "</p>"; }
  function actions(kind) {
    return '<p class="sb-acts" role="group" aria-label="' + L2("Save and share", "Guardar y compartir") + '"><button type="button" class="btn" data-sb-act="copy-' + kind + '">' + L2("Copy", "Copiar") + '</button> <button type="button" class="btn" data-sb-act="print">' + L2("Print", "Imprimir") +
      '</button> <button type="button" class="btn" data-sb-act="export-' + kind + '">' + L2("Export (.txt)", "Exportar (.txt)") + '</button> <button type="button" class="btn" data-sb-act="clear">' + L2("Start over", "Empezar de nuevo") + '</button> <span class="sl2-small" role="status" id="sb-msg"></span></p>';
  }

  /* ---------- lesson hooks ---------- */
  function exampleCards() { var ex = D.example; return ex.cards.map(function (c) { return { label: t(c.label), rows: c.rows.map(function (r) { return { k: r.k, text: t(r) }; }) }; }); }
  function replacesImage(lessonId, cardId) { return on() && !!(D.hooks && D.hooks[lessonId + ":" + cardId] === "notecard"); }
  function lessonHtml(L, c) {
    if (!on() || !L || !c || !D.hooks) return ""; var h = D.hooks[L.id + ":" + c.id]; if (!h) return "";
    if (h === "outlines") {
      var O = D.outlines;
      return '<div class="sb-hook sb-outl"><div class="sb-cmp"><figure class="sb-prep"><figcaption>' + L2("Preparation outline", "Esquema de preparación") + "</figcaption><pre>" + esc(t(O.prepEx)) + '</pre><p class="sl2-small">' + esc(t(O.prep)) + '</p></figure><figure class="sb-speak"><figcaption>' + L2("Speaking outline", "Esquema para hablar") + "</figcaption><pre>" + esc(t(O.speakEx)) + '</pre><p class="sl2-small">' + esc(t(O.speak)) + "</p></figure></div>" +
        '<p><a class="btn" href="#/speech-builder">' + L2("Build your preparation outline", "Construye tu esquema de preparación") + '</a> <a class="btn" href="#/note-cards">' + L2("Condense it into a speaking outline", "Redúcelo a un esquema de exposición") + "</a></p></div>";
    }
    var ex = D.example;
    return '<div class="sb-hook"><p class="sb-extitle">' + esc(t(ex.title)) + '</p><div class="nc-deck" role="group" aria-label="' + L2("Example note cards, in speaking order", "Tarjetas de ejemplo, en el orden del discurso") + '">' + exampleCards().map(function (cd, i) { return noteCardHtml(cd, "nc-ex") + (i < 2 ? '<span class="nc-arrow" aria-hidden="true">→</span>' : ""); }).join("") + "</div>" +
      '<p class="sl2-small">' + L2("Read left to right: opening cues, three main points with transitions, closing reminders and one delivery reminder per card.", "Lee de izquierda a derecha: pistas de inicio, tres puntos principales con transiciones, recordatorios de cierre y un recordatorio de expresión por tarjeta.") + "</p>" +
      '<h3 class="sb-h3">' + L2("Script or keywords?", "¿Guion o palabras clave?") + '</h3><div class="sb-cmp"><figure class="sb-bad"><figcaption><span aria-hidden="true">✗ </span>' + L2("Too much: a scripted card", "Demasiado: una tarjeta con guion") + '</figcaption><p class="sb-script">' + esc(t(ex.script)) + '</p></figure><figure class="sb-good"><figcaption><span aria-hidden="true">✓ </span>' + L2("Effective: keywords and short phrases", "Eficaz: palabras clave y frases cortas") + "</figcaption>" + noteCardHtml(exampleCards()[0], "nc-mini") + "</figure></div>" +
      '<ul class="sb-why">' + ex.why.map(function (x) { return "<li>" + esc(t(x)) + "</li>"; }).join("") + '</ul><p class="sb-accom" role="note">' + esc(t(ex.accom)) + "</p>" +
      '<p><a class="btn primary" href="#/note-cards">' + L2("Open the Note Card Builder", "Abrir el creador de tarjetas") + '</a> <a class="btn" href="#/speech-builder">' + L2("Speech Builder Lab", "Laboratorio para construir discursos") + "</a></p></div>";
  }

  /* ---------- Speech Builder Lab ---------- */
  function field(path, label, val, o) {
    o = o || {}; var id = "sb-" + path.replace(/[^a-z0-9]/gi, "-");
    var inp = o.area ? '<textarea id="' + id + '" data-sb="' + esc(path) + '" rows="' + (o.rows || 2) + '">' + esc(val || "") + "</textarea>" : '<input id="' + id + '" type="text" data-sb="' + esc(path) + '" value="' + esc(val || "") + '">';
    return '<p class="sb-f"><label for="' + id + '"><b>' + label + "</b>" + (o.hint ? ' <span class="sl2-small">' + o.hint + "</span>" : "") + "</label>" + inp + "</p>";
  }
  function builderView() {
    if (!on()) return '<div class="wrap sl2 app-view" id="sl2-main"><h1 class="sl2-h1">' + L2("Coming soon", "Próximamente") + "</h1></div>";
    var w = W(), es = lang() === "es", C = col();
    var sp = '<p class="sb-f"><label for="sb-speech"><b>' + L2("Which speech?", "¿Qué discurso?") + '</b></label><select id="sb-speech" data-sb="speech">' + D.speeches.map(function (x) { return '<option value="' + x.id + '"' + (w.speech === x.id ? " selected" : "") + ">" + esc(t(x)) + "</option>"; }).join("") + "</select></p>";
    var pat = '<fieldset class="sb-pat"><legend>' + L2("Organizational pattern", "Patrón de organización") + "</legend>" + D.patterns.map(function (p) {
      return '<label class="sb-patopt"><input type="radio" name="sb-pattern" data-sb="pattern" value="' + p.id + '"' + (w.pattern === p.id ? " checked" : "") + "> <b>" + esc(t(p.name)) + "</b>: " + esc(t(p.what)) + ' <span class="sl2-small">' + esc(t(p.ex)) + "</span></label>"; }).join("") + '<p class="sl2-small">' + esc(t(D.later)) + "</p></fieldset>";
    var pts = '<ol class="sb-points">' + w.points.map(function (p, i) {
      return '<li class="sb-point"><fieldset><legend>' + L2("Main point ", "Punto principal ") + (i + 1) + "</legend>" + field("points." + i + ".text", L2("Main point", "Punto principal"), p.text) +
        field("points." + i + ".details", L2("Supporting details (one per line)", "Detalles de apoyo (uno por línea)"), p.details, { area: true, rows: 3, hint: C ? L2("Subpoints, evidence, examples; name sources.", "Subpuntos, evidencia, ejemplos; nombra las fuentes.") : L2("Examples, a story, a fact.", "Ejemplos, una historia, un dato.") }) +
        (i < w.points.length - 1 ? field("points." + i + ".trans", L2("Transition to the next point", "Transición al siguiente punto"), p.trans, { hint: L2("e.g., “Now that…, let's look at…”", "p. ej., «Ahora que…, veamos…»") }) : "") +
        '<p class="sb-move"><button type="button" class="btn sm" data-sb-act="up" data-i="' + i + '"' + (i === 0 ? " disabled" : "") + ">↑ " + L2("Move up", "Subir") + '</button> <button type="button" class="btn sm" data-sb-act="down" data-i="' + i + '"' + (i === w.points.length - 1 ? " disabled" : "") + ">↓ " + L2("Move down", "Bajar") + '</button> <button type="button" class="btn sm" data-sb-act="remove" data-i="' + i + '"' + (w.points.length < 2 ? " disabled" : "") + ">" + L2("Remove", "Quitar") + "</button></p></fieldset></li>"; }).join("") + "</ol>" +
      '<p><button type="button" class="btn" data-sb-act="add">+ ' + L2("Add a main point", "Agregar un punto principal") + "</button></p>";
    var steps = [
      ["1", L2("Topic and purpose", "Tema y propósito"), sp + field("title", L2("Title (optional)", "Título (opcional)"), w.title) + field("topic", L2("Topic", "Tema"), w.topic, { hint: L2("What you'll talk about (a few words).", "De qué hablarás (unas palabras).") }) +
        field("gp", L2("General purpose", "Propósito general"), w.gp, { hint: L2("To inform, to persuade, to introduce, to tell a story…", "Informar, persuadir, presentar, contar una historia…") }) + field("sp", L2("Specific purpose", "Propósito específico") + (C ? "" : L2(" (optional)", " (opcional)")), w.sp, { hint: L2("“At the end of my speech, the audience will…”", "«Al final de mi discurso, el público…»") })],
      ["2", L2("Central idea", "Idea central"), field("idea", L2("Central idea (thesis)", "Idea central (tesis)"), w.idea, { area: true, hint: L2("One sentence: the main thing you want listeners to remember. A topic is a subject; a central idea says something about it.", "Una oración: lo principal que quieres que el público recuerde. Un tema es un asunto; una idea central dice algo sobre él.") })],
      ["3", L2("Pattern", "Patrón"), pat],
      ["4", L2("Main points, details and transitions", "Puntos principales, detalles y transiciones"), pts],
      ["5", L2("Introduction", "Introducción"), field("attention", L2("Attention getter", "Captar la atención"), w.attention, { area: true, hint: L2("A story, question, surprising fact, quotation…", "Una historia, pregunta, dato sorprendente, cita…") }) + field("credibility", L2("Connect with your audience (credibility and rapport)", "Conecta con el público (credibilidad y cercanía)") + (C ? "" : L2(" (optional)", " (opcional)")), w.credibility, { area: true }) + field("preview", L2("Preview of your main points", "Adelanto de tus puntos principales"), w.preview, { area: true })],
      ["6", L2("Conclusion", "Conclusión"), field("signal", L2("Signal the end", "Señal de cierre"), w.signal, { hint: L2("“So…”, “To wrap up…”", "«Así que…», «Para terminar…»") }) + field("restate", L2("Restate your main points", "Repasa tus puntos principales"), w.restate, { area: true }) + field("clincher", L2("Clincher (memorable final line)", "Frase final (memorable)"), w.clincher, { area: true })],
      ["7", L2("Sources", "Fuentes"), field("sources", L2("Sources to credit aloud (one per line)", "Fuentes que citarás en voz alta (una por línea)") + (C ? "" : L2(" (if your speech uses any)", " (si tu discurso usa alguna)")), w.sources, { area: true, rows: 3, hint: C ? L2("Use the reference style your assignment requires.", "Usa el formato de referencias que pide tu tarea.") : L2("“According to…” plus who and when.", "«Según…» más quién y cuándo.") })]
    ];
    return '<div class="wrap sl2 app-view sb" id="sl2-main" data-notr data-sb-view="builder"><p class="app-eyebrow">' + L2("Speech Builder Lab · optional · not graded", "Laboratorio para construir discursos · opcional · sin calificación") + '</p><h1 class="sl2-h1" tabindex="-1">' + L2("Organize and outline your speech", "Organiza y esquematiza tu discurso") + "</h1>" +
      "<p>" + L2("Work through the steps in any order. Your outline grows on the right; when it's ready, condense it into keyword note cards.", "Trabaja los pasos en el orden que quieras. Tu esquema crece a la derecha; cuando esté listo, redúcelo a tarjetas con palabras clave.") + "</p>" + privacy() +
      '<div class="sb-grid"><div class="sb-form">' + steps.map(function (s) { return '<section class="sb-step" aria-labelledby="sb-s' + s[0] + '"><h2 class="sb-h2" id="sb-s' + s[0] + '"><span class="sb-n" aria-hidden="true">' + s[0] + "</span> " + s[1] + "</h2>" + s[2] + "</section>"; }).join("") + "</div>" +
      '<aside class="sb-side" aria-labelledby="sb-oh"><h2 class="sb-h2" id="sb-oh">' + (C ? L2("Your preparation outline", "Tu esquema de preparación") : L2("Your outline", "Tu esquema")) + '</h2><pre class="sb-outline sb-printarea" id="sb-outline" aria-live="off">' + esc(outlineText(w, es, C)) + "</pre>" + actions("outline") +
      '<p><a class="btn primary" href="#/note-cards">' + L2("Make my note cards →", "Hacer mis tarjetas →") + "</a></p>" + linksHtml() + "</aside></div></div>";
  }

  /* ---------- Note Card Builder ---------- */
  function wordsPicker(key, text) {
    var chosen = SEL[key] || {};
    return '<span class="nb-words" role="group" aria-label="' + L2("Tap words to add them to your cue", "Toca palabras para agregarlas a tu pista") + '">' + String(text).split(/\s+/).filter(Boolean).map(function (wd, i) {
      return '<button type="button" class="nb-w' + (chosen[i] ? " is-on" : "") + '" data-nb-word="' + esc(key) + '" data-i="' + i + '" aria-pressed="' + !!chosen[i] + '">' + esc(wd) + "</button>"; }).join(" ") + "</span>";
  }
  function previewHtml() {
    var w = W(), cards = cardsOf(w, lang() === "es");
    return cards.length ? '<div class="nc-deck nc-live">' + cards.map(function (c) { return noteCardHtml(c, "nc-user"); }).join("") + "</div>"
      : '<p class="sl2-small">' + L2("Your cards appear here as you write cues.", "Tus tarjetas aparecen aquí mientras escribes pistas.") + "</p>";
  }
  function cardsView() {
    if (!on()) return '<div class="wrap sl2 app-view" id="sl2-main"><h1 class="sl2-h1">' + L2("Coming soon", "Próximamente") + "</h1></div>";
    var w = W(), es = lang() === "es", S = sections(w, es), C = col();
    var rows = S.length ? '<ol class="nb-rows">' + S.map(function (s) {
      var id = "nb-" + s.key;
      return '<li class="nb-row nb-' + s.part + '"><p class="nb-full"><b>' + esc(s.label) + "</b> " + wordsPicker(s.key, s.text) + '</p><p class="sb-f"><label for="' + id + '">' + L2("Your cue", "Tu pista") + '</label><input id="' + id + '" type="text" data-nb-cue="' + esc(s.key) + '" value="' + esc(cueOf(w, s.key)) + '"></p></li>'; }).join("") + "</ol>"
      : '<p>' + L2("Start in the Speech Builder Lab, or type your cues straight into it: the Note Card Builder uses what you wrote there.", "Empieza en el laboratorio para construir discursos o escribe tus pistas directamente allí: el creador de tarjetas usa lo que escribiste.") + ' <a class="btn" href="#/speech-builder">' + L2("Open the Speech Builder Lab", "Abrir el laboratorio") + "</a></p>";
    var lay = '<fieldset class="nb-lay"><legend>' + L2("How many cards?", "¿Cuántas tarjetas?") + "</legend>" + [["one", L2("One card", "Una tarjeta")], ["sections", L2("Opening · body · closing", "Inicio · desarrollo · cierre")], ["points", L2("One per main point", "Una por punto principal")]].map(function (x) {
      return '<label><input type="radio" name="nb-layout" data-sb="layout" value="' + x[0] + '"' + (w.layout === x[0] ? " checked" : "") + "> " + x[1] + "</label>"; }).join(" ") + "</fieldset>";
    var pv = '<fieldset class="nb-pv"><legend>' + L2("Delivery reminders (optional, Bulldog Speaking Way)", "Recordatorios de expresión (opcional, manera Bulldog)") + "</legend>" + ["P", "V", "L", "E", "G", "S"].map(function (k) {
      return '<label class="nb-pvl"><input type="checkbox" data-nb-pv="' + k + '"' + (w.pvlegs.indexOf(k) >= 0 ? " checked" : "") + "> " + (root.SLSpeakingWay && root.SLSpeakingWay.symbol ? root.SLSpeakingWay.symbol(k, 18) : "") + " " + k + "</label>"; }).join(" ") + "</fieldset>";
    return '<div class="wrap sl2 app-view sb" id="sl2-main" data-notr data-sb-view="cards"><p class="app-eyebrow">' + L2("Note Card Builder · optional · not graded", "Creador de tarjetas · opcional · sin calificación") + '</p><h1 class="sl2-h1" tabindex="-1">' + (C ? L2("Condense your outline into a speaking outline", "Reduce tu esquema a un esquema de exposición") : L2("Make your speaking note cards", "Haz tus tarjetas para hablar")) + "</h1>" +
      "<p>" + L2("For each part of your speech, choose a short cue: tap the words you want, or type your own. Keep the message and any source credit accurate.", "Para cada parte de tu discurso, elige una pista corta: toca las palabras que quieras o escribe la tuya. Mantén exactos el mensaje y el crédito a las fuentes.") + "</p>" + privacy() +
      '<div class="sb-grid"><div class="sb-form">' + rows + lay + pv + '<p class="sb-accom" role="note">' + esc(t(D.example.accom)) + "</p></div>" +
      '<aside class="sb-side" aria-labelledby="nb-ph"><h2 class="sb-h2" id="nb-ph">' + L2("Live preview", "Vista previa") + '</h2><div id="nb-preview" class="sb-printarea">' + previewHtml() + "</div>" + actions("cards") + '<p><a class="btn" href="#/speech-builder">← ' + L2("Back to my outline", "Volver a mi esquema") + "</a></p>" + linksHtml() + "</aside></div></div>";
  }

  /* ---------- events ---------- */
  function setPath(w, path, val) { var p = path.split("."), o = w; for (var i = 0; i < p.length - 1; i++) o = o[p[i]]; o[p[p.length - 1]] = val; }
  function refreshSide() {
    var o = doc.getElementById("sb-outline"); if (o) o.textContent = outlineText(W(), lang() === "es", col());
    var p = doc.getElementById("nb-preview"); if (p) p.innerHTML = previewHtml();
  }
  function rerender(focusSel) {
    var v = doc.querySelector("[data-sb-view]"); if (!v) return; var kind = v.getAttribute("data-sb-view"), tmp = doc.createElement("div");
    tmp.innerHTML = kind === "cards" ? cardsView() : builderView(); v.replaceWith(tmp.firstChild);
    if (focusSel) { var f = doc.querySelector(focusSel); if (f) f.focus(); }
  }
  function msg(s) { var m = doc.getElementById("sb-msg"); if (m) m.textContent = s; }
  function download(name, text) { try { var a = doc.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = name; doc.body.appendChild(a); a.click(); a.remove(); msg(L2("Saved " + name, "Se guardó " + name)); } catch (e) { msg(L2("Export isn't available here.", "Exportar no está disponible aquí.")); } }
  if (doc) {
    doc.addEventListener("input", function (e) {
      var el = e.target; if (!el || !el.closest || !el.closest("[data-sb-view]")) return;
      var w = W();
      if (el.hasAttribute("data-sb") && el.type !== "radio" && el.tagName !== "SELECT") { setPath(w, el.getAttribute("data-sb"), el.value); save(); refreshSide(); }
      else if (el.hasAttribute("data-nb-cue")) { w.cues[el.getAttribute("data-nb-cue")] = el.value; save(); refreshSide(); }
    });
    doc.addEventListener("change", function (e) {
      var el = e.target; if (!el || !el.closest || !el.closest("[data-sb-view]")) return; var w = W();
      if (el.getAttribute("data-sb") === "speech") { w.speech = el.value; save(); refreshSide(); return; }
      if (el.getAttribute("data-sb") === "pattern" || el.getAttribute("data-sb") === "layout") { w[el.getAttribute("data-sb")] = el.value; save(); refreshSide(); return; }
      if (el.hasAttribute("data-nb-pv")) { var k = el.getAttribute("data-nb-pv"), i = w.pvlegs.indexOf(k); if (el.checked && i < 0) w.pvlegs.push(k); if (!el.checked && i >= 0) w.pvlegs.splice(i, 1); w.pvlegs.sort(function (a, b) { return "PVLEGS".indexOf(a) - "PVLEGS".indexOf(b); }); save(); refreshSide(); }
    });
    doc.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-sb-act],[data-nb-word]") : null; if (!b || !b.closest("[data-sb-view]")) return;
      var w = W(), es = lang() === "es";
      if (b.hasAttribute("data-nb-word")) {
        var key = b.getAttribute("data-nb-word"), i = Number(b.getAttribute("data-i")), s = SEL[key] || (SEL[key] = {});
        s[i] = !s[i]; var sec = sections(w, es).filter(function (x) { return x.key === key; })[0]; if (!sec) return;
        var words = sec.text.split(/\s+/).filter(Boolean); w.cues[key] = words.filter(function (x, j) { return s[j]; }).join(" "); save();
        var inp = doc.querySelector('[data-nb-cue="' + key + '"]'); if (inp) inp.value = w.cues[key];
        b.classList.toggle("is-on", !!s[i]); b.setAttribute("aria-pressed", String(!!s[i])); refreshSide(); return;
      }
      var a = b.getAttribute("data-sb-act"), n = Number(b.getAttribute("data-i"));
      if (a === "add") { w.points.push({ text: "", details: "", trans: "" }); save(); return rerender('[data-sb="points.' + (w.points.length - 1) + '.text"]'); }
      if (a === "remove" && w.points.length > 1) { w.points.splice(n, 1); save(); return rerender('[data-sb-act="add"]'); }
      if ((a === "up" && n > 0) || (a === "down" && n < w.points.length - 1)) { var j = a === "up" ? n - 1 : n + 1, x = w.points[n]; w.points[n] = w.points[j]; w.points[j] = x; save(); return rerender('[data-sb-act="' + a + '"][data-i="' + j + '"]'); }
      if (a === "copy-outline" || a === "copy-cards") { var txt = a === "copy-outline" ? outlineText(w, es, col()) : cardsText(w, es); try { root.navigator.clipboard.writeText(txt).then(function () { msg(L2("Copied.", "Copiado.")); }, function () { msg(L2("Copy isn't available here; use Export.", "Copiar no está disponible aquí; usa Exportar.")); }); } catch (err) { msg(L2("Copy isn't available here; use Export.", "Copiar no está disponible aquí; usa Exportar.")); } return; }
      if (a === "export-outline") return download("speech-outline.txt", outlineText(w, es, col()));
      if (a === "export-cards") return download("note-cards.txt", cardsText(w, es));
      if (a === "print") { doc.documentElement.setAttribute("data-sb-print", ""); root.print(); setTimeout(function () { doc.documentElement.removeAttribute("data-sb-print"); }, 500); return; }
      if (a === "clear") { MEM = { v: 1, work: blank(w.speech) }; SEL = {}; try { root.localStorage.removeItem(KEY); } catch (err) {} return rerender("h1"); }
    });
  }
  var X = root.SL2;
  if (X && X.addRoute) {
    X.addRoute("speech-builder", { view: function () { return builderView(); } });
    X.addRoute("note-cards", { view: function () { return cardsView(); } });
  }
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("speech-builder.json") : root.fetch("data/prototypes/speech-builder.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && d.example ? d : null; try { var h = root.location.hash || ""; if (D && /^#\/(speech-builder|note-cards)/.test(h) && X && X.refresh) X.refresh(); } catch (e) {} });
  root.SLSpeech = { on: on, lessonHtml: lessonHtml, replacesImage: replacesImage, KEY: KEY, core: { sections: sections, cardsOf: cardsOf, outlineText: outlineText, cardsText: cardsText, blank: blank, cueOf: cueOf }, data: function () { return D; } };
})(typeof window !== "undefined" ? window : globalThis);
