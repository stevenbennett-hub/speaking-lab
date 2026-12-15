/* The Speaking Lab: one-lesson SIOP pilot (Dec 14, 2026; Mr. Bennett, PRIVATE review, not for release).
   Module 1, "Same Person, Different Settings", for the "I am learning English" path. Same speech goal as the regular
   card (c21); only the amount of language support changes, using the four existing support levels (guided, supported,
   growing, independent). Route: #/siop/u1-settings. Entry: the regular c21 card shows a link on the learning-English
   path (js/beta.js), and the direct link works for review.
   - Six steps: goals → picture and situation → two models → one Quick Check → your own request → wrap-up.
   - The Quick Check is ungraded and page memory only: try first, then the explanation; retry freely; Continue never waits.
   - Nothing is tracked, scored, sent or recorded. The only thing kept is the step number (this browser), so a student
     who leaves comes back to the same step. SkillScore, the regular lesson, narration and saved progress are untouched.
   - No audio: the new models have no matching approved recording (gap listed in the pilot notes).
   - The SIOP checklist is for the teacher and appears only in teacher view (never on a student screen).
   All wording is Claude's draft for Mr. Bennett's review; Spanish awaits fluent review. */
(function (root) {
  "use strict";
  var doc = root.document, KEY = "slpreview:siop-u1-settings", N = 6;
  var IMG = { src: "media/learn/u1-classroom-orientation/u1-c16-same-person-different-settings.webp", w: 1672, h: 941,
    alt: ["In three scenes, Maya chats with Jordan, raises her hand in class, and speaks to an interviewer across a desk.", "En tres escenas, Maya conversa con Jordan, levanta la mano en clase y habla con una persona que la entrevista al otro lado de un escritorio."],
    credit: ["AI-generated illustrations for The Speaking Lab; fictional students and classroom.", "Ilustraciones generadas con IA para The Speaking Lab; estudiantes y salón ficticios."] };   // the approved c21 scene (data/learn/art)
  var T = {
    kick: ["Module 1 · Language-support lesson (pilot)", "Módulo 1 · Lección con apoyo de idioma (piloto)"],
    title: ["Same Person, Different Settings", "La misma persona en distintas situaciones"],
    stepOf: ["Step {n} of {t}", "Paso {n} de {t}"], back: ["← Back", "← Atrás"], next: ["Continue →", "Continuar →"], done: ["Back to the lesson", "Volver a la lección"],
    pilotNote: ["Pilot for review. Same goal as the regular lesson, with language support.", "Piloto para revisión. La misma meta que la lección regular, con apoyo de idioma."],
    // 1. goals
    goalsH: ["Today's goals", "Las metas de hoy"],
    lobj: ["Learning objective", "Objetivo de aprendizaje"], lobjT: ["I can choose a request that fits the person and situation.", "Puedo elegir una petición adecuada para la persona y la situación."],
    langobj: ["Language objective", "Objetivo de lenguaje"], langobjT: ["I can make a respectful request in English and give a reason.", "Puedo hacer una petición respetuosa en inglés y dar una razón."],
    succ: ["Success criteria", "Criterios de éxito"], succT: ["My listener can tell what I'm asking for and why.", "Quien me escucha sabe qué estoy pidiendo y por qué."],
    goalsDir: ["Read the goals. You will look at a picture, compare two requests, check your thinking, then make your own request.", "Lee las metas. Vas a mirar una imagen, comparar dos peticiones, revisar lo que piensas y después hacer tu propia petición."],
    // 2. picture
    sitH: ["What happened?", "¿Qué pasó?"],
    sit: ["Maya missed the directions. She needs to ask a friend, and then her teacher, what to do.", "Maya no escuchó las instrucciones. Necesita preguntarle a una amiga o un amigo, y después a su maestro, qué tiene que hacer."],
    sitQ: ["What changes between the two requests?", "¿Qué cambia entre las dos peticiones?"],
    plan: ["Think or plan in any language. You will speak in English.", "Piensa o planea en cualquier idioma. Vas a hablar en inglés."],
    // 3. models
    modH: ["Two ways to ask", "Dos maneras de pedir"],
    toFriend: ["To a friend", "A un amigo o una amiga"], toTeacher: ["To the teacher", "Al maestro o la maestra"],
    mFriend: "“Wait, what are we supposed to do? I missed it.”", mTeacher: "“Could you repeat the first step, please? I missed the directions.”",
    mFriendEs: "«Espera, ¿qué tenemos que hacer? No lo escuché.»", mTeacherEs: "«¿Podría repetir el primer paso, por favor? No escuché las instrucciones.»",
    meaning: ["Spanish meaning (optional)", "Significado en español (opcional)"],
    notice: ["Notice: the teacher request is polite (“please”), says exactly what Maya needs (“the first step”) and gives a reason (“I missed the directions”).", "Fíjate: la petición al maestro es cortés («please»), dice exactamente lo que Maya necesita («the first step») y da una razón («I missed the directions»)."],
    noAudio: ["No recording yet for these models: read them aloud with a partner or on your own.", "Todavía no hay grabación de estos modelos: léelos en voz alta con un compañero o por tu cuenta."],
    // 4. quick check
    qcH: ["Quick Check", "Comprobación rápida"],
    qcQ: ["Which request tells the teacher what Maya needs and why?", "¿Qué petición le dice al maestro qué necesita Maya y por qué?"],
    qa: "“Huh? What do we do?”", qb: "“Could you repeat the first step, please? I missed the directions.”", qc: "“Can you help me?”",
    check: ["Check", "Revisar"], again: ["Try again any time. This is practice; it is not graded.", "Vuelve a intentarlo cuando quieras. Es práctica; no se califica."],
    rightV: ["That one works.", "Esa funciona."], notV: ["Not quite. Look again:", "Todavía no. Vuelve a mirar:"],
    qcWhy: ["“Could you repeat the first step, please? I missed the directions.” names what Maya needs (the first step) and why (she missed the directions). “Can you help me?” is polite, but the teacher doesn't know what she needs. “Huh? What do we do?” fits a friend better.", "«Could you repeat the first step, please? I missed the directions.» dice qué necesita Maya (el primer paso) y por qué (no escuchó las instrucciones). «Can you help me?» es cortés, pero el maestro no sabe qué necesita. «Huh? What do we do?» es más adecuado con un amigo."],
    qcHint: ["Choose one to see the explanation. You can go on at any time.", "Elige una para ver la explicación. Puedes continuar en cualquier momento."],
    // 5. your turn
    turnH: ["Your turn", "Tu turno"],
    newSit: ["New situation: You were absent and need a copy of the assignment.", "Nueva situación: Faltaste a clase y necesitas una copia de la tarea."],
    steps: [["Ask your partner as if they were your teacher. Say your request in English, with a reason.", "Pídeselo a tu compañero como si fuera tu maestro. Di tu petición en inglés, con una razón."],
      ["Your partner says what they heard: what you asked for, and why.", "Tu compañero dice lo que escuchó: qué pediste y por qué."],
      ["Switch roles.", "Cambien de papel."]],
    alt: ["No partner right now? Say it aloud on your own, or write it in your notebook.", "¿No tienes compañero ahora? Dilo en voz alta por tu cuenta o escríbelo en tu cuaderno."],
    lookFor: ["What counts: a clear request and a reason. Perfect grammar and accent don't matter here.", "Lo que cuenta: una petición clara y una razón. La gramática perfecta y el acento no importan aquí."],
    supH: ["Your support", "Tu apoyo"],
    full: ["Model you can use", "Modelo que puedes usar"], fullT: "“Could I please have a copy of the assignment? I was absent yesterday.”", fullEs: "«¿Me podría dar una copia de la tarea, por favor? Falté ayer.»",
    frame: ["Sentence frame", "Marco de oración"], frameT: "“Could I please have ___? I ___.”",
    bank: ["Word bank", "Banco de palabras"], bankW: ["a copy", "the assignment", "was absent", "yesterday", "please", "missed class"],
    cue: ["Cue", "Pista"], cueT: "Request + please + reason (absent).",
    indep: ["Make your own request. Help is here if you want it.", "Haz tu propia petición. Aquí tienes ayuda si la quieres."], help: ["Show a sentence frame", "Mostrar un marco de oración"],
    // 6. wrap
    wrapH: ["Check yourself", "Revísate"],
    wrapQ: ["Could your listener tell what you asked for and why?", "¿Quien te escuchó supo qué pediste y por qué?"],
    wrapYes: ["Yes, both", "Sí, las dos cosas"], wrapPart: ["Only one of them", "Solo una"], wrapNot: ["Not yet", "Todavía no"],
    wrapFb: ["Nothing is saved or graded. If one part was missing, try once more: request first, then a reason.", "No se guarda ni se califica nada. Si faltó una parte, inténtalo otra vez: primero la petición y luego la razón."],
    teachH: ["Teacher notes: SIOP checklist (teacher view only)", "Notas para el maestro: lista SIOP (solo vista del maestro)"]
  };
  var SIOP = [["Content and language objectives posted and reviewed with students (step 1).", "Objetivos de contenido y de lenguaje publicados y revisados con los estudiantes (paso 1)."],
    ["Background built with a picture and a familiar situation (step 2).", "Conocimientos previos activados con una imagen y una situación conocida (paso 2)."],
    ["Comprehensible input: two contrasting English models, optional Spanish meaning, key words highlighted (step 3).", "Información comprensible: dos modelos en inglés que contrastan, significado opcional en español y palabras clave resaltadas (paso 3)."],
    ["Strategies: plan in any language; frames, word bank or cue by support level (step 5).", "Estrategias: planear en cualquier idioma; marcos, banco de palabras o pista según el nivel de apoyo (paso 5)."],
    ["Interaction: partner request, partner restates request and reason, switch roles (step 5).", "Interacción: petición en pareja, el compañero repite la petición y la razón, cambian de papel (paso 5)."],
    ["Practice and application: new situation, same goal (step 5).", "Práctica y aplicación: situación nueva, la misma meta (paso 5)."],
    ["Lesson delivery: one speech goal, pacing by steps, ungraded check (step 4).", "Desarrollo de la lección: una meta oral, ritmo por pasos, comprobación sin calificación (paso 4)."],
    ["Review and assessment: self-check against the success criterion; listen for a request and a reason, not grammar or accent (step 6).", "Repaso y evaluación: autoevaluación con el criterio de éxito; escuchar una petición y una razón, no la gramática ni el acento (paso 6)."]];
  var M = { sel: null, wrap: null, help: false };   // page memory only
  function X() { return root.SL2; }
  function es() { return root.SL && root.SL.isEs ? root.SL.isEs() : (doc.documentElement.lang || "en").slice(0, 2) === "es"; }
  function t(k) { var v = T[k]; return Array.isArray(v) ? v[es() ? 1 : 0] : v; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function getStep() { try { var n = Number(root.localStorage.getItem(KEY)); return n >= 1 && n <= N ? n : 1; } catch (e) { return 1; } }
  function setStep(n) { try { root.localStorage.setItem(KEY, String(n)); } catch (e) {} }
  /* Proposed correction (Claude, Dec 14; for Mr. Bennett's review): a step counts as worked through only when the student
     leaves it with Continue (or, for the Quick Check, makes at least one try). Jumping ahead with the tracker no longer marks
     the skipped steps done, and Reflect says "all six" only when that is true. Students can still go anywhere. Stored only in
     this browser, beside the step number, in the same "slpreview:" namespace: no scores, no tracking, nothing sent. */
  var DONE_KEY = KEY + ":done";
  function doneSet() { try { return (root.localStorage.getItem(DONE_KEY) || "").split(",").filter(function (x) { return /^[1-6]$/.test(x); }).map(Number); } catch (e) { return []; } }
  function markDone(n) { var d = doneSet(); if (d.indexOf(n) < 0) { d.push(n); d.sort(); try { root.localStorage.setItem(DONE_KEY, d.join(",")); } catch (e) {} } }
  function level() { var x = X(); return x && x.supportLevel ? x.supportLevel() : "guided"; }
  function meaningOpen() { return level() === "guided"; }
  /* ---------- Dec 14 visual refresh (Mr. Bennett's approved mockup; private review). Same steps, content, rules and storage;
     only the presentation changes. Reusable pieces: the step tracker, the three objective cards, scene cards with HTML
     speech bubbles, the Notice panel, choice cards and the Stand & Share practice card (all .spv-*; pilot only for now). */
  var TV = {
    trackL: ["Lesson steps", "Pasos de la lección"],
    names: [["Goals", "Metas"], ["Explore", "Explora"], ["Model", "Modelo"], ["Quick Check", "Comprobación"], ["Practice", "Practica"], ["Reflect", "Reflexiona"]],
    stepName: ["Step {n} of {t}: {s}", "Paso {n} de {t}: {s}"], done: ["done", "hecho"], current: ["current step", "paso actual"],
    supL: ["Language support", "Apoyo de idioma"], supNote: ["Same goals and the same task at every level. Change it anytime.", "Las mismas metas y la misma tarea en cada nivel. Cámbialo cuando quieras."],
    supNames: { guided: ["Understanding Together", "Comprendiendo juntos"], supported: ["Building Connections", "Creando conexiones"], growing: ["Growing Independence", "Creciendo en independencia"], independent: ["Independent Application", "Aplicación independiente"] },
    goalsSub: ["Today's goals", "Las metas de hoy"],
    lookH: ["Look closely", "Observa con atención"], look1: ["Who is Maya talking to in each picture?", "¿Con quién habla Maya en cada imagen?"], look2: ["How might her words change for each person?", "¿Cómo podrían cambiar sus palabras con cada persona?"],
    vocabH: ["Words to use", "Palabras para usar"],
    vocab: [["request", "petición", "asking for something you need", "pedir algo que necesitas"], ["reason", "razón", "why you are asking", "por qué lo pides"], ["polite", "cortés", "kind and respectful words, like “please”", "palabras amables y respetuosas, como «please»"], ["setting", "situación", "who you are talking to, and where", "con quién hablas y dónde"]],
    saysTo: ["{a} says to {b}:", "{a} le dice a {b}:"], teacher: ["the teacher", "el maestro"], teacherL: ["Teacher", "Maestro"],
    noticeH: ["Notice", "Fíjate"], nPolite: ["polite language", "lenguaje cortés"], nSpecific: ["specific request", "petición específica"], nReason: ["a reason", "una razón"],
    shareKick: ["Stand & Share · one partner", "Levántate y comparte · una pareja"], sitKick: ["New situation", "Nueva situación"],
    altH: ["Or on your own", "O por tu cuenta"], countsH: ["What counts", "Lo que cuenta"],
    celebrate: ["You finished all six steps of this lesson.", "Terminaste los seis pasos de esta lección."],
    partDone: ["You've worked through {n} of the six steps.", "Has trabajado {n} de los seis pasos."], goBack: ["Steps you haven't done yet:", "Pasos que todavía no has hecho:"], notYet: ["not done yet", "todavía no"],
    keepGoing: { wrapYes: ["Keep it up: next time, try the request with a little less support.", "Sigue así: la próxima vez, intenta la petición con un poco menos de apoyo."],
      wrapPart: ["Good start. Try once more: say the request first, then the reason.", "Buen comienzo. Inténtalo otra vez: primero di la petición y luego la razón."],
      wrapNot: ["That's okay. Look at the model again, then try the request with a partner.", "Está bien. Vuelve a mirar el modelo y luego intenta la petición con un compañero."] },
    selfH: ["How did it go?", "¿Cómo te fue?"]
  };
  function v(k) { var x = TV[k]; return Array.isArray(x) ? x[es() ? 1 : 0] : x; }
  var IC = {   // decorative icons (aria-hidden); every card also says what it is in words
    target: '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="22" cy="26" r="17"/><circle cx="22" cy="26" r="10"/><circle cx="22" cy="26" r="3" fill="currentColor"/><path d="M22 26 40 8M33 8h7v7"/></svg>',
    bubbles: '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M5 8h24a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H15l-7 6v-6H5a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z"/><path d="M37 18h6a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-2v6l-7-6H24a4 4 0 0 1-4-4v-2"/></svg>',
    check: '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="20"/><path d="m15 24 6 6 12-13"/></svg>',
    eyes: '<svg viewBox="0 0 48 32" width="34" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="20" r="9"/><circle cx="36" cy="20" r="9"/><path d="M21 18h6M6 12 10 4h6M42 12l-4-8h-6"/></svg>',
    people: '<svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="5" cy="5" r="2.5" fill="currentColor"/><circle cx="11" cy="5" r="2.5" fill="currentColor"/><path fill="currentColor" d="M0 14c0-3 2.2-5 5-5s5 2 5 5zm8.5 0c0-1.6-.5-3-1.4-4 .9-.6 2.2-1 3.9-1 2.8 0 5 2 5 5z"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false" fill="currentColor"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    retry: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>',
    teacher: '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="32" fill="var(--spv-soft)"/><circle cx="32" cy="25" r="11" fill="var(--spv-violet)"/><path d="M12 56c2-12 10-18 20-18s18 6 20 18" fill="var(--spv-violet)"/></svg>'
  };
  var PORTRAIT = function (n) { return "media/conversations/portraits/" + n + ".webp"; };   // the approved portraits
  function enLine(s) { return '<p class="sp-model" lang="en">' + esc(s) + "</p>"; }
  function objCard(kind, k, tk) {
    var ic = kind === "learn" ? IC.target : kind === "lang" ? IC.bubbles : IC.check;
    return '<div class="spv-obj spv-obj--' + kind + '"><span class="spv-obj-ic">' + ic + '</span><div class="spv-obj-tx"><h3 class="spv-obj-k">' + esc(t(k)) + '</h3><p lang="' + (es() ? "es" : "en") + '">' + esc(t(tk)) + "</p></div></div>";
  }
  function head(title, sub, portrait) {   // a lavender section header; the Goals header carries Maya's portrait
    return '<div class="spv-head' + (portrait ? " spv-head--hero" : "") + '">' + (portrait ? '<img class="spv-hero-img" src="' + "media/siop-visual/goals-crop.webp" + '" alt="" width="850" height="850" decoding="async">' : "") +
      '<div><' + (portrait ? 'h1' : 'h2') + ' class="spv-h" tabindex="-1" data-sp-h>' + esc(title) + '</' + (portrait ? 'h1' : 'h2') + '>' + (sub ? '<p class="spv-sub">' + esc(sub) + "</p>" : "") + '</div><svg class="spv-spark" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M8 30 15 23M20 22l2-12M26 26l9-6"/></svg></div>';
  }
  function step1() {
    return head(t("title"), v("goalsSub"), true) + '<div class="spv-objs">' + objCard("learn", "lobj", "lobjT") + objCard("lang", "langobj", "langobjT") + objCard("success", "succ", "succT") + "</div>" +
      '<p class="spv-dir">' + esc(t("goalsDir")) + "</p>";
  }
  function figure() {
    var e = es() ? 1 : 0;
    return '<figure class="spv-art"><img src="' + IMG.src + '" alt="' + esc(IMG.alt[e]) + '" width="' + IMG.w + '" height="' + IMG.h + '" decoding="async"><figcaption><details class="art-credit"><summary>' + (e ? "Crédito de la imagen" : "Image credit") + "</summary><p>" + esc(IMG.credit[e]) + "</p></details></figcaption></figure>";
  }
  function step2() {
    var e = es() ? 1 : 0;
    return head(t("sitH")) + figure() + '<p class="spv-lead">' + esc(t("sit")) + "</p>" +
      '<section class="spv-look" aria-labelledby="spv-look-h"><h3 id="spv-look-h">' + IC.eyes + " " + esc(v("lookH")) + '</h3><ol><li>' + esc(v("look1")) + "</li><li>" + esc(v("look2")) + '</li><li class="spv-look-main"><b>' + esc(t("sitQ")) + "</b></li></ol></section>" +
      '<section class="spv-vocab" aria-labelledby="spv-vocab-h"><h3 id="spv-vocab-h">' + esc(v("vocabH")) + '</h3><ul>' + TV.vocab.map(function (w) { return '<li><b lang="en">' + esc(w[0]) + "</b>" + (e ? ' <span lang="es">(' + esc(w[1]) + ")</span>" : "") + '<span class="spv-vocab-d">' + esc(w[e ? 3 : 2]) + "</span></li>"; }).join("") + "</ul></section>" +
      '<p class="spv-plan">' + esc(t("plan")) + "</p>";
  }
  function bubbleScene(kind, tag, listener, listenerName, enHtml, esT) {
    var who = v("saysTo").replace("{a}", "Maya").replace("{b}", listenerName);
    var alt = kind === "friend" ? (es() ? "Maya conversa con Jordan en la escuela." : "Maya talks with Jordan at school.") : (es() ? "Maya habla con su maestro, que la escucha con atención." : "Maya talks with her teacher, who listens attentively.");
    return '<figure class="spv-scene spv-scene--' + kind + '" aria-labelledby="spv-tag-' + kind + '"><div class="spv-scene-row"><img class="spv-scene-art" src="media/siop-visual/' + kind + '.webp" alt="' + esc(alt) + '" width="1672" height="941" decoding="async"><span class="spv-tag" id="spv-tag-' + kind + '">' + esc(tag) + '</span>' +
      '<blockquote class="spv-bubble" lang="en"><span class="sr" lang="' + (es() ? 'es' : 'en') + '">' + esc(who) + ' </span>' + enHtml + '</blockquote></div>' +
      '<figcaption><details class="sp-mean spv-mean"' + (meaningOpen() ? " open" : "") + "><summary>" + esc(t("meaning")) + '</summary><p lang="es">' + esc(esT) + '</p></details></figcaption></figure>';
  }
  function step3() {
    var teach = 'Could you repeat <mark class="spv-hl spv-hl--spec" data-n="1">the first step</mark>, <mark class="spv-hl spv-hl--pol" data-n="2">please</mark>? <mark class="spv-hl spv-hl--rea" data-n="3">I missed the directions</mark>.';   // numbered in sentence order
    return head(t("modH")) + bubbleScene("friend", t("toFriend"), "jordan", "Jordan", "Wait, what are we supposed to do? I missed it.", T.mFriendEs) +
      bubbleScene("teacher", t("toTeacher"), "teacher", v("teacher"), teach, T.mTeacherEs) +
      '<aside class="spv-notice" aria-labelledby="spv-notice-h"><span class="spv-notice-ic">' + IC.eyes + '</span><div><p class="spv-notice-row"><b id="spv-notice-h">' + esc(v("noticeH")) + ':</b> <span class="spv-key spv-hl--spec" data-n="1">' + esc(v("nSpecific")) + '</span> <span class="spv-key spv-hl--pol" data-n="2">' + esc(v("nPolite")) + '</span> <span class="spv-key spv-hl--rea" data-n="3">' + esc(v("nReason")) + "</span></p><p>" + esc(t("notice").replace(/^(Notice|Fíjate):\s*(.)/, function (m, w, c) { return c.toUpperCase(); })) + "</p></div></aside>" +
      '<p class="spv-note" role="note">' + esc(t("noAudio")) + "</p>";
  }
  function step4() {
    var opts = [["a", T.qa], ["b", T.qb], ["c", T.qc]], fb = "";
    if (M.sel) fb = '<div class="spv-fb ' + (M.sel === "b" ? "is-ok" : "is-no") + '"><span class="spv-fb-ic">' + (M.sel === "b" ? IC.ok : IC.retry) + '</span><div><p class="lr-verdict"><b>' + esc(M.sel === "b" ? t("rightV") : t("notV")) + "</b></p><p>" + esc(t("qcWhy")) + '</p><p class="sl2-small">' + esc(t("again")) + "</p></div></div>";
    return head(t("qcH")) + '<fieldset class="lr-check sp-qc spv-qc"><legend class="spv-q">' + esc(t("qcQ")) + '</legend><ul class="spv-choices">' +
      opts.map(function (o, i) { return '<li><label class="spv-choice"><input type="radio" name="sp-qc" value="' + o[0] + '"' + (M.sel === o[0] ? " checked" : "") + '><span class="spv-letter" aria-hidden="true">' + String.fromCharCode(65 + i) + '</span><span lang="en">' + esc(o[1]) + "</span></label></li>"; }).join("") +
      '</ul><p class="spv-checkrow"><button type="button" class="btn primary" data-sp-check>' + esc(t("check")) + '</button> <span class="sl2-small">' + esc(t("qcHint")) + '</span></p><div class="lr-fb" role="status" aria-live="polite" id="sp-fb">' + fb + "</div></fieldset>";
  }
  function supportHtml() {
    var lv = level(), name = TV.supNames[lv][es() ? 1 : 0], out = '<section class="spv-sup" aria-labelledby="sp-sup-h"><h3 id="sp-sup-h">' + esc(t("supH")) + ' <span class="spv-sup-lv">' + esc(name) + "</span></h3>";
    if (lv === "guided") out += "<p><b>" + esc(t("full")) + "</b></p>" + enLine(T.fullT) + '<details class="sp-mean" open><summary>' + esc(t("meaning")) + '</summary><p lang="es">' + esc(T.fullEs) + "</p></details>";
    else if (lv === "supported") out += "<p><b>" + esc(t("frame")) + "</b></p>" + enLine(T.frameT) + "<p><b>" + esc(t("bank")) + '</b></p><ul class="spv-bank" lang="en">' + T.bankW.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>";
    else if (lv === "growing") out += "<p><b>" + esc(t("cue")) + '</b></p><p class="spv-cue" lang="en">' + esc(T.cueT) + "</p>";
    else out += "<p>" + esc(t("indep")) + '</p><details class="sp-help"' + (M.help ? " open" : "") + "><summary>" + esc(t("help")) + "</summary>" + enLine(T.frameT) + "</details>";
    return out + "</section>";
  }
  function step5() {
    var e = es() ? 1 : 0;
    return head(t("turnH")) + '<div class="spv-sit"><span class="spv-sit-ic">' + IC.pin + '</span><div><p class="spv-kick">' + esc(v("sitKick")) + '</p><p class="spv-sit-t">' + esc(t("newSit").replace(/^(New situation|Nueva situación):\s*/, "")) + "</p></div></div>" + '<img class="spv-practice-art" src="media/siop-visual/practice.webp" alt="" width="1672" height="941" loading="lazy">' + supportHtml() +
      '<section class="spv-share sl2-share" aria-labelledby="spv-share-h">' + IC.people + '<div><h3 id="spv-share-h">' + esc(v("shareKick")) + '</h3><ol class="spv-steps">' + T.steps.map(function (s) { return "<li>" + esc(s[e]) + "</li>"; }).join("") + "</ol></div></section>" +
      '<div class="spv-two"><section class="spv-mini"><h3>' + IC.pencil + " " + esc(v("altH")) + "</h3><p>" + esc(t("alt")) + '</p></section><section class="spv-mini spv-mini--ok"><h3>' + IC.ok + " " + esc(v("countsH")) + "</h3><p>" + esc(t("lookFor")) + "</p></section></div>";
  }
  function doneNote() {   // the self-check is step 6's own work, so steps 1–5 decide whether "all six" is true
    var e = es() ? 1 : 0, d = doneSet(), miss = [1, 2, 3, 4, 5].filter(function (k) { return d.indexOf(k) < 0; });
    var head = miss.length ? v("partDone").replace("{n}", 6 - miss.length) : v("celebrate");
    var back = miss.length ? '<p>' + esc(v("goBack")) + '</p><p class="sl2-btns">' + miss.map(function (k) { return '<button type="button" class="btn" data-sp-go="' + k + '">' + esc(TV.names[k - 1][e]) + "</button>"; }).join(" ") + "</p>" : "";
    return '<div class="spv-done' + (miss.length ? " is-part" : "") + '" role="status"><span class="spv-done-ic">' + IC.star + "</span><div><p><b>" + esc(head) + "</b></p>" + back + "<p>" + esc(TV.keepGoing[M.wrap][e]) + '</p><p class="sl2-small">' + esc(t("wrapFb")) + "</p></div></div>";
  }
  function step6() {
    var b = function (k) { return '<button type="button" class="spv-self" data-sp-wrap="' + k + '" aria-pressed="' + (M.wrap === k) + '">' + esc(t(k)) + "</button>"; };
    return head(t("wrapH")) + objCard("success", "succ", "succT") + '<fieldset class="spv-selfset"><legend class="spv-q">' + esc(t("wrapQ")) + '</legend><div class="spv-selfrow">' + b("wrapYes") + b("wrapPart") + b("wrapNot") + "</div></fieldset>" +
      (M.wrap ? doneNote() : "") +
      '<p class="sl2-btns"><a class="btn primary" href="#/concept/u1-classroom-orientation">' + esc(t("done")) + "</a></p>";
  }
  function teacherNotes() {
    var x = X(); if (!(x && x.teacherOn && x.teacherOn())) return "";
    var e = es() ? 1 : 0; return '<details class="sp-teach"><summary>' + esc(t("teachH")) + "</summary><ul>" + SIOP.map(function (s) { return "<li>" + esc(s[e]) + "</li>"; }).join("") + "</ul></details>";
  }
  function tracker(n) {
    var e = es() ? 1 : 0;
    return '<nav class="spv-track" aria-label="' + esc(v("trackL")) + '"><ol>' + TV.names.map(function (nm, i) {
      var k = i + 1, dn = doneSet().indexOf(k) >= 0 && k !== n, st = k === n ? "on" : dn ? "done" : "next";
      return '<li class="is-' + st + '"><button type="button" class="spv-tk" data-sp-go="' + k + '"' + (k === n ? ' aria-current="step"' : "") + '><span class="spv-tk-n" aria-hidden="true">' + (dn ? IC.ok : k) + '</span><span class="spv-tk-l">' + esc(nm[e]) + "</span>" +
        (dn ? '<span class="sr"> (' + esc(v("done")) + ")</span>" : k < n ? '<span class="sr"> (' + esc(v("notYet")) + ")</span>" : "") + "</button></li>";
    }).join("") + '</ol><p class="spv-trackcap" aria-hidden="true">' + esc(v("stepName").replace("{n}", n).replace("{t}", N).replace("{s}", TV.names[n - 1][e])) + "</p></nav>";   // phones: the step names collapse into one caption
  }
  function supBar() {
    var e = es() ? 1 : 0, lv = level(), x = X(), lvls = (x && x.SUPPORT_LEVELS) || ["guided", "supported", "growing", "independent"];
    return '<div class="spv-supbar"><span class="spv-supbar-ic">' + IC.people + '</span><label for="spv-suplv">' + esc(v("supL")) + '</label> <select id="spv-suplv" data-sl2-suplv>' +
      lvls.map(function (k) { return '<option value="' + k + '"' + (k === lv ? " selected" : "") + ">" + esc(TV.supNames[k][e]) + "</option>"; }).join("") + '</select><span class="spv-supbar-n">' + esc(v("supNote")) + "</span></div>";
  }
  function view() {
    var n = getStep(), e = es() ? 1 : 0, body = [step1, step2, step3, step4, step5, step6][n - 1]();
    return '<div class="wrap sl2 app-view sp spv" id="sl2-main" data-notr data-sp-step="' + n + '"><p class="app-eyebrow">' + esc(t("kick")) + '</p>' + (n === 1 ? '' : '<h1 class="sl2-h1 spv-title">' + esc(t("title")) + '</h1>') + '<p class="sl2-small spv-pilot-note">' + esc(t("pilotNote")) + "</p>" +
      supBar() + tracker(n) + '<section class="spv-card">' + body + "</section>" +
      '<div class="spv-nav">' + (n > 1 ? '<button type="button" class="btn spv-back" data-sp-go="' + (n - 1) + '">' + esc(t("back")) + "</button>" : "<span></span>") +
      '<p class="spv-stepname" aria-live="polite">' + esc(v("stepName").replace("{n}", n).replace("{t}", N).replace("{s}", TV.names[n - 1][e])) + "</p>" +
      (n < N ? '<button type="button" class="btn primary spv-next" data-sp-go="' + (n + 1) + '">' + esc(t("next")) + "</button>" : "<span></span>") + "</div>" + teacherNotes() + "</div>";
  }
  function redraw(focus) { var x = X(); if (x && x.refresh) x.refresh(); if (focus) setTimeout(function () { var h = doc.querySelector("[data-sp-h]"); if (h) h.focus(); }, 0); }
  doc.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest("[data-sp-go]");
    if (g && !g.disabled) { var cur = getStep(), to = Number(g.getAttribute("data-sp-go")); if (g.classList.contains("spv-next") && to === cur + 1 && cur !== 4) markDone(cur); if (g.classList.contains("spv-next") && cur === 4 && doneSet().indexOf(4) >= 0) markDone(4); setStep(to); redraw(true); return; }
    if (e.target.closest && e.target.closest("[data-sp-check]")) { var r = doc.querySelector("input[name=sp-qc]:checked"); if (!r) return; M.sel = r.value; markDone(4); redraw(false); setTimeout(function () { var f = doc.querySelector("#sp-fb .spv-fb"); if (f) { f.setAttribute("tabindex", "-1"); } }, 0); return; }
    var w = e.target.closest && e.target.closest("[data-sp-wrap]"); if (w) { M.wrap = w.getAttribute("data-sp-wrap"); markDone(6); redraw(false); setTimeout(function () { var b = doc.querySelector('[data-sp-wrap="' + M.wrap + '"]'); if (b) b.focus(); }, 0); return; }
  });
  doc.addEventListener("change", function (e) { if (e.target && e.target.id === "spv-suplv") setTimeout(function () { var s = doc.getElementById("spv-suplv"); if (s) s.focus(); }, 0); });   // keep focus on the selector after the page redraws
  doc.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("sp-help")) M.help = e.target.open; }, true);
  function register() { var x = X(); if (x && x.addRoute) x.addRoute("siop", { view: function () { return view(); } }); }
  root.SLSiop = { KEY: KEY, steps: N, level: level };
  register();
})(typeof window !== "undefined" ? window : this);
