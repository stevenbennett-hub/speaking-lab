/* Learning Studio (Phase 2 PRIVATE pilot, Dec 15, 2026; Mr. Bennett, Dec 14 23:30 and 23:34 CT).
   A presentation layer over the existing Guided Learning reader (js/learn.js), for the lessons listed in data/studio.json only
   (the pilot: u1-respectful-audience). The reader still draws every card, narration control, card check, scenario, flip card,
   one-attempt gate, saved place, SkillScore link and Quick Check code; this file arranges that output and adds:
     - the lesson map beside the card (the reader's own step buttons, with their headings shown);
     - "What will I learn?" (learning objective, language objective, success criteria) on the first card, folded on the others;
     - a card-type tag above each heading;
     - on practice cards: En pareja / On your own (the same goal) and the support panel with four options
       ("Show me an example" … "Let me try on my own") for every student. It starts at the student's existing support level
       (SL2.supportLevel: guided on the English-learner path) and a change is kept in page memory only; teacher-set
       accommodations (js/supports.js) are untouched;
     - on the end screen: a status that keeps "learning cards finished" (completion) apart from SkillScore proficiency, a short
       self-check against the success criteria (page memory only), then the unchanged Quick Check code, SkillScore and Up next.
   Dec 15 refinements (Mr. Bennett, 07:12 CT): card 1's own goal list and essential question are hidden in the studio (the
   panel above shows them, in the order the card's narration reads them); the card's frames block and solo note are hidden
   on practice cards (the support panel holds the starters); English practice text inside the Spanish interface is marked
   lang="en" and shown with its meaning; in On your own mode a note says the card's recording reads the partner version.
   Nothing here writes progress, scores or records. "Classic view" switches back to the existing reader for this browser tab
   (sessionStorage "slpreview:studio-classic"); the fallback is the unchanged reader. Studio wording is registered in
   data/interface-copy.json and is a draft until Mr. Bennett approves it; the Spanish awaits fluent review. */
