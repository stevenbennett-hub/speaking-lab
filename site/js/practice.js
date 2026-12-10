/* Speak Up | The Speaking Lab — Speaking Practice Reflections and My Speaking Portfolio (TA1-14, Mr. Bennett, Nov 30, 2026).
   An isolated prototype. Shown on the development preview, a local copy or in teacher view until Mr. Bennett approves
   data/prototypes/practice-reflections.json (the production filter removes the file until then, so the student site shows nothing).

   On a practice card that has an entry (lesson:card), students may write a short reflection (one to two minutes): what
   they heard (or, with an approved independent alternative, what they practiced), how they felt, one thing to improve,
   an optional five-level confidence rating, and sentence starters. Save / Edit / Delete. Nothing is required: the card's
   Continue never waits for it and no lock depends on it.

   Privacy (TA1-14 §4): the answers are kept ONLY in this browser, under speakup-practice-v1. They are never sent anywhere,
   never graded, never read by SkillScore, progress, the checklist or achievements, and never put in progress backups.
   Students never name partners. The portfolio (#/speaking-portfolio) collects them by module, lesson and activity, and
   lets students revisit, edit, print, download (a file on their own device) or delete them. Self-rated confidence is shown
   as the student's own feeling, never as speaking proficiency. Dictation: the device's built-in dictation works in every
   box; no speech-to-text service is called and no audio is recorded. */