(function (root) {
  "use strict";
  var doc = root.document; if (!doc) return;
  var CFG = null, LESSONS = {}, mem = { level: {}, mode: {}, rate: {}, part: {} }, busy = false;
  var CLASSIC = "slpreview:studio-classic";
  function es() { return /^es/.test(doc.documentElement.lang || ""); }
  function Lx(en, sp) { return es() ? sp : en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
  /* "{en:…}" marks English inside Spanish text (Dec 15): shown with lang="en" so screen readers switch voice */
  function marked(s) { return esc(s).replace(/\{en:(.+?)\}/g, '<span lang="en">$1</span>'); }
  function pick(v) { if (!v) return ""; if (typeof v === "string") return v; return es() ? (v.es != null ? v.es : v.en) : v.en; }
  function classic() { try { return root.sessionStorage.getItem(CLASSIC) === "1"; } catch (e) { return false; } }
  function setClassic(on) { try { if (on) root.sessionStorage.setItem(CLASSIC, "1"); else root.sessionStorage.removeItem(CLASSIC); } catch (e) {} }
  function enabled(id) { return !!(CFG && CFG.lessons && CFG.lessons[id] && CFG.lessons[id].on); }
  /* phones: the word bank starts folded to save scrolling (Dec 15) */
  function narrow() { try { return root.matchMedia("(max-width: 760px)").matches; } catch (e) { return false; } }
  /* The proposed card order of a studio lesson (data/studio.json lessons[id].order.cards), on lesson pages only and never in
     Classic view. Called by js/learn.js cardsFor; cards the order doesn't name keep their place at the end. */
  /* Dec 18 integration: lessons whose classic view would bring back superseded questions offer no Classic view switch.
     RC2 keyed this on rcArtHeld; that flag is gone now that Maya's picture is approved, so the rule has its own name (old key still honored). */
  function noClassic(id) { var L = CFG && CFG.lessons && CFG.lessons[id]; return !!(L && (L.noClassic || L.rcArtHeld)); }
  function order(lesson, cs) {
    var id = lesson && lesson.id, o = enabled(id) && CFG.lessons[id].order;
    if (!o || !o.cards || classic() || !/^#\/concept\//.test(root.location.hash || "")) return cs;
    var byId = {}; cs.forEach(function (c) { byId[c.id] = c; });
    var out = o.cards.map(function (k) { return byId[k]; }).filter(Boolean);
    cs.forEach(function (c) { if (out.indexOf(c) < 0) out.push(c); });
    return out;
  }
  function curCard() {
    var a = doc.querySelector("#lr-root .lr-stage [data-lr-card]");
    return a ? a.getAttribute("data-lr-card") : doc.querySelector("#lr-root .lr-end") ? "__end" : null;
  }
  function redrawHere() { var A = root.SLLearn, cid = curCard(); if (A && A.redrawAt && cid) A.redrawAt(cid); else if (A && A.redraw) A.redraw(); }
  function startLevel() { var X = root.SL2; var v = X && X.supportLevel ? X.supportLevel() : "supported"; return ["guided", "supported", "growing", "independent"].indexOf(v) >= 0 ? v : "supported"; }

  var ICON = {
    learn: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true" focusable="false"><circle cx="14" cy="18" r="11"/><circle cx="14" cy="18" r="6"/><path d="M14 18 28 4m-8 0h8v8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lang: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true" focusable="false"><path d="M3 4h20v15H12l-6 5v-5H3zM24 10h5v16h-5v4l-5-4h-5v-5" stroke-linejoin="round"/></svg>',
    success: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="12"/><path d="m9 16 5 5 9-10" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function tagFor(type, hook) {
    if (hook || type === "intro") return Lx("Explore", "Explora");
    return ({ concept: Lx("Learn", "Aprende"), vocabulary: Lx("Vocabulary", "Vocabulario"), example: Lx("Compare", "Compara"), check: Lx("Quick Check", "Comprobación rápida"),
      practice: Lx("Try it", "Inténtalo"), lab: Lx("Apply", "Aplica"), takeaways: Lx("Takeaways", "Ideas clave") })[type] || "";
  }

  /* ---- components (each takes plain data; reusable by any studio lesson) ---- */
  function criteria(id) { var c = CFG.lessons[id].criteria || {}; return (c.items || []).map(function (x) { return pick(x); }); }
  function goalsHtml(L, id) {
    /* same rule as the reader: college objective only on the unlocked college path */
    var col = !!(L.objectives && L.objectives.college) && typeof level !== "undefined" && level === "col" && root.SL2 && root.SL2.colUnlocked && root.SL2.colUnlocked();
    var cards = [
      ["learn", Lx("Learning objective", "Objetivo de aprendizaje"), "<p>" + esc(pick(L.objectives && L.objectives.learn)) + "</p>" + (col ? '<p class="stu-colobj">' + esc(pick(L.objectives.college)) + "</p>" : "")],
      ["lang", Lx("Speaking objective", "Objetivo de expresión oral"), "<p>" + esc(pick(L.objectives && L.objectives.lang)) + "</p>"],
      ["success", Lx("Success criteria", "Criterios de éxito"), "<ul>" + criteria(id).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"]
    ];
    return '<div class="stu-goalgrid">' + cards.map(function (g) { return '<div class="stu-goal stu-goal--' + g[0] + '">' + ICON[g[0]] + "<div><strong>" + esc(g[1]) + "</strong>" + g[2] + "</div></div>"; }).join("") + "</div>";
  }
  /* Dec 21 standards (private): the opening shows the shared objective pair (learning left, speaking right; stacked on
     phones), with the lesson's own success criteria one tap below. The objective text is the lesson's own, unchanged. */
  function pairHtml(L, id) {
    var col = !!(L.objectives && L.objectives.college) && typeof level !== "undefined" && level === "col" && root.SL2 && root.SL2.colUnlocked && root.SL2.colUnlocked();
    var hooks={"transactional-communication": [1, "Mateo raises an eyebrow while I explain the plan. Which of us is sending a message?", "Mateo levanta una ceja mientras explico el plan. ¿Quién está enviando un mensaje?"], "communication-barriers": [2, "I said “above the line.” My partner drew the circle on it. What should I ask?", "Dije «por encima de la línea». Mi compañero dibujó el círculo sobre ella. ¿Qué le pregunto?"], "speech-anxiety": [3, "I know my opening. Why are my hands still shaking?", "Me sé el inicio. ¿Por qué todavía me tiemblan las manos?"], "delivery-fundamentals": [0, "“Meet at four, not five.” Which word would you emphasize?", "«Nos vemos a las cuatro, no a las cinco». ¿Qué palabra destacarías?"], "speaking-way": [1, "After my pitch, what could you tell me that would help more than “good job”?", "Después de mi propuesta, ¿qué me ayudaría más que decir «buen trabajo»?"], "ethical-communication": [2, "I found the number in the Bike Club report. How should I say where it came from?", "Encontré la cifra en el informe del Club de Ciclismo. ¿Cómo menciono la fuente?"], "keyword-rehearsal": [3, "I have one small card and a whole speech. Which words should I keep?", "Tengo una tarjeta pequeña y todo un discurso. ¿Qué palabras debo conservar?"]}, prompt=hooks[L.id.replace(/^u1-/,'')], person=prompt&&['Jordan','Maya','Imani','Mateo'][prompt[0]];
    var intro=prompt?'<div class="voice-scene"><img src="media/conversations/portraits/'+person.toLowerCase()+'.webp" alt=""><div><strong>'+person+'</strong><p>'+esc(Lx(prompt[1],prompt[2]))+'</p></div></div>':'';
    if(root.SLBuild && root.SLBuild.preview && root.SLLearn && root.SLLearn.dialogue77 && root.SLLearn.dialogue77(id,es())) intro=root.SLLearn.dialogue77(id,es());
    var sc = criteria(id);
    return intro+'<div class="goalpair stu-goalpair"><section class="goalpair-learn"><h3>' + esc(Lx("Learning objective", "Objetivo de aprendizaje")) + "</h3><p>" + esc(pick(L.objectives && L.objectives.learn)) + "</p>" +
      (col ? '<p class="stu-colobj">' + esc(pick(L.objectives.college)) + "</p>" : "") + '</section><section class="goalpair-speak"><h3>' + esc(Lx("Speaking objective", "Objetivo de expresión oral")) + "</h3><p>" +
      esc(pick(L.objectives && L.objectives.lang)) + "</p></section></div>" +
      (sc.length ? '<details class="stu-successfold"><summary>' + esc(Lx("Success criteria", "Criterios de éxito")) + "</summary><ul>" + sc.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></details>" : "");
  }
  /* Dec 21 PRIVATE visual candidate: a lesson may open with existing art that leads into something students do: the
     picture (approved art, or the cast's own portraits), a caption and a notice/try prompt about the same characters, and an
     optional reveal. Nothing is stored, scored or required; the objective cards follow. */
  function leadHtml(D) {
    if (!D) return "";
    var pic = D.img ? '<img class="stu-leadimg" src="' + esc(D.img.src) + '"' + (D.img.srcset ? ' srcset="' + esc(D.img.srcset) + '" sizes="(max-width: 700px) 100vw, 680px"' : "") + ' width="' + (D.img.w || "") + '" height="' + (D.img.h || "") + '" alt="' + esc(pick(D.alt)) + '" decoding="async">'
      : '<div class="stu-leadcast" role="img" aria-label="' + esc(pick(D.alt)) + '">' + (D.portraits || []).map(function (c) { return '<span class="stu-leadwho"><img src="' + esc(c.src) + '" alt="" width="120" height="120" decoding="async"><b>' + esc(c.name) + "</b></span>"; }).join('<span class="stu-leadarrow" aria-hidden="true">⇄</span>') + "</div>";
    return '<figure class="stu-lead">' + pic + '<figcaption>' + esc(pick(D.caption)) + "</figcaption></figure>" +
      '<p class="stu-leadprompt">' + esc(pick(D.prompt)) + "</p>" +
      (D.reveal ? '<details class="stu-leadreveal"><summary>' + esc(pick(D.revealLabel)) + "</summary><p>" + esc(pick(D.reveal)) + "</p></details>" : "");
  }
  function goalsPanel(L, id, first) {
    var eq = pick(L.essentialQuestion);
    if (first) return '<section class="stu-objectives" data-stu-goals aria-labelledby="stu-goals-h"><p class="stu-tag">' + esc(Lx("Start here", "Empieza aquí")) + "</p>" + (root.SLBuild && root.SLBuild.preview && id==="u1-transactional-communication" ? '<figure class="stu-lead"><img class="stu-leadimg" src="media/art/m1/why-mateo-960.webp" alt="'+esc(Lx("Mateo holds a note card as his classmates listen.","Mateo sostiene una tarjeta frente a sus compañeros."))+'"><figcaption>'+esc(Lx("During rehearsal, Jordan explains the project. Mateo silently points to another page.","Durante el ensayo, Jordan explica el proyecto. Mateo señala otra página sin decir nada."))+'</figcaption></figure>' : leadHtml(CFG.lessons[id] && CFG.lessons[id].lead)) + '<h2 class="stu-h" id="stu-goals-h">' + esc(Lx("What will I learn?", "¿Qué voy a aprender?")) + "</h2>" +
      (eq ? '<div class="stu-essential"><span class="stu-eyebrow">' + esc(Lx("Think about this", "Piensa en esto")) + '</span><p class="stu-question">' + esc(eq) + "</p></div>" : "") + pairHtml(L, id) + "</section>";
    return '<details class="stu-compact" data-stu-goals><summary>' + esc(Lx("View learning goals", "Ver metas de aprendizaje")) + "</summary>" + goalsHtml(L, id) + "</details>";
  }
  var OPTS = [["guided", function () { return Lx("Show me an example", "Muéstrame un ejemplo"); }], ["supported", function () { return Lx("Give me sentence starters", "Dame frases para empezar"); }],
    ["growing", function () { return Lx("Give me a hint", "Dame una pista"); }], ["independent", function () { return Lx("Let me try on my own", "Déjame intentarlo por mi cuenta"); }]];
  /* frames = { en: [...], es: [...] } (the card's own approved starters). Practice happens in English, so starters, the
     example and the word bank are English (lang="en"); the Spanish interface shows each meaning beside it (lang="es"). */
  function supportBody(S, lv, frames) {
    var sp = es(), inEn = sp ? " (en inglés)" : "";
    var pair = function (en, mean) { return '<li><span class="stu-model" lang="en">' + esc(en) + "</span>" + (mean ? '<span class="stu-mean" lang="es">' + esc(mean) + "</span>" : "") + "</li>"; };
    var list = function (ens, ess) { return '<ul class="stu-pairs">' + ens.map(function (x, i) { return pair(x, sp && ess ? ess[i] : ""); }).join("") + "</ul>"; };
    var meaningFold = function (arr) { return !sp && arr && arr.length ? '<details class="stu-inset"><summary>' + esc("Spanish meaning (optional)") + "</summary>" + arr.map(function (x) { return '<p lang="es">' + esc(x) + "</p>"; }).join("") + "</details>" : ""; };
    if (lv === "guided") return '<p class="stu-sb-h">' + esc(Lx("An example you can use", "Un ejemplo que puedes usar") + inEn) + "</p>" + list(S.model.en.map(function (x) { return "“" + x + "”"; }), S.model.es) + meaningFold(S.model.es);
    if (lv === "supported") return '<p class="stu-sb-h">' + esc(Lx("Sentence starters", "Frases para empezar") + inEn) + "</p>" + list(frames.en, frames.es) +
      (S.bank ? '<details class="stu-bankbox"' + (narrow() ? "" : " open") + '><summary class="stu-sb-h">' + esc(Lx("Word bank", "Banco de palabras") + inEn) + '</summary><ul class="stu-bank" lang="en">' + S.bank.en.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul></details>" : "");
    if (lv === "growing") return '<p class="stu-sb-h">' + esc(Lx("Hint", "Pista")) + '</p><p class="stu-hint">' + marked(pick(S.hint)) + "</p>";
    return "<p>" + esc(Lx("Make your own response. Help is here if you want it.", "Haz tu propia respuesta. Aquí tienes ayuda si la quieres.")) + '</p><details class="stu-inset"><summary>' + esc(Lx("Give me sentence starters", "Dame frases para empezar")) + "</summary>" + list(frames.en, frames.es) + "</details>";
  }
  function supportPanel(S, key, frames) {
    var lv = mem.level[key] || startLevel(), sid = "stu-sup-" + key;
    return '<section class="stu-support" data-stu-support="' + esc(key) + '" aria-labelledby="' + sid + '-h"><h3 class="stu-h3" id="' + sid + '-h">' + esc(Lx("Choose your support", "Elige tu apoyo")) + "</h3>" +
      '<p class="stu-small">' + esc(Lx("Choose the help you want. The goal and the task stay the same.", "Elige la ayuda que quieras. La meta y la tarea no cambian.")) + "</p>" +
      '<div class="stu-chips" role="radiogroup" aria-labelledby="' + sid + '-h">' + OPTS.map(function (o) { return '<button type="button" role="radio" aria-checked="' + (o[0] === lv) + '" data-stu-level="' + o[0] + '"' + (o[0] === lv ? "" : ' tabindex="-1"') + ">" + esc(o[1]()) + "</button>"; }).join("") + "</div>" +
      '<div class="stu-support-body" aria-live="polite">' + supportBody(S, lv, frames) + "</div></section>";
  }
  /* On your own (Dec 15): the card's recording reads the partner version (no new audio is authorized). The text alternative:
     the on-your-own steps as text, and what the recording says, as text, one tap away. */
  function soloHtml(P, c) {
    var said = c && c.prompt ? pick(c.prompt) : "";
    return '<div class="stu-solo" data-stu-solo><p class="stu-nrnote">' + esc(Lx("The Listen button reads the partner version of this card. Your on-your-own steps are here as text:", "El botón Escuchar lee la versión en pareja de esta tarjeta. Tus pasos por tu cuenta están aquí como texto:")) + '</p><ol class="stu-points">' + P.steps.map(function (x) { return "<li>" + marked(pick(x)) + "</li>"; }).join("") + "</ol>" +
      (said ? '<details class="stu-inset stu-said"><summary>' + esc(Lx("What the recording says (text)", "Lo que dice la grabación (texto)")) + "</summary><p>" + esc(said) + "</p></details>" : "") + "</div>";
  }
  function modeChooser(key, P, mins, c) {
    var m = mem.mode[key] || "partner";
    var b = function (k, h, sub, ico) { return '<button type="button" data-stu-mode="' + k + '" aria-pressed="' + (m === k) + '"><span class="stu-mode-ico" aria-hidden="true">' + ico + "</span><span><b>" + esc(h) + "</b><small>" + esc(sub) + "</small></span></button>"; };
    return (mins ? '<p class="stu-modehead">' + esc(Lx("Speaking practice · about " + mins + " minutes", "Práctica oral · unos " + mins + " minutos")) + "</p>" : "") + '<div class="stu-modes" role="group" aria-label="' + esc(Lx("Practice mode", "Modo de práctica")) + '">' + b("partner", Lx("With a partner", "En pareja"), Lx("When your teacher allows it", "Cuando tu docente lo permita"), "◎◎") +
      b("solo", Lx("On your own", "Por tu cuenta"), Lx("Same goal, independent practice", "Misma meta, práctica individual"), "◎") + "</div>" + (m === "solo" ? soloHtml(P, c) : "");
  }
  function reflectHtml(id) {
    var r = mem.rate[id] || {};
    return '<section class="stu-reflect" data-stu-reflect aria-labelledby="stu-ref-h"><h3 class="stu-h3" id="stu-ref-h">' + esc(Lx("Check yourself", "Revísate")) + "</h3>" +
      '<p class="stu-small">' + esc(Lx("For you only: not a grade, not saved.", "Solo para ti: no es una calificación y no se guarda.")) + "</p>" +
      criteria(id).map(function (t, i) { return '<div class="stu-crit"><p>' + esc(t) + '</p><div class="stu-rate" role="group" aria-label="' + esc(t) + '">' +
        '<button type="button" data-stu-rate="' + i + ':yes" aria-pressed="' + (r[i] === "yes") + '">' + esc(Lx("I can do this", "Puedo hacerlo")) + "</button>" +
        '<button type="button" data-stu-rate="' + i + ':more" aria-pressed="' + (r[i] === "more") + '">' + esc(Lx("Need more practice", "Necesito más práctica")) + "</button></div></div>"; }).join("") + "</section>";
  }
  function statusHtml(id) {
    var state = root.SLLearn.ccStatus(id).state;
    var done = state === "complete" || state === "honored";
    return '<section class="stu-status" data-stu-status><h3 class="stu-h3">'+esc(done ? Lx("Quick Check complete","Verificación rápida completada") : Lx("Finish the Quick Check","Termina la verificación rápida"))+'</h3><p>'+esc(done ?
      Lx("Submit your code and reflection in Canvas for full Practice credit. Missed questions do not lower your grade.", "Entrega tu código y tu reflexión en Canvas para recibir todo el crédito de práctica. Los errores no bajan tu calificación.") :
      Lx("Answer both questions and write a reflection to get your Canvas code. Any answer counts.", "Responde ambas preguntas y escribe una reflexión para obtener tu código de Canvas. Cualquier respuesta cuenta."))+'</p><p>'+esc(Lx("SkillScore 80 is a separate mastery goal.", "SkillScore 80 es una meta de dominio independiente."))+'</p></section>';
  }
  function decorate() {
    var el = doc.getElementById("lr-root"), les = el && el.querySelector(".lr-lesson[data-lr-lesson]"); if (!les) return;
    var id = les.getAttribute("data-lr-lesson");
    var head = les.querySelector(".lr-head");
    if (!enabled(id) || les.querySelector(".final79")) return;
    if (classic() && !noClassic(id) && id!=="u1-speaking-way") {
      if (head && !head.querySelector("[data-stu-switch]")) head.insertAdjacentHTML("beforeend", '<p class="stu-switch"><button type="button" class="linkbtn" data-stu-switch="studio">' + esc(Lx("Use the Learning Studio view", "Usar la vista de Estudio de aprendizaje")) + "</button></p>");
      return;
    }
    var idx = les.getAttribute("data-lr-index"), sig = id + "|" + idx + "|" + doc.documentElement.lang;
    foldSkill(les);
    if (les.getAttribute("data-stu-done") === sig) return;
    var L = LESSONS[id]; if (!L) { load(id); return; }
    busy = true;
    les.classList.add("stu-studio"); les.setAttribute("data-stu-done", sig);
    // the reader's step buttons become the lesson map: their own buttons and order, with each heading shown
    var prog = les.querySelector(".lr-progress");
    if (prog && !prog.closest(".stu-mapbox")) {
      // the reader's own progress nav (step buttons, count, bar) moves into a fold, unchanged; each button shows its heading
      var cnt = prog.querySelector(".lr-count"), box = doc.createElement("details");
      box.className = "stu-mapbox"; if (mem.mapOpen) box.open = true;
      box.innerHTML = '<summary><span class="stu-map-h">' + esc(Lx("Lesson map", "Mapa de la lección")) + '</span><span class="stu-map-count">' + esc(cnt ? cnt.textContent : "") + "</span></summary>";
      prog.parentNode.insertBefore(box, prog); box.appendChild(prog);
      box.addEventListener("toggle", function () { mem.mapOpen = box.open; });
      prog.classList.add("stu-map");
      [].forEach.call(prog.querySelectorAll(".lr-dot"), function (b, j) {
        if (id === "u1-keyword-rehearsal" && prog.querySelectorAll(".lr-dot").length === 8) {
          var cfg = CFG.lessons[id], step = cfg.order.cards[j], spec = cfg.interact[step];
          if (spec) b.setAttribute("aria-label", Lx("Step ", "Paso ") + (j+1) + ": " + pick([].concat(spec)[0].label));
        }
        var lab = (b.getAttribute("aria-label") || "").replace(/^[^:]*:\s*/, "");
        b.innerHTML = '<span class="stu-num" aria-hidden="true">' + (j + 1) + '</span><span class="stu-step-label" aria-hidden="true">' + esc(lab) + "</span>";
      });
    }
    if (!noClassic(id) && id!=="u1-speaking-way" && head && !head.querySelector("[data-stu-switch]")) head.insertAdjacentHTML("beforeend", '<p class="stu-switch"><button type="button" class="linkbtn" data-stu-switch="classic">' + esc(Lx("Classic view", "Vista clásica")) + "</button></p>");
    // Dec 16 (Steven Bennett): a studio lesson may show its course number and a subtitle (1.8 PVLEGS · The Bulldog Speaking Way);
    // the lesson file's title is unchanged (Classic view, lists and records keep it).
    var HD = CFG.lessons[id].heading, h1 = head && head.querySelector(".lr-title");
    if (HD && h1 && !h1.hasAttribute("data-stu-hd")) { h1.setAttribute("data-stu-hd", ""); h1.textContent = (HD.number ? HD.number + " " : "") + pick(HD.title); if (HD.subtitle) h1.insertAdjacentHTML("afterend", '<p class="stu-subtitle">' + esc(pick(HD.subtitle)) + "</p>"); }
    var stage = les.querySelector(".lr-stage"), art = stage && stage.querySelector("article.lr-card"), end = art && art.classList.contains("lr-end");
    if (stage && (!les.classList.contains("lesson79")||idx==="0") && !les.querySelector("[data-stu-goals]")) stage.insertAdjacentHTML("beforebegin", goalsPanel(L, id, idx === "0"));
    // Dec 21 PRIVATE visual candidate: with a lead picture, the optional conversation moves below the first card (same element, so it still fills and plays).
    var LD = CFG.lessons[id] && CFG.lessons[id].lead, cvs = ((LD && LD.convoBelow) || (root.SLBuild && root.SLBuild.preview && /^u1-/.test(id))) && idx === "0" ? les.querySelector("[data-cv-slot]") : null;
    if (cvs && stage && !cvs.hasAttribute("data-stu-below")) { cvs.setAttribute("data-stu-below", ""); stage.parentNode.insertBefore(cvs, stage.nextSibling); }
    if (art && !end && idx === "0" && !LD && root.SLBuild && root.SLBuild.preview) {
      var top77=les.querySelector('[data-stu-goals] .stu-tag'), fig77=art.querySelector('figure.lr-figure--hero.lr-figure--scene');
      if(top77 && fig77 && !fig77.querySelector('button,details')) top77.after(fig77);
    }
    if (art && !end) {
      if (idx === "0") [].forEach.call(art.querySelectorAll(".lr-eq, .lr-goals"), function (x) { x.hidden = true; x.setAttribute("data-stu-hid", ""); });
      var type = (/lr-type-([a-z]+)/.exec(art.className) || [])[1], h = art.querySelector("#lr-h");
      if (h && !art.querySelector(".stu-cardtag")) h.insertAdjacentHTML("beforebegin", '<p class="stu-tag stu-cardtag">' + esc(tagFor(type, art.classList.contains("is-hook") || art.classList.contains("has-hero") && idx !== "0" && type === "concept")) + "</p>");
      var X = CFG.lessons[id], cidx = art.getAttribute("data-lr-card") || (art.querySelector("[data-lr-card]") || { getAttribute: function () { return null; } }).getAttribute("data-lr-card");
      if (X.terms && cidx && X.terms.cards.indexOf(cidx) >= 0) termsInContext(art, L, X.terms);
      if (X.explore && cidx && X.explore[cidx] && !art.querySelector("[data-stu-explore]")) {
        var fig = art.querySelector("figure.lr-figure"), cont = art.querySelector(".lr-content"), html = exploreHtml(L, id + ":" + cidx, X.explore[cidx]);
        if (fig) fig.insertAdjacentHTML("afterend", html); else if (cont) cont.insertAdjacentHTML("afterbegin", html);
      }
      // Dec 15 (Communication Barriers pilot): stage labels and the lesson's interactive components (js/studio-kit.js)
      var K = root.SLStudioKit, kcid = type === "practice" ? practiceId(L, art) : cidx;
      if (id === "u1-keyword-rehearsal" && X.interact[kcid] && les.querySelectorAll(".lr-dot").length === 8) {
        var box = art.querySelector(".lr-content"), diagram = art.querySelector("figure.lr-figure");
        if (box && !box.querySelector(".stk")) {
          box.textContent = "";
          if (diagram && kcid === "c03") box.appendChild(diagram);
          else if (diagram) diagram.remove();
        }
        if (h) {
          var label = pick([].concat(X.interact[kcid])[0].label);
          h.textContent = label;
          var duplicate = box && box.querySelector(".stk-h");
          if (duplicate && duplicate.textContent.trim() === label) duplicate.hidden = true;
          if (kcid === "c05" && art.querySelector(".stu-cardtag")) art.querySelector(".stu-cardtag").textContent = Lx("Practice","Práctica");
        }
      }
      if (K && X.stages && kcid) K.stage(art, X.stages, kcid);
      if (K && X.interact && kcid && X.interact[kcid]) K.mount(art, L, id, kcid, X.interact[kcid]);
      if (type === "practice") {
        var cid = practiceId(L, art), S = (CFG.lessons[id].supports || {})[cid], P = (CFG.lessons[id].practice || {})[cid], key = id + ":" + cid;
        var c = (L.cards || []).filter(function (x) { return x.id === cid; })[0];
        var frames = framesOf(c);
        var content = art.querySelector(".lr-content");
        if (content && P && !art.querySelector(".stu-modes")) {
          // the mode choice replaces the card's own kicker ("Speaking practice · With a partner · about 2 minutes")
          [].forEach.call(content.querySelectorAll(".lr-practicekick"), function (x) { x.hidden = true; x.setAttribute("data-stu-hid", ""); });
          var partnerPrompt = content.querySelector(".lr-practice-prompt");
          if (partnerPrompt && P.partner) partnerPrompt.textContent = pick(P.partner);
          content.insertAdjacentHTML("afterbegin", modeChooser(key, P, c && c.minutes, c)); syncMode(art, key);
        }
        if (content && S && !art.querySelector("[data-stu-support]")) {
          // the support panel takes the place of the card's own starters block; the solo note is covered by the mode choice
          var mll = content.querySelector(".lr-mll"), anchor = mll || content.querySelector(".lr-practice-prompt");
          if (anchor) anchor.insertAdjacentHTML("afterend", supportPanel(S, key, frames)); else content.insertAdjacentHTML("beforeend", supportPanel(S, key, frames));
          [].forEach.call(content.querySelectorAll(".lr-mll, .lw-solo"), function (x) { x.hidden = true; x.setAttribute("data-stu-hid", ""); });
        }
      }
    }
    if (art && end && !art.querySelector("[data-stu-reflect]")) {
      // wrap-up order (CSS order, no nodes moved): status, Quick Check code, SkillScore, check yourself, up next, optional extras
      art.classList.add("stu-end");
      var h2 = art.querySelector("#lr-h"); if (h2) h2.insertAdjacentHTML("afterend", statusHtml(id) + reflectHtml(id));
      [].forEach.call(art.querySelectorAll(".sk-done"), function (x) { x.hidden = true; x.setAttribute("data-stu-hid", ""); });
    }
    busy = false;
  }
  /* wrap-up (Dec 15): the SkillScore section keeps its badge, button and progress; its level ladder and the long explanation
     fold under "How SkillScore works" (same nodes and words, moved into a fold; re-run whenever the section redraws) */
  function foldSkill(les) {
    var sk = les.querySelector(".stu-end section.sk"); if (!sk) return;
    var lad = sk.querySelector(":scope > .sk-ladder"); if (!lad) return;
    busy = true;
    var box = doc.createElement("details"); box.className = "stu-skmore";
    box.innerHTML = "<summary>" + esc(Lx("How SkillScore works", "Cómo funciona SkillScore")) + "</summary>";
    var nxt = lad.nextElementSibling; sk.insertBefore(box, lad); box.appendChild(lad);
    if (nxt && nxt.tagName === "P" && !nxt.classList.contains("sk-acts") && !nxt.querySelector("button, a")) box.appendChild(nxt);
    busy = false;
  }
  /* ---- vocabulary in context (Dec 15): the card's own bold terms open the lesson's own definitions ---- */
  function vocabOf(L) { var m = {}; (L.vocabulary || []).forEach(function (v) { m[v.id] = v; }); return m; }
  function termId(L, T, txt) {
    var t = String(txt || "").trim().toLowerCase().replace(/[.,;:!?“”"']/g, ""), V = L.vocabulary || [];
    for (var i = 0; i < V.length; i++) {
      var v = V[i], forms = [v.term.en, v.term.es].concat((T.forms && T.forms[v.id]) || []).map(function (x) { return String(x || "").toLowerCase(); });
      if (forms.indexOf(t) >= 0) return v.id;
    }
    return null;
  }
  function termsInContext(art, L, T) {
    if (art.querySelector(".stu-term")) return;   // once per card draw
    var V = vocabOf(L), seen = {};
    [].forEach.call(art.querySelectorAll(".lr-content strong, .lr-content b, .lr-body strong"), function (b) {
      if (b.closest(".stu-term, .d1-act, .lr-check, .d1-q, button, .stu-explore, .stu-def, .stu-objectives, .stu-compact, .stu-support, .stu-solo, .stu-modes")) return;
      var vid = termId(L, T, b.textContent); if (!vid || seen[vid]) return; seen[vid] = 1;   // first use of each term on the card
      var v = V[vid], did = "stu-def-" + vid;
      var btn = doc.createElement("button"); btn.type = "button"; btn.className = "stu-term"; btn.setAttribute("data-stu-term", vid); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", did);
      b.parentNode.insertBefore(btn, b); btn.appendChild(b);
      var def = doc.createElement("span"); def.className = "stu-def"; def.id = did; def.hidden = true; def.setAttribute("role", "note");
      def.innerHTML = '<b lang="' + (es() ? "es" : "en") + '">' + esc(pick(v.term)) + "</b>: " + esc(pick(v.def)) + (es() ? ' <span class="stu-mean" lang="en">(' + esc(v.term.en) + ")</span>" : "");
      btn.parentNode.insertBefore(def, btn.nextSibling);
    });
  }
  /* ---- interactive models (Dec 15): the lesson's own definitions, one part at a time; the original diagram is unchanged ---- */
  function exploreHtml(L, key, E) {
    var V = vocabOf(L), parts = E.parts.filter(function (k) { return V[k]; }), cur = mem.part[key] || parts[0], i = parts.indexOf(cur), v = V[cur];
    var trace = E.kind === "trace";
    var head = trace ? Lx("Trace the message", "Sigue el mensaje") : Lx("Explore the model", "Explora el modelo");
    var sub = trace ? Lx("Step through the linear model, one part at a time.", "Recorre el modelo lineal, una parte a la vez.") : Lx("Choose a part of the exchange to see what it does.", "Elige una parte del intercambio para ver qué hace.");
    var chips = '<ol class="stu-xparts' + (trace ? " is-trace" : "") + '" role="list">' + parts.map(function (k, j) {
      return '<li><button type="button" data-stu-part="' + k + '" aria-pressed="' + (k === cur) + '"' + (trace && j > 0 ? ' data-step="' + (j + 1) + '"' : "") + ">" + esc(pick(V[k].term)) + "</button></li>"; }).join("") + "</ol>";
    var nav = trace ? '<p class="stu-xnav"><button type="button" class="btn" data-stu-xstep="-1"' + (i <= 0 ? " disabled" : "") + ">← " + esc(Lx("Back", "Atrás")) + '</button> <span class="stu-small">' + esc(Lx("Step " + (i + 1) + " of " + parts.length, "Paso " + (i + 1) + " de " + parts.length)) + '</span> <button type="button" class="btn" data-stu-xstep="1"' + (i >= parts.length - 1 ? " disabled" : "") + ">" + esc(Lx("Next", "Siguiente")) + " →</button></p>" : "";
    return '<section class="stu-explore" data-stu-explore="' + esc(key) + '" aria-labelledby="stu-x-' + esc(key.replace(/[^a-z0-9]/gi, "-")) + '"><h3 class="stu-h3" id="stu-x-' + esc(key.replace(/[^a-z0-9]/gi, "-")) + '">' + esc(head) + '</h3><p class="stu-small">' + esc(sub) + "</p>" + chips +
      '<div class="stu-xout" aria-live="polite"><p><b>' + esc(pick(v.term)) + "</b>: " + esc(pick(v.def)) + "</p></div>" + nav + "</section>";
  }
  function framesOf(c) { return c && c.frames ? { en: c.frames.en || [], es: c.frames.es || [] } : { en: [], es: [] }; }
  function practiceId(L, art) {
    var hid = art.querySelector("#lr-h"), txt = hid ? hid.textContent.trim() : "";
    var c = (L.cards || []).filter(function (x) { return x.type === "practice" && (x.heading.en === txt || x.heading.es === txt); })[0];
    return c ? c.id : null;
  }
  function syncMode(art, key) {
    var solo = (mem.mode[key] || "partner") === "solo";
    [].forEach.call(art.querySelectorAll(".lr-practice-prompt"), function (p) { p.hidden = solo; });
    // the card's "How did you answer?" keeps only the answer that matches the chosen mode (it is still the card's own button)
    art.classList.toggle("stu-mode-solo", solo); art.classList.toggle("stu-mode-partner", !solo);
  }
  function load(id) {
    if (LESSONS[id] === null || !root.SLLearn || !root.SLLearn.lesson) return;
    LESSONS[id] = null;
    root.SLLearn.lesson(id).then(function (L) { if (L) { LESSONS[id] = L; decorate(); } });
  }
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-stu-switch],[data-stu-level],[data-stu-mode],[data-stu-rate],[data-stu-term],[data-stu-part],[data-stu-xstep]"); if (!t) return;
    var les = t.closest(".lr-lesson"), id = les && les.getAttribute("data-lr-lesson");
    if (t.hasAttribute("data-stu-term")) {
      var d = doc.getElementById(t.getAttribute("aria-controls")), open = t.getAttribute("aria-expanded") !== "true";
      t.setAttribute("aria-expanded", String(open)); if (d) d.hidden = !open; return;
    }
    if (t.hasAttribute("data-stu-part") || t.hasAttribute("data-stu-xstep")) {
      var sec = t.closest("[data-stu-explore]"), xk = sec.getAttribute("data-stu-explore"), xc = xk.split(":")[1], XE = CFG.lessons[id].explore[xc];
      var V2 = vocabOf(LESSONS[id]), pl = XE.parts.filter(function (k) { return V2[k]; });
      if (t.hasAttribute("data-stu-part")) mem.part[xk] = t.getAttribute("data-stu-part");
      else { var ci = pl.indexOf(mem.part[xk] || pl[0]) + Number(t.getAttribute("data-stu-xstep")); mem.part[xk] = pl[Math.max(0, Math.min(pl.length - 1, ci))]; }
      sec.outerHTML = exploreHtml(LESSONS[id], xk, XE);
      var nf = doc.querySelector('[data-stu-explore="' + xk + '"] ' + (t.hasAttribute("data-stu-part") ? '[data-stu-part="' + mem.part[xk] + '"]' : '[data-stu-xstep="' + t.getAttribute("data-stu-xstep") + '"]:not([disabled])'));
      (nf || doc.querySelector('[data-stu-explore="' + xk + '"] [data-stu-part="' + mem.part[xk] + '"]')).focus();
      return;
    }
    if (t.hasAttribute("data-stu-switch")) { setClassic(t.getAttribute("data-stu-switch") === "classic"); redrawHere(); return; }
    if (t.hasAttribute("data-stu-level")) {
      var box = t.closest("[data-stu-support]"), key = box.getAttribute("data-stu-support"), lv = t.getAttribute("data-stu-level"); mem.level[key] = lv;
      var cid = key.split(":")[1], S = CFG.lessons[id].supports[cid], c = (LESSONS[id].cards || []).filter(function (x) { return x.id === cid; })[0];
      var frames = framesOf(c);
      box.outerHTML = supportPanel(S, key, frames);
      var nb = les.querySelector('[data-stu-support="' + key + '"] [data-stu-level="' + lv + '"]'); if (nb) nb.focus();
      return;
    }
    if (t.hasAttribute("data-stu-mode")) {
      var art = t.closest("article"), cid2 = practiceId(LESSONS[id], art), key2 = id + ":" + cid2, P = CFG.lessons[id].practice[cid2];
      mem.mode[key2] = t.getAttribute("data-stu-mode");
      var wrap = art.querySelector(".stu-modes"), old = art.querySelector("[data-stu-solo]"), mh = art.querySelector(".stu-modehead"); if (old) old.remove(); if (mh) mh.remove();
      var c2 = (LESSONS[id].cards || []).filter(function (x) { return x.id === cid2; })[0];
      wrap.outerHTML = modeChooser(key2, P, c2 && c2.minutes, c2); syncMode(art, key2);
      var nb2 = art.querySelector('[data-stu-mode="' + mem.mode[key2] + '"]'); if (nb2) nb2.focus();
      return;
    }
    if (t.hasAttribute("data-stu-rate")) {
      var p = t.getAttribute("data-stu-rate").split(":"); (mem.rate[id] = mem.rate[id] || {})[p[0]] = p[1];
      [].forEach.call(t.parentNode.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b === t)); });
    }
  });
  // arrow keys move between the four support options (radio-group pattern)
  doc.addEventListener("keydown", function (e) {
    var t = e.target; if (!t.hasAttribute || !t.hasAttribute("data-stu-level") || ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].indexOf(e.key) < 0) return;
    var all = [].slice.call(t.parentNode.querySelectorAll("[data-stu-level]")), i = all.indexOf(t), n = all[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length];
    e.preventDefault(); n.click();
  });
  function watch() {
    var mo = new MutationObserver(function () { if (!busy) decorate(); });
    mo.observe(doc.body, { childList: true, subtree: true });
    new MutationObserver(function () { var les = doc.querySelector(".lr-lesson.stu-studio"); if (les) les.removeAttribute("data-stu-done"); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
    decorate();
  }
  fetch("data/studio.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { CFG = j && j.lessons ? j : { lessons: {} };
      var les = doc.querySelector("#lr-root .lr-lesson[data-lr-lesson]"), lid = les && les.getAttribute("data-lr-lesson");
      if (lid && enabled(lid) && CFG.lessons[lid].order && !classic()) redrawHere();   // the order arrived after the first draw
      if (doc.body) watch(); else doc.addEventListener("DOMContentLoaded", watch); }).catch(function () { CFG = { lessons: {} }; });
  /** Dec 17 (Steven Bennett, approval 4): a studio lesson may withhold a card's own Listen recording when the studio shows
      approved text the recording doesn't match (data/studio.json lessons[id].holdCardAudio {cid: reason}). The recording
      file is kept; Classic view is unchanged. */
  function audioHeld(id, cid) { var L = CFG && CFG.lessons && CFG.lessons[id]; return !!(L && L.on && L.holdCardAudio && L.holdCardAudio[cid] && !classic()); }
  root.SLStudio = { enabled: enabled, classic: classic, order: order, audioHeld: audioHeld };
})(typeof window !== "undefined" ? window : this);