(function (root) {
  "use strict";
  var KEY = "speakup-practice-v1", MAX = 600, doc = root.document;
  var D = null, ERR = false;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var es = function (o) { return o ? o.lang === "es" : /^es/.test((doc && doc.documentElement.lang) || ""); };
  var t = function (v, o) { return v && typeof v === "object" ? (es(o) ? v.es || v.en : v.en) : v || ""; };
  var L = function (en, sp, o) { return es(o) ? sp : en; };
  function today() { try { return root.SL2 && root.SL2.today ? String(root.SL2.today()).slice(0, 10) : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && D.items && (D.status === "approved" || staff())); }
  function load() { try { var r = JSON.parse(root.localStorage.getItem(KEY) || "null"); return r && r.v === 1 && r.items && typeof r.items === "object" ? r : { v: 1, items: {} }; } catch (e) { return { v: 1, items: {} }; } }
  function save(r) { try { root.localStorage.setItem(KEY, JSON.stringify(r)); return true; } catch (e) { return false; } }
  /** Keep only the known fields, trimmed and capped (never a name field, never anything else). Pure; tested. */
  function clean(e) {
    var out = {}, s = function (v) { return typeof v === "string" ? v.replace(/\s+$/g, "").slice(0, MAX) : ""; };
    ["heard", "felt", "next"].forEach(function (k) { var v = s(e && e[k]); if (v) out[k] = v; });
    var c = e && Number(e.conf); if (c >= 1 && c <= 5 && Math.round(c) === c) out.conf = c;
    if (e && e.alt === true) out.alt = true;
    ["on", "edited"].forEach(function (k) { if (e && /^\d{4}-\d{2}-\d{2}$/.test(e[k] || "")) out[k] = e[k]; });
    return out;
  }
  function hasText(e) { return !!(e && (e.heard || e.felt || e.next || e.conf)); }
  var EDIT = {};   // page memory: which reflections are open for editing

  /* ---------- the reflection on a practice card ---------- */
  function slotHtml(lessonId, cardId, o) {
    var k = lessonId + ":" + cardId;
    return '<div class="pr-slot" data-pr-slot="' + esc(k) + '" data-pr-lang="' + (es(o) ? "es" : "en") + '">' + (D || ERR ? inner(k, o) : "") + "</div>";
  }
  function inner(k, o) {
    if (!on() || !D.items[k]) return "";
    var I = D.items[k], R = load(), e = R.items[k] || {}, editing = EDIT[k] || !hasText(e), alt = !!(e.alt || EDIT[k + ":alt"]);
    var head = '<h3 class="pr-h" id="pr-h-' + esc(k.replace(/[^a-z0-9]/gi, "-")) + '">' + L("Reflect on your practice (optional)", "Reflexiona sobre tu práctica (opcional)", o) + "</h3>" +
      '<p class="pr-note">' + L("About 1–2 minutes. Short answers are fine, and you can skip this.", "Unos 1 o 2 minutos. Las respuestas cortas están bien y puedes omitir esto.", o) + "</p>";
    if (!editing) {
      return '<section class="pr-card is-saved" aria-labelledby="pr-h-' + esc(k.replace(/[^a-z0-9]/gi, "-")) + '">' + head +
        '<dl class="pr-saved">' + I.prompts.map(function (p) { var v = e[p.id]; return v ? "<dt>" + esc(t(alt && p.alt ? p.alt : p.q, o)) + "</dt><dd>" + esc(v) + "</dd>" : ""; }).join("") +
        (e.conf ? "<dt>" + esc(t(D.confidence.label, o)) + "</dt><dd>" + e.conf + " / 5 · " + esc(t(D.confidence.levels[e.conf - 1], o)) + "</dd>" : "") + "</dl>" +
        '<p class="pr-small">' + L("Saved on " + (e.edited || e.on) + ", in this browser only.", "Guardado el " + (e.edited || e.on) + ", solo en este navegador.", o) + "</p>" +
        '<p class="pr-acts"><button type="button" class="btn" data-pr-edit="' + esc(k) + '">' + L("Edit", "Editar", o) + '</button> <a class="btn" href="#/speaking-portfolio">' + L("My Speaking Portfolio", "Mi portafolio de expresión oral", o) + "</a></p></section>";
    }
    var id = function (p) { return "pr-" + k.replace(/[^a-z0-9]/gi, "-") + "-" + p; };
    return '<section class="pr-card" aria-labelledby="pr-h-' + esc(k.replace(/[^a-z0-9]/gi, "-")) + '"><form data-pr-form="' + esc(k) + '">' + head +
      '<label class="pr-alt"><input type="checkbox" data-pr-alt' + (alt ? " checked" : "") + "> " + L("I completed an approved independent alternative instead of partner practice.", "Hice una alternativa independiente autorizada en lugar de practicar en pareja.", o) + "</label>" +
      I.prompts.map(function (p) {
        var q = alt && p.alt ? p.alt : p.q, st = alt && p.altStarters ? p.altStarters : p.starters;
        return '<div class="pr-q"><label for="' + id(p.id) + '">' + esc(t(q, o)) + "</label>" +
          (st ? '<p class="pr-starters"><span class="pr-small">' + L("Sentence starters:", "Para empezar:", o) + "</span> " + (es(o) ? st.es : st.en).map(function (s) { return '<button type="button" class="pr-starter" data-pr-starter="' + id(p.id) + '">' + esc(s) + "</button>"; }).join(" ") + "</p>" : "") +
          '<textarea id="' + id(p.id) + '" name="' + p.id + '" rows="2" maxlength="' + MAX + '">' + esc(e[p.id] || "") + "</textarea></div>";
      }).join("") +
      '<fieldset class="pr-conf"><legend>' + esc(t(D.confidence.label, o)) + "</legend>" + D.confidence.levels.map(function (lv, i) {
        return '<label><input type="radio" name="conf" value="' + (i + 1) + '"' + (e.conf === i + 1 ? " checked" : "") + "> " + (i + 1) + " · " + esc(t(lv, o)) + "</label>"; }).join("") +
      '<label><input type="radio" name="conf" value=""' + (!e.conf ? " checked" : "") + "> " + L("Skip", "Omitir", o) + "</label>" +
      '<p class="pr-small">' + esc(t(D.confidence.note, o)) + "</p></fieldset>" +
      '<p class="pr-small pr-privacy">' + L("Saved only in this browser on this device. It is not sent to anyone, not graded, and your teacher sees it only if you show or download it. Prefer to talk? Your device's built-in dictation works in these boxes.",
        "Se guarda solo en este navegador, en este dispositivo. No se envía a nadie, no se califica y tu profesor solo lo ve si se lo muestras o lo descargas. ¿Prefieres hablar? Puedes usar el dictado de tu dispositivo en estas casillas.", o) + "</p>" +
      '<p class="pr-acts"><button type="submit" class="btn primary">' + L("Save reflection", "Guardar reflexión", o) + "</button>" + (hasText(e) ? ' <button type="button" class="btn" data-pr-cancel="' + esc(k) + '">' + L("Cancel", "Cancelar", o) + "</button>" : "") + "</p>" +
      '<p class="pr-live" role="status" aria-live="polite"></p></form></section>';
  }
  function refill(scope) {
    (scope || doc).querySelectorAll("[data-pr-slot]").forEach(function (s) { var o = { lang: s.getAttribute("data-pr-lang") }; s.innerHTML = inner(s.getAttribute("data-pr-slot"), o); });
  }

  /* ---------- My Speaking Portfolio (#/speaking-portfolio) ---------- */
  function entries() {
    var R = load(), out = [];
    Object.keys(R.items).forEach(function (k) { var e = clean(R.items[k]); if (!hasText(e)) return; var I = D && D.items[k]; out.push({ k: k, e: e, I: I, module: I ? I.module : Number((/^u(\d)/.exec(k) || [])[1] || 0) }); });
    return out.sort(function (a, b) { return a.module - b.module || a.k.localeCompare(b.k); });
  }
  function portfolioText(o) {
    var lines = [L("My Speaking Portfolio", "Mi portafolio de expresión oral", o), L("Saved in this browser. Self-reflections, not grades.", "Guardado en este navegador. Reflexiones personales, no calificaciones.", o), ""];
    entries().forEach(function (x) {
      lines.push(L("Module ", "Módulo ", o) + x.module + " · " + (x.I ? t(x.I.lesson, o) + " · " + t(x.I.activity, o) : x.k) + " · " + (x.e.edited || x.e.on || ""));
      (x.I ? x.I.prompts : []).forEach(function (p) { if (x.e[p.id]) lines.push("- " + t(x.e.alt && p.alt ? p.alt : p.q, o) + " " + x.e[p.id]); });
      if (x.e.conf) lines.push("- " + t(D.confidence.label, o) + " " + x.e.conf + "/5");
      lines.push("");
    });
    return lines.join("\n");
  }
  function view() {
    var o = { lang: es() ? "es" : "en" };
    if (!on()) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><h1 class="sl2-h1">' + L("My Speaking Portfolio", "Mi portafolio de expresión oral", o) + "</h1><p>" + L("Coming soon.", "Próximamente.", o) + "</p></div>";
    var E = entries(), mods = {}; E.forEach(function (x) { (mods[x.module] = mods[x.module] || []).push(x); });
    var goals = E.filter(function (x) { return x.e.next; }), conf = E.filter(function (x) { return x.e.conf; });
    var body = E.length ? Object.keys(mods).sort().map(function (m) {
      return '<section class="pr-mod"><h2 class="sl2-h2">' + L("Module ", "Módulo ", o) + esc(m) + "</h2>" + mods[m].map(function (x) {
        var I = x.I;
        return '<article class="pr-entry"><h3>' + esc(I ? t(I.lesson, o) : x.k) + ' <span class="pr-small">· ' + esc(I ? t(I.activity, o) : "") + " · " + esc(x.e.edited || x.e.on || "") + "</span></h3>" +
          "<dl class=\"pr-saved\">" + (I ? I.prompts : []).map(function (p) { return x.e[p.id] ? "<dt>" + esc(t(x.e.alt && p.alt ? p.alt : p.q, o)) + "</dt><dd>" + esc(x.e[p.id]) + "</dd>" : ""; }).join("") +
          (x.e.conf ? "<dt>" + esc(t(D.confidence.label, o)) + "</dt><dd>" + x.e.conf + " / 5 · " + esc(t(D.confidence.levels[x.e.conf - 1], o)) + "</dd>" : "") + "</dl>" +
          '<p class="pr-acts no-print"><a class="btn" href="#/concept/' + esc(x.k.split(":")[0]) + "/card/" + esc(x.k.split(":")[1]) + '">' + L("Revisit and edit", "Revisar y editar", o) + '</a> <button type="button" class="btn" data-pr-del="' + esc(x.k) + '">' + L("Delete", "Eliminar", o) + "</button></p></article>";
      }).join("") + "</section>";
    }).join("") : "<p>" + L("No reflections yet. When a practice activity offers a reflection, what you save appears here.", "Todavía no hay reflexiones. Cuando una actividad de práctica ofrezca una reflexión, lo que guardes aparecerá aquí.", o) + "</p>";
    var growth = E.length ? '<section class="pr-growth"><h2 class="sl2-h2">' + L("Looking at your growth", "Mira tu crecimiento", o) + "</h2>" +
      (goals.length ? "<p><b>" + L("Your next-time goals:", "Tus metas para la próxima vez:", o) + "</b></p><ul>" + goals.map(function (x) { return "<li>" + esc(x.e.next) + ' <span class="pr-small">(' + esc(x.I ? t(x.I.lesson, o) : x.k) + ")</span></li>"; }).join("") + "</ul>" : "") +
      (conf.length ? "<p><b>" + L("How confident you felt, in your own words:", "Qué tan seguro te sentiste, según tú:", o) + "</b> " + conf.map(function (x) { return x.e.conf + "/5"; }).join(" → ") + "</p><p class=\"pr-small\">" + esc(t(D.confidence.note, o)) + "</p>" : "") +
      "<p>" + L("Connect it: ", "Conéctalo: ", o) + '<a href="#/reflect">After the Podium</a> · <a href="#/speaking-way">' + L("Bulldog Speaking Way (PVLEGS): choose one letter to strengthen", "La manera Bulldog de hablar (PVLEGS): elige una letra para fortalecer", o) + "</a></p></section>" : "";
    // TA1-17: the student's Personal Speaking Plan from the Speech Anxiety Toolkit (their own words), if saved.
    var TP = root.SLToolkit && root.SLToolkit.planSummary ? root.SLToolkit.planSummary(o.lang) : null;
    var plan = TP ? '<section class="pr-plan"><h2 class="sl2-h2">' + L("My Personal Speaking Plan", "Mi plan personal para hablar", o) + ' <span class="pr-small">· ' + esc(TP.on) + "</span></h2><ul>" + TP.strategies.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
      (TP.when ? "<p><b>" + L("When I feel nervous, I can:", "Cuando me pongo nervioso, puedo:", o) + "</b> " + esc(TP.when) + "</p>" : "") + (TP.routine ? "<p><b>" + L("My routine:", "Mi rutina:", o) + "</b> " + esc(TP.routine) + "</p>" : "") +
      (TP.rung ? "<p><b>" + L("My next step on the ladder:", "Mi próximo paso en la escalera:", o) + "</b> " + esc(TP.rung) + "</p>" : "") + '<p class="no-print"><a href="#/anxiety-toolkit/plan">' + L("Edit in the Speech Anxiety Toolkit", "Editar en el kit para la ansiedad al hablar", o) + "</a></p></section>" : "";
    return '<div class="wrap sl2 app-view pr-portfolio" id="sl2-main" data-notr><p class="app-eyebrow">' + L("Prototype for Mr. Bennett's review", "Prototipo para revisión del Sr. Bennett", o) + "</p>" +
      '<h1 class="sl2-h1" tabindex="-1">' + L("My Speaking Portfolio", "Mi portafolio de expresión oral", o) + "</h1>" +
      '<p class="pr-privacy">' + L("Your practice reflections from all six modules. They are saved only in this browser on this device (not sent to anyone, not graded, not in progress backups). Clearing this browser's data removes them, so download a copy if you want to keep one.",
        "Tus reflexiones de práctica de los seis módulos. Se guardan solo en este navegador, en este dispositivo (no se envían, no se califican y no van en las copias de seguridad). Si borras los datos del navegador, se pierden; descarga una copia si quieres conservarla.", o) + "</p>" +
      '<p class="pr-acts no-print"><button type="button" class="btn" data-pr-print>' + L("Print", "Imprimir", o) + '</button> <button type="button" class="btn" data-pr-export>' + L("Download a copy", "Descargar una copia", o) + "</button>" +
      (E.length ? ' <button type="button" class="btn" data-pr-delall>' + L("Delete all", "Eliminar todo", o) + "</button>" : "") + '</p><p class="pr-live" role="status" aria-live="polite" id="pr-plive"></p>' + plan + body + growth + "</div>";
  }
  function redrawPortfolio() { var m = doc.querySelector(".pr-portfolio"); if (m) { m.outerHTML = view(); var h = doc.querySelector(".pr-portfolio h1"); if (h) h.focus(); } }

  /* ---------- events ---------- */
  if (doc) {
    doc.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("[data-pr-starter],[data-pr-edit],[data-pr-cancel],[data-pr-del],[data-pr-delall],[data-pr-print],[data-pr-export]") : null; if (!b) return;
      var slot = b.closest("[data-pr-slot]"), o = { lang: slot ? slot.getAttribute("data-pr-lang") : (es() ? "es" : "en") };
      if (b.hasAttribute("data-pr-starter")) { var ta = doc.getElementById(b.getAttribute("data-pr-starter")); if (ta) { ta.value = (ta.value ? ta.value.replace(/\s*$/, " ") : "") + b.textContent; ta.focus(); var i = ta.value.indexOf("___"); if (i >= 0) ta.setSelectionRange(i, i + 3); } return; }
      if (b.hasAttribute("data-pr-edit")) { EDIT[b.getAttribute("data-pr-edit")] = true; refill(slot.parentNode); var f = slot.querySelector("textarea"); if (f) f.focus(); return; }
      if (b.hasAttribute("data-pr-cancel")) { delete EDIT[b.getAttribute("data-pr-cancel")]; refill(slot.parentNode); return; }
      if (b.hasAttribute("data-pr-del")) { var R = load(); delete R.items[b.getAttribute("data-pr-del")]; save(R); redrawPortfolio(); var lv = doc.getElementById("pr-plive"); if (lv) lv.textContent = L("Reflection deleted.", "Reflexión eliminada.", o); return; }
      if (b.hasAttribute("data-pr-delall")) { if (b.getAttribute("data-pr-confirm") !== "1") { b.setAttribute("data-pr-confirm", "1"); b.textContent = L("Select again to delete every reflection", "Selecciona otra vez para eliminar todas las reflexiones", o); return; }
        save({ v: 1, items: {} }); redrawPortfolio(); return; }
      if (b.hasAttribute("data-pr-print")) { try { root.print(); } catch (e) {} return; }
      if (b.hasAttribute("data-pr-export")) {
        try { var blob = new root.Blob([portfolioText(o)], { type: "text/plain;charset=utf-8" }), u = root.URL.createObjectURL(blob), a = doc.createElement("a");
          a.href = u; a.download = (o.lang === "es" ? "mi-portafolio-de-expresion-oral" : "my-speaking-portfolio") + ".txt"; doc.body.appendChild(a); a.click(); a.remove(); root.setTimeout(function () { root.URL.revokeObjectURL(u); }, 1000); } catch (e) {}
        return; }
    });
    doc.addEventListener("change", function (ev) {
      var c = ev.target; if (!c || !c.hasAttribute || !c.hasAttribute("data-pr-alt")) return;
      var f = c.closest("[data-pr-form]"), k = f.getAttribute("data-pr-form"); EDIT[k] = true; EDIT[k + ":alt"] = c.checked;
      var keep = {}; f.querySelectorAll("textarea").forEach(function (x) { keep[x.name] = x.value; });
      var slot = f.closest("[data-pr-slot]"); refill(slot.parentNode);
      slot.querySelectorAll("textarea").forEach(function (x) { if (keep[x.name]) x.value = keep[x.name]; }); var a2 = slot.querySelector("[data-pr-alt]"); if (a2) a2.focus();
    });
    doc.addEventListener("submit", function (ev) {
      var f = ev.target; if (!f || !f.hasAttribute || !f.hasAttribute("data-pr-form")) return; ev.preventDefault();
      var k = f.getAttribute("data-pr-form"), slot = f.closest("[data-pr-slot]"), o = { lang: slot.getAttribute("data-pr-lang") }, R = load(), old = R.items[k] || {};
      var e = { heard: f.elements.heard ? f.elements.heard.value : "", felt: f.elements.felt ? f.elements.felt.value : "", next: f.elements.next ? f.elements.next.value : "",
        conf: f.elements.conf ? f.elements.conf.value : "", alt: !!(f.querySelector("[data-pr-alt]") || {}).checked, on: old.on || today(), edited: today() };
      e = clean(e);
      var live = f.querySelector(".pr-live");
      if (!hasText(e)) { if (live) live.textContent = L("Nothing to save yet. You can also skip this.", "Todavía no hay nada que guardar. También puedes omitir esto.", o); return; }
      R.items[k] = e;
      if (!save(R)) { if (live) live.textContent = L("This browser could not save it.", "Este navegador no pudo guardarlo.", o); return; }
      delete EDIT[k]; delete EDIT[k + ":alt"]; refill(slot.parentNode);
      var h = slot.querySelector(".pr-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
      var sm = slot.querySelector(".pr-small:last-of-type"); if (sm) sm.setAttribute("role", "status");
    });
  }
  function register() { var X = root.SL2; if (X && X.addRoute) X.addRoute("speaking-portfolio", { view: function () { return view(); }, after: function () {} }); }
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("practice-reflections.json") : root.fetch("data/prototypes/practice-reflections.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && d.items ? d : null; ERR = !D; if (doc) { refill(doc); var m = doc.querySelector(".pr-portfolio"); if (m) redrawPortfolio(); } });
  register(); if (doc) doc.addEventListener("speakup:ready", register);
  root.SLPractice = { slotHtml: slotHtml, view: view, core: { clean: clean, hasText: hasText, KEY: KEY, MAX: MAX }, data: function () { return D; }, on: on };
})(typeof window !== "undefined" ? window : globalThis);
