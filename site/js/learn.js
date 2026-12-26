/* The Speaking Lab — interactive curriculum: concept lessons ("Learn Today's Concept"), slice L1.
   Format: CONTENT_SCHEMA.md. Plan: docs/learn/ARCHITECTURE_PROPOSAL.md.

   L1 is data infrastructure only: nothing here draws anything for students yet.
   - The pure core (SLLearn.core) has no DOM or storage use. It runs in Node for the tests and the command-line
     validator (tests/tools/learn-validate.mjs) exactly as it runs in the browser.
   - Concept lessons attach to planned days (lesson keys such as w13d1) only through data/learn/index.json.
     Dates always come from the existing schedule engine; nothing here schedules anything.
   - The browser part loads data/learn/index.json, data/learn/objective-checks.json and data/narration.json
     without blocking the site: if any of them is missing or broken, every existing page works as before.
   - Nothing is stored, sent or graded in L1. The progress reducers below are pure; storage arrives in L3. */
(function (root) {
  "use strict";
  var SCHEMA = 1;
  var LANGS = ["en", "es"];
  var STATUSES = ["placeholder", "draft", "approved"];
  var REVIEWS = ["draft", "approved"];
  var CARD_TYPES = ["intro", "concept", "vocabulary", "example", "check", "takeaways", "lab", "practice"];
  var EDITIONS = ["libretexts-4e", "manifold-4.2", "lumen"]; // the default registry ids (site/data/textbooks.json); Dec 17: lumen = optional supplemental pages
  var SOURCE_TYPES = ["original", "textbook", "oer", "licensed", "legacy-adapted"];
  var SOURCE_USES = ["written", "aligned", "adapted", "quoted"];
  // Split so this file itself never contains the marker (the production check scans site/ for it).
  var PLACEHOLDER = new RegExp(["TEMPORARY", "PLACEHOLDER"].join(" ") + "|" + ["MARCADOR", "TEMPORAL"].join(" "));
  var KEY_RE = /^w(0[1-9]|1[0-6])d[1-5]$/;
  // Core lessons: u1–u6. C8 Extended Learning (optional enrichment, docs/learn/EXTENDED_LEARNING.md): x-<area>-<topic>.
  var CORE_ID_RE = /^u[1-6]-[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var EXT_ID_RE = /^x-[a-z0-9]+-[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var ID_RE = /^(?:u[1-6]|x-[a-z0-9]+)-[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var GROUP_KEYS = ["fall odd", "fall even", "spring odd", "spring even"]; // C8 short-week fallbacks: semester + period group
  var SHORT_ID = /^[a-z][a-z0-9-]{0,39}$/;
  // Student-facing in-site routes a lab card may link to (every one exists in js/*.js today).
  var ROUTES = ["#/labs", "#/resources", "#/resources/speeches", "#/resources/videos", "#/resources/rubrics", "#/resources/textbook",
    "#/resources/research", "#/resources/assignments", "#/research", "#/research/sources", "#/research/evidence", "#/research/integrity",
    "#/research/paraphrase", "#/research/cite", "#/research/portfolio", "#/research/apa", "#/ai", "#/ai/think", "#/ai/ethics",
    "#/ai/ownership", "#/ai/factcheck", "#/ai/disclosure", "#/ai/prompts", "#/btp", "#/course"];
  var CARD_LIMITS = { min: 3, guideLow: 6, guideHigh: 12, max: 20 };
  var WORD_WARN = 120;

  /* ---------- small helpers ---------- */
  var isObj = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
  var str = function (x) { return typeof x === "string"; };
  function norm(s) { return String(s == null ? "" : s).normalize("NFC").replace(/\s+/g, " ").trim(); }
  /** Script revision: FNV-1a (32-bit) of the normalized text, 8 hex digits. Same in Node and every browser. */
  function rev(s) {
    var x = 0x811c9dc5, b = unescape(encodeURIComponent(norm(s)));
    for (var i = 0; i < b.length; i++) { x ^= b.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
    return ("0000000" + x.toString(16)).slice(-8);
  }
  function words(s) { return (norm(s).match(/\S+/g) || []).length; }
  /** Every text inside a {en, es} pair or an {en: [...], es: [...]} list. */
  function textsOf(v) { return Array.isArray(v) ? v.map(String) : str(v) ? [v] : []; }
  // TA6.2 (Mr. Bennett, Dec 2, 15:29): a card with sequence: false stays in the file (its id, records and links stay valid)
  // but is no longer part of the lesson's sequence (orientation c17 moved to the interview lesson).
  function pitchPath(L) {
    return L && L.id === "u1-keyword-rehearsal" && typeof window !== "undefined" && window.SLBuild && window.SLBuild.preview;
  }
  function cardsFor(lesson, path) {
    var cs = (lesson.cards || []).filter(function (c) { var p = c.path || "all"; return c.sequence !== false && (p === "all" || p === path); });
    cs = lesson.id === DAY1.lesson ? day1Order(lesson, cs) : cs;
    /* Learning Studio PRIVATE pilot (Dec 15, 2026; Mr. Bennett, 08:32 CT): a studio lesson may show its cards in a proposed order
       (js/studio.js, data/studio.json). Presentation only, like day1Order: card ids, records, recordings and checks are
       unchanged, the place is saved by card id, and Classic view keeps the file's order. Lesson pages only. */
    var S = typeof window !== "undefined" && window.SLStudio;
    if (pitchPath(lesson) && path !== "col") {
      var steps = ["c01","c11","c12","c04","c03","c05","c06","c08"];
      return steps.map(function(id){return cs.find(function(c){return c.id===id;});}).filter(Boolean);
    }
    if(typeof window!=="undefined" && window.SL79?.catalog[lesson.id] && path!=="col"){
      const flow=window.SL79.catalog[lesson.id];
      if(!["1.8","1.9","1.10"].includes(flow.num))cs=cs.filter(c=>c.type!=="check");
      if(flow.cases)return cs.filter(c=>c.type!=='practice').concat(cs.filter(c=>c.type==='practice'));
      if(!flow.studio)cs=cs.filter(c=>c.type!=="takeaways").concat(cs.filter(c=>c.type==="takeaways"));
    }
    return S && S.order ? S.order(lesson, cs) : cs;
  }
  /* Dec 12, 2026 (Mr. Bennett, after reviewing live Beta.7): Day 1 gets students talking in the first two minutes. The lesson
     file is unchanged (its cleared text, card ids, saved records and recordings stay valid). Only the order the cards are
     shown in changes: the picture-led Mateo card (c02) follows the opening card, and the procedural cards (materials, the
     journal routine, attendance, leaving the room, our space, deadlines, speeches, technology, email) move word for word to
     the Classroom Guide (#/concept/u1-classroom-orientation/guide), linked from the lesson and from Resources.
     Dec 13, 2026 (Mr. Bennett's live RC2 Day 1 walkthrough; PRIVATE checkpoint, wording and Spanish review pending): the
     lesson file is still byte-identical. Day 1 keeps 10 cards, now picture → scenario → question → response → explanation:
     c19 (quoting, paraphrase, oral citation) and c13 (Academic Integrity) leave the required path (c13 joins the Classroom
     Guide's Rules & Norms with AI expectations; the citation lesson is mapped to the private Module 2 Research & Citation
     plan, which stays locked), c14 (A Safe Classroom) moves whole to Rules & Norms, and three short Day 1 cards are added
     as an overlay (DAY1W below): c21 Same Person, Different Settings; c22 the honest-work reminder; c23 the safety reminder.
     The full c16 also stays, word for word with its recording, in Rules & Norms. */
  var DAY1 = { lesson: "u1-classroom-orientation", order: ["c01", "c02", "c18", "c16", "c21", "c03", "c07", "c22", "c23", "c20"],
    guide: ["c04", "c05", "c06", "c08", "c09", "c10", "c11", "c12", "c15"], rules: ["c16", "c13", "c14"], off: ["c19", "c13", "c14"],
    moved: { c19: "c16", c13: "c22", c14: "c23" } };
  function day1Order(L, cs) {
    var by = {}; cs.forEach(function (c) { by[c.id] = c; }); DAY1W.virtual.forEach(function (c) { by[c.id] = c; });
    return DAY1.order.map(function (id) { return by[id]; }).filter(Boolean);
  }
  /** The Classroom Guide's cards (Day 1's procedural cards, in their original order), on this pathway. */
  function guideCards(L, path) {
    if (!L || L.id !== DAY1.lesson) return [];
    return (L.cards || []).filter(function (c) { var p = c.path || "all"; return DAY1.guide.indexOf(c.id) >= 0 && (p === "all" || p === path); });
  }
  /** Dec 13: the Guide's Rules & Norms (the full c16 Words Matter, c13 Academic Integrity with the AI expectations, c14 A Safe Classroom). */
  function ruleCards(L, path) {
    if (!L || L.id !== DAY1.lesson) return [];
    return DAY1.rules.map(function (id) { return (L.cards || []).filter(function (c) { var p = c.path || "all"; return c.id === id && (p === "all" || p === path); })[0]; }).filter(Boolean);
  }
  /** A saved place on a card that left Day 1 resumes where its content went: c19 → c16, c13 → c22, c14 → c23; a card in the
      Classroom Guide resumes at the next Day 1 card after it (original order, moved cards translated). Pure; tested. */
  function resumeCard(L, saved, cards) {
    if (pitchPath(L) && ["c02","c09","c10"].indexOf(saved)>=0 && cards.length===8) return saved==="c10"?"c12":"c01";
    if (!L || L.id !== DAY1.lesson || !saved) return saved;
    var ids = cards.map(function (c) { return c.id; });
    if (ids.indexOf(saved) >= 0) return saved;
    if (DAY1.moved[saved] && ids.indexOf(DAY1.moved[saved]) >= 0) return DAY1.moved[saved];
    var all = L.cards || [], k = -1;
    all.forEach(function (c, j) { if (c.id === saved) k = j; });
    if (k < 0) return saved;
    for (var j = k + 1; j < all.length; j++) { var id = DAY1.moved[all[j].id] || all[j].id; if (ids.indexOf(id) >= 0) return id; }
    return saved;
  }

  /* Dec 13, 2026 — DAY1W: the Day 1 walkthrough overlay (Mr. Bennett's live RC2 walkthrough; PRIVATE checkpoint). Every
     string here is Claude's draft for Mr. Bennett's wording review; the Spanish awaits independent fluent review. The
     approved lesson file is untouched. Narration: a card whose visible Day 1 text is unchanged keeps its recording (c01,
     c02, c18, c03, c07: their own text sits in the explanation, word for word); a card whose Day 1 text was trimmed holds its
     recording on Day 1 (c16, c20) and keeps it, with the full card, in the Classroom Guide; the three new cards have none.
     No new recording is made or requested. */
  var DAY1W = {
    review: { requested: "2026-12-13", wording: "pending", fluentSpanish: "pending" },
    held: ["c16", "c20"],
    gated: ["c02", "c18", "c16", "c21", "c03", "c07"],
    virtual: [
      { id: "c21", type: "concept", day1: true, heading: { en: "Same Person, Different Settings", es: "La misma persona en distintas situaciones" } },
      { id: "c22", type: "concept", day1: true, heading: { en: "Honest Work", es: "Trabajo honesto" },
        body: { en: ["**Do your own thinking. Give credit when you use someone else's words or ideas.**", "Later in the course you'll practice quoting, paraphrasing and giving credit out loud. Our expectations for AI are in the Classroom Guide."],
          es: ["**Piensa por tu cuenta. Da crédito cuando uses las palabras o las ideas de otra persona.**", "Más adelante en el curso practicarás cómo citar, parafrasear y dar crédito en voz alta. Nuestras expectativas sobre la IA están en la Guía de la clase."] } },
      { id: "c23", type: "concept", day1: true, heading: { en: "Safety First", es: "La seguridad primero" },
        body: { en: ["**Follow the posted procedures and the directions of your teacher and school officials.**", "Your teacher will go over the posted procedures with you in person."],
          es: ["**Sigue los procedimientos publicados y las indicaciones de tu profesor y del personal de la escuela.**", "Tu profesor repasará contigo en persona los procedimientos publicados."] } }
    ],
    // Picture-led cards: scene (art key on this lesson's art file, or "placeholder"), setup, question, the quick action, then
    // the explanation. act: "respond" (self-reported taps), "choice" (one attempt opens Continue; never stored), "flip".
    cards: {
      c02: { scene: "c02", setup: ["Halfway through his speech, Mateo loses his place. He looks down at his note card and pauses. You're in the audience.", "A mitad de su discurso, Mateo pierde el hilo. Mira su tarjeta de notas y hace una pausa. Tú estás en el público."],
        question: ["What could you do to help without taking over?", "¿Qué podrías hacer para ayudar sin quitarle la palabra?"],
        // Dec 14 (next preview, Mr. Bennett): a real choice with short feedback after any attempt; no right-answer gate, no
        // typing, no timer. Four Habits stays in the explanation, after the choice, so it never gives the answer away.
        act: "choice", explain: true, graphic: "habits",
        options: [["a", "Give him a moment.", "Darle un momento."], ["b", "Whisper his next line.", "Susurrarle su siguiente línea."], ["c", "Ask a question to fill the silence.", "Hacer una pregunta para llenar el silencio."]],
        fbBy: { a: ["That helps.", "Eso ayuda.", "Waiting quietly gives Mateo room to find his place. Most speakers recover in a few seconds.", "Esperar en silencio le da a Mateo espacio para encontrar el hilo. La mayoría de las personas se recupera en unos segundos."],
          b: ["Kind idea, but it takes over.", "Buena intención, pero le quita la palabra.", "A whisper can pull his attention, and everyone else's, toward you. Waiting lets him finish in his own words.", "Un susurro puede llevar su atención, y la de todos, hacia ti. Esperar le permite terminar con sus propias palabras."],
          c: ["That fills the silence for him.", "Eso llena el silencio por él.", "A question interrupts and changes the topic. Save questions for when he's finished.", "Una pregunta interrumpe y cambia el tema. Guarda las preguntas para cuando termine."] } },
      c18: { act: "flip" },
      // Dec 14 (next preview): the frustrated reaction first, a rewrite in the notebook, then the model request (after the
      // attempt). The four-part reference diagram stays in the Classroom Guide (the full card). Art (Dec 17, approved for the
      // preview in chat): Jordan stuck on the assignment (data/learn/art scenes "c16-frustrated"); the reveal art comes later.
      c16: { scene: "c16-frustrated", placeholder: ["Picture coming: a frustrated student stuck on an assignment (supplied art, not yet received).", "Imagen prevista: un estudiante frustrado con una tarea (ilustración enviada, aún no recibida)."],
        setup: ["A student is stuck on an assignment. Frustrated, they say out loud: “This assignment is stupid.”", "Un estudiante está atascado en una tarea. Frustrado, dice en voz alta: «Esta tarea es una tontería»."],
        question: ["How could they ask for what they need instead?", "¿Cómo podría pedir lo que necesita?"],
        act: "respond", notebook: true, graphic: "wordsAfter", reminders: true },
      // Dec 14 (next preview, Mr. Bennett): one purpose (asking someone to repeat what she missed) in three labelled settings;
      // choose what fits an interview, then say the same request to a friend.
      c21: { scene: "c16", setup: ["Maya missed part of what someone said, and she wants them to repeat it. The same request changes with the setting.", "Maya no escuchó parte de lo que alguien dijo y quiere que se lo repitan. La misma petición cambia según la situación."],
        settings: [["Friend", "Amigo o amiga"], ["Teacher", "Profesor o profesora"], ["Interviewer", "Entrevistador o entrevistadora"]], settingOn: 2,
        question: ["In a job interview, Maya didn't catch the interviewer's question. What could she say?", "En una entrevista de trabajo, Maya no entendió la pregunta del entrevistador. ¿Qué podría decir?"],
        act: "choice", best: "b",
        options: [["a", "“What? Say that again.”", "«¿Qué? Dilo otra vez.»"],
          ["b", "“I'm sorry, could you repeat the question, please?”", "«Disculpe, ¿podría repetir la pregunta, por favor?»"],
          ["c", "“Huh? I zoned out.”", "«¿Eh? Me distraje.»"]],
        feedback: ["B fits an interview: it is polite and names exactly what she needs. A and C are how some people talk with friends, but they can sound careless to an interviewer.", "La B es adecuada para una entrevista: es cortés y dice exactamente lo que necesita. La A y la C son formas en que algunas personas hablan con sus amigos, pero ante un entrevistador pueden sonar descuidadas."],
        // Dec 14: the generic verdict for a non-best choice ("Respectful, but…") misdescribed A and C; each choice names its fit.
        fbBy: { a: ["That fits a friend, not an interview.", "Eso es para un amigo, no para una entrevista.", "B fits an interview: it is polite and names exactly what she needs. A and C are how some people talk with friends, but they can sound careless to an interviewer.", "La B es adecuada para una entrevista: es cortés y dice exactamente lo que necesita. La A y la C son formas en que algunas personas hablan con sus amigos, pero ante un entrevistador pueden sonar descuidadas."], b: ["That fits an interview.", "Eso es adecuado para una entrevista.", "B fits an interview: it is polite and names exactly what she needs. A and C are how some people talk with friends, but they can sound careless to an interviewer.", "La B es adecuada para una entrevista: es cortés y dice exactamente lo que necesita. La A y la C son formas en que algunas personas hablan con sus amigos, pero ante un entrevistador pueden sonar descuidadas."], c: ["That fits a friend, not an interview.", "Eso es para un amigo, no para una entrevista.", "B fits an interview: it is polite and names exactly what she needs. A and C are how some people talk with friends, but they can sound careless to an interviewer.", "La B es adecuada para una entrevista: es cortés y dice exactamente lo que necesita. La A y la C son formas en que algunas personas hablan con sus amigos, pero ante un entrevistador pueden sonar descuidadas."] },
        after: [["Now say the same request to a friend, out loud or in your head. Something like “Wait, what did you say?” works with a friend. Same purpose, different words.", "Ahora di la misma petición a un amigo, en voz alta o mentalmente. Algo como «Espera, ¿qué dijiste?» funciona con un amigo. El mismo propósito, otras palabras."],
          ["Speaking professionally depends on your audience and purpose, not on your accent, your dialect or who you are.", "Hablar de manera profesional depende del público y del propósito, no de tu acento, tu dialecto ni de quién eres."]] },
      c03: { scene: "placeholder", setup: ["Maya gives her speech opening. Afterward, Jordan says, “I wasn't sure what your speech was about.” Maya tries her opening again.", "Maya presenta la introducción de su discurso. Después, Jordan le dice: «No me quedó claro de qué trataba tu discurso». Maya vuelve a intentar su introducción."],
        question: ["What is one thing Maya could change on her second try?", "¿Qué es algo que Maya podría cambiar en su segundo intento?"],
        act: "choice", options: [["a", "Name her topic in her first sentence.", "Decir su tema en la primera oración."],
          ["b", "Slow down and pause after her main idea.", "Hablar más despacio y hacer una pausa después de su idea principal."],
          ["c", "Start with a question that points to her topic.", "Empezar con una pregunta que lleve a su tema."]],
        own: true,
        feedback: ["Any of these can help. Naming the topic early answers Jordan's comment most directly. Trying again after feedback is what doing your best looks like.", "Cualquiera de estas puede ayudar. Decir el tema al principio responde de forma más directa al comentario de Jordan. Volver a intentarlo después de recibir comentarios es dar lo mejor de ti."],
        explain: true,
        placeholder: ["Picture planned: Maya tries her opening again while Jordan and two classmates listen. This art has not been made yet.", "Imagen prevista: Maya vuelve a intentar su introducción mientras Jordan y dos compañeros escuchan. Esta ilustración aún no se ha hecho."] },
      c07: { scene: "c07", setup: ["You're giving a speech when two classmates start whispering. In the second scene, they stop and give you room to finish.", "Estás dando un discurso cuando dos compañeros empiezan a susurrar. En la segunda escena, dejan de hacerlo y te dan espacio para terminar."],
        question: ["What changed, and what's one way to listen respectfully without making eye contact?", "¿Qué cambió? ¿Y cuál es una forma de escuchar con respeto sin hacer contacto visual?"], ask: ["Answer with a partner, or jot a quick note.", "Responde con un compañero o escribe una nota breve."],
        act: "respond", explain: true,
        after: [["Taking notes and listening without interrupting both count. Eye contact and sitting still are not proof of listening.", "Tomar notas y escuchar sin interrumpir cuentan. El contacto visual y quedarse quieto no demuestran que alguien escucha."]] },
      c20: { wrap: true },
      c22: { link: ["aiLink", "c13"] },
      c23: { link: ["safetyLink", "c14"] }
    },
    s: {
      tapPartner: ["I talked with a partner", "Hablé con un compañero"], tapNotebook: ["I wrote in my notebook", "Escribí en mi cuaderno"], tapSolo: ["I thought it through on my own", "Lo pensé por mi cuenta"],
      tapOwn: ["I shared a different idea", "Compartí otra idea"],
      tapNote: ["Choose one to go on. Nothing is saved or checked; it only opens the next step.", "Elige una para seguir. No se guarda ni se revisa nada; solo abre el siguiente paso."],
      tapsLabel: ["How did you answer?", "¿Cómo respondiste?"], checkBtn: ["Check", "Comprobar"], chooseFirst: ["Choose an answer first.", "Elige una respuesta primero."],
      fitsBest: ["Good fit.", "Muy adecuada."], fitsOther: ["Respectful, but it fits a different audience.", "Es respetuosa, pero sirve para otro público."], anyFits: ["That can help.", "Eso puede ayudar."],
      gateHint: ["Try this card's quick activity first. Then Continue opens.", "Primero haz la actividad rápida de esta tarjeta. Después se abre Continuar."],
      gateOpen: ["Continue is open.", "Continuar está disponible."],
      explainH: ["Why it matters", "Por qué importa"],
      notebookH: ["In your notebook", "En tu cuaderno"],
      notebookTask: ["Rewrite “This assignment is stupid” as a respectful request for help. Then read it to a partner.", "Reformula «Esta tarea es una tontería» como una petición respetuosa de ayuda. Después, léesela a un compañero."],
      tapWroteRead: ["I wrote it and read it to a partner", "La escribí y se la leí a un compañero"], tapWrote: ["I wrote it in my notebook", "La escribí en mi cuaderno"], tapSaid: ["I said it aloud instead", "La dije en voz alta"],
      remindH: ["Always true in our classroom", "Siempre en nuestro salón"],
      remind1: ["Your accent, dialect and home language belong here.", "Tu acento, tu dialecto y tu lengua familiar tienen su lugar aquí."],
      remind2: ["Never repeat a racial slur, even when quoting a song or a text. Say “a racial slur” instead.", "Nunca repitas un insulto racista, ni siquiera al citar una canción o un texto. Di «un insulto racista» en su lugar."],
      remind3: ["If someone targets you or another student, get help from a trusted adult.", "Si alguien te agrede verbalmente a ti o a otro estudiante, busca ayuda de una persona adulta de confianza."],
      fullWords: ["All of our language expectations, in the Classroom Guide", "Todas nuestras expectativas sobre el lenguaje, en la Guía de la clase"],
      aiLink: ["Our AI expectations, in the Classroom Guide", "Nuestras expectativas sobre la IA, en la Guía de la clase"],
      safetyLink: ["The full safety card, in the Classroom Guide", "La tarjeta completa de seguridad, en la Guía de la clase"],
      flipH: ["Say what each word means. Then tap its card to check. Try at least one.", "Di qué significa cada palabra. Luego toca su tarjeta para comprobar. Prueba al menos una."],
      flipShow: ["↻ Flip card", "↻ Voltear tarjeta"], flipBack: ["↻ Flip back", "↻ Volver al término"],
      hearWord: ["Hear the word", "Escuchar la palabra"], hearDef: ["Hear the definition", "Escuchar la definición"],
      heldAudio: ["Listen isn't available for this shortened card yet. The full card, with audio, is in the Classroom Guide.", "Escuchar aún no está disponible para esta tarjeta abreviada. La tarjeta completa, con audio, está en la Guía de la clase."],
      placeholderTag: ["Placeholder", "Marcador de posición"],
      wrapH: ["Before you finish", "Antes de terminar"],
      wrapTask: ["In your composition notebook, choose one habit from today. Write one sentence about how you'll practice it next class.", "En tu cuaderno de composición, elige un hábito de hoy. Escribe una oración sobre cómo lo practicarás en la próxima clase."],
      wrapStem: ["Optional sentence starter: “Next class, I'll practice ___ by ___.”", "Inicio de oración opcional: «En la próxima clase, practicaré ___ al ___»."],
      wrapPrivacy: ["Your notebook stays with you. Nothing you write is collected here.", "Tu cuaderno se queda contigo. Aquí no se recoge nada de lo que escribes."],
      habitsH: ["Four Habits for Learning", "Cuatro hábitos para aprender"], habitsSub: ["What they sound and look like in speech class.", "Cómo se ponen en práctica en la clase de oratoria."], habitsFoot: ["Every voice matters", "Cada voz importa"],
      wmH: ["Words Matter", "Las palabras importan"], wmSub: ["Pause. Consider who's listening. Ask for what you need.", "Haz una pausa. Piensa en quién te escucha. Pide lo que necesitas."],
      wmBefore: ["First reaction", "Primera reacción"], wmAfter: ["Respectful request", "Petición respetuosa"],
      wmB: ["“This assignment is stupid.”", "«Esta tarea es una tontería»."], wmA: ["“Could you help me understand the first step?”", "«¿Me podría ayudar a entender el primer paso?»"],   // Dec 14: the model for the Day 1 exercise
      settingsL: ["Settings", "Situaciones"], modelH: ["One way to say it", "Una forma de decirlo"],
      rulesH: ["Rules & Norms", "Reglas y normas"], routinesH: ["Routines & Procedures", "Rutinas y procedimientos"], wordsH: ["Classroom words", "Palabras de la clase"]
    },
    habits: [["Be Kind", "Sé amable", "If someone loses their place, give them a moment.", "Si alguien pierde el hilo, dale un momento."],
      ["Be Respectful", "Sé respetuoso", "Let the speaker finish. If you disagree, respond to the idea.", "Deja que la persona termine. Si no estás de acuerdo, responde a la idea."],
      ["Be Present", "Mantente presente", "Set distractions aside. Listen for the speaker's main idea.", "Deja de lado las distracciones. Escucha para captar la idea principal."],
      ["Do Your Best", "Da lo mejor de ti", "After feedback, try your opening one more time.", "Después de recibir comentarios, intenta tu introducción una vez más."]]
  };
  function day1Of(L, c) { return L && L.id === DAY1.lesson && c ? DAY1W.cards[c.id] || null : null; }
  /** Does this Day 1 card keep its own recording on the lesson path? (False for new cards and trimmed cards.) Pure; tested. */
  function day1Clip(L, c) { if (!L || L.id !== DAY1.lesson || !c) return true; return !c.day1 && DAY1W.held.indexOf(c.id) < 0; }

  /* Dec 13, 2026 — LW: Mr. Bennett's walkthrough standard applied to Module 1 Lessons 2–10 (PRIVATE batches; every string is
     Claude's draft for his wording review; the Spanish awaits independent fluent review). The approved lesson files are
     untouched. Per card: a picture first (the card's own picture moved up, or a reviewed visual-refresh draft), a 1–2 sentence
     scenario and one question directly under it, one quick activity (an ungraded choice: any answer opens Continue; or a
     self-reported tap with a solo path), then the card's own text, word for word, with its own recording, as the explanation.
     Checks, scenario questions and practice cards need one attempt before Continue on a new completion only. */
  var LWCRED = "Original AI-assisted vector illustration by ChatGPT; fictional people";
  var LW = {
    review: { requested: "2026-12-13", wording: "pending", fluentSpanish: "pending", art: "visual-refresh drafts pending approval" },
    s: {
      tapPracPartner: ["We practiced with a partner", "Practicamos en pareja"], tapPracSolo: ["I practiced on my own", "Practiqué por mi cuenta"],
      pracSolo: ["Solo option: say it quietly to yourself or write it in your notebook. No recording, nothing saved.", "Opción individual: dilo en voz baja o escríbelo en tu cuaderno. Sin grabación; no se guarda nada."],
      rightV: ["That's right.", "Así es."], notQuite: ["Not quite. Here's why:", "No exactamente. Te explicamos por qué:"],
      exitH: ["Before you go", "Antes de irte"], flipH: ["Say what each word means. Then tap its card to check.", "Di qué significa cada palabra. Luego toca su tarjeta para comprobar."], why: ["Why it matters", "Por qué importa"], more: ["More about this", "Más sobre esto"]
    },
    lessons: {
      "u1-respectful-audience": { batch: 1, exit: ["Name one thing you did to help your partner finish their introduction.", "Menciona algo que hiciste para ayudar a tu compañero a terminar su presentación."], exitOn: "c09",
        cards: {
          c01: { question: ["Look at the picture. What is one thing these listeners are doing that helps the speaker?", "Mira la imagen. ¿Qué hace este público para ayudar a quien habla?"], act: "respond", fold: "more" },
          // Dec 14 (next preview, Mr. Bennett): a bigger picture (CSS) with the open laptops as the clue; what a listener could
          // change; why a pause doesn't mean she's finished. No required eye contact; accommodations always apply.
          c10: { setup: ["Look closely at the picture: two listeners still have their laptops open. What could a listener change to help her?", "Mira la imagen con atención: dos oyentes todavía tienen la computadora abierta. ¿Qué podría cambiar un oyente para ayudarla?"],
            after: [["A pause doesn't mean she's finished. Speakers pause to find their place, take a breath or let an idea land. Set the distraction aside and give her time.", "Una pausa no significa que haya terminado. Las personas que hablan hacen pausas para encontrar el hilo, respirar o dejar que una idea se asiente. Deja de lado la distracción y dale tiempo."],
              ["Taking notes or looking away can still be respectful listening, and approved accommodations always apply. Save nonurgent questions for later.", "Tomar notas o mirar hacia otro lado también puede ser escuchar con respeto, y las adaptaciones autorizadas siempre se respetan. Guarda las preguntas que no son urgentes para después."]] },
          c02: { flip: true },
          c03: { setup: ["A classmate is about to give a speech. Your laptop is open and your earbuds are on the desk.", "Un compañero está a punto de dar un discurso. Tu computadora está abierta y tus auriculares están sobre la mesa."],
            question: ["What do you do before the speech starts?", "¿Qué haces antes de que empiece el discurso?"], act: "choice", best: "a",
            options: [["a", "Close the laptop and put the earbuds away.", "Cerrar la computadora y guardar los auriculares."], ["b", "Keep the laptop open, but turn the screen down.", "Dejar la computadora abierta, pero bajar la pantalla."], ["c", "Leave one earbud in with the sound off.", "Dejarte un auricular puesto sin sonido."]],
            feedback: ["Close the laptop and put the earbuds away, unless an approved accommodation requires them. The speaker gets your full attention.", "Cierra la computadora y guarda los auriculares, salvo que una adaptación aprobada los requiera. Así quien habla tiene toda tu atención."],
            fold: "why", link: ["Device and earbud routines, in the Classroom Guide", "Rutinas de dispositivos y auriculares, en la Guía de la clase", "c12"] },
          c04: { setup: ["Halfway through a classmate's speech, the student next to you starts a side conversation with you.", "A mitad del discurso de un compañero, quien está a tu lado empieza a conversar contigo."],
            question: ["What protects the speaking space?", "¿Qué cuida el espacio para hablar?"], act: "choice", best: "a",
            options: [["a", "Quietly signal “later” and keep listening.", "Hacer una seña discreta de «después» y seguir escuchando."], ["b", "Answer quickly so they stop.", "Responder rápido para que deje de hablar."], ["c", "Laugh it off and keep chatting.", "Reírte y seguir conversando."]],
            feedback: ["A quiet “later” protects the speaker without making a scene. Talk after the speech. Urgent needs are different: get help right away.", "Un «después» discreto cuida a quien habla sin llamar la atención. Conversen después del discurso. Las necesidades urgentes son distintas: busca ayuda de inmediato."],
            fold: "why", link: ["Leaving class and passes, in the Classroom Guide", "Salir del salón y permisos, en la Guía de la clase", "c08"] },
          c07: { practice: true }
        } },
      "u1-symbols-and-meaning": { batch: 1, exit: ["What could you ask if a partner understood your word differently?", "¿Qué podrías preguntar si un compañero entendiera tu palabra de otra manera?"], exitOn: "c09",
        cards: {
          c01: { img: { key: "symbols-c01", w: 1200, h: 520, alt: ["The words rose and rosa are on either side of the same illustrated flower.", "Las palabras rose y rosa aparecen a los lados de la misma flor ilustrada."] },
            setup: ["Two students look at the same flower. One says “rose.” The other says “rosa.”", "Dos estudiantes miran la misma flor. Uno dice «rose». La otra dice «rosa»."],
            question: ["What changed: the flower, the label, or both?", "¿Qué cambió: la flor, la palabra o las dos cosas?"], act: "choice", best: "b",
            options: [["a", "The flower", "La flor"], ["b", "The label", "La palabra"], ["c", "Both", "Las dos cosas"]],
            feedback: ["Only the label changed. The flower is the same; English and Spanish speakers learned different words for it.", "Solo cambió la palabra. La flor es la misma; quienes hablan inglés y quienes hablan español aprendieron palabras distintas para nombrarla."], fold: "more" },
          c02: { img: { key: "symbols-c02", w: 1200, h: 520, alt: ["Three panels show a written label, a flower imagined in a thought bubble, and a flower someone could hold.", "Tres paneles muestran una palabra escrita, una flor imaginada y una flor que se puede tocar."] },
            question: ["Which panel shows something you can hold?", "¿Qué panel muestra algo que puedes sostener?"], act: "choice", best: "c",
            options: [["a", "The written word", "La palabra escrita"], ["b", "The imagined flower", "La flor imaginada"], ["c", "The real flower", "La flor real"]],
            feedback: ["The real flower is the referent: the thing itself. The written word is the symbol, and the imagined flower is the thought or reference.", "La flor real es el referente: la cosa misma. La palabra escrita es el símbolo, y la flor imaginada es el pensamiento o la referencia."], fold: "why" },
          c11: { flip: true },
          c03: { img: "card", setup: ["Maya and Jordan both hear the word “home.” Maya pictures an apartment; Jordan pictures his grandmother's house.", "Maya y Jordan oyen la palabra «hogar». Maya se imagina un apartamento; Jordan, la casa de su abuela."],
            question: ["Which part of the triangle is different for them?", "¿Qué parte del triángulo es diferente para cada uno?"], act: "choice", best: "b",
            options: [["a", "The word", "La palabra"], ["b", "The idea and the real place", "La idea y el lugar real"], ["c", "Nothing is different", "Nada es diferente"]],
            feedback: ["The word is the same. The idea each person forms, and the real place each one thinks of, are different. That is why the base of the triangle is dashed.", "La palabra es la misma. La idea que se forma cada uno y el lugar real en el que piensa son distintos. Por eso la base del triángulo es punteada."], fold: "why" },
          c04: { img: { key: "symbols-c04", w: 1200, h: 520, alt: ["Both people see the same house icon. One associates home with feeling welcome; the other associates it with responsibilities.", "Dos personas ven el mismo icono de una casa. Una asocia el hogar con recibir un abrazo; la otra, con responsabilidades."] },
            setup: ["Two people hear the word “home.” One thinks of feeling welcome; the other thinks of chores.", "Dos personas oyen la palabra «hogar». Una piensa en sentirse bienvenida; la otra, en las tareas de la casa."],
            question: ["Do they mean different buildings, or have different associations with the same word?", "¿Se refieren a distintos edificios o asocian la misma palabra con ideas diferentes?"], act: "choice", best: "b",
            options: [["a", "Different buildings", "Distintos edificios"], ["b", "Different associations with the same word", "Ideas diferentes asociadas a la misma palabra"]],
            feedback: ["Same word and the same dictionary meaning (denotation), but different associations (connotation).", "Es la misma palabra con el mismo significado de diccionario (denotación), pero con asociaciones diferentes (connotación)."], fold: "why" },
          c12: { flip: true },
          c10: { img: "card", setup: ["Imani loves dogs. A fictional classmate was bitten by a dog as a child. Both hear the word “dog.”", "A Imani le encantan los perros. A un compañero ficticio lo mordió un perro cuando era niño. Los dos oyen la palabra «perro»."],
            question: ["Does the word's dictionary meaning change for either of them?", "¿Cambia para alguno de ellos el significado de diccionario de la palabra?"], act: "choice", best: "b",
            options: [["a", "Yes, it changes", "Sí, cambia"], ["b", "No, only their associations differ", "No, solo cambian sus asociaciones"]],
            feedback: ["No. The definition stays the same; their associations differ because of their experiences.", "No. La definición sigue siendo la misma; sus asociaciones cambian por sus experiencias."], fold: "why" },
          c16: { question: ["Without sharing anything personal, name one place associations can come from.", "Sin compartir nada personal, menciona un lugar de donde pueden venir las asociaciones."], act: "respond", fold: "why" },
          c05: { img: { key: "symbols-c05", w: 1200, h: 520, alt: ["One student says to meet after lunch. Another asks which lunch period they mean.", "Un estudiante dice que se vean después del almuerzo. Otra persona pregunta a qué turno se refiere."] },
            setup: ["Jordan says, “Meet me after lunch.” Imani asks, “Which lunch period do you mean?”", "Jordan dice: «Nos vemos después del almuerzo». Imani pregunta: «¿A qué turno te refieres?»."],
            question: ["What does the follow-up question clear up?", "¿Qué aclara la segunda pregunta?"], act: "choice", best: "a",
            options: [["a", "Which lunch period Jordan means", "A qué turno de almuerzo se refiere Jordan"], ["b", "Whether Jordan is hungry", "Si Jordan tiene hambre"], ["c", "Nothing; asking was rude", "Nada; fue de mala educación preguntar"]],
            feedback: ["It clears up which lunch period. A specific question works better than guessing.", "Aclara el turno de almuerzo. Una pregunta concreta funciona mejor que adivinar."], fold: "why" },
          c06: { img: { key: "symbols-c06", w: 1200, h: 520, alt: ["One student asks how to pronounce a classmate’s name. The classmate thanks them for asking.", "Una persona pregunta cómo se pronuncia el nombre de su compañero de clase. Él le da las gracias por preguntar."] },
            setup: ["A student isn't sure how to say a classmate's name, so she asks.", "Una estudiante no está segura de cómo se dice el nombre de un compañero, así que le pregunta."],
            question: ["After hearing how to say the name, what could you do next?", "Después de oír cómo se pronuncia el nombre, ¿qué puedes hacer?"], act: "choice", best: "a",
            options: [["a", "Say it back to check, then use it", "Repetirlo para comprobar y luego usarlo"], ["b", "Use a nickname so it's easier", "Usar un apodo para que sea más fácil"], ["c", "Avoid saying the name", "Evitar decir el nombre"]],
            feedback: ["Say it back to check, then use it. If you forget later, a quick “Sorry, how do you say it?” is fine.", "Repítelo para comprobar y luego úsalo. Si después lo olvidas, basta con un rápido «Perdón, ¿cómo se dice?»."], fold: "why" },
          c07: { practice: true }
        } },
      "u1-communication-barriers": { batch: 2, exit: ["Which word or question fixed the misunderstanding?", "¿Qué palabra o pregunta resolvió el malentendido?"], exitOn: "c08",
        cards: {
          c01: { question: ["Your partner says, “Put it over there,” but you each picture a different corner. What clarifying question would help?", "Tu pareja dice: «Ponlo por allá», pero cada uno piensa en una esquina distinta. ¿Qué pregunta aclararía el mensaje?"], act: "respond", fold: "more" },
          c02: { flip: true }, c11: { flip: true },
          c03: { img: "card", setup: ["During your speech, a lawnmower starts outside, and one listener is worried about a test next period.", "Durante tu discurso, empieza a sonar una podadora afuera, y alguien del público está preocupado por un examen en la siguiente clase."],
            question: ["Which two kinds of noise are these?", "¿Qué dos tipos de ruido son estos?"], act: "choice", best: "a",
            options: [["a", "Physical and psychological", "Físico y psicológico"], ["b", "Semantic and physiological", "Semántico y fisiológico"], ["c", "Only physical", "Solo físico"]],
            feedback: ["The lawnmower is physical noise (the environment). Worry about a test is psychological noise (thoughts and feelings).", "La podadora es ruido físico (el entorno). La preocupación por un examen es ruido psicológico (pensamientos y sentimientos)."], fold: "why" },
          c04: { img: "card", setup: ["Your partner says, “Put it over there,” but you both mean a different corner.", "Tu pareja dice: «Ponlo por allá», pero cada uno se refiere a una esquina distinta."] },
          c06: { practice: true, solo: ["Solo option: look back at the two directions on “Make directions precise” and write which one is more precise and why. No recording, nothing saved.", "Opción individual: vuelve a las dos instrucciones de «Instrucciones precisas» y escribe cuál es más precisa y por qué. Sin grabación; no se guarda nada."] }
        } },
      "u1-speech-anxiety": { batch: 2, exit: ["Choose one step you'll try before your next rehearsal.", "Elige un paso que vas a probar antes de tu próximo ensayo."], exitOn: "c09",
        cards: {
          c01: { question: ["Look at the picture. What is one thing that could help this student feel ready?", "Mira la imagen. ¿Qué podría ayudar a este estudiante a sentirse listo?"], act: "respond", fold: "more" },
          c02: { flip: true },
          c03: { img: { key: "speech-anxiety-c03", w: 1200, h: 520, alt: ["A student holding a note card worries about forgetting their first sentence.", "Un estudiante con una tarjeta teme olvidar su primera frase."] },
            setup: ["A student has one minute before speaking and worries about forgetting the first sentence.", "A un estudiante le falta un minuto para hablar y le preocupa olvidar la primera oración."],
            question: ["What is one small thing this speaker could try before starting?", "¿Qué puede intentar hacer esta persona antes de empezar a hablar?"], act: "choice", own: true,
            options: [["a", "Rehearse just the first sentence quietly", "Repasar en voz baja solo la primera oración"], ["b", "Pause and take a comfortable breath", "Hacer una pausa y respirar con calma"], ["c", "Focus on one idea for listeners to remember", "Pensar en una idea que el público deba recordar"]],
            feedback: ["Any of these can help this student right now. Different steps work for different people, and nerves often ease once you begin.", "Cualquiera de estas puede ayudar a este estudiante ahora. A cada persona le sirven pasos distintos, y los nervios suelen bajar al empezar."],
            after: [["You never have to share your own feelings in class. If nerves make speaking hard, talk privately with your teacher.", "Nunca tienes que compartir tus sentimientos en clase. Si los nervios te dificultan hablar, habla en privado con tu profesor."]], fold: "why" },
          c04: { question: ["Maya's plan: practice her opening twice and pause before she starts. Which two steps would you pick for your next speech?", "El plan de Maya: practicar su introducción dos veces y hacer una pausa antes de empezar. ¿Qué dos pasos elegirías tú para tu próximo discurso?"], act: "respond", fold: "why" },
          c05: { question: ["Which plan is more realistic?", "¿Qué plan es más realista?"], act: "choice", best: "a", hideRest: true,
            options: [["a", "Practice the opening twice and pause before beginning.", "Practicar la introducción dos veces y hacer una pausa antes de empezar."], ["b", "Wait until you feel no nerves at all.", "Esperar hasta no sentir nada de nervios."]],
            feedback: ["Practice and a pause are things you can do. Waiting for zero nerves could mean waiting forever.", "Practicar y hacer una pausa son cosas que puedes hacer. Esperar a no tener nada de nervios podría significar esperar para siempre."] },
          c07: { practice: true }
        } },
      "u1-delivery-fundamentals": { batch: 2, exit: ["Point to one word you'll emphasize next time, and say why.", "Señala una palabra que vas a enfatizar la próxima vez y di por qué."], exitOn: "c09",
        cards: {
          c01: { setup: ["Say this line twice: “Our final speech is Friday.” Stress “Friday” the first time and “final” the second time.", "Di esta oración dos veces: «Nuestro discurso final es el viernes». La primera vez, enfatiza «viernes»; la segunda, «final»."],
            question: ["Which version makes the date clearer?", "¿Qué versión hace más clara la fecha?"], act: "choice", best: "a",
            options: [["a", "Stressing “Friday”", "Enfatizar «viernes»"], ["b", "Stressing “final”", "Enfatizar «final»"]],
            feedback: ["Stressing “Friday” makes the date stand out. Stress the word you most want listeners to catch.", "Enfatizar «viernes» hace que la fecha se destaque. Enfatiza la palabra que más quieres que el público capte."], fold: "more" },
          c02: { flip: true },
          c03: { img: "card", setup: ["A speaker rushes through the key idea at the same volume as everything else.", "Una persona dice la idea clave muy rápido y con el mismo volumen que todo lo demás."],
            question: ["What one change would help listeners catch it?", "¿Qué cambio ayudaría al público a captarla?"], act: "choice", best: "a",
            options: [["a", "Slow down and pause before the key idea", "Hablar más despacio y hacer una pausa antes de la idea clave"], ["b", "Speak faster to finish sooner", "Hablar más rápido para terminar antes"], ["c", "Lower the volume", "Bajar el volumen"]],
            feedback: ["Slowing down and pausing gives listeners time to catch the idea. Don't strain your voice; use supports when you need them.", "Hablar más despacio y hacer una pausa le da tiempo al público para captar la idea. No fuerces la voz; usa apoyos cuando los necesites."], fold: "why" },
          c04: { img: { key: "delivery-c04", w: 1200, h: 520, alt: ["Version A has no marked pause. Version B has a pause just before Friday.", "La versión A no marca una pausa. La versión B marca una pausa justo antes de viernes."] },
            question: ["Say each version. In which one is the date easier to catch? Why?", "Di las dos versiones. ¿En cuál se entiende mejor la fecha? ¿Por qué?"], act: "choice", best: "b",
            options: [["a", "Version A", "Versión A"], ["b", "Version B", "Versión B"]],
            feedback: ["Version B: the pause just before “Friday” makes the date stand out. Listeners show they caught it by naming the key point, not by how you stand or where you look.", "La versión B: la pausa justo antes de «viernes» hace que la fecha se destaque. El público demuestra que la captó cuando puede decir la idea clave, no por cómo te paras ni adónde miras."], fold: "why" },
          c05: { question: ["Which delivery makes the key idea audible?", "¿Qué forma de hablar hace que se oiga la idea clave?"], act: "choice", best: "a", hideRest: true,
            options: [["a", "Pause, then emphasize the word “practice.”", "Hacer una pausa y luego enfatizar la palabra «práctica»."], ["b", "Rush through every sentence at the same pace.", "Decir todas las oraciones rápido y al mismo ritmo."]],
            feedback: ["A pause and a little emphasis make the key word easy to catch.", "Una pausa y un poco de énfasis hacen que la palabra clave sea fácil de captar."] },
          c07: { practice: true }
        } },
      "u1-speaking-way": { batch: 2, exit: ["Pick one letter to practice and name one specific change.", "Elige una letra para practicar y di un cambio concreto."], exitOn: "c06",
        cards: {
          c01: { setup: ["A student begins: “Hi… I'm… um… going to talk about… my dog.” The words are hard to hear from the back row.", "Un estudiante empieza: «Hola… soy… eh… voy a hablar de… mi perro». Desde la última fila cuesta oír las palabras."],
            question: ["Which one change would help the listeners most?", "¿Qué cambio ayudaría más al público?"], act: "choice", best: "a",
            options: [["a", "Speak up so the back row can hear", "Hablar más fuerte para que se oiga en la última fila"], ["b", "Add more facts about the dog", "Agregar más datos sobre el perro"], ["c", "Look down at the notes", "Mirar las notas"]],
            feedback: ["Voice (V): speaking so everyone can hear. It is one of the six letters you'll learn today.", "Voice (V, voz): hablar de modo que todos oigan. Es una de las seis letras que vas a aprender hoy."], fold: "more" },
          c02: { graphicFirst: true, question: ["Find the letter about how fast you speak.", "Busca la letra que trata del ritmo con el que hablas."], act: "choice", best: "b",
            options: [["a", "P · Poise", "P · Poise (serenidad y presencia)"], ["b", "S · Speed", "S · Speed (ritmo)"], ["c", "L · Life", "L · Life (expresividad)"]],
            feedback: ["S is Speed. Every letter helps the listener follow you, and every letter has more than one right way.", "La S es Speed (ritmo). Cada letra ayuda al público a seguirte, y cada una tiene más de una forma correcta."], fold: "why" },
          c04: { practice: true }
        } },
      "u1-ethical-communication": { batch: 3, exit: ["Say the credit line a listener would hear, not only what goes on a references slide.", "Di la atribución que oiría el público, no solo lo que va en una diapositiva de referencias."], exitOn: "c10",
        cards: {
          c01: { setup: ["A fictional source card says: “Students who rehearse aloud remember more of their speech.” — Ms. Lee, speech teacher.", "Una tarjeta de fuente ficticia dice: «Los estudiantes que ensayan en voz alta recuerdan más de su discurso». — Sra. Lee, profesora de oratoria."],
            question: ["Which way of using it is honest?", "¿Qué forma de usarla es honesta?"], act: "choice", best: "a",
            options: [["a", "Say, “According to Ms. Lee, a speech teacher, rehearsing aloud helps you remember your speech.”", "Decir: «Según la Sra. Lee, profesora de oratoria, ensayar en voz alta ayuda a recordar el discurso»."], ["b", "Say the idea in different words as if it were your own.", "Decir la idea con otras palabras como si fuera tuya."]],
            feedback: ["The first one credits the source aloud. Changing the words does not make the idea yours.", "La primera reconoce la fuente en voz alta. Cambiar las palabras no hace tuya la idea."], fold: "more" },
          c02: { flip: true },
          c03: { question: ["Using the same fictional source card, which is a paraphrase with credit?", "Con la misma tarjeta de fuente ficticia, ¿cuál es una paráfrasis con atribución?"], act: "choice", best: "a",
            options: [["a", "Ms. Lee found that practicing out loud helps students remember.", "La Sra. Lee observó que practicar en voz alta ayuda a recordar."], ["b", "Students who rehearse aloud remember more of their speech.", "Los estudiantes que ensayan en voz alta recuerdan más de su discurso."], ["c", "I think rehearsing aloud helps you remember.", "Creo que ensayar en voz alta ayuda a recordar."]],
            feedback: ["The first uses new words and still names Ms. Lee. The second copies her exact words with no credit; the third presents her idea as yours.", "La primera usa palabras nuevas y aun así nombra a la Sra. Lee. La segunda copia sus palabras exactas sin atribución; la tercera presenta su idea como si fuera tuya."], fold: "why" },
          c04: { question: ["Using only the details on the fictional source card, say one oral citation line out loud. Never invent a credential.", "Usando solo los datos de la tarjeta de fuente ficticia, di en voz alta una cita oral. Nunca inventes un título o credencial."], act: "respond", fold: "why" },
          c05: { setup: ["The class default: AI may give feedback on grammar and spelling in your own writing, unless your teacher sets a different permission.", "La regla general de la clase: la IA puede dar retroalimentación sobre gramática y ortografía en lo que tú escribes, salvo que tu profesor fije otro permiso."],
            question: ["Which request fits?", "¿Qué petición corresponde?"], act: "choice", best: "a",
            options: [["a", "“Check my paragraph for spelling and grammar.”", "«Revisa la ortografía y la gramática de mi párrafo»."], ["b", "“Write my opening for me.”", "«Escribe mi introducción»."], ["c", "“Add statistics that sound convincing.”", "«Agrega datos que suenen convincentes»."]],
            feedback: ["Only the first. Your ideas and words stay yours; AI must not invent facts or sources. Always check the assignment's actual permission.", "Solo la primera. Tus ideas y tus palabras siguen siendo tuyas; la IA no debe inventar datos ni fuentes. Revisa siempre el permiso real de la tarea."], fold: "why" },
          c06: { question: ["Which keeps your own thinking?", "¿Cuál mantiene tu propio pensamiento?"], act: "choice", best: "a", hideRest: true,
            options: [["a", "You write your own paragraph, ask for grammar feedback, then decide how to revise it.", "Escribes tu propio párrafo, pides retroalimentación de gramática y luego decides cómo revisarlo."], ["b", "You ask AI to write a speech and present it as your own.", "Le pides a la IA que escriba un discurso y lo presentas como tuyo."]],
            feedback: ["The first: you did the thinking and made the decisions. The second is not your work.", "La primera: tú pensaste y tomaste las decisiones. La segunda no es tu trabajo."] },
          c08: { practice: true }
        } },
      "u1-keyword-rehearsal": { batch: 3, exit: ["Say your opening, then point to one cue you can shorten or clarify.", "Di tu introducción y luego señala una pista que puedas acortar o aclarar."], exitOn: "c08",
        cards: {
          c01: { question: ["Listeners can't reread a speech. What helps them follow you the first time?", "El público no puede volver a leer un discurso. ¿Qué le ayuda a seguirte la primera vez?"], act: "choice", best: "a",
            options: [["a", "A clear plan: a start, a few points and a finish", "Un plan claro: un inicio, unas pocas ideas y un cierre"], ["b", "Reading every word from a script", "Leer cada palabra de un guion"], ["c", "Speaking faster", "Hablar más rápido"]],
            feedback: ["A clear plan lets listeners follow you the first time. Today you'll build one.", "Un plan claro permite que el público te siga a la primera. Hoy vas a crear uno."], fold: "more" },
          c02: { flip: true },
          c09: { img: "card", setup: ["Topic: “my guitar.”", "Tema: «mi guitarra»."], question: ["Which sentence is a central idea?", "¿Qué oración es una idea central?"], act: "choice", best: "b",
            options: [["a", "My guitar.", "Mi guitarra."], ["b", "Learning guitar taught me patience.", "Aprender a tocar la guitarra me enseñó a tener paciencia."], ["c", "Guitars have six strings.", "Las guitarras tienen seis cuerdas."]],
            feedback: ["The second says something about the topic in one sentence. Every main point should support it.", "La segunda dice algo sobre el tema en una sola oración. Cada idea principal debe apoyarla."], fold: "why" },
          c10: { img: "card", question: ["Where does “Thank you for listening, and keep practicing!” belong?", "¿Dónde va «¡Gracias por escuchar y sigan practicando!»?"], act: "choice", best: "c",
            options: [["a", "Introduction", "Introducción"], ["b", "Body", "Desarrollo"], ["c", "Conclusion", "Conclusión"]],
            feedback: ["Conclusion: it signals the end and finishes with a line people remember.", "Conclusión: anuncia el final y cierra con una frase que se recuerda."], fold: "why" },
          c11: { img: { key: "keyword-c11", w: 1200, h: 520, alt: ["Chronological is a timeline, topical branches into groups, spatial follows positions, and problem–solution connects a problem to a response.", "El orden cronológico sigue una línea de tiempo; el temático agrupa ideas; el espacial sigue posiciones; y problema–solución conecta un problema con una respuesta."] },
            question: ["You want to tell what happened first, next and last. Which shape fits?", "Quieres contar lo que pasó primero, después y al final. ¿Qué forma encaja?"], act: "choice", best: "a",
            options: [["a", "Chronological", "Cronológico"], ["b", "Topical", "Temático"], ["c", "Spatial", "Espacial"], ["d", "Problem–solution", "Problema–solución"]],
            feedback: ["Chronological: time order, like a timeline.", "Cronológico: en orden de tiempo, como una línea de tiempo."], fold: "why" },
          c12: { question: ["Which is a signpost?", "¿Cuál es una señal?"], act: "choice", best: "a",
            options: [["a", "“First,”", "«Primero,»"], ["b", "“Now that you know how I started, let's look at how I practiced.”", "«Ahora que saben cómo empecé, veamos cómo practiqué»."], ["c", "“Guitar”", "«Guitarra»"]],
            feedback: ["“First” marks where you are: a signpost. The longer sentence is a transition: it bridges two points.", "«Primero» marca dónde estás: es una señal. La oración más larga es una transición: une dos ideas."], fold: "why" },
          c03: { img: { key: "keyword-c03", w: 1200, h: 520, alt: ["A full sentence about learning guitar and patience becomes a cue with two keywords.", "Una frase completa sobre aprender guitarra y tener paciencia se convierte en dos palabras clave."] },
            question: ["Say the same idea using only the keyword cue. Which word helps you remember what you learned?", "Di la misma idea usando solo las palabras clave. ¿Qué palabra te recuerda lo que aprendiste?"], act: "respond", fold: "why" },
          c04: { question: ["Which note helps you look up and keep talking?", "¿Qué nota te ayuda a levantar la vista y seguir hablando?"], act: "choice", best: "a", hideRest: true,
            options: [["a", "Opening: guitar • first lesson • patience • keep practicing.", "Introducción: guitarra • primera clase • paciencia • seguir practicando."], ["b", "A full sentence written out word for word.", "Una oración completa escrita palabra por palabra."]],
            feedback: ["Brief cues help you look up and speak in your own words. If you need a more detailed cue as an accommodation, that's fine.", "Las pistas breves te ayudan a levantar la vista y hablar con tus palabras. Si necesitas una pista más detallada como adaptación, está bien."] },
          c06: { practice: true },
          c08: { img: "card" }
        } },
      "u1-transactional-communication": { batch: 1, exit: ["Which feedback in today's lesson changed a message? Say how.", "¿Qué retroalimentación de la lección de hoy cambió un mensaje? Di cómo."], exitOn: "c10",
        cards: {
          c01: { setup: ["Jordan explains a direction. Maya asks, “Do you mean the top left?” Jordan restates it.", "Jordan da una indicación. Maya pregunta: «¿Te refieres a la parte de arriba a la izquierda?». Jordan la vuelve a explicar."],
            question: ["Which action is feedback, and how does it change Jordan's next message?", "¿Qué acción es retroalimentación y cómo cambia el siguiente mensaje de Jordan?"], act: "respond", fold: "more" },
          c11: { img: "card", setup: ["A prerecorded announcement plays over the school speakers.", "Por los altavoces de la escuela se oye un anuncio grabado."],
            question: ["Can anyone in the classroom change what the announcer says next?", "¿Puede alguien en el salón cambiar lo que dirá a continuación quien hace el anuncio?"], act: "choice", best: "b",
            options: [["a", "Yes, by asking a question", "Sí, si hace una pregunta"], ["b", "No, the message only travels one way", "No, el mensaje solo va en una dirección"]],
            feedback: ["No. Nothing travels back to the announcer while it plays. That is the linear model.", "No. Nada le llega de vuelta a quien hace el anuncio mientras se reproduce. Ese es el modelo lineal."], fold: "why" },
          c02: { flip: true },
          c12: { question: ["What can't the recorded announcer do?", "¿Qué no puede hacer quien grabó el anuncio?"], act: "choice", best: "a",
            options: [["a", "See a confused face or hear a question", "Ver una cara de confusión u oír una pregunta"], ["b", "Use words", "Usar palabras"], ["c", "Reach every classroom", "Llegar a todos los salones"]],
            feedback: ["Right: no feedback reaches the announcer, so nobody can ask “Which lunch?” in the moment.", "Así es: ninguna retroalimentación le llega a quien hizo el anuncio, así que nadie puede preguntar «¿Qué almuerzo?» en ese momento."], fold: "why" },
          c04: { img: "card", setup: ["Now picture a live conversation. While you explain, your partner frowns and asks a question.", "Ahora imagina una conversación en vivo. Mientras explicas, tu compañero frunce el ceño y hace una pregunta."],
            question: ["Which model fits a conversation where both people send and receive at the same time?", "¿Qué modelo corresponde a una conversación en la que las dos personas envían y reciben al mismo tiempo?"], act: "choice", best: "b",
            options: [["a", "The linear model", "El modelo lineal"], ["b", "The transactional model", "El modelo transaccional"]],
            feedback: ["The transactional model: both people send and receive at once. A frown or a question is a clue, not proof of understanding.", "El modelo transaccional: las dos personas envían y reciben a la vez. Un ceño fruncido o una pregunta es una pista, no una prueba de comprensión."], fold: "why" },
          c03: { flip: true },
          c16: { flip: true },
          c13: { question: ["For a fictional student, name one experience that could shape how they hear the word “speech.”", "Para un estudiante ficticio, menciona una experiencia que podría influir en cómo entiende la palabra «discurso»."], act: "respond", fold: "why" },
          c05: { img: { key: "transactional-c05", w: 1200, h: 520, alt: ["One student says to open the outline. The listener asks whether they mean the speaking outline.", "Un estudiante dice que abra el esquema. Quien escucha pregunta si se refiere al esquema de exposición."] },
            question: ["What could the first speaker say next so both students know which outline to open?", "¿Qué podría decir ahora la primera persona para que ambos sepan cuál esquema abrir?"], act: "respond" },
          c14: { img: "card", setup: ["Compare the drawings of the models.", "Compara los dibujos de los modelos."],
            question: ["Which one fits a live speech where the speaker reads the audience?", "¿Cuál corresponde a un discurso en vivo en el que quien habla observa al público?"], act: "choice", best: "c",
            options: [["a", "Linear", "Lineal"], ["b", "Interactional (college extension)", "Interaccional (ampliación universitaria)"], ["c", "Transactional", "Transaccional"]],
            feedback: ["Transactional: the speaker and the audience send and receive at the same time. The interactional model, which takes turns, is the college extension.", "Transaccional: quien habla y el público envían y reciben al mismo tiempo. El modelo interaccional, por turnos, es la ampliación universitaria."], fold: "why" },
          c07: { practice: true }
        } }
    }
  };
  Object.keys(LW.lessons).forEach(function (k) { var C = LW.lessons[k].cards; Object.keys(C).forEach(function (id) { C[id].lw = true; }); });
  function lwOn(L) { return !!(L && LW.lessons[L.id]); }
  function lwOf(L, c) { return lwOn(L) && c ? LW.lessons[L.id].cards[c.id] || null : null; }
  /** PRIVATE pilot (Dec 15): is a Practice Studio placed on this card (js/practice-studio.js)? */
  function studioOn(L, c) { return !!(L && c && root.SLPracticeStudio && root.SLPracticeStudio.covers(L.id, c.id)); }
  function lws(k, o) { return LW.s[k][o.lang === "es" ? 1 : 0]; }
  /** The cards a new completion must try once (Lessons 2–10 overlay): cards with a quick activity, checks, scenario
      questions and practice. Pure; tested. */
  function lwGated(L, cards, scen) {
    if (!lwOn(L)) return [];
    if (pitchPath(L) && cards.length===8) return [];
    var HON = null, C9 = root.SLCardChecks;
    function hon() { if (HON === null) HON = !!(C9 && C9.honored && C9.scoredOnly(L.id) && C9.honored(L.id, cards.filter(function (c) { var w = lwOf(L, c); return C9.original(L.id, c.id) || (w && w.act === "choice" && w.best) || (c.type === "check" && c.check); }).map(function (c) { return c.id; }))); return HON; }
    return cards.filter(function (c) {
      if (L.id==="u1-ethical-communication" && c.id==="c04") return false;
      var w = lwOf(L, c), s = scen && scen[L.id + ":" + c.id];
      if (((w && w.act === "choice" && w.best) || (c.type === "check" && c.check)) && root.SLCardChecks && root.SLCardChecks.superseded && (root.SLCardChecks.superseded(L.id, c.id, true) || hon())) return false;   // Dec 17: superseded, or optional for an honored earlier completion   // Dec 17: superseded scored question = optional practice, never gates
      return (w && w.act) || c.type === "check" || (c.type === "practice" && !studioOn(L, c)) || (s && (s.hook || c.type === "example")); }).map(function (c) { return c.id; });   // pilot: a Practice Studio never gates Continue
  }

  /* ---------- validation ---------- */
  /** A collector: errors block publishing; warnings are for review. Each entry is "where: what". */
  function report() {
    var r = { errors: [], warnings: [] };
    r.err = function (where, what) { r.errors.push(where + ": " + what); };
    r.warn = function (where, what) { r.warnings.push(where + ": " + what); };
    return r;
  }
  /** A bilingual field. kind "text" = string per language, "list" = array of strings per language.
      English is always required. Spanish may be empty only while the Spanish review is a draft. */
  function pair(r, where, v, o) {
    o = o || {};
    if (v == null) { if (!o.optional) r.err(where, "required {en, es} field is missing"); return false; }
    if (!isObj(v)) { r.err(where, "must be an object {en, es}"); return false; }
    LANGS.forEach(function (lg) {
      var x = v[lg], list = o.kind === "list";
      if (x == null) { r.err(where + "." + lg, "missing"); return; }
      if (list ? !Array.isArray(x) || !x.every(str) : !str(x)) { r.err(where + "." + lg, list ? "must be a list of strings" : "must be a string"); return; }
      var empty = list ? !x.length || x.every(function (s) { return !norm(s); }) : !norm(x);
      if (empty && lg === "en") r.err(where + ".en", "English text is required");
      if (empty && lg === "es") { if (o.esApproved) r.err(where + ".es", "Spanish is empty but the Spanish review is approved"); else o.missingEs && o.missingEs.push(where); }
      if (list && o.sameLength && lg === "es" && !empty && Array.isArray(v.en) && x.length !== v.en.length) r.err(where, "English and Spanish lists have different lengths");
      textsOf(x).forEach(function (t) { scanText(r, where + "." + lg, t, o); });
    });
    return true;
  }
  /** Text rules for anything a student reads. */
  function scanText(r, where, t, o) {
    if (/<\/?[a-z][^>]*>/i.test(t)) r.err(where, "HTML is not allowed (use **bold** only)");
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t)) r.err(where, "contains an email address");
    if (/(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/.test(t)) r.err(where, "contains what looks like a phone number");
    if (/localhost|127\.0\.0\.1/i.test(t)) r.err(where, "contains a local address");
    if (/https?:\/\//i.test(t)) r.warn(where, "a web address in student text; use a lab or source link instead");
    if (/\b20\d\d-\d\d-\d\d\b/.test(t)) r.err(where, "contains a date; the schedule decides dates");
    if (/\b\d+\s*(points?|pts|puntos)\b|\b(due dates?|is due|are due|due on|due by|graded|grading|calificad[oa]s?|fecha de entrega)\b/i.test(t)) r.warn(where, "grading language; content files never set due dates, points or grades (check this is only an explanation)");
    if (o && o.placeholderSeen && PLACEHOLDER.test(t)) o.placeholderSeen.hit = true;
    if (o && o.wordLimit && words(t) > o.wordLimit) r.warn(where, words(t) + " words; cards are meant to be short (about 40–90 words)");
  }
  function semver(v) { return str(v) && /^\d+\.\d+\.\d+$/.test(v); }
  function validCheck(r, where, c, o, ids) {
    if (!isObj(c)) { r.err(where, "must be an object"); return; }
    if (!str(c.id) || !SHORT_ID.test(c.id)) r.err(where + ".id", "a short lowercase id is required");
    else if (ids[c.id]) r.err(where + ".id", "duplicate id \"" + c.id + "\" in this file"); else ids[c.id] = 1;
    if (["single", "multi"].indexOf(c.kind) < 0) r.err(where + ".kind", "must be single or multi");
    pair(r, where + ".prompt", c.prompt, o);
    var opts = Array.isArray(c.options) ? c.options : [];
    if (opts.length < 2 || opts.length > 5) r.err(where + ".options", "2–5 options are required");
    var oid = {}, right = 0;
    opts.forEach(function (op, i) {
      var w = where + ".options[" + i + "]";
      if (!isObj(op)) { r.err(w, "must be an object"); return; }
      if (!str(op.id) || !SHORT_ID.test(op.id)) r.err(w + ".id", "a short id is required"); else if (oid[op.id]) r.err(w + ".id", "duplicate option id"); else oid[op.id] = 1;
      if (typeof op.correct !== "boolean") r.err(w + ".correct", "must be true or false");
      if (op.correct === true) right++;
      pair(r, w + ".text", op.text, o);
      pair(r, w + ".feedback", op.feedback, o);
    });
    if (c.kind === "single" && right !== 1) r.err(where, "a single-answer check needs exactly one correct option (found " + right + ")");
    if (c.kind === "multi" && right < 1) r.err(where, "a multiple-answer check needs at least one correct option");
    pair(r, where + ".explanation", c.explanation, o);
    if (c.narration != null) pair(r, where + ".narration", c.narration, Object.assign({}, o, { optional: true }));
  }
  function validLink(r, where, l, o, ctx) {
    if (!isObj(l)) { r.err(where, "must be an object"); return; }
    var kinds = ["lab", "studio", "route"].filter(function (k) { return l[k] != null; });
    if (kinds.length !== 1) r.err(where, "exactly one of lab, studio or route is required");
    if (l.lab != null && ctx.labs && !ctx.labs[l.lab]) r.err(where + ".lab", "\"" + l.lab + "\" is not a lab in units.json");
    if (l.studio != null && ctx.studios && !ctx.studios[l.studio]) r.err(where + ".studio", "\"" + l.studio + "\" is not an experience in studios.json");
    if (l.studio != null && ctx.studios && ctx.studios[l.studio] && ctx.studios[l.studio].status !== "available") r.warn(where + ".studio", "\"" + l.studio + "\" is not available yet, so it will not link");
    if (l.route != null && ROUTES.indexOf(l.route) < 0) r.err(where + ".route", "\"" + l.route + "\" is not a known student route (" + ROUTES.join(", ") + ")");
    pair(r, where + ".why", l.why, o);
  }
  function validNarr(r, where, v, o) { if (v != null) pair(r, where + ".narration", v, Object.assign({}, o, { optional: true })); }

  /** Validate one concept lesson. ctx: { file (name without .json), labs, studios (id → entry), mediaExists (path → bool),
      glossary (id → true, optional) }. Returns { errors, warnings, missingEs }. */
  function validateLesson(L, ctx) {
    ctx = ctx || {};
    var r = report(), missingEs = [], seen = { hit: false };
    if (!isObj(L)) { r.err("lesson", "must be a JSON object"); return r; }
    if (L.schema !== SCHEMA) r.err("schema", "must be " + SCHEMA);
    if (!str(L.id) || !ID_RE.test(L.id)) r.err("id", "must look like u6-ethos-pathos-logos (unit, then lowercase words joined by hyphens), or x-occasion-toast for Extended Learning");
    if (ctx.file && L.id !== ctx.file) r.err("id", "\"" + L.id + "\" does not match the file name \"" + ctx.file + ".json\"");
    if (!semver(L.version)) r.err("version", "must be MAJOR.MINOR.PATCH, e.g. 0.1.0");
    if (STATUSES.indexOf(L.status) < 0) r.err("status", "must be placeholder, draft or approved");
    var rv = isObj(L.review) ? L.review : {};
    LANGS.forEach(function (lg) { if (REVIEWS.indexOf(rv[lg]) < 0) r.err("review." + lg, "must be draft or approved"); });
    var esOk = rv.es === "approved";
    var o = { esApproved: esOk, missingEs: missingEs, placeholderSeen: seen };
    if (!str(L.updated) || !/^\d{4}-\d{2}-\d{2}$/.test(L.updated)) r.err("updated", "must be YYYY-MM-DD");
    if (!Array.isArray(L.changes) || !L.changes.length) r.err("changes", "at least one change entry is required");
    else {
      L.changes.forEach(function (c, i) { if (!isObj(c) || !semver(c.version) || !str(c.date) || !str(c.by) || !str(c.note)) r.err("changes[" + i + "]", "needs version, date, by and note"); });
      if (L.changes[L.changes.length - 1].version !== L.version) r.warn("changes", "the last entry's version is not the lesson version " + L.version);
    }
    if (!Array.isArray(L.authors) || !L.authors.length || !L.authors.every(function (a) { return isObj(a) && str(a.role) && str(a.name); })) r.err("authors", "list each author as { role, name }");
    pair(r, "title", L.title, o); pair(r, "summary", L.summary, o); pair(r, "essentialQuestion", L.essentialQuestion, o);
    var path = L.path || "all";
    if (["all", "hs", "col"].indexOf(path) < 0) r.err("path", "must be all, hs or col");
    // Objectives: the targets of these cards. The day's objectives stay in lessons.json.
    if (!isObj(L.objectives)) r.err("objectives", "required: { learn, lang, college? }");
    else { pair(r, "objectives.learn", L.objectives.learn, o); pair(r, "objectives.lang", L.objectives.lang, o); if (L.objectives.college != null) pair(r, "objectives.college", L.objectives.college, o); }
    if (L.objectiveCheck != null) r.err("objectiveCheck", "objective checks now live in data/learn/objective-checks.json, keyed by lesson day, so they match that day's objectives");
    // Alignment
    var al = L.alignment;
    if (!isObj(al)) r.err("alignment", "required");
    else {
      // C8: exactly one of unit (core, u1–u6) or area (Extended Learning, x- ids). An x- lesson never has a unit (no unit 7).
      if (str(L.id) && EXT_ID_RE.test(L.id)) {
        if (al.unit != null) r.err("alignment.unit", "an Extended Learning lesson has an area, never a unit");
        if (!str(al.area) || !SHORT_ID.test(al.area)) r.err("alignment.area", "required for an Extended Learning lesson (for example special-occasion)");
        else if (ctx.areas && !ctx.areas[al.area]) r.err("alignment.area", "\"" + al.area + "\" is not an area in data/learn/index.json extended.areas");
      } else {
        if (al.area != null) r.err("alignment.area", "a core lesson has a unit, never an area");
        if (!(al.unit >= 1 && al.unit <= 6)) r.err("alignment.unit", "must be 1–6");
        else if (str(L.id) && CORE_ID_RE.test(L.id) && Number(L.id[1]) !== al.unit) r.err("alignment.unit", "unit " + al.unit + " does not match the id prefix " + L.id.slice(0, 2));
      }
      if (!str(al.module) || !al.module) r.err("alignment.module", "required");
      if (!str(al.topic) || !al.topic) r.err("alignment.topic", "required");
      if (!Array.isArray(al.textbook)) r.err("alignment.textbook", "a list (may be empty)");
      else al.textbook.forEach(function (t, i) { if (!isObj(t) || !(t.chapter >= 1 && t.chapter <= 15)) r.err("alignment.textbook[" + i + "]", "needs a chapter number"); });
      if (al.related != null && !(Array.isArray(al.related) && al.related.every(function (x) { return ID_RE.test(x); }))) r.err("alignment.related", "a list of lesson ids");
    }
    // Minutes per pathway
    var m = L.minutes, hasCol = cardsFor(L, "col").length > cardsFor(L, "hs").length;
    if (!isObj(m)) r.err("minutes", "required: { hs, col } estimated minutes for each pathway");
    else {
      if (path !== "col" && !(m.hs > 0 && m.hs <= 60)) r.err("minutes.hs", "estimated high school minutes (1–60)");
      if (path !== "hs" && !(m.col > 0 && m.col <= 60)) r.err("minutes.col", "estimated college minutes (1–60)");
      if (m.hs > 0 && m.col > 0 && m.col < m.hs) r.err("minutes", "college minutes include the college cards, so they cannot be less than high school minutes");
      if (hasCol && m.hs > 0 && m.col === m.hs) r.warn("minutes", "there are college-only cards but college and high school minutes are the same");
    }
    // Vocabulary
    var vocab = {};
    (Array.isArray(L.vocabulary) ? L.vocabulary : L.vocabulary == null ? [] : (r.err("vocabulary", "must be a list"), [])).forEach(function (t, i) {
      var w = "vocabulary[" + i + "]";
      if (!isObj(t) || !str(t.id) || !SHORT_ID.test(t.id)) { r.err(w + ".id", "a short lowercase id is required"); return; }
      if (vocab[t.id]) r.err(w + ".id", "duplicate term id"); vocab[t.id] = 1;
      pair(r, w + ".term", t.term, o); pair(r, w + ".def", t.def, o);
      if (t.example != null) pair(r, w + ".example", t.example, o);
      validNarr(r, w, t.narration, o);
      if (t.glossary != null && ctx.glossary && !ctx.glossary[t.glossary]) r.warn(w + ".glossary", "\"" + t.glossary + "\" is not in the glossary");
      // Refinement C: optional pronunciation respellings (one or both languages) and a cognate marker.
      if (t.pronounce != null) {
        if (!isObj(t.pronounce) || !LANGS.some(function (lg) { return str(t.pronounce[lg]) && norm(t.pronounce[lg]); })) r.err(w + ".pronounce", "{ en?, es? }: a short respelling such as \"EE-thohs\" in at least one language");
        else LANGS.forEach(function (lg) { var x = t.pronounce[lg]; if (x == null) return; if (!str(x)) r.err(w + ".pronounce." + lg, "a string"); else { if (words(x) > 6 || x.length > 40) r.err(w + ".pronounce." + lg, "keep it short (a respelling, not a sentence)"); scanText(r, w + ".pronounce." + lg, x, o); } });
      }
      if (t.cognate != null && typeof t.cognate !== "boolean") r.err(w + ".cognate", "true when the English and Spanish terms are cognates");
    });
    // Sources and rights
    var src = {}, blocked = [];
    if (!Array.isArray(L.sources) || !L.sources.length) r.err("sources", "list every source, including { type: \"original\" }");
    else L.sources.forEach(function (s, i) {
      var w = "sources[" + i + "]";
      if (!isObj(s) || !str(s.id) || !SHORT_ID.test(s.id)) { r.err(w + ".id", "a short id is required"); return; }
      if (src[s.id]) r.err(w + ".id", "duplicate source id"); src[s.id] = s;
      if (SOURCE_TYPES.indexOf(s.type) < 0) r.err(w + ".type", "must be one of " + SOURCE_TYPES.join(", "));
      if (SOURCE_USES.indexOf(s.use) < 0) r.err(w + ".use", "must be one of " + SOURCE_USES.join(", "));
      if (!str(s.title) || !s.title) r.err(w + ".title", "required");
      if (s.url != null && !/^https:\/\//.test(s.url)) r.err(w + ".url", "must start with https://");
      var lic = s.license;
      var licOk = lic === "original" || lic === "public domain" || lic === "permission" || lic === "pending" || /^CC (BY|BY-SA|BY-NC|BY-NC-SA|BY-ND|BY-NC-ND) \d\.\d$/.test(lic || "") || lic === "CC0 1.0";
      if (!licOk) r.err(w + ".license", "must be original, public domain, permission, pending, CC0 1.0 or a Creative Commons code such as CC BY 4.0");
      if (/^CC /.test(lic || "") && !/^https:\/\/creativecommons\.org\//.test(s.licenseUrl || "")) r.warn(w + ".licenseUrl", "add the license's creativecommons.org address");
      if (s.type === "original" && lic !== "original") r.err(w + ".license", "original writing uses license \"original\"");
      var needsRights = s.type === "legacy-adapted" || s.type === "licensed" || lic === "pending" || lic === "permission";
      if (needsRights && typeof s.rightsConfirmed !== "boolean") r.err(w + ".rightsConfirmed", "required (true or false) for " + (lic === "pending" ? "a pending license" : s.type + " material"));
      if (needsRights && s.rightsConfirmed !== true) blocked.push(s.id);
      if (lic === "pending" && s.rightsConfirmed === true) r.err(w, "a pending license cannot have confirmed rights; record the actual license");
    });
    // Refinement A: textbook readings. Lessons add optional "explore" section links; an "assigned" entry may only refer to a
    // chapter the pacing already assigns on one of this lesson's placement days (assignments come from pacing, never from here).
    var reads = {}, eds = {};
    ((ctx.textbooks && ctx.textbooks.editions) || EDITIONS.map(function (id) { return id === "lumen" ? { id: id, pathways: ["hs"], supplemental: true, host: "courses.lumenlearning.com" } : { id: id, pathways: id === "manifold-4.2" ? ["col"] : ["hs"] }; })).forEach(function (e) { eds[e.id] = e; });
    if (L.readings != null) (Array.isArray(L.readings) ? L.readings : (r.err("readings", "must be a list"), [])).forEach(function (x, i) {
      var w = "readings[" + i + "]";
      if (!isObj(x) || !str(x.id) || !SHORT_ID.test(x.id)) { r.err(w + ".id", "a short id such as r1"); return; }
      if (reads[x.id]) r.err(w + ".id", "duplicate reading id"); reads[x.id] = x;
      var ed = eds[x.edition];
      if (!ed) r.err(w + ".edition", "must be one of " + Object.keys(eds).join(", "));
      if (["hs", "col"].indexOf(x.path) < 0) r.err(w + ".path", "hs or col (each edition serves one pathway)");
      else if (ed && ed.pathways.indexOf(x.path) < 0) r.err(w + ".path", x.edition + " is the " + ed.pathways.join("/") + " edition, not " + x.path);
      if (["explore", "assigned"].indexOf(x.role) < 0) r.err(w + ".role", "explore (optional) or assigned");
      if (ed && ed.supplemental) { if (x.role !== "explore") r.err(w + ".role", x.edition + " is optional supplemental reading: explore only, never assigned"); if (x.chapter != null || x.section != null) r.err(w + ".chapter", x.edition + " has no textbook chapters; link the page"); }   // Dec 17: Lumen pages
      else if (!(x.chapter >= 1 && x.chapter <= 15 && Math.floor(x.chapter) === x.chapter)) r.err(w + ".chapter", "1–15");
      if (x.section != null && !(str(x.section) && /^\d{1,2}\.\d{1,2}$/.test(x.section))) r.err(w + ".section", "like \"13.2\"");
      if (x.section != null && x.chapter && String(x.section).split(".")[0] !== String(x.chapter)) r.err(w + ".section", "section " + x.section + " is not in chapter " + x.chapter);
      pair(r, w + ".title", x.title, o);
      if (!str(x.url) || !/^https:\/\//.test(x.url)) r.err(w + ".url", "an https address");
      else if (ed && ed.host && x.url.indexOf("https://" + ed.host + "/") !== 0) r.err(w + ".url", "must be on " + ed.host + " (the " + x.edition + " site)");
      if (x.why != null) pair(r, w + ".why", x.why, o);
      if (x.role === "assigned" && ctx.assignedChapters) {
        var a = ctx.assignedChapters(L.id, x.path) || [];
        if (a.indexOf(x.chapter) < 0) r.err(w + ".role", "the pacing doesn't assign chapter " + x.chapter + " on this lesson's planned days; use role \"explore\" (lessons never create assignments)");
      }
    });
    // Cards
    var cards = Array.isArray(L.cards) ? L.cards : (r.err("cards", "required list"), []);
    var cid = {}, checkIds = {};
    cards.forEach(function (c, i) {
      var w = "cards[" + i + "]" + (c && str(c.id) ? " (" + c.id + ")" : "");
      if (!isObj(c)) { r.err(w, "must be an object"); return; }
      if (!str(c.id) || !/^c\d{2,3}$/.test(c.id)) r.err(w + ".id", "card ids look like c01, c02 …");
      else if (cid[c.id]) r.err(w + ".id", "duplicate card id"); else cid[c.id] = 1;
      if (CARD_TYPES.indexOf(c.type) < 0) { r.err(w + ".type", "must be one of " + CARD_TYPES.join(", ")); return; }
      if (c.path != null && ["all", "hs", "col"].indexOf(c.path) < 0) r.err(w + ".path", "must be all, hs or col");
      if (path !== "all" && c.path && c.path !== "all" && c.path !== path) r.err(w + ".path", "this lesson is only for the " + path + " pathway");
      pair(r, w + ".heading", c.heading, o);
      if (isObj(c.heading) && words(c.heading.en) > 10) r.warn(w + ".heading", "headings are meant to be short (about 8 words)");
      if (!Array.isArray(c.sourceIds) || !c.sourceIds.length) r.err(w + ".sourceIds", "required: the sources this card uses (e.g. [\"s-original\"])");
      else c.sourceIds.forEach(function (s) { if (!src[s]) r.err(w + ".sourceIds", "\"" + s + "\" is not in sources"); });
      var bo = Object.assign({}, o, { kind: "list", wordLimit: WORD_WARN });
      var needsBody = c.type === "intro" || c.type === "concept";
      if (needsBody || c.body != null) pair(r, w + ".body", c.body, Object.assign({}, bo, { optional: !needsBody }));
      if (c.list != null) pair(r, w + ".list", c.list, Object.assign({}, o, { kind: "list", sameLength: true }));
      if (c.minutes != null && !(c.minutes > 0 && c.minutes <= 30)) r.err(w + ".minutes", "1–30");
      validNarr(r, w, c.narration, o);
      if (c.audio != null) r.err(w + ".audio", "recordings are listed in data/narration.json, not in lesson files (see Narration)");
      if (c.readingIds != null) { if (!Array.isArray(c.readingIds) || !c.readingIds.length) r.err(w + ".readingIds", "a list of reading ids"); else c.readingIds.forEach(function (id) { if (!reads[id]) r.err(w + ".readingIds", "\"" + id + "\" is not in readings"); else if (reads[id].role !== "explore") r.err(w + ".readingIds", "\"" + id + "\" is an assigned reading; cards link only optional (explore) readings"); }); }
      if (c.image != null) {
        var im = c.image;
        var okPath = function (src) { return str(src) && (src.indexOf("media/learn/" + L.id + "/") === 0 || src.indexOf("media/learn/shared/") === 0) && /^media\/learn\/[a-z0-9-]+\/[a-z0-9][a-z0-9._-]*\.(svg|webp|png|jpg)$/.test(src); };
        // Refinement D: a path, or { en, es } paths when the visual contains words (both languages required).
        var variants = function (v) { return isObj(v) ? LANGS.map(function (lg) { return v[lg]; }) : [v]; };
        var okSrc = function (v) { return variants(v).every(okPath) && (!isObj(v) || Object.keys(v).every(function (k) { return LANGS.indexOf(k) >= 0; })); };
        if (!isObj(im) || !okSrc(im.src)) r.err(w + ".image.src", "must be media/learn/" + L.id + "/<name>.svg|webp|png|jpg (or media/learn/shared/…), or { en, es } with one such path per language");
        else {
          if (im.kind != null && ["diagram", "illustration", "photo", "comparison"].indexOf(im.kind) < 0) r.err(w + ".image.kind", "diagram, illustration, photo or comparison");
          if (im.ai != null && typeof im.ai !== "boolean") r.err(w + ".image.ai", "true when the image is AI-generated");
          if (im.ai === true && !/\bAI\b|IA\b|generated|generad/i.test(im.credit || "")) r.err(w + ".image.credit", "say it is AI-generated and name the tool");
          if (im.dark != null) { if (!okSrc(im.dark) || isObj(im.dark) !== isObj(im.src)) r.err(w + ".image.dark", "a dark-mode version in the same folder (per language when src is per language)"); else if (ctx.mediaExists && im.present === true) variants(im.dark).forEach(function (f) { if (!ctx.mediaExists(f)) r.err(w + ".image.dark", f + " is not in site/"); }); }
          if (typeof im.present !== "boolean") r.err(w + ".image.present", "true or false");
          if (ctx.mediaExists && im.present === true) variants(im.src).forEach(function (f) { if (!ctx.mediaExists(f)) r.err(w + ".image", "present is true but " + f + " is not in site/"); });
          if (ctx.mediaExists && im.present === false && variants(im.src).every(function (f) { return ctx.mediaExists(f); })) r.warn(w + ".image", "the file exists; set present to true");
          pair(r, w + ".image.alt", im.alt, o);
          if (im.caption != null) pair(r, w + ".image.caption", im.caption, o);
          // C9.1: a graphic with words may carry its full text version (shown folded under the figure; never narrated).
          if (im.text != null) pair(r, w + ".image.text", im.text, o);
          // TA1 follow-up (Nov 30): a discovery image shown only after the student's own attempt (reveal.prompt = the task).
          if (im.reveal != null) { if (!isObj(im.reveal)) r.err(w + ".image.reveal", "{ prompt: { en, es } }"); else pair(r, w + ".image.reveal.prompt", im.reveal.prompt, o); }
          if (!str(im.credit) || !im.credit) r.err(w + ".image.credit", "required");
          if (!str(im.license) || !im.license) r.err(w + ".image.license", "required");
          if (im.sourceId != null && !src[im.sourceId]) r.err(w + ".image.sourceId", "not in sources");
          // C9 (visual refinements): optional presentation hints. layout "hero" = image first, across the card (scenario
          // openings); size "small" = never wider than its own pixels (low-resolution contextual images). width/height =
          // the file's pixel size, so the page reserves the right space and never stretches a small picture.
          if (im.layout != null && ["hero", "inline"].indexOf(im.layout) < 0) r.err(w + ".image.layout", "hero or inline");
          if (im.size != null && im.size !== "small") r.err(w + ".image.size", "small (or leave it out)");
          if (im.layout === "hero" && im.size === "small") r.err(w + ".image.layout", "a small image can't be a hero image");
          ["width", "height"].forEach(function (f) { if (im[f] != null && !(Math.floor(im[f]) === im[f] && im[f] >= 16 && im[f] <= 8000)) r.err(w + ".image." + f, "the file's size in pixels (16–8000)"); });
          if ((im.width == null) !== (im.height == null)) r.err(w + ".image", "width and height go together");
          if (im.layout === "hero" && !(im.width >= 1200)) r.err(w + ".image.layout", "a hero image needs at least 1200 px of width (give width and height)");
          if (variants(im.src).some(function (f) { return /\.(webp|png|jpg)$/.test(f || ""); }) && im.width == null) r.warn(w + ".image", "give width and height for a raster image (no stretching, no layout shift)");
        }
      }
      if (c.mll != null) {
        if (!isObj(c.mll)) r.err(w + ".mll", "must be an object");
        else {
          if (c.mll.frames != null) pair(r, w + ".mll.frames", c.mll.frames, Object.assign({}, o, { kind: "list", sameLength: true }));
          if (c.mll.tip != null) pair(r, w + ".mll.tip", c.mll.tip, o);
          if (c.mll.visual != null) pair(r, w + ".mll.visual", c.mll.visual, o);
          (c.mll.terms || []).forEach(function (t) { if (!vocab[t]) r.err(w + ".mll.terms", "\"" + t + "\" is not in vocabulary"); });
        }
      }
      if (c.type === "vocabulary") {
        var ts = Array.isArray(c.terms) ? c.terms : [];
        if (ts.length < 1 || ts.length > 4) r.err(w + ".terms", "1–4 vocabulary ids");
        ts.forEach(function (t) { if (!vocab[t]) r.err(w + ".terms", "\"" + t + "\" is not in vocabulary"); });
      }
      if (c.type === "example") {
        var ex = Array.isArray(c.examples) ? c.examples : [];
        if (!ex.length || ex.length > 4) r.err(w + ".examples", "1–4 examples");
        ex.forEach(function (e, j) {
          if (!isObj(e) || ["example", "nonExample"].indexOf(e.kind) < 0) { r.err(w + ".examples[" + j + "].kind", "example or nonExample"); return; }
          pair(r, w + ".examples[" + j + "].text", e.text, o); pair(r, w + ".examples[" + j + "].why", e.why, o);
          // Optional descriptive label in place of "Example" / "Not an example" (e.g. "Effective use" / "Misuse").
          if (e.label != null) { pair(r, w + ".examples[" + j + "].label", e.label, o); if (isObj(e.label) && words(e.label.en) > 5) r.warn(w + ".examples[" + j + "].label", "labels are meant to be short (2–4 words)"); }
        });
      }
      if (c.type === "check") validCheck(r, w + ".check", c.check, o, checkIds);
      if (c.type === "takeaways") {
        pair(r, w + ".points", c.points, Object.assign({}, o, { kind: "list", sameLength: true }));
        var n = isObj(c.points) && Array.isArray(c.points.en) ? c.points.en.length : 0;
        if (n < 2 || n > 5) r.err(w + ".points", "2–5 takeaways");
      }
      if (c.type === "practice") {
        // Refinement B: a short speaking activity with people. Ungraded, skippable; nothing is typed, recorded or timed.
        pair(r, w + ".prompt", c.prompt, o);
        if (["partner", "solo", "group"].indexOf(c.mode) < 0) r.err(w + ".mode", "partner, solo or group");
        if (!(c.minutes >= 1 && c.minutes <= 15)) r.err(w + ".minutes", "an estimate of 1–15 minutes is required for practice");
        if (c.frames != null) pair(r, w + ".frames", c.frames, Object.assign({}, o, { kind: "list", sameLength: true }));
        if (c.tips != null) pair(r, w + ".tips", c.tips, Object.assign({}, o, { kind: "list", sameLength: true }));
        ["record", "timer", "response", "upload", "input"].forEach(function (k) { if (c[k] != null) r.err(w + "." + k, "practice cards never record, time or collect anything"); });
      }
      if (c.type === "lab") {
        var ls = Array.isArray(c.links) ? c.links : [];
        if (!ls.length || ls.length > 4) r.err(w + ".links", "1–4 links");
        ls.forEach(function (l, j) { validLink(r, w + ".links[" + j + "]", l, o, ctx); });
      }
    });
    // Card counts per pathway: 3 minimum; 6–12 is a guideline.
    ["hs", "col"].forEach(function (p) {
      if (path !== "all" && path !== p) return;
      var n = cardsFor(L, p).length;
      if (n < CARD_LIMITS.min) r.err("cards", n + " cards on the " + p + " pathway; at least " + CARD_LIMITS.min + " are needed");
      else if (n > CARD_LIMITS.max) r.err("cards", n + " cards on the " + p + " pathway; split the lesson (at most " + CARD_LIMITS.max + ")");
      else if (n > CARD_LIMITS.guideHigh) r.warn("cards", n + " cards on the " + p + " pathway; 6–12 is the guideline");
    });
    if (cards.length && cards[0].type !== "intro") r.warn("cards[0]", "the first card is usually an intro card");
    if (L.apply != null) (Array.isArray(L.apply) ? L.apply : (r.err("apply", "must be a list"), [])).forEach(function (l, i) { validLink(r, "apply[" + i + "]", l, o, ctx); });
    if (L.review != null && !isObj(L.review)) r.err("review", "must be { en, es }");
    if (L.reviewPlan != null) {
      var rp = L.reviewPlan;
      if (!isObj(rp)) r.err("reviewPlan", "must be an object");
      else {
        if (rp.cards != null) { if (!Array.isArray(rp.cards) || !rp.cards.length) r.err("reviewPlan.cards", "a list of card ids"); else rp.cards.forEach(function (c) { if (!cid[c]) r.err("reviewPlan.cards", "\"" + c + "\" is not a card"); }); }
        if (rp.intro != null) pair(r, "reviewPlan.intro", rp.intro, o);
        if (rp.minutes != null && !isObj(rp.minutes)) r.err("reviewPlan.minutes", "{ hs, col }");
      }
    }
    // Status gates
    if (seen.hit && L.status !== "placeholder") r.err("status", "the lesson contains placeholder text, so its status must be placeholder");
    if (L.status === "placeholder" && !seen.hit) r.warn("status", "status is placeholder but no placeholder text was found");
    if (L.status === "approved") {
      if (rv.en !== "approved" || rv.es !== "approved") r.err("status", "approved needs both the English and Spanish reviews approved");
      if (missingEs.length) r.err("status", "approved, but Spanish is missing in " + missingEs.length + " place(s)");
      if (blocked.length) r.err("status", "approved, but source(s) " + blocked.join(", ") + " do not have confirmed rights");
    } else if (blocked.length) r.warn("sources", "source(s) " + blocked.join(", ") + " have unconfirmed rights: fine for draft review, blocked from approval");
    if (missingEs.length && L.status !== "approved") r.warn("es", "Spanish not written yet in " + missingEs.length + " place(s)");
    r.missingEs = missingEs;
    delete r.err; delete r.warn;
    return r;
  }

  /** The manifest (data/learn/index.json). ctx: { lessonKeys (key → true), lessonFiles (id → true) }. */
  function validateManifest(M, ctx) {
    ctx = ctx || {};
    var r = report();
    if (!isObj(M) || M.schema !== SCHEMA) { r.err("index", "must be { schema: 1, placements: [...] }"); delete r.err; delete r.warn; return r; }
    var seen = {}, initial = {};
    (Array.isArray(M.placements) ? M.placements : (r.err("placements", "required list"), [])).forEach(function (p, i) {
      var w = "placements[" + i + "]";
      if (!isObj(p)) { r.err(w, "must be an object"); return; }
      if (!str(p.lesson) || !ID_RE.test(p.lesson)) r.err(w + ".lesson", "a lesson id");
      else if (!CORE_ID_RE.test(p.lesson)) r.err(w + ".lesson", "Extended Learning (x-) lessons are never placed on a planned day; list them in extended.lessons");
      if (!str(p.key) || !KEY_RE.test(p.key)) r.err(w + ".key", "a lesson key such as w13d1");
      else if (ctx.lessonKeys && !ctx.lessonKeys[p.key]) r.err(w + ".key", p.key + " is not a planned day in lessons.json");
      if (["initial", "review"].indexOf(p.kind) < 0) r.err(w + ".kind", "initial or review");
      if (!(p.order >= 1 && p.order <= 9 && Math.floor(p.order) === p.order)) r.err(w + ".order", "1–9");
      var id = p.lesson + "@" + p.key;
      if (seen[id]) r.err(w, "duplicate placement " + id); seen[id] = 1;
      if (p.kind === "initial") { if (initial[p.lesson]) r.warn(w, p.lesson + " has more than one initial placement; later ones resume nothing and start fresh"); initial[p.lesson] = p.key; }
      if (p.awaiting != null && typeof p.awaiting !== "boolean") r.err(w + ".awaiting", "true or false");
      if (ctx.lessonFiles) {
        if (!p.awaiting && !ctx.lessonFiles[p.lesson]) r.err(w, "data/learn/" + p.lesson + ".json does not exist (mark the placement awaiting: true until it is delivered)");
        if (p.awaiting && ctx.lessonFiles[p.lesson]) r.warn(w, "data/learn/" + p.lesson + ".json exists; remove awaiting to use it");
      }
      if (p.note != null && !str(p.note)) r.err(w + ".note", "a string");
      // C8 (authorized short-week protection): an optional review offered in another class for one semester and group
      // when this placement's own planned day folds there. A lesson key, never a date; never a required task or check.
      if (p.ifFolded != null) {
        if (!isObj(p.ifFolded) || !Object.keys(p.ifFolded).length) r.err(w + ".ifFolded", "{ \"spring odd\": \"w07d1\", … }");
        else Object.keys(p.ifFolded).forEach(function (g) {
          var k = p.ifFolded[g];
          if (GROUP_KEYS.indexOf(g) < 0) r.err(w + ".ifFolded", "\"" + g + "\" must be one of " + GROUP_KEYS.join(", "));
          if (!str(k) || !KEY_RE.test(k)) r.err(w + ".ifFolded." + g, "a lesson key such as w07d1");
          else if (ctx.lessonKeys && !ctx.lessonKeys[k]) r.err(w + ".ifFolded." + g, k + " is not a planned day in lessons.json");
          else if (k === p.key) r.err(w + ".ifFolded." + g, "must be another planned day");
          else if (ctx.performanceKeys && ctx.performanceKeys[k]) r.err(w + ".ifFolded." + g, k + " is a speech day (protected performance)");
        });
      }
    });
    (M.placements || []).forEach(function (p, i) {
      if (p && p.kind === "review" && initial[p.lesson] && p.key <= initial[p.lesson]) r.warn("placements[" + i + "]", "the review (" + p.key + ") comes before the initial lesson (" + initial[p.lesson] + ")");
    });
    // C8: Extended Learning catalog: areas and x- lessons, by order, never by day (no key, no date, no unit).
    if (M.extended != null) {
      var X = M.extended, areas = {}, xs = {};
      if (!isObj(X)) r.err("extended", "{ areas: [...], lessons: [...] }");
      else {
        (Array.isArray(X.areas) ? X.areas : (r.err("extended.areas", "required list"), [])).forEach(function (a, i) {
          var w = "extended.areas[" + i + "]";
          if (!isObj(a)) { r.err(w, "must be an object"); return; }
          if (!str(a.id) || !SHORT_ID.test(a.id)) r.err(w + ".id", "a short id such as special-occasion");
          else if (areas[a.id]) r.err(w + ".id", "duplicate area " + a.id); else areas[a.id] = { order: a.order, n: 0 };
          if (!(a.order >= 1 && a.order <= 99 && Math.floor(a.order) === a.order)) r.err(w + ".order", "1–99");
          ["title", "summary"].forEach(function (f) { if (!isObj(a[f]) || !str(a[f].en) || !a[f].en.trim()) r.err(w + "." + f, "English is required"); else if (a[f].es != null && !str(a[f].es)) r.err(w + "." + f + ".es", "a string"); });
          ["key", "date", "unit", "week"].forEach(function (f) { if (a[f] != null) r.err(w + "." + f, "an area is never tied to the calendar or a unit"); });
        });
        var orders = {};
        (Array.isArray(X.lessons) ? X.lessons : (r.err("extended.lessons", "required list"), [])).forEach(function (e, i) {
          var w = "extended.lessons[" + i + "]";
          if (!isObj(e)) { r.err(w, "must be an object"); return; }
          if (!str(e.lesson) || !EXT_ID_RE.test(e.lesson)) r.err(w + ".lesson", "an Extended Learning id such as x-occasion-toast");
          else if (xs[e.lesson]) r.err(w, "duplicate entry " + e.lesson); else xs[e.lesson] = true;
          if (!str(e.area) || !areas[e.area]) r.err(w + ".area", "\"" + e.area + "\" is not one of extended.areas");
          else areas[e.area].n++;
          if (!(e.order >= 1 && e.order <= 99 && Math.floor(e.order) === e.order)) r.err(w + ".order", "1–99");
          else { var ok = (e.area || "") + "#" + e.order; if (orders[ok]) r.err(w + ".order", "two lessons share order " + e.order + " in " + e.area); orders[ok] = true; }
          ["key", "date", "kind", "unit", "week", "due", "points", "required"].forEach(function (f) { if (e[f] != null) r.err(w + "." + f, "Extended Learning is optional and independent of the calendar: no " + f); });
          if (e.awaiting != null && typeof e.awaiting !== "boolean") r.err(w + ".awaiting", "true or false");
          if (ctx.lessonFiles && str(e.lesson)) {
            if (!e.awaiting && !ctx.lessonFiles[e.lesson]) r.err(w, "data/learn/" + e.lesson + ".json does not exist (mark it awaiting: true until it is delivered)");
            if (e.awaiting && ctx.lessonFiles[e.lesson]) r.warn(w, "data/learn/" + e.lesson + ".json exists; remove awaiting to use it");
          }
        });
        Object.keys(areas).forEach(function (a) { if (!areas[a].n) r.warn("extended.areas", a + " has no lessons"); });
      }
    }
    delete r.err; delete r.warn;
    return r;
  }
  /** C8: the Extended Learning catalog, areas and lessons in order. keep(id) decides which lessons this viewer sees
      (approved only for students); an area with no kept lesson is left out. Never dates, keys or required work. */
  function extendedCatalog(M, keep) {
    var X = M && isObj(M.extended) ? M.extended : null; if (!X) return [];
    keep = keep || function () { return true; };
    var by = function (a, b) { return (a.order || 0) - (b.order || 0); };
    return (X.areas || []).slice().sort(by).map(function (a) {
      var ls = (X.lessons || []).filter(function (e) { return e.area === a.id && !e.awaiting && keep(e.lesson); }).sort(by);
      return { id: a.id, title: a.title, summary: a.summary, lessons: ls.map(function (e) { return { id: e.lesson, order: e.order, placement: e.lesson + "@extended" }; }) };
    }).filter(function (a) { return a.lessons.length; });
  }

  /** Objective comprehension checks (data/learn/objective-checks.json), keyed by lesson day so they match lessons.json.
      ctx: { lessons: lessons.json days }. */
  function objectivesRev(day) {
    if (!day) return null;
    return rev([day.learn && day.learn.en, day.lang && day.lang.en, day.col && day.col.en].filter(Boolean).join("\n"));
  }
  function validateObjectiveChecks(F, ctx) {
    ctx = ctx || {};
    var r = report();
    if (!isObj(F) || F.schema !== SCHEMA || !isObj(F.days)) { r.err("objective-checks", "must be { schema: 1, days: { \"wWWdD\": {...} } }"); delete r.err; delete r.warn; return r; }
    var ids = {};
    Object.keys(F.days).forEach(function (k) {
      var e = F.days[k], w = "days." + k, day = ctx.lessons && ctx.lessons[k];
      if (!KEY_RE.test(k)) { r.err(w, "not a lesson key"); return; }
      if (ctx.lessons && !day) { r.err(w, "not a planned day in lessons.json"); return; }
      if (!isObj(e)) { r.err(w, "must be an object"); return; }
      if (STATUSES.indexOf(e.status) < 0) r.err(w + ".status", "placeholder, draft or approved");
      var rv = isObj(e.review) ? e.review : {};
      LANGS.forEach(function (lg) { if (REVIEWS.indexOf(rv[lg]) < 0) r.err(w + ".review." + lg, "draft or approved"); });
      if (!str(e.objectivesRev) || !/^[0-9a-f]{8}$/.test(e.objectivesRev)) r.err(w + ".objectivesRev", "the revision of the day's objectives these checks were written for (8 hex digits; the validator prints it)");
      else if (day && e.objectivesRev !== objectivesRev(day)) (e.status === "approved" ? r.err : r.warn)(w + ".objectivesRev", "the day's objectives in lessons.json have changed since these checks were written (now " + objectivesRev(day) + "); re-check the alignment. Until then students don't see these checks.");
      var o = { esApproved: rv.es === "approved", missingEs: [], placeholderSeen: { hit: false } };
      var list = Array.isArray(e.checks) ? e.checks : (r.err(w + ".checks", "required list"), []);
      // TA3 decisions (Dec 1, 21:28, §3): "at most 2 per lesson" — the day's own checks (1 or 2) and, separately, each lesson
      // that has its own Check the Goal on that day (entries marked lesson: <id>; 1 or 2 each). Before: 1–2 in all.
      var dayList = list.filter(function (c) { return !(c && c.lesson); }), byLesson = {};
      list.forEach(function (c) { if (c && c.lesson) byLesson[c.lesson] = (byLesson[c.lesson] || 0) + 1; });
      if (dayList.length < 1 || dayList.length > 2) r.err(w + ".checks", "1 or 2 quick checks per day (about a minute each)");
      Object.keys(byLesson).forEach(function (l) { if (byLesson[l] > 2) r.err(w + ".checks", "1 or 2 quick checks for " + l + "'s own Check the Goal"); });
      list.forEach(function (c, i) {
        var cw = w + ".checks[" + i + "]";
        if (!isObj(c)) { r.err(cw, "must be an object"); return; }
        if (["learn", "lang", "col"].indexOf(c.aligns) < 0) r.err(cw + ".aligns", "learn, lang or col: which of the day's objectives this check is about");
        if (c.aligns === "col" && day && !day.col) r.err(cw + ".aligns", "this day has no college objective in lessons.json");
        var local = {}; validCheck(r, cw, c, o, local);
        if (str(c.id)) { if (ids[k + ":" + c.id]) r.err(cw + ".id", "duplicate"); ids[k + ":" + c.id] = 1; }
      });
      if (o.placeholderSeen.hit && e.status !== "placeholder") r.err(w + ".status", "contains placeholder text, so status must be placeholder");
      if (e.status === "approved" && (rv.en !== "approved" || rv.es !== "approved" || o.missingEs.length)) r.err(w + ".status", "approved needs both reviews approved and all Spanish written");
    });
    delete r.err; delete r.warn;
    return r;
  }

  /* ---------- narration (static recordings, never generated by the site) ----------
     Every recordable item has a narration id. The id fixes the file path; the script is built from the visible text
     (or an override), and its revision is compared with the revision the recording was made from. */
  var NS = {
    day: /^day:(w\d\dd[1-5]):(learn|lang|col|success|agenda|exit)$/,
    journal: /^journal:([a-z0-9-]+):(prompt|share|frames)$/,
    stage: /^stage:([a-z]+(?:-[a-z]+)?):expect$/, // C10.2: also review, speech, fallback, revisit-done, revisit-open
    assign: /^assign:([1-6]):(hs|col)$/,
    concept: /^concept:((?:u[1-6]|x)-[a-z0-9-]+):(c\d{2,3})$/,
    vocab: /^vocab:((?:u[1-6]|x)-[a-z0-9-]+):([a-z][a-z0-9-]*)$/,
    pron: /^pron:((?:u[1-6]|x)-[a-z0-9-]+):([a-z][a-z0-9-]*)$/,
    check: /^check:((?:u[1-6]|x)-[a-z0-9-]+):([a-z][a-z0-9-]*)(:explain|:opt-[a-z0-9]+)?$/,
    // Dec 7 (letter-independent narration, scheme "choice-ids"): a choice is its own clip, keyed by the choice's stable id.
    objcheck: /^objcheck:(w\d\dd[1-5]):([a-z][a-z0-9-]*)(:opt-[a-z0-9]+)?$/,
    // Nov 28 (finding 004): SkillScore questions are read part by part (question; each choice; after checking, each
    // choice's feedback and the explanation), so the narration follows the shuffled order on screen and never gives an
    // answer away before the student checks.
    skill: /^skill:((?:u[1-6]|x)-[a-z0-9-]+):([a-z0-9][a-z0-9-]*)(:(?:opt|fb)-[a-z0-9]+|:explain)?$/,
    // Dec 9, 2026 (private Phase A review): a lesson's own goals on the "What will I learn?" screen
    // (goal:<lesson>:learn|lang|col|success), read from the lesson's objectives, word for word.
    goal: /^goal:((?:u[1-6]|x)-[a-z0-9-]+):(learn|lang|col|success)$/
  };
  function parseNarrationId(id) {
    if (!str(id)) return null;
    var ns = id.split(":")[0], m = NS[ns] && id.match(NS[ns]);
    return m ? { ns: ns, a: m[1], b: m[2], c: m[3] || null } : null;
  }
  /** C10.2: step descriptions are narrated as stage:<id>:expect, where the id is the EXPECT key in lowercase with hyphens
      (revisitDone ↔ revisit-done), because narration ids and file paths are lowercase. */
  function expectKey(id) { return String(id).replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); }); }
  function expectId(key) { return String(key).replace(/[A-Z]/g, function (c) { return "-" + c.toLowerCase(); }); }
  function narrationPath(id, lang) { return "media/narration/" + id.replace(/:/g, "/") + "." + lang + ".mp3"; }
  var WORDS = {
    example: ["Example.", "Ejemplo."], nonExample: ["Not an example.", "No es un ejemplo."], why: ["Why:", "Por qué:"],
    choices: ["The choices are:", "Las opciones son:"], option: ["Option", "Opción"], exampleOf: ["Example:", "Ejemplo:"],
    eq: ["Essential question:", "Pregunta esencial:"], goal: ["Today's goal:", "Meta de hoy:"], words: ["Words for today:", "Palabras de hoy:"],
    blank: ["blank", "espacio en blanco"], // C10.4: Mr. Bennett's wording (Nov 26)
    partner: ["With a partner.", "Con un compañero."], solo: ["On your own.", "Por tu cuenta."], group: ["In a small group.", "En un grupo pequeño."]
  };
  var w = function (k, lang) { return WORDS[k][lang === "es" ? 1 : 0]; };
  var t = function (o, lang) { return isObj(o) ? (Array.isArray(o[lang]) ? o[lang].join(" ") : o[lang] || "") : ""; };
  var sent = function (s) { s = norm(s); return s && !/[.!?:;…"”»]$/.test(s) ? s + "." : s; };
  // C10.2: a sentence frame's blank (___) is read as the word "blank" / "espacio" (a voice would skip or mangle underscores).
  var blanks = function (s, lang) { return s ? s.replace(/_{2,}/g, w("blank", lang)) : s; };
  var join = function (parts) { return parts.map(sent).filter(Boolean).join(" "); };
  /** The default narration script for a concept card: what is on the card, read in order (CONTENT_SCHEMA.md, Narration). */
  function cardScript(L, c, lang, scheme) {
    var vocab = {}; (L.vocabulary || []).forEach(function (x) { vocab[x.id] = x; });
    var p = [t(c.heading, lang)];
    if (c.type === "intro") { p.push(w("eq", lang) + " " + t(L.essentialQuestion, lang)); p.push(w("goal", lang) + " " + t(L.objectives && L.objectives.learn, lang)); }
    if (c.body) p.push(t(c.body, lang));
    if (c.list && Array.isArray(c.list[lang])) p = p.concat(c.list[lang]);
    if (c.type === "vocabulary") (c.terms || []).forEach(function (id) { var x = vocab[id]; if (x) p.push(termScript(x, lang)); });
    if (c.type === "example") (c.examples || []).forEach(function (e) { p.push((e.label && norm(t(e.label, lang)) ? sent(t(e.label, lang)) : w(e.kind === "nonExample" ? "nonExample" : "example", lang)) + " " + sent(t(e.text, lang)) + " " + w("why", lang) + " " + t(e.why, lang)); });
    if (c.type === "practice") { p.push(w(c.mode === "solo" ? "solo" : c.mode === "group" ? "group" : "partner", lang)); p.push(t(c.prompt, lang)); }
    if (c.type === "check" && c.check) p.push(checkScript(c.check, lang, scheme));
    if (c.type === "takeaways" && c.points && Array.isArray(c.points[lang])) p = p.concat(c.points[lang]);
    if (c.type === "lab") (c.links || []).forEach(function (l) { p.push(t(l.why, lang)); });
    return join(p);
  }
  function termScript(x, lang) { return join([t(x.term, lang), t(x.def, lang), x.example ? w("exampleOf", lang) + " " + t(x.example, lang) : ""]); }
  /** Questions are read with lettered choices ("lettered", the scheme of every existing recording). Feedback is not
      narrated: it depends on the answer and is shown as text.
      Dec 7, 2026 (letter-independent narration, Mr. Bennett's review 11:49; proposal, OFF until data/narration.json sets
      scheme.checks = "choice-ids"): the question clip reads the prompt only and each choice is its own clip
      (…:opt-<choice id>), played beside the choice in the order shown, so moving an answer never changes a recording. */
  function checkScheme(data) { var s = data && data.narration && data.narration.scheme; return s && s.checks === "choice-ids" ? "choice-ids" : "lettered"; }
  function checkScript(c, lang, scheme) {
    if (scheme === "choice-ids") return join([t(c.prompt, lang)]);
    return join([t(c.prompt, lang), w("choices", lang)].concat((c.options || []).map(function (o, i) { return w("option", lang) + " " + String.fromCharCode(65 + i) + ": " + t(o.text, lang); })));
  }
  function optionScript(c, optId, lang) { var o = (c.options || []).filter(function (x) { return x.id === optId; })[0]; return o ? norm(t(o.text, lang)) || null : null; }
  /** The current script for a narration id, or null when the id points at nothing. data: { lessons (lessons.json days),
      journals (array), units (array), learn (id → lesson), objchecks (objective-checks.json), narration (data/narration.json),
      expect (stage id → {en, es}) }. Overrides: a card, term or check's `narration`, else narration.json items[id].script. */
  /** C10.3: what the narrator reads is the script made speakable: the on-screen bold marks (**) are dropped (a voice reads
      or garbles them, and they cost credits) and a number range is read as one ("1–2 minutes" → "1 to 2 minutes", "1 a 2"). The
      lesson text on screen is unchanged. */
  function speakable(s, lang) {
    return s.replace(/\*\*|__/g, "").replace(/([.!?])\.(?=\s|$)/g, "$1").replace(/(\d)\s*[–-]\s*(\d)/g, "$1 " + (lang === "es" ? "a" : "to") + " $2").replace(/ {2,}/g, " ").trim();
  }
  function scriptFor(id, lang, data) { var s = scriptText(id, lang, data); return s == null ? s : speakable(s, lang); }
  function scriptText(id, lang, data) {
    var p = parseNarrationId(id); if (!p) return null;
    var item = data.narration && data.narration.items && data.narration.items[id];
    var over = item && item.script && norm(item.script[lang]) ? item.script[lang] : null;
    var L, x;
    switch (p.ns) {
      case "day": {
        var d = data.lessons && data.lessons[p.a]; if (!d) return null;
        var f = d[p.b]; if (!f) return over;
        return over || blanks(Array.isArray(f[lang]) ? join(f[lang]) : norm(f[lang]) || null, lang);
      }
      case "journal": {
        var j = (data.journals || []).filter(function (z) { return z.id === p.a; })[0]; if (!j || !j[p.b]) return null;
        var js = over || (Array.isArray(j[p.b][lang]) ? join(j[p.b][lang]) : norm(j[p.b][lang]) || null);
        return over ? js : blanks(js, lang);
      }
      case "goal": {
        var GO = data.learn && data.learn[p.a] && data.learn[p.a].objectives, gf = GO && GO[p.b === "col" ? "college" : p.b];
        if (!gf) return over;
        return over || blanks(Array.isArray(gf[lang]) ? join(gf[lang]) : norm(gf[lang]) || null, lang); // blanks: as day:… (Dec 9 fix)
      }
      case "stage": { var e = data.expect && data.expect[expectKey(p.a)]; return e ? over || norm(e[lang]) || null : null; }
      case "assign": {
        var u = (data.units || []).filter(function (z) { return String(z.id) === p.a; })[0], a = u && u.assign && u.assign[p.b];
        return a ? over || (lang === "en" ? join([a.name].concat(a.req || [])) : null) : null; // assignment text is English-only today
      }
      case "concept":
        L = data.learn && data.learn[p.a]; x = L && (L.cards || []).filter(function (c) { return c.id === p.b; })[0];
        if (!x) return null; return x.narration && norm(x.narration[lang]) ? norm(x.narration[lang]) : over || cardScript(L, x, lang, checkScheme(data)) || null;
      case "vocab": case "pron":
        L = data.learn && data.learn[p.a]; x = L && (L.vocabulary || []).filter(function (v) { return v.id === p.b; })[0];
        if (!x) return null; if (p.ns === "pron") return over || norm(t(x.term, lang)) || null;
        return x.narration && norm(x.narration[lang]) ? norm(x.narration[lang]) : over || termScript(x, lang) || null;
      case "check": {
        L = data.learn && data.learn[p.a]; if (!L) return null;
        var c = (L.cards || []).map(function (k) { return k.check; }).filter(function (k) { return k && k.id === p.b; })[0];
        if (!c) return null;
        if (p.c === ":explain") return over || norm(t(c.explanation, lang)) || null;
        if (p.c) return over || optionScript(c, p.c.slice(5), lang);
        return c.narration && norm(c.narration[lang]) ? norm(c.narration[lang]) : over || checkScript(c, lang, checkScheme(data)) || null;
      }
      case "skill": {
        var B = data.skills && data.skills[p.a], sq = B && (B.questions || []).filter(function (k) { return k.id === p.b; })[0];
        if (!sq) return null; if (over) return over;
        if (!p.c) return norm(t(sq.prompt, lang)) || null;
        if (p.c === ":explain") return norm(t(sq.explain, lang)) || null;
        var so = (sq.options || []).filter(function (k) { return k.id === p.c.replace(/^:(opt|fb)-/, ""); })[0]; if (!so) return null;
        return norm(t(p.c.indexOf(":opt-") === 0 ? so.text : so.feedback, lang)) || null;
      }
      case "objcheck": {
        var oc = data.objchecks && data.objchecks.days && data.objchecks.days[p.a];
        var q = oc && (oc.checks || []).filter(function (k) { return k.id === p.b; })[0];
        if (!q) return null; if (p.c) return over || optionScript(q, p.c.slice(5), lang);
        return q.narration && norm(q.narration[lang]) ? norm(q.narration[lang]) : over || checkScript(q, lang, checkScheme(data)) || null;
      }
    }
    return null;
  }
  /** Whether a recording can be played. none = nothing listed (no player); missing = listed, file not added yet;
      stale = recorded from an older script (never played: the text changed); unreviewed = fresh, not yet approved by
      Mr. Bennett: playable only from a LOCAL copy (ctx.local: localhost or a file), never on a published site, because
      teacher view and the public development preview are not a privacy boundary (decision, Nov 25, 2026); ok = playable.
      Public prototype clearance (preview-u1-m1-beta.4, Dec 10, 2026) is a SEPARATE decision from listening approval: an
      unreviewed recording also plays on the development preview (ctx.preview: SLBuild.preview, never the student site)
      when its entry names the clearance recorded in narration.json publicPrototype (scope "public-development-preview").
      It stays reviewed: false (state "unreviewed", prototype: true); the production filter still drops it. */
  function protoCleared(N, a) {
    var P = N && N.publicPrototype;
    return !!(P && typeof P === "object" && P.scope === "public-development-preview" && typeof P.id === "string" && P.id && a && a.prototype === P.id && /^[0-9a-f]{64}$/.test(a.sha256 || ""));
  }
  function audioState(id, lang, data, ctx) {
    var item = data.narration && data.narration.items && data.narration.items[id], a = item && item[lang];
    var script = scriptFor(id, lang, data), cur = script ? rev(script) : null;
    var base = { id: id, lang: lang, src: narrationPath(id, lang), rev: cur, script: script };
    if (!a) return Object.assign(base, { state: "none" });
    if (!a.present) return Object.assign(base, { state: "missing" });
    if (!cur || a.rev !== cur) return Object.assign(base, { state: "stale", recorded: a.rev });
    if (!a.reviewed) {
      var proto = protoCleared(data.narration, a);
      return Object.assign(base, { state: "unreviewed", playable: !!(ctx && (ctx.local || (ctx.preview && proto))), prototype: proto });
    }
    return Object.assign(base, { state: "ok", playable: true });
  }
  /** data/narration.json. ctx: data for scriptFor plus mediaExists. */
  function validateNarration(N, data, ctx) {
    ctx = ctx || {};
    var r = report();
    if (!isObj(N) || N.schema !== SCHEMA || !isObj(N.items)) { r.err("narration", "must be { schema: 1, items: {} }"); delete r.err; delete r.warn; return r; }
    // C10.3: the approved narrators (Mr. Bennett, Nov 26, 2026). Optional; when present, every recording must use them.
    var P = N.production, SETS = ["stability", "similarity_boost", "style", "use_speaker_boost", "speed"];
    if (P != null) {
      if (!isObj(P) || !str(P.model) || !isObj(P.narrators) || !isObj(P.settings)) r.err("production", "needs model, narrators and settings");
      else LANGS.forEach(function (lg) {
        var n = P.narrators[lg], w = "production.narrators." + lg;
        if (!isObj(n) || !/^[A-Za-z0-9_-]{1,100}$/.test(n.voice || "") || !str(n.name) || !n.name) { r.err(w, "needs voice (an ElevenLabs voice id) and name"); return; }
        var st = P.settings[n.settings];
        if (!isObj(st)) { r.err(w + ".settings", "names a set in production.settings"); return; }
        Object.keys(st).forEach(function (k) {
          var v = st[k];
          if (SETS.indexOf(k) < 0) r.err("production.settings." + n.settings, "unknown setting " + k);
          else if (k === "use_speaker_boost" ? typeof v !== "boolean" : !(typeof v === "number" && (k === "speed" ? v >= 0.7 && v <= 1.2 : v >= 0 && v <= 1))) r.err("production.settings." + n.settings + "." + k, "out of range");
        });
      });
      if (P.reserved != null && !Array.isArray(P.reserved)) r.err("production.reserved", "a list of roles kept for other voices");
    }
    Object.keys(N.items).forEach(function (id) {
      var it = N.items[id], wh = "items[" + id + "]";
      if (!parseNarrationId(id)) { r.err(wh, "not a narration id (see CONTENT_SCHEMA.md, Narration)"); return; }
      if (!isObj(it)) { r.err(wh, "must be an object"); return; }
      if (it.script != null) pair(r, wh + ".script", it.script, { esApproved: false, missingEs: [] });
      LANGS.forEach(function (lg) {
        var a = it[lg]; if (a == null) return;
        var lw = wh + "." + lg, s = scriptFor(id, lg, Object.assign({}, data, { narration: N }));
        if (!s) r.err(lw, "there is no " + lg + " text for this id, so nothing can be recorded");
        if (!isObj(a) || typeof a.present !== "boolean" || typeof a.reviewed !== "boolean") { r.err(lw, "needs present and reviewed (true/false)"); return; }
        if (a.rev != null && !/^[0-9a-f]{8}$/.test(a.rev)) r.err(lw + ".rev", "8 hex digits");
        if (a.present && a.rev == null) r.err(lw + ".rev", "a recording must record the script revision it was made from");
        if (a.reviewed && !a.present) r.err(lw, "reviewed but not present");
        if (a.present && !a.reviewed) r.warn(lw, "not reviewed: review it on a local copy, and don't commit or publish it until Mr. Bennett has reviewed it (the repository and the development preview are public)");
        if (ctx.mediaExists) {
          var file = narrationPath(id, lg), has = ctx.mediaExists(file);
          if (a.present && !has) r.err(lw, "present is true but " + file + " is not in site/");
          if (!a.present && has) r.warn(lw, file + " exists; set present to true");
        }
        // C10.3: what each recording used and cost; it must be the approved narrator, model and settings.
        if (a.present) {
          if (a.chars != null && !(Math.floor(a.chars) === a.chars && a.chars > 0)) r.err(lw + ".chars", "the script's length in characters");
          if (a.credits != null && !(Math.floor(a.credits) === a.credits && a.credits >= 0)) r.err(lw + ".credits", "whole credits (estimated at the model's rate)");
          if (a.recorded != null && !/^\d{4}-\d\d-\d\d$/.test(a.recorded)) r.err(lw + ".recorded", "YYYY-MM-DD");
          if (isObj(P) && isObj(P.narrators) && isObj(P.narrators[lg])) {
            var nr = P.narrators[lg];
            if (a.voice !== nr.voice) r.err(lw + ".voice", "instructional narration uses the approved " + lg + " narrator (" + nr.name + ")");
            if (a.model !== P.model) r.err(lw + ".model", "the approved model is " + P.model);
            if (a.settings !== nr.settings) r.err(lw + ".settings", "the approved settings are " + nr.settings);
          }
        }
        if (a.present && s && a.rev !== rev(s)) r.warn(lw, "stale: recorded from script " + a.rev + ", the text is now " + rev(s) + ". It will not play until it is re-recorded (or the text is restored).");
      });
    });
    delete r.err; delete r.warn;
    return r;
  }
  /** Every narration id a concept lesson can have (cards, terms, pronunciations, checks, explanations). */
  function lessonNarrationIds(L, scheme) {
    var ids = [];
    (L.cards || []).forEach(function (c) {
      ids.push("concept:" + L.id + ":" + c.id);
      if (c.check) { ids.push("check:" + L.id + ":" + c.check.id); ids.push("check:" + L.id + ":" + c.check.id + ":explain");
        if (scheme === "choice-ids") (c.check.options || []).forEach(function (o) { ids.push("check:" + L.id + ":" + c.check.id + ":opt-" + o.id); }); }
    });
    (L.vocabulary || []).forEach(function (v) { ids.push("vocab:" + L.id + ":" + v.id); ids.push("pron:" + L.id + ":" + v.id); });
    return ids;
  }

  /** C10.2: every daily-lesson narration id the data can fill: objectives, success criteria, agenda and exit per planned day;
      journal prompt, sentence starters and Stand & Share per journal; and each step description. data: as scriptFor. */
  function dailyNarrationIds(data) {
    var ids = [];
    Object.keys(data.lessons || {}).sort().forEach(function (k) { ["learn", "lang", "col", "success", "agenda", "exit"].forEach(function (f) { if (data.lessons[k][f]) ids.push("day:" + k + ":" + f); }); });
    (data.journals || []).forEach(function (j) { if (j && /^[a-z0-9-]+$/.test(j.id || "")) ["prompt", "frames", "share"].forEach(function (f) { if (j[f]) ids.push("journal:" + j.id + ":" + f); }); });
    Object.keys(data.expect || EXPECT).forEach(function (k) { ids.push("stage:" + expectId(k) + ":expect"); });
    return ids;
  }

  /* ---------- placements: which concepts belong to a class meeting ---------- */
  function placementId(p) { return p.lesson + "@" + p.key; }
  /** C8 (authorized short-week protection): placements whose own planned day folds for this semester and group
      (folded(key) is true) and that name one of this meeting's keys as their fallback (ifFolded["spring odd"]).
      Each is returned with fallback = its own key. The same placement id keeps the same practice record. */
  function fallbacksFor(keys, manifest, groupKey, folded) {
    return (manifest && Array.isArray(manifest.placements) ? manifest.placements : []).filter(function (p) {
      return p && !p.awaiting && isObj(p.ifFolded) && keys.indexOf(p.ifFolded[groupKey]) >= 0 && keys.indexOf(p.key) < 0 && folded(p.key);
    }).map(function (p) { return Object.assign({ id: placementId(p), fallback: p.key }, p); });
  }
  /** The placements for a meeting's lesson keys, in the meeting's key order and then `order`. Awaiting ones are skipped. */
  function placementsFor(keys, manifest) {
    var list = (manifest && Array.isArray(manifest.placements) ? manifest.placements : []).filter(function (p) { return p && !p.awaiting && keys.indexOf(p.key) >= 0; });
    return list.slice().sort(function (a, b) { return keys.indexOf(a.key) - keys.indexOf(b.key) || a.order - b.order; })
      .map(function (p) { return Object.assign({ id: placementId(p) }, p); });
  }
  /** Who may see content with this status. Placeholders: teacher view and the preview site only; drafts likewise until
      Mr. Bennett decides otherwise; approved: everyone. ctx: { teacher, preview }. */
  function visible(status, ctx) { return status === "approved" || !!(ctx && (ctx.teacher || ctx.preview)); }
  /** The cards a placement shows on a pathway. A review shows reviewPlan.cards (if set) or the whole lesson. */
  function placementCards(L, p, path) {
    var all = cardsFor(L, path);
    if (p && p.kind === "review" && L.reviewPlan && Array.isArray(L.reviewPlan.cards)) return all.filter(function (c) { return L.reviewPlan.cards.indexOf(c.id) >= 0; });
    return all;
  }
  function placementMinutes(L, p, path) {
    var m = p && p.kind === "review" && L.reviewPlan && isObj(L.reviewPlan.minutes) ? L.reviewPlan.minutes : L.minutes || {};
    return path === "col" ? m.col || m.hs || null : m.hs || m.col || null;
  }

  /** At most two objective checks for a meeting, about two minutes in all. One per lesson day first (so two concepts
      on one day never repeat the same check), then a second from the first day if there is room. Stale or hidden checks
      are left out. path: "hs" | "col". */
  function objectiveChecksFor(keys, F, lessons, path, ctx) {
    var pools = keys.map(function (k) {
      var e = F && F.days && F.days[k], d = lessons && lessons[k];
      if (!e || !d || !visible(e.status, ctx) || e.objectivesRev !== objectivesRev(d)) return [];
      return (e.checks || []).filter(function (c) {
        if (c.lesson) return false; // a lesson's own Check the Goal (lessonChecksFor), not the day's
        if (path === "col") return c.aligns === "lang" || (d.col ? c.aligns === "col" : c.aligns === "learn");
        return c.aligns !== "col";
      }).map(function (c) { return Object.assign({ key: k, nid: "objcheck:" + k + ":" + c.id }, c); });
    });
    var out = [], seenText = {};
    for (var round = 0; out.length < 2 && round < 2; round++) pools.forEach(function (pl) {
      var c = pl[round]; if (!c || out.length >= 2) return;
      /* C3: "the same question" = the same prompt AND the same answer choices. Two days whose checks share a stem but
         ask about different objectives are different questions, so both stay available in a shared meeting. */
      var tx = [norm(c.prompt && c.prompt.en)].concat((c.options || []).map(function (o) { return norm(o.text && o.text.en); })).join("\u0001").toLowerCase();
      if (seenText[tx]) return; seenText[tx] = 1; out.push(c);
    });
    return out;
  }

  /* Symbols and Meaning candidate (Mr. Bennett, Nov 28 §6 decision 3: per-lesson objectives and Check the Goal, approved in
     principle). When a planned day hosts a second lesson with its own objectives, that lesson's goal checks are the
     entries of the day marked lesson: <id>. Existing day-level checks, ids and progress are unchanged. */
  function lessonChecksFor(key, L, F, path, ctx) {
    var e = F && F.days && F.days[key]; if (!e || !L || !visible(e.status, ctx)) return [];
    var col = !!(L.objectives && L.objectives.college);
    return (e.checks || []).filter(function (c) {
      if (c.lesson !== L.id) return false;
      if (path === "col") return c.aligns === "lang" || (col ? c.aligns === "col" : c.aligns === "learn");
      return c.aligns !== "col";
    }).map(function (c) { return Object.assign({ key: key, nid: "objcheck:" + key + ":" + c.id }, c); });
  }

  /* ---------- the daily stages (shared by the Guided and Full Lesson views) ----------
     One ordered list built from the data that exists for a meeting. Guided Learning shows one stage at a time;
     the Full Lesson view shows them all. Both use this list, so there is one daily lesson system, not two. */
  var EXPECT = {
    // Nov 28 (Module 1 acceptance finding 006): "Nothing to turn in" read as "nothing is due today"; it means this step only.
    objectives: { en: "Read what you will learn today and how you will know you have learned it. There's nothing to submit during this step.", es: "Lee lo que vas a aprender hoy y cómo sabrás que lo aprendiste. En este paso no se entrega nada." },
    objcheck: { en: "One or two quick questions about today's goal. They are practice: you can try again, and they are not graded.", es: "Una o dos preguntas rápidas sobre la meta de hoy. Son práctica: puedes intentarlo otra vez y no se califican." },
    journal: { en: "Write by hand in your journal for about 10 minutes. There is no wrong answer: write what you think.", es: "Escribe a mano en tu diario unos 10 minutos. No hay respuestas incorrectas: escribe lo que piensas." },
    share: { en: "Stand up and talk with one classmate you haven't shared with yet. It is a short conversation with one partner, not a speech to the whole class, and you choose what to share from what you wrote.", es: "Ponte de pie y habla con un compañero con quien todavía no hayas compartido. Es una conversación corta con una persona, no un discurso para toda la clase, y tú eliges qué compartir de lo que escribiste." },
    agenda: { en: "Here is the whole plan for today, so you know what is coming.", es: "Este es el plan completo de hoy, para que sepas lo que viene." },
    speech: { en: "Today is a speech day. If you are speaking, you have prepared for this: take a breath and do your best. If you are listening, your job is to be a respectful, supportive audience.", es: "Hoy es un día de discursos. Si te toca hablar, te preparaste para esto: respira y da lo mejor de ti. Si escuchas, tu trabajo es ser un público respetuoso que apoya." },
    concept: { en: "Short cards, one idea at a time. Go at your own pace: Back and Continue are always there, and the checks are practice.", es: "Tarjetas cortas, una idea a la vez. Ve a tu ritmo: Atrás y Continuar siempre están disponibles, y las preguntas son práctica." },
    review: { en: "A short review of something you learned earlier. Even if you finished it before, this is a fresh start.", es: "Un repaso corto de algo que aprendiste antes. Aunque ya lo hayas terminado, este es un nuevo comienzo." },
    // L6.1: the same placement met again in a later class (the fall "Getting started" class shares w01d1 with week 1).
    revisitDone: { en: "You finished this lesson in an earlier class. Reviewing it is optional; your saved progress is kept.", es: "Terminaste esta lección en una clase anterior. Repasarla es opcional; tu progreso guardado se conserva." },
    revisitOpen: { en: "You started this lesson in an earlier class. Continue where you left off; your saved progress is kept.", es: "Empezaste esta lección en una clase anterior. Continúa donde te quedaste; tu progreso guardado se conserva." },
    // C8 (authorized short-week protection): a lesson this group's own class had no time for, offered in a nearby class.
    fallback: { en: "Optional, from a short week: your class didn't have time for this lesson on its planned day. Use it if you have time; there is nothing to turn in and no check, and it never holds you back.", es: "Opcional, de una semana corta: tu clase no tuvo tiempo para esta lección en su día planeado. Úsala si tienes tiempo; no hay nada que entregar ni preguntas de la meta, y nunca te detiene." },
    apply: { en: "Practice what you learned in a lab. Mistakes are part of practice.", es: "Practica lo que aprendiste en un laboratorio. Equivocarse es parte de practicar." },
    reflect: { en: "Look back at what you learned today. This is for you to check yourself.", es: "Repasa lo que aprendiste hoy. Es para que te revises tú mismo." }
  };
  var TITLES = {
    objectives: { en: "Today's goals", es: "Metas de hoy" }, objcheck: { en: "Check the goal", es: "Revisa la meta" },
    journal: { en: "Daily Learning Journal", es: "Diario de aprendizaje" }, share: { en: "Stand & Share", es: "Levántate y comparte" },
    agenda: { en: "Today's agenda", es: "Agenda de hoy" }, concept: { en: "Learn Today's Concept", es: "Aprende el concepto de hoy" },
    apply: { en: "Apply Your Learning", es: "Aplica lo que aprendiste" }, reflect: { en: "Reflect", es: "Reflexiona" }
  };
  /** input: { journal: bool, share: bool, objchecks: [check], concepts: [{ id (placement id), kind, title {en,es}, minutes }],
      apply: bool, exit: bool, speech: bool }. Returns [{ id, kind, title, expect, minutes?, placement? }]. */
  function stages(input) {
    // C10.2: expectKey names the EXPECT text a stage shows, so its narration (stage:<expectId>:expect) reads the same words.
    var s = [], add = function (id, kind, extra) { s.push(Object.assign({ id: id, kind: kind, title: TITLES[kind], expect: EXPECT[kind], expectKey: kind }, extra || {})); };
    add("objectives", "objectives");
    if (input.objchecks && input.objchecks.length) add("objcheck", "objcheck", { minutes: Math.min(2, input.objchecks.length) });
    if (input.journal) add("journal", "journal", { minutes: 10 });
    if (input.journal && input.share !== false) add("share", "share");
    add("agenda", "agenda", input.speech ? { expect: EXPECT.speech, expectKey: "speech" } : null);
    (input.concepts || []).forEach(function (c) {
      add("concept:" + c.id, "concept", { title: c.title || TITLES.concept, minutes: c.minutes || null, placement: c.id,
        expect: EXPECT[c.repeat ? (c.repeat.finished ? "revisitDone" : "revisitOpen") : c.kind === "review" ? "review" : "concept"],
        expectKey: c.repeat ? (c.repeat.finished ? "revisitDone" : "revisitOpen") : c.kind === "review" ? "review" : "concept",
        // L6.1: a placement already met in an earlier class: optional review when finished (not counted as known class time).
        optional: !!(c.repeat && c.repeat.finished), repeatOf: c.repeat ? c.repeat.first : null });
      // C8: a short-week fallback is always optional (never known class time, never a checklist task or objective check).
      if (c.fallback) Object.assign(s[s.length - 1], { optional: true, fallbackOf: c.fallback, expect: EXPECT.fallback, expectKey: "fallback" });
    });
    if (input.apply) add("apply", "apply");
    add("reflect", "reflect");
    return s;
  }

  /* ---------- progress (pure; stored from slice L3 as speakup-learn-v1) ----------
     One record per placement, so a Unit 6 review never inherits the Unit 2 completion, and the Unit 2 history stays.
     viewed / finished = the student reached the first / last card. attempted / correct = check ids answered at least once /
     answered correctly at least once. None of this is a grade, verified mastery, or work submitted to Canvas. */
  function emptyProgress() { return { v: 1, placements: {}, days: {} }; }
  /** L5: the Today's Lesson view this student prefers ("guided" by default, or "full"). Not a record of work. */
  function onView(P, v) { var o = readProgress(P); if (v === "guided" || v === "full") o.pref = { view: v }; return o; }
  function readProgress(raw) {
    var p; try { p = typeof raw === "string" ? JSON.parse(raw) : raw; } catch (e) { p = null; }
    if (!isObj(p) || p.v !== 1 || !isObj(p.placements)) return emptyProgress();
    var out = emptyProgress();
    Object.keys(p.placements).forEach(function (k) {
      var e = p.placements[k]; if (!isObj(e) || !/^(u[1-6]-[a-z0-9-]+@w\d\dd[1-5]|x-[a-z0-9-]+@extended)$/.test(k)) return; // C8: <id>@extended
      out.placements[k] = {
        version: str(e.version) ? e.version : null, card: str(e.card) && /^c\d{2,3}$/.test(e.card) ? e.card : null,
        viewed: /^\d{4}-\d{2}-\d{2}$/.test(e.viewed || "") ? e.viewed : null, finished: /^\d{4}-\d{2}-\d{2}$/.test(e.finished || "") ? e.finished : null,
        attempted: Array.isArray(e.attempted) ? e.attempted.filter(function (x) { return str(x) && SHORT_ID.test(x); }) : [],
        correct: Array.isArray(e.correct) ? e.correct.filter(function (x) { return str(x) && SHORT_ID.test(x); }) : []
      };
    });
    if (isObj(p.pref) && (p.pref.view === "guided" || p.pref.view === "full")) out.pref = { view: p.pref.view };
    // Finding 011: Check the Goal passed, per planned day (":col" for the college check): { on: date, by: "check"|"teacher" }.
    if (isObj(p.goals)) Object.keys(p.goals).forEach(function (g) { var e = p.goals[g]; if (/^w\d\dd[1-5](\.u[1-6]-[a-z0-9-]+)?(:col)?$/.test(g) && isObj(e) && /^\d{4}-\d{2}-\d{2}$/.test(e.on || "") && (e.by === "check" || e.by === "teacher")) (out.goals = out.goals || {})[g] = { on: e.on, by: e.by }; });
    if (isObj(p.days)) Object.keys(p.days).forEach(function (d) { var e = p.days[d]; if (/^\d{4}-\d{2}-\d{2}$/.test(d) && isObj(e) && str(e.stage) && e.stage.length < 80) out.days[d] = { stage: e.stage }; });
    return out;
  }
  function entry(P, pid, L) {
    var e = P.placements[pid];
    // A MAJOR version change rebuilt the lesson: the saved card no longer means the same thing, so start at the beginning.
    if (e && L && e.version && String(e.version).split(".")[0] !== String(L.version).split(".")[0]) e = Object.assign({}, e, { card: null });
    return e || { version: L ? L.version : null, card: null, viewed: null, finished: null, attempted: [], correct: [] };
  }
  function withEntry(P, pid, e) { var o = readProgress(P); o.placements[pid] = e; return o; }
  /** Reaching a card. Reaching the last card of the placement's cards marks it finished (the first time only). */
  function onCard(P, pid, L, cardId, cards, today) {
    var e = Object.assign({}, entry(P, pid, L)); e.version = L.version; e.card = cardId; e.viewed = e.viewed || today;
    if (cards.length && cards[cards.length - 1].id === cardId && !(typeof window!=="undefined"&&window.SL79?.catalog[L.id]&&!window.SL79.read(L.id).code)) e.finished = e.finished || today;
    return withEntry(P, pid, e);
  }
  /** Answering a check: record that it was attempted, and whether it was ever answered correctly. Never the choice itself. */
  function onAnswer(P, pid, L, checkId, right) {
    var e = Object.assign({}, entry(P, pid, L)); e.version = L.version;
    e.attempted = e.attempted.indexOf(checkId) >= 0 ? e.attempted.slice() : e.attempted.concat(checkId);
    e.correct = right && e.correct.indexOf(checkId) < 0 ? e.correct.concat(checkId) : e.correct.slice();
    return withEntry(P, pid, e);
  }
  function onStage(P, day, stageId) { var o = readProgress(P); o.days[day] = { stage: stageId }; return o; }
  /** Finding 011: Check the Goal passed (the first time only; ids and dates, never the answers). */
  function onGoal(P, gid, by, today) { var o = readProgress(P); o.goals = o.goals || {}; if (!o.goals[gid]) o.goals[gid] = { on: today, by: by === "teacher" ? "teacher" : "check" }; return o; }
  /** L5: what kind of activity a stage is, from the stage kind and the data (nothing is inferred from free text).
      Returns UI keys: individual, partner, speaking, presentation, writing, independent. Teacher-led instruction has no
      data yet, so it is never claimed. */
  function stageTypes(st, extra) {
    extra = extra || {};
    switch (st.kind) {
      case "objectives": case "objcheck": case "reflect": return ["individual"];
      case "journal": return ["writing"];
      case "share": return ["partner"];
      case "agenda": return extra.speech ? ["presentation"] : [];
      case "concept": return extra.practice ? ["individual", "speaking"] : ["individual"];
      case "apply": return ["independent"];
    }
    return [];
  }
  /** L5: known minute estimates for a meeting's stages, and whether they may crowd the block (a review flag, never a
      timer). Estimates: objective checks, the journal (10) and concepts; other agenda items have no estimates in the
      data. flag = known estimates use more than half the block (provisional rule, documented in proposal §16). */
  /** L5/L6: known time estimates for one meeting. Advisory only: the flag (known estimates over half the block) is a
      planning prompt, never a limit; nothing is shortened, moved or removed. `unspecified` lists the stages with no
      estimate (Stand & Share, the agenda's own items, Apply, Reflect…), so "known" is never mistaken for the whole class. */
  function meetingTiming(stageList, blockMinutes) {
    var known = 0, parts = [], unspecified = [], optional = 0;
    (stageList || []).forEach(function (st) {
      if (st.optional) optional += st.minutes || 0; // L6.1: optional review of an earlier class's lesson
      else if (st.minutes) { known += st.minutes; parts.push({ id: st.id, minutes: st.minutes }); } else if (st.kind !== "objectives") unspecified.push(st.id); });
    var block = blockMinutes || 90;
    return { known: known, block: block, left: block - known, parts: parts, unspecified: unspecified, optional: optional, flag: known > block / 2, advisory: true };
  }
  /** Plain-language status for a placement (never "graded", "mastered" or "submitted"). */
  function summary(P, pid, L, checkIds) {
    var e = entry(P, pid, L), n = checkIds.length;
    return { viewed: !!e.viewed, finished: !!e.finished, card: e.card, attempted: e.attempted.filter(function (c) { return checkIds.indexOf(c) >= 0; }).length,
      correct: e.correct.filter(function (c) { return checkIds.indexOf(c) >= 0; }).length, checks: n, finishedOn: e.finished };
  }
  /** Earlier records of the same lesson in other placements (e.g. the Unit 2 lesson, seen from the Unit 6 review). */
  function history(P, lessonId, exceptPid) {
    var o = readProgress(P);
    return Object.keys(o.placements).filter(function (k) { return k.split("@")[0] === lessonId && k !== exceptPid; }).map(function (k) { return Object.assign({ placement: k }, o.placements[k]); });
  }

  /* ---------- the concept-lesson renderer, slice L2 (pure: returns HTML strings; the browser part adds events) ----------
     One note card at a time: a heading, short text, at most one primary idea. Not a slide viewer. The same functions
     build the printable version. o = { lang: "en"|"es", path: "hs"|"col", support: "guided"|"supported"|"growing"|"independent",
     teacher: bool (teacher view or preview: status details, answer notes, planned visuals), placement: { kind },
     labs: units.json labNames, studios: id → studios.json entry, adHref?: fn }. */

  // Lesson openings in the high-school development preview. Existing recordings and print copy retain their scripts.
  var openings77 = {
  "u1-transactional-communication": {
    "n": "1.4",
    "cast": [
      "Jordan",
      "Mateo"
    ],
    "lines": [
      [
        "When you pointed at the other page, I stopped explaining.",
        "But I hadn’t even said anything yet!"
      ],
      [
        "Cuando señalaste la otra página, dejé de explicar.",
        "¡Pero si todavía no había dicho nada!"
      ]
    ],
    "speak": null,
    "practice": [
      "Use the word feedback to explain how a raised eyebrow changed what the speaker said next.",
      "Usa la palabra retroalimentación para explicar cómo una ceja levantada cambió lo que dijo el hablante."
    ],
    "code": "SL.9–10.8 / SL.11–12.8"
  },
  "u1-communication-barriers": {
    "n": "1.5",
    "cast": [
      "Mateo",
      "Jordan"
    ],
    "lines": [
      [
        "I said “above the line.” Why are our drawings different?",
        "Can you tell me exactly where your circle is?"
      ],
      [
        "Dije «encima de la línea». ¿Por qué nos salieron dibujos distintos?",
        "¿Me dices exactamente dónde está tu círculo?"
      ]
    ],
    "speak": null,
    "practice": [
      "Give a drawing direction, ask what your partner heard and clarify one detail.",
      "Da una indicación para dibujar, pregunta qué entendió tu compañero y aclara un detalle."
    ],
    "code": "SL.9–10.1 / SL.11–12.1"
  },
  "u1-speech-anxiety": {
    "n": "1.6",
    "cast": [
      "Imani",
      "Mateo"
    ],
    "lines": [
      [
        "I know my opening. My hands are still shaking.",
        "Want to try just the first sentence with me?"
      ],
      [
        "Me sé el inicio. Todavía me tiemblan las manos.",
        "¿Quieres ensayar solo la primera frase conmigo?"
      ]
    ],
    "speak": null,
    "practice": [
      "Try a calming technique, then say your opening sentence to one person.",
      "Prueba una técnica para calmarte y dile tu primera frase a una persona."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u1-delivery-fundamentals": {
    "n": "1.7",
    "cast": [
      "Maya",
      "Jordan"
    ],
    "lines": [
      [
        "I told everyone we’d meet at four. Half the group heard five.",
        "Can I hear exactly how you said it?"
      ],
      [
        "Les dije que nos veríamos a las cuatro. La mitad entendió a las cinco.",
        "¿Puedes repetirlo tal como lo dijiste?"
      ]
    ],
    "speak": null,
    "practice": [
      "Say the reminder twice. Ask which version made the meeting time clearer.",
      "Di el recordatorio dos veces. Pregunta en qué versión quedó más clara la hora de la reunión."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u1-speaking-way": {
    "n": "1.8",
    "cast": [
      "Jordan",
      "Maya"
    ],
    "lines": [
      [
        "When you asked about the empty bench, I pictured our chess club.",
        "What did I do with my voice right there?"
      ],
      [
        "Cuando preguntaste por el banco vacío, me imaginé nuestro club de ajedrez.",
        "¿Qué hice con la voz justo ahí?"
      ]
    ],
    "speak": null,
    "practice": [
      "Use a PVLEGS term to name one strength and suggest one change.",
      "Usa un término de PVLEGS para señalar un acierto y proponer una mejora."
    ],
    "code": "SL.9–10.8 / SL.11–12.8"
  },
  "u1-ethical-communication": {
  "n": "1.9",
  "cast": [
    "Jordan",
    "Maya"
  ],
  "lines": [
    [
      "I asked AI to make my speech sound better.",
      "What were you going to say originally?"
    ],
    [
      "Le pedí a la IA que mejorara mi discurso.",
      "¿Qué ibas a decir al principio?"
    ]
  ],
  "speak": [
    "I can explain an idea in my own words and give credit aloud for a borrowed fact.",
    "Puedo explicar una idea con mis palabras y citar en voz alta la fuente de un dato ajeno."
  ],
  "practice": [
    "Name the team newsletter as you share the free throw result.",
    "Cita el boletín del equipo al compartir el resultado de los tiros libres."
  ],
  "code": "SL.9–10.4 / SL.11–12.4"
},
  "u1-keyword-rehearsal": {
    "n": "1.10",
    "cast": [
      "Imani",
      "Maya"
    ],
    "lines": [
      [
        "I fit my whole pitch on one card. Now I can barely read it.",
        "What would you need to see to remember your next idea?"
      ],
      [
        "Me cupo toda la propuesta en una ficha. Ahora casi no puedo leerla.",
        "¿Qué tendrías que ver para recordar tu siguiente idea?"
      ]
    ],
    "speak": null,
    "practice": [
      "Use one keyword to explain a point without reading a full sentence.",
      "Usa una palabra clave para explicar una idea sin leer una oración completa."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u2-audience-analysis": {
    "n": "2.1",
    "cast": [
      "Maya",
      "Mateo"
    ],
    "lines": [
      [
        "I’m explaining the garden to the club and to new volunteers.",
        "Would you start the same way with both groups?"
      ],
      [
        "Voy a explicar el huerto al club y a los voluntarios nuevos.",
        "¿Empezarías igual con los dos grupos?"
      ]
    ],
    "speak": [
      "I can explain the same idea to two audiences using different examples.",
      "Puedo explicar una misma idea a dos públicos con ejemplos distintos."
    ],
    "practice": [
      "Explain the garden project to a beginner, then to an experienced gardener. Say what you changed.",
      "Explica el proyecto del huerto a un principiante y luego a alguien con experiencia. Di qué cambiaste."
    ],
    "code": "SL.9–10.6 / SL.11–12.6"
  },
  "u2-listening-peer-feedback": {
    "n": "2.2",
    "cast": [
      "Jordan",
      "Imani"
    ],
    "lines": [
      [
        "Everyone said “good job.” I still don’t know what to practice.",
        "Can I tell you where I lost track of your story?"
      ],
      [
        "Todos dijeron «bien hecho». Todavía no sé qué practicar.",
        "¿Te puedo decir dónde perdí el hilo de tu historia?"
      ]
    ],
    "speak": [
      "I can tell a speaker what worked and suggest one specific change.",
      "Puedo decirle a quien habló qué funcionó y sugerirle un cambio concreto."
    ],
    "practice": [
      "Tell a speaker one detail that worked and suggest a specific next step.",
      "Dile al orador qué detalle funcionó y sugiere un paso concreto para mejorar."
    ],
    "code": "SL.9–10.1 / SL.11–12.1"
  },
  "u2-apa-references": {
    "n": "2.7",
    "cast": [
      "Mateo",
      "Imani"
    ],
    "lines": [
      [
        "My citation tool gave me a date I don’t recognize.",
        "Does it match the date on the article?"
      ],
      [
        "El generador de citas me dio una fecha que no reconozco.",
        "¿Coincide con la fecha del artículo?"
      ]
    ],
    "speak": [
      "I can explain how I checked the author, date and title in a reference.",
      "Puedo explicar cómo verifiqué la autoría, la fecha y el título de una referencia."
    ],
    "practice": [
      "Walk a partner through an APA reference and point out one detail you checked against the source.",
      "Explica una referencia APA a un compañero y señala un detalle que verificaste en la fuente."
    ],
    "code": "W.9–10.8 / W.11–12.8"
  },
  "u2-oral-citations": {
    "n": "2.8",
    "cast": [
      "Imani",
      "Jordan"
    ],
    "lines": [
      [
        "I put the article link on my last slide.",
        "While I’m listening, how will I know who said it?"
      ],
      [
        "Puse el enlace al artículo en la última diapositiva.",
        "Mientras te escucho, ¿cómo voy a saber quién lo dijo?"
      ]
    ],
    "speak": [
      "I can introduce a source aloud so listeners know who said it, where and when.",
      "Puedo presentar una fuente en voz alta para que se sepa quién lo dijo, dónde y cuándo."
    ],
    "practice": [
      "Introduce a fact aloud with the author, expertise, publication and date.",
      "Presenta un dato en voz alta e indica el autor, su experiencia, la publicación y la fecha."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u2-thesis-organization": {
    "n": "2.9",
    "cast": [
      "Maya",
      "Mateo"
    ],
    "lines": [
      [
        "I’ve got three great stories. They sound like three separate speeches.",
        "What ties them together?"
      ],
      [
        "Tengo tres historias buenísimas. Parecen tres discursos distintos.",
        "¿Qué tienen en común?"
      ]
    ],
    "speak": [
      "I can say my thesis and preview three points in order.",
      "Puedo decir mi tesis y anticipar tres puntos en orden."
    ],
    "practice": [
      "Say your thesis and explain why you ordered your three points that way.",
      "Di tu tesis y explica por qué organizaste tus tres puntos en ese orden."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u2-speech-outlines": {
    "n": "2.10",
    "cast": [
      "Jordan",
      "Imani"
    ],
    "lines": [
      [
        "My outline helped me plan, but now I keep reading it.",
        "Which words do you actually look for when you get stuck?"
      ],
      [
        "Mi esquema me ayudó a organizarme, pero ahora no dejo de leerlo.",
        "¿Qué palabras buscas cuando pierdes el hilo?"
      ]
    ],
    "speak": [
      "I can explain one idea aloud from a few words on my speaking outline.",
      "Puedo explicar una idea en voz alta con unas palabras de mi esquema."
    ],
    "practice": [
      "Use a short cue from your speaking outline to explain one idea without reading the full outline.",
      "Usa una pista breve de tu esquema para explicar una idea sin leer todo el esquema."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u2-supporting-evidence": {
    "n": "2.11",
    "cast": [
      "Mateo",
      "Jordan"
    ],
    "lines": [
      [
        "I keep saying this changed the whole neighborhood.",
        "What could you show me that would make me believe it?"
      ],
      [
        "Siempre digo que esto cambió todo el barrio.",
        "¿Qué podrías mostrarme para convencerme?"
      ]
    ],
    "speak": [
      "I can give evidence and tell listeners how it supports my point.",
      "Puedo presentar pruebas y explicar cómo respaldan mi idea."
    ],
    "practice": [
      "State a point, give one example and explain how it supports the point.",
      "Presenta una idea, da un ejemplo y explica cómo la respalda."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u3-informative-foundations": {
    "n": "3.1",
    "cast": [
      "Imani",
      "Jordan"
    ],
    "lines": [
      [
        "Should my Black History Month speech convince people or teach them something?",
        "Read me your first line. What do you want me to learn?"
      ],
      [
        "¿Mi discurso del Mes de la Historia Afroamericana debe convencer o enseñar?",
        "Léeme tu primera frase. ¿Qué quieres que aprenda?"
      ]
    ],
    "speak": [
      "I can explain to a partner how my opening informs or persuades.",
      "Puedo explicarle a un compañero cómo mi introducción informa o persuade."
    ],
    "practice": [
      "Say one sentence to inform, then change it to persuade. Explain how your purpose changed.",
      "Di una oración para informar y luego cámbiala para persuadir. Explica cómo cambió tu propósito."
    ],
    "code": "SL.9–10.6 / SL.11–12.6"
  },
  "u3-speech-openings-closings": {
    "n": "3.2",
    "cast": [
      "Maya",
      "Mateo"
    ],
    "lines": [
      [
        "My speech starts with “Today I’m going to talk about…” It feels flat.",
        "Mine ends with “That’s it.” Can we try something else?"
      ],
      [
        "Empiezo con «Hoy voy a hablar de…». Suena aburrido.",
        "Yo termino con «Eso es todo». ¿Probamos otra cosa?"
      ]
    ],
    "speak": [
      "I can deliver my opening and guide listeners into my first point.",
      "Puedo presentar mi introducción y guiar al público hacia mi primer punto."
    ],
    "practice": [
      "Deliver your opening and use a transition to lead into your first point.",
      "Presenta tu introducción y usa una transición para pasar al primer punto."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u3-roots-achievements": {
    "n": "3.3",
    "cast": [
      "Jordan",
      "Maya"
    ],
    "lines": [
      [
        "I found ten facts about her childhood. How many belong in my speech?",
        "Which one helped you understand what she achieved later?"
      ],
      [
        "Encontré diez datos sobre su infancia. ¿Cuántos incluyo en mi discurso?",
        "¿Cuál te ayudó a entender lo que logró después?"
      ]
    ],
    "speak": [
      "I can use a short slide phrase to explain an achievement in my own words.",
      "Puedo usar una frase de la diapositiva para explicar un logro con mis propias palabras."
    ],
    "practice": [
      "Point to a short slide phrase and explain how an early experience shaped an achievement.",
      "Señala una frase de la diapositiva y explica cómo una experiencia temprana influyó en un logro."
    ],
    "code": "SL.9–10.5 / SL.11–12.5"
  },
  "u3-challenges-legacy": {
    "n": "3.4",
    "cast": [
      "Mateo",
      "Imani"
    ],
    "lines": [
      [
        "Talking about his struggles makes me sad. Should I just celebrate his achievements?",
        "Would his story still make sense without the hard parts?"
      ],
      [
        "Me entristece hablar de sus dificultades. ¿Me concentro en sus logros?",
        "¿Se entendería su historia sin los momentos difíciles?"
      ]
    ],
    "speak": [
      "I can explain how a person’s response to a challenge still matters today.",
      "Puedo explicar por qué la forma en que una persona superó un reto sigue siendo importante hoy."
    ],
    "practice": [
      "Explain one obstacle and connect the response to a lasting impact.",
      "Explica un obstáculo y relaciona la respuesta con un efecto duradero."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u3-true-stories": {
    "n": "3.5",
    "cast": [
      "Imani",
      "Mateo"
    ],
    "lines": [
      [
        "This story sounds amazing, but no other source mentions it. Use it anyway?",
        "I’d love to hear it. How could we check it first?"
      ],
      [
        "Esta historia parece increíble, pero ninguna otra fuente la menciona. ¿La cuento?",
        "Me encantaría escucharla. ¿Cómo podríamos comprobarla primero?"
      ]
    ],
    "speak": [
      "I can tell a brief true story and explain how it supports my point.",
      "Puedo contar una historia real breve y explicar cómo respalda mi idea."
    ],
    "practice": [
      "Tell a brief true story in order and connect it to a main point.",
      "Cuenta una historia real breve en orden y relaciónala con un punto principal."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u3-presentation-aids": {
    "n": "3.6",
    "cast": [
      "Maya",
      "Jordan"
    ],
    "lines": [
      [
        "I found the perfect photo online. Can I just put it on my slide?",
        "I did that once. Someone asked me where it came from."
      ],
      [
        "Encontré la foto perfecta en internet. ¿La pongo en mi diapositiva y ya?",
        "Yo hice eso una vez. Alguien me preguntó de dónde salió."
      ]
    ],
    "speak": [
      "I can credit an image aloud and explain what it shows.",
      "Puedo mencionar la fuente de una imagen en voz alta y explicar qué muestra."
    ],
    "practice": [
      "Show a visual, credit its source and explain what it helps listeners understand.",
      "Muestra una imagen, menciona la fuente y explica qué ayuda a comprender."
    ],
    "code": "SL.9–10.5 / SL.11–12.5"
  },
  "u3-rehearse-revise": {
    "n": "3.7",
    "cast": [
      "Jordan",
      "Imani"
    ],
    "lines": [
      [
        "I timed my speech at home. It ran a whole minute over.",
        "Want me to listen for places where you repeat yourself?"
      ],
      [
        "Cronometré mi discurso en casa. Me pasé un minuto entero.",
        "¿Quieres que te diga si repites alguna idea?"
      ]
    ],
    "speak": [
      "I can ask for specific feedback and deliver a revised section.",
      "Puedo pedir comentarios concretos y presentar una parte mejorada."
    ],
    "practice": [
      "Ask a partner which part was unclear, then rehearse that part again.",
      "Pregunta a un compañero qué parte le resultó confusa y vuelve a ensayarla."
    ],
    "code": "SL.9–10.1 / SL.11–12.1"
  },
  "u4-delivery-methods": {
    "n": "4.1",
    "cast": [
      "Mateo",
      "Maya"
    ],
    "lines": [
      [
        "For my demonstration, should I memorize every word or speak from notes?",
        "I tried memorizing once and went blank halfway through."
      ],
      [
        "Para mi demostración, ¿memorizo cada palabra o uso notas?",
        "Una vez intenté memorizar todo y me quedé en blanco a la mitad."
      ]
    ],
    "speak": [
      "I can demonstrate two delivery methods and explain which fits my audience.",
      "Puedo demostrar dos formas de presentar y explicar cuál se adapta a mi público."
    ],
    "practice": [
      "Demonstrate two ways to deliver a line and explain which suits your audience.",
      "Demuestra dos formas de decir una frase y explica cuál se adapta mejor a tu público."
    ],
    "code": "SL.9–10.6 / SL.11–12.6"
  },
  "u4-concrete-directions": {
    "n": "4.2",
    "cast": [
      "Imani",
      "Jordan"
    ],
    "lines": [
      [
        "My step says “add some water.” Is that clear enough?",
        "I’d probably pour the whole bottle. How much is “some”?"
      ],
      [
        "Mi paso dice «agrega un poco de agua». ¿Está claro?",
        "Yo echaría toda la botella. ¿Cuánto es «un poco»?"
      ]
    ],
    "speak": [
      "I can give precise directions and signal what comes next.",
      "Puedo dar instrucciones precisas e indicar qué sigue."
    ],
    "practice": [
      "Replace a vague instruction with an exact action and amount. Say what comes next.",
      "Cambia una indicación vaga por una acción y una cantidad precisas. Di qué sigue."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u4-plan-process": {
    "n": "4.3",
    "cast": [
      "Maya",
      "Mateo"
    ],
    "lines": [
      [
        "My craft needs hot glue. Can I even bring that to class?",
        "Let’s check the rules. Could you show the steps with paper instead?"
      ],
      [
        "Mi manualidad requiere silicona caliente. ¿Puedo llevar eso a clase?",
        "Revisemos las reglas. ¿Podrías mostrar los pasos con papel?"
      ]
    ],
    "speak": [
      "I can guide a partner through a safe process with clear spoken directions.",
      "Puedo guiar a un compañero con instrucciones orales claras y seguras."
    ],
    "practice": [
      "Talk a partner through the steps using clear commands and a safety reminder.",
      "Guía a un compañero con instrucciones claras y un recordatorio de seguridad."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u4-step-visuals": {
    "n": "4.4",
    "cast": [
      "Jordan",
      "Imani"
    ],
    "lines": [
      [
        "I’m working on a tiny table. Can you see from the back row?",
        "I can see your hands, but I can’t see what changed."
      ],
      [
        "Trabajo en una mesa pequeña. ¿Ves bien desde la última fila?",
        "Veo tus manos, pero no veo qué cambió."
      ]
    ],
    "speak": [
      "I can point to a photo and explain what changes at that step.",
      "Puedo señalar una foto y explicar qué cambia en ese paso."
    ],
    "practice": [
      "Point to each step photo and tell listeners what change to look for.",
      "Señala cada foto y explica qué cambio debe observar el público."
    ],
    "code": "SL.9–10.5 / SL.11–12.5"
  },
  "u4-props-and-speaking": {
    "n": "4.5",
    "cast": [
      "Mateo",
      "Jordan"
    ],
    "lines": [
      [
        "With both hands full, where do I put my notes?",
        "Last time I put mine down, I lost my place."
      ],
      [
        "Con las dos manos ocupadas, ¿dónde pongo mis notas?",
        "La última vez que dejé las mías en la mesa, perdí el hilo."
      ]
    ],
    "speak": [
      "I can explain a step while showing it to my audience.",
      "Puedo explicar un paso mientras se lo muestro al público."
    ],
    "practice": [
      "Explain a step while using a prop, then check whether the audience can follow.",
      "Explica un paso mientras usas un objeto y comprueba si el público puede seguirte."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u4-demo-rehearsal": {
    "n": "4.6",
    "cast": [
      "Imani",
      "Maya"
    ],
    "lines": [
      [
        "What if my bracelet cord snaps halfway through my demonstration?",
        "Would you have time to start over? Let’s time it."
      ],
      [
        "¿Y si se rompe el cordón de mi pulsera a media demostración?",
        "¿Te daría tiempo de volver a empezar? Vamos a cronometrarlo."
      ]
    ],
    "speak": [
      "I can rehearse a difficult step aloud and explain my backup plan.",
      "Puedo ensayar en voz alta un paso difícil y explicar mi plan alternativo."
    ],
    "practice": [
      "Rehearse the slowest step aloud and explain what you will do if a prop fails.",
      "Ensaya en voz alta el paso más lento y explica qué harás si falla un objeto."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u5-stories-attention": {
    "n": "5.1",
    "cast": [
      "Maya",
      "Jordan"
    ],
    "lines": [
      [
        "Everyone tuned out during my first sentence. How do stories grab people so fast?",
        "My grandpa does it at dinner. I still can’t explain how."
      ],
      [
        "Todos se distrajeron al empezar. ¿Cómo captan tan rápido nuestra atención las historias?",
        "Mi abuelo lo logra durante la cena. Todavía no sé cómo."
      ]
    ],
    "speak": [
      "I can tell an anecdote and explain how it draws listeners into a story.",
      "Puedo contar una anécdota y explicar cómo capta la atención del público."
    ],
    "practice": [
      "Retell an anecdote and explain how it draws listeners into a longer narrative.",
      "Cuenta una anécdota y explica cómo despierta el interés por una narración más larga."
    ],
    "code": "SL.9–10.8 / SL.11–12.8"
  },
  "u5-choose-story": {
    "n": "5.2",
    "cast": [
      "Jordan",
      "Mateo"
    ],
    "lines": [
      [
        "My best story is about a family argument. Is that too personal for class?",
        "You get to choose. Is there another story you’d feel comfortable sharing?"
      ],
      [
        "Mi mejor historia trata de una pelea familiar. ¿Es demasiado personal para la clase?",
        "Tú decides. ¿Hay otra historia que te gustaría compartir?"
      ]
    ],
    "speak": [
      "I can tell a partner the lesson of a story I am comfortable sharing.",
      "Puedo contar a un compañero la enseñanza de una historia que quiero compartir."
    ],
    "practice": [
      "Summarize a story you feel comfortable sharing and tell a partner its lesson.",
      "Resume una historia que quieras compartir y explica a un compañero qué aprendiste."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u5-narrative-arc": {
    "n": "5.3",
    "cast": [
      "Mateo",
      "Imani"
    ],
    "lines": [
      [
        "My story just lists what happened. First this, then that.",
        "When did you realize things weren’t going to go as planned?"
      ],
      [
        "Mi historia solo enumera lo que pasó. Primero esto, luego aquello.",
        "¿Cuándo te diste cuenta de que las cosas no saldrían como esperabas?"
      ]
    ],
    "speak": [
      "I can use time words to guide a listener through a turning point.",
      "Puedo usar expresiones de tiempo para guiar al público por un momento decisivo."
    ],
    "practice": [
      "Tell what happened before, during and after the turning point.",
      "Cuenta qué pasó antes, durante y después del momento decisivo."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u5-vivid-details": {
    "n": "5.4",
    "cast": [
      "Imani",
      "Maya"
    ],
    "lines": [
      [
        "I wrote “the beach was nice.” My partner couldn’t picture it.",
        "I wrote “the food was good.” Same problem."
      ],
      [
        "Escribí «la playa era bonita». Mi compañera no podía imaginársela.",
        "Yo escribí «la comida estaba rica». Tengo el mismo problema."
      ]
    ],
    "speak": [
      "I can describe a moment so a listener can picture it.",
      "Puedo describir un momento para que quien me escucha pueda imaginarlo."
    ],
    "practice": [
      "Describe a moment with two sensory details. Ask what your listener pictured.",
      "Describe un momento con dos detalles sensoriales. Pregunta qué imaginó quien te escuchaba."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u5-narrative-rehearsal": {
    "n": "5.5",
    "cast": [
      "Maya",
      "Mateo"
    ],
    "lines": [
      [
        "If I put my script away, I forget the middle of my story.",
        "If I read mine, I sound like a robot. What else could we try?"
      ],
      [
        "Si guardo el guion, se me olvida la parte del medio.",
        "Si leo el mío, sueno como un robot. ¿Qué más podemos probar?"
      ]
    ],
    "speak": [
      "I can tell my story aloud from keywords without reading a script.",
      "Puedo contar mi historia en voz alta con palabras clave sin leer un guion."
    ],
    "practice": [
      "Tell your story in three to five minutes using only keywords for reminders.",
      "Cuenta tu historia en tres a cinco minutos usando solo palabras clave como apoyo."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u6-understanding-persuasion": {
    "n": "6.3",
    "cast": [
      "Jordan",
      "Maya"
    ],
    "lines": [
      [
        "I want people to care about the cafeteria menu. Is caring enough?",
        "I want them to sign a petition. Is that a different goal?"
      ],
      [
        "Quiero que a la gente le importe el menú de la cafetería. ¿Basta con eso?",
        "Yo quiero que firmen una petición. ¿Es una meta diferente?"
      ]
    ],
    "speak": [
      "I can explain what a speaker wants the audience to do and cite a clue.",
      "Puedo explicar qué quiere el orador que haga el público y mencionar una pista."
    ],
    "practice": [
      "Identify the response the speaker wants and quote a phrase that led you to that conclusion.",
      "Identifica la reacción que busca el orador y cita una frase que te llevó a esa conclusión."
    ],
    "code": "SL.9–10.3 / SL.11–12.3"
  },
  "u6-ethos-pathos-logos": {
    "n": "6.4",
    "cast": [
      "Mateo",
      "Imani"
    ],
    "lines": [
      [
        "My whole speech is sad stories. Is that enough to convince anyone?",
        "Mine is all statistics. My sister fell asleep listening."
      ],
      [
        "Solo cuento historias tristes en mi discurso. ¿Eso basta para convencer a alguien?",
        "El mío tiene tantas estadísticas que mi hermana se durmió al escucharlo."
      ]
    ],
    "speak": [
      "I can explain to a partner how an ad tries to persuade us.",
      "Puedo explicarle a un compañero cómo intenta persuadirnos un anuncio."
    ],
    "practice": [
      "Explain how an ad uses one appeal and judge whether it supports the claim.",
      "Explica cómo usa un anuncio un recurso persuasivo y evalúa si respalda la afirmación."
    ],
    "code": "SL.9–10.3 / SL.11–12.3"
  },
  "u6-debatable-question": {
    "n": "6.5",
    "cast": [
      "Imani",
      "Jordan"
    ],
    "lines": [
      [
        "We know bullying is wrong. What can we do about it at our school?",
        "What should we try first? More adults in the hallways or a way to report bullying without giving your name?"
      ],
      [
        "Sabemos que el acoso escolar está mal. ¿Qué podemos hacer al respecto en nuestra escuela?",
        "¿Qué deberíamos probar primero? ¿Que haya más adultos en los pasillos o que podamos denunciar el acoso sin dar nuestro nombre?"
      ]
    ],
    "speak": [
      "I can ask a debatable question and describe both positions aloud.",
      "Puedo plantear una pregunta debatible y explicar las dos posturas en voz alta."
    ],
    "practice": [
      "Ask a debatable question aloud and explain what evidence each side would need.",
      "Plantea en voz alta una pregunta debatible y explica qué pruebas necesitaría cada parte."
    ],
    "code": "W.9–10.7 / W.11–12.7"
  },
  "u6-claim-arguments": {
    "n": "6.6",
    "cast": [
      "Maya",
      "Mateo"
    ],
    "lines": [
      [
        "I have five reasons for a longer lunch. Is that too many?",
        "Read them to me. Do any make the same point?"
      ],
      [
        "Tengo cinco razones para alargar el almuerzo. ¿Son demasiadas?",
        "Léemelas. ¿Hay dos que expresen la misma idea?"
      ]
    ],
    "speak": [
      "I can state my claim and preview three reasons that support it.",
      "Puedo expresar mi postura y anticipar tres razones que la respaldan."
    ],
    "practice": [
      "State your claim and preview three different reasons that support it.",
      "Expón tu postura y anticipa tres razones distintas que la respalden."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u6-evidence-map": {
    "n": "6.7",
    "cast": [
      "Jordan",
      "Imani"
    ],
    "lines": [
      [
        "I have tons of facts, but which reason does each one support?",
        "Let’s try one. What does the wait time in line tell us?"
      ],
      [
        "Tengo muchísimos datos, pero ¿qué razón apoya cada uno?",
        "Probemos con uno. ¿Qué nos dice el tiempo de espera en la fila?"
      ]
    ],
    "speak": [
      "I can name a source and explain how it supports one argument.",
      "Puedo nombrar una fuente y explicar cómo respalda un argumento."
    ],
    "practice": [
      "Name one source and explain why its evidence fits a particular argument.",
      "Nombra una fuente y explica por qué sus pruebas respaldan un argumento específico."
    ],
    "code": "W.9–10.8 / W.11–12.8"
  },
  "u6-sound-reasoning": {
    "n": "6.8",
    "cast": [
      "Mateo",
      "Maya"
    ],
    "lines": [
      [
        "One school changed its start time and grades went up. That proves it, right?",
        "What else changed at that school that year?"
      ],
      [
        "Una escuela cambió la hora de entrada y mejoraron las notas. ¿Eso lo demuestra?",
        "¿Qué más cambió en esa escuela ese año?"
      ]
    ],
    "speak": [
      "I can explain to a partner where an argument breaks down.",
      "Puedo explicarle a un compañero dónde falla un argumento."
    ],
    "practice": [
      "Name the flaw in a spoken argument and explain which link is missing.",
      "Señala la falla de un argumento oral y explica qué conexión falta."
    ],
    "code": "SL.9–10.3 / SL.11–12.3"
  },
  "u6-fallacies-ads": {
    "n": "6.9",
    "cast": [
      "Imani",
      "Mateo"
    ],
    "lines": [
      [
        "I got chills when she crossed the finish line.",
        "Me too. Would we feel that way without the music?"
      ],
      [
        "A mí se me puso la piel de gallina cuando cruzó la meta.",
        "A mí también. ¿Sentiríamos lo mismo sin la música?"
      ]
    ],
    "speak": [
      "I can explain how a sound or a speaker shapes my trust in a claim.",
      "Puedo explicar cómo un sonido o la persona que habla influye en mi confianza en una afirmación."
    ],
    "practice": [
      "Compare both ads aloud or use your speaking alternative. The music makes me feel ___, but I still need ___ to believe the claim.",
      "Compara los dos anuncios en voz alta o usa tu alternativa de expresión oral. La música me hace sentir ___, pero aún necesito ___ para creer la afirmación."
    ],
    "code": "SL.9–10.3 / SL.11–12.3"
  },
  "u6-persuasive-slides": {
    "n": "6.12",
    "cast": [
      "Maya",
      "Jordan"
    ],
    "lines": [
      [
        "My slide has my whole argument on it. Is that bad?",
        "Mine is just one huge photo. What should people see while we speak?"
      ],
      [
        "Mi diapositiva tiene todo mi argumento. ¿Está mal?",
        "La mía solo tiene una foto enorme. ¿Qué debería ver el público mientras hablamos?"
      ]
    ],
    "speak": [
      "I can present my claim and evidence without reading the slide.",
      "Puedo presentar mi postura y mis pruebas sin leer la diapositiva."
    ],
    "practice": [
      "Use one slide to explain a claim and its evidence without reading the slide.",
      "Usa una diapositiva para explicar una afirmación y sus pruebas sin leerla."
    ],
    "code": "SL.9–10.5 / SL.11–12.5"
  },
  "u6-counterargument": {
    "n": "6.13",
    "cast": [
      "Jordan",
      "Mateo"
    ],
    "lines": [
      [
        "If I mention the other side’s argument, won’t that make mine weaker?",
        "I thought so too. But ignoring it feels like hiding something."
      ],
      [
        "Si menciono el argumento contrario, ¿no debilito el mío?",
        "Yo también lo pensé. Pero si lo ignoro, parece que oculto algo."
      ]
    ],
    "speak": [
      "I can state an opposing view fairly and respond with evidence.",
      "Puedo presentar con respeto una postura contraria y responder con pruebas."
    ],
    "practice": [
      "State the strongest opposing view fairly and respond with evidence.",
      "Expón con imparcialidad la postura contraria más sólida y responde con pruebas."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u6-persuasive-closing": {
    "n": "6.14",
    "cast": [
      "Mateo",
      "Imani"
    ],
    "lines": [
      [
        "I end with “Thanks for listening.” Will anyone actually do anything?",
        "I say “Think about it.” I’m not sure that’s better."
      ],
      [
        "Termino con «Gracias por escuchar». ¿Alguien hará algo después?",
        "Yo digo «Piénsenlo». No sé si eso es mejor."
      ]
    ],
    "speak": [
      "I can deliver a closing that asks listeners to take a specific action.",
      "Puedo presentar un cierre que invite al público a realizar una acción concreta."
    ],
    "practice": [
      "Deliver a closing that tells listeners one specific action they can take.",
      "Presenta un cierre que indique al público una acción concreta que puede realizar."
    ],
    "code": "SL.9–10.4 / SL.11–12.4"
  },
  "u6-persuasive-rehearsal": {
    "n": "6.15",
    "cast": [
      "Imani",
      "Maya"
    ],
    "lines": [
      [
        "My speech is tomorrow. Can you listen to one last run?",
        "Sure. Which part are you least confident about?"
      ],
      [
        "Mi discurso es mañana. ¿Puedes escuchar mi último ensayo?",
        "Claro. ¿Qué parte te preocupa más?"
      ]
    ],
    "speak": [
      "I can ask which argument needs work and rehearse it again.",
      "Puedo preguntar qué argumento debo mejorar y volver a ensayarlo."
    ],
    "practice": [
      "Ask which argument was least convincing, listen and rehearse a stronger version.",
      "Pregunta qué argumento convenció menos, escucha y ensaya una versión más sólida."
    ],
    "code": "SL.9–10.1 / SL.11–12.1"
  },
  "u6-ad-social-pressure": {
    "n": "6.10",
    "cast": [
      "Mateo",
      "Imani"
    ],
    "lines": [
      [
        "Those are the shoes I told you about. Look at that line!",
        "What could we ask someone who’s worn them for a month?"
      ],
      [
        "¡Son los tenis de los que te hablé! ¡Mira esa fila!",
        "¿Qué le preguntaríamos a alguien que lleva un mes usándolos?"
      ]
    ],
    "speak": [
      "I can name a missing choice and make a fairer comparison aloud.",
      "Puedo nombrar una opción omitida y hacer una comparación más justa en voz alta."
    ],
    "practice": [
      "Compare both ads aloud or use your speaking alternative. The ad assumes ___. Another option would be ___ because ___.",
      "Compara los dos anuncios en voz alta o usa tu alternativa de expresión oral. El anuncio da por hecho que ___. Otra opción sería ___ porque ___."
    ],
    "code": "SL.9–10.3 / SL.11–12.3"
  },
  "u6-ad-ethical-persuasion": {
    "n": "6.11",
    "cast": [
      "Imani",
      "Maya"
    ],
    "lines": [
      [
        "Nine out of ten students recommend it. That sounds convincing.",
        "Which students did they ask?"
      ],
      [
        "Nueve de cada diez estudiantes lo recomiendan. Suena convincente.",
        "¿A qué estudiantes les preguntaron?"
      ]
    ],
    "speak": [
      "I can deliver an honest pitch and explain one promise I changed.",
      "Puedo presentar una propuesta honesta y explicar una promesa que cambié."
    ],
    "practice": [
      "Compare both ads aloud or use your speaking alternative. Our evidence shows ___ for ___. It does not tell us ___.",
      "Compara los dos anuncios en voz alta o usa tu alternativa de expresión oral. Las pruebas muestran ___ para ___. No nos dicen ___."
    ],
    "code": "SL.9–10.3 / SL.11–12.3"
  }
};
  function dialogue77(id, spanish) {
    var item=openings77[id];
    if(!item)return '';
    return '<div class="exchange77" data-notr data-opening="'+item.n+'">'+item.cast.map(function(name,i){
      return '<div><img width="54" height="54" alt="" src="media/conversations/portraits/'+name.toLowerCase()+'.webp"><p><strong>'+esc(name)+'</strong>'+esc(item.lines[spanish?1:0][i])+'</p></div>';
    }).join('')+'</div>';
  }
  function opening77(L,o,ob){
    var item=openings77[L.id], es=o.lang==='es';
    var label=es?'Objetivo de aprendizaje':'Learning objective', oral=es?'Objetivo de expresión oral':'Speaking objective';
    var cover=L.id==='u6-persuasive-slides'?'<img style="width:100%;height:auto;border-radius:16px" src="media/art/m1/maya-presents-960.webp" alt="'+(es?'Maya presenta su idea al grupo.':'Maya presents her idea to the group.')+'">':'';
    return cover+dialogue77(L.id,es)+'<div class="lr-goals lr-goalpair goalpair openingGoals77" data-notr>'+
      '<section class="goalpair-learn"><h3>'+label+'</h3><p>'+T('span',ob.learn,o,'',true)+'</p></section>'+
      '<section class="goalpair-speak"><h3>'+oral+'</h3><p>'+esc(item.speak[es?1:0])+'</p></section></div>'+
      '<details class="ks77" data-ks65 data-notr><summary>'+(es?'Conexión con los estándares de Kansas':'How this connects to Kansas standards')+
      '</summary><p>'+esc(({
        'u6-fallacies-ads':['Explain how the music and the expert’s appearance shape trust. Which evidence supports each claim?','Explica cómo influyen la música y la apariencia del experto en la confianza. ¿Qué pruebas respaldan cada afirmación?'],
        'u6-ad-social-pressure':['Evaluate the crowd as evidence for buying the shoes. Explain how leaving out a choice weakens the tablet pitch.','Evalúa si la multitud es razón suficiente para comprar los tenis. Explica cómo omitir una opción debilita el argumento sobre la tableta.'],
        'u6-ad-ethical-persuasion':['Examine who was surveyed and what was measured. Revise the bottle pitch so its promise fits the evidence.','Examina a quiénes se encuestó y qué se midió. Ajusta la promesa del anuncio de la botella a las pruebas.']
      }[L.id]||skill77[item.code.split(' / ')[0]])[es?1:0])+'</p><a href="https://www.ksde.gov/docs/default-source/csas/ela-standards-horizontal-document.pdf" target="_blank" rel="noopener">KSDE · '+item.code+' ↗</a></details>'+
      '<p class="practice77" data-notr><strong>'+(es?'En voz alta · ':'Try it aloud · ')+'</strong>'+esc(item.practice[es?1:0])+'</p>';
  }
  var skill77={
   'SL.9–10.1':['You listen to a partner and use their response to improve your next attempt.','Escuchas a un compañero y usas su respuesta para mejorar tu próximo intento.'],
   'SL.9–10.3':['You examine a speaker’s reasoning and explain how well the evidence supports the message.','Analizas el razonamiento de quien habla y explicas cómo las pruebas respaldan su mensaje.'],
   'SL.9–10.4':['You organize details so listeners can follow your main point.','Organizas los detalles para que el público pueda seguir tu idea principal.'],
   'SL.9–10.5':['You use a visual to help listeners understand an idea.','Usas un recurso visual para ayudar al público a entender una idea.'],
   'SL.9–10.6':['You adapt how you speak to your audience and purpose.','Adaptas tu manera de hablar al público y a tu propósito.'],
   'SL.9–10.8':['You use the vocabulary of storytelling to explain how a story works.','Usas el vocabulario de la narración para explicar cómo funciona una historia.'],
   'W.9–10.7':['You narrow a topic to a question you can investigate.','Delimitas el tema para formular una pregunta que puedas investigar.'],
   'W.9–10.8':['You check the information you use and show where it came from.','Verificas la información que usas e indicas de dónde proviene.']
  };
  var UI = {
    card: ["Card", "Tarjeta"], of: ["of", "de"], back: ["Back", "Atrás"], cont: ["Continue", "Continuar"], finish: ["Finish", "Terminar"],
    start: ["Start again", "Empezar de nuevo"], cards: ["Cards in this lesson", "Tarjetas de esta lección"], progScope: ["Lesson progress", "Progreso de la lección"], goTo: ["Go to card", "Ir a la tarjeta"],
    eq: ["Essential question", "Pregunta esencial"], learn: ["I can…", "Puedo…"], lobj: ["Today's goal", "Meta de hoy"], // C10.4: the label the narration reads (Mr. Bennett, Nov 26)
    langobj: ["Language goal", "Meta de lenguaje"], colobj: ["College goal", "Meta universitaria"], about: ["About", "Unos"], min: ["minutes", "minutos"], lessonEst: ["Lesson estimate: about {m} min", "Estimación de la lección: unos {m} min"],
    example: ["Example", "Ejemplo"], nonExample: ["Not an example", "No es un ejemplo"], why: ["Why?", "¿Por qué?"],
    takeaways: ["Key takeaways", "Ideas clave"], apply: ["Apply your learning", "Aplica lo que aprendiste"], frames: ["Sentence starters", "Inicios de oración"],
    tip: ["Language tip", "Consejo de lenguaje"], visual: ["Picture it", "Imagínalo"], help: ["Language help", "Ayuda de lenguaje"],
    words: ["Words to know", "Palabras clave"], exampleOf: ["Example:", "Ejemplo:"], college: ["College extension", "Extensión universitaria"],
    review: ["Review", "Repaso"], extended: ["Extended Learning · Optional", "Aprendizaje ampliado · Opcional"], extChip: ["Optional · not graded", "Opcional · sin calificación"], esSoon: ["Spanish coming soon", "Español próximamente"], sources: ["Sources and credits", "Fuentes y créditos"],
    practiceSoon: ["Practice question. Answering it here arrives in the next build; nothing is graded.", "Pregunta de práctica. Poder responderla aquí llega en la próxima versión; nada se califica."],
    answerNotes: ["Teacher Instructional Notes: answers", "Notas de instrucción para el profesor: respuestas"], tnotes: ["Teacher Instructional Notes", "Notas de instrucción para el profesor"], correct: ["Correct", "Correcta"], notCorrect: ["Not correct", "No es correcta"],
    explanation: ["Explanation", "Explicación"], visualPlanned: ["Planned visual, not added yet", "Imagen prevista, aún no agregada"], image: ["Image", "Imagen"], enlarge: ["Enlarge diagram", "Ampliar diagrama"], enlargePic: ["Enlarge picture", "Ampliar imagen"], textVersion: ["Text version of this graphic", "Versión en texto de este gráfico"],
    endTitle: ["You reached the end of this lesson", "Llegaste al final de esta lección"],
    // Finding 010: with the SkillScore Challenge the end panel is the lesson wrap-up; "complete" is said only after it.
    wrapTitle: ["Lesson wrap-up: show what you know", "Cierre de la lección: demuestra lo que sabes"],
    backSk: ["Return to the SkillScore Challenge", "Volver al Desafío SkillScore"], backSkNote: ["Your SkillScore and your place in the challenge are saved.", "Tu SkillScore y tu lugar en el desafío están guardados."], endBody: ["Look back at the key takeaways, or print the lesson to study later.", "Repasa las ideas clave o imprime la lección para estudiar después."],
    print: ["Printable version", "Versión para imprimir"], printNow: ["Print", "Imprimir"], answerPage: ["Answer notes", "Notas de respuestas"],
    circle: ["Circle your answer.", "Encierra tu respuesta."], circleAll: ["Circle every correct answer.", "Encierra todas las respuestas correctas."],
    noteAnswers: ["The answer notes are on the last page, so you can try first.", "Las notas de respuestas están en la última página, para que puedas intentarlo primero."],
    placeholder: ["Temporary placeholder content: for testing the renderer only. Not curriculum.", "Contenido provisional: solo para probar el visor. No es currículo."],
    draft: ["Draft: not yet approved by Mr. Bennett", "Borrador: aún no aprobado por el Sr. Bennett"], approved: ["Approved", "Aprobado"],
    langReview: ["Language review", "Revisión de idioma"], english: ["English", "Inglés"], spanish: ["Spanish", "Español"], reviewDraft: ["draft", "borrador"], reviewOk: ["approved", "aprobado"],
    chooseOne: ["Choose one answer.", "Elige una respuesta."], chooseAll: ["Choose every correct answer.", "Elige todas las respuestas correctas."],
    practiceNote: ["Practice: try as many times as you like. It isn't graded.", "Práctica: inténtalo las veces que quieras. No se califica."],
    checkBtn: ["Check my response", "Comprobar mi respuesta"],
    // Nov 28 (finding 003): scenario questions on example cards (data/learn/scenarios/, draft until approved).
    scenKick: ["Try it · What would you do?", "Inténtalo · ¿Qué harías?"], sceneThink: ["Think about it:", "Piénsalo:"], pilotQ: ["What could you do to help without taking over?", "¿Qué podrías hacer para ayudar sin quitarle la palabra?"], pilotTry: ["Answer with a partner, or jot a quick note.", "Responde con un compañero o escribe una nota breve."],
    // Dec 12 (Day 1 talk first; new wording, instructor and fluent Spanish review pending: DAY1_REVIEW).
    pilotPracH: ["While you talk, practice:", "Mientras conversan, practiquen:"], pilotListen: ["Listen to your partner.", "Escucha a tu compañero."],
    pilotWait: ["Let your partner finish before you answer.", "Deja que tu compañero termine antes de responder."], pilotDisagree: ["If you disagree, say so respectfully.", "Si no estás de acuerdo, dilo con respeto."],
    pilotMore: ["We talked. Show the explanation", "Ya conversamos. Mostrar la explicación"],
    guideLink: ["Classroom Guide: routines, rules and norms, safety, AI expectations and more", "Guía de la clase: rutinas, reglas y normas, seguridad, expectativas sobre la IA y más"],   // Dec 13 draft
    guideH: ["Classroom Guide", "Guía de la clase"], guideEyebrow: ["Module 1 · How our classroom runs", "Módulo 1 · Cómo funciona nuestra clase"],
    guideLead: ["Routines, procedures, rules and norms from Day 1, in the same words, so you can look them up any time. Open a topic to read it.", "Rutinas, procedimientos, reglas y normas del primer día, con las mismas palabras, para que los consultes cuando quieras. Abre un tema para leerlo."],   // Dec 13 draft
    guideSafety: ["Your teacher reviews the posted emergency procedures with you in person. Day 1 reminder:", "Tu profesor repasa contigo en persona los procedimientos de emergencia publicados. Recordatorio del primer día:"], guideSafetyLink: ["Safety First", "La seguridad primero"],   // Dec 13 draft
    guideBack: ["Back to where you were", "Volver adonde estabas"], guideBackLesson: ["Back to the lesson", "Volver a la lección"],sceneDesc: ["Picture description", "Descripción de la imagen"], sceneDlg: ["Short scene (optional)", "Escena breve (opcional)"], afterHead: ["What happened next", "Lo que pasó después"], scenCompare: ["Compare two examples from the lesson", "Compara dos ejemplos de la lección"], chooseFirst: ["Choose an answer first, then check it.", "Primero elige una respuesta y luego revísala."],
    // Finding 011: Check the Goal must be answered correctly before the lesson; feedback guides without giving the answer away.
    tryAgainGate: ["Look back at the learning objective, then choose again. Try as many times as you need; it's never graded.", "Vuelve a leer el objetivo de aprendizaje y elige otra vez. Inténtalo las veces que necesites; nunca se califica."],
    right: ["Correct.", "Correcto."], notYet: ["Not yet.", "Todavía no."], yourChoice: ["Your choice", "Tu elección"],
    tryAgain: ["Change your answer and check again whenever you're ready. You can also continue: this never blocks you.", "Cambia tu respuesta y revísala otra vez cuando quieras. También puedes continuar: esto nunca te detiene."],
    priorRight: ["You answered this correctly before.", "Ya respondiste esto correctamente antes."],
    record: ["Your practice record", "Tu registro de práctica"], recordAll: ["You've reached every card.", "Llegaste a todas las tarjetas."],
    recordSome: ["You've started this lesson.", "Empezaste esta lección."], recordChecks: ["Checks answered correctly so far:", "Preguntas respondidas correctamente hasta ahora:"],
    recordNote: ["Saved only in this browser. It isn't a grade, it isn't sent to anyone, and it doesn't show that work was turned in. Canvas is the official record.", "Se guarda solo en este navegador. No es una calificación, no se envía a nadie y no indica que entregaste un trabajo. Canvas es el registro oficial."],
    recordMemory: ["Teacher preview: practice here isn't saved and never changes a student's record.", "Vista previa del profesor: la práctica aquí no se guarda y nunca cambia el registro de un estudiante."],
    recordEarlier: ["You finished the first lesson on {d}. This review keeps its own record.", "Terminaste la primera lección el {d}. Este repaso tiene su propio registro."],
    resumed: ["Welcome back: you're on card {n}, where you left off.", "Bienvenido de nuevo: estás en la tarjeta {n}, donde te quedaste."], fromStart: ["Start from the first card", "Empezar desde la primera tarjeta"],
    assignedTitle: ["Assigned reading for this class", "Lectura asignada para esta clase"], assignedNote: ["From the course pacing. This lesson doesn't add readings.", "Del plan del curso. Esta lección no agrega lecturas."],
    chapter: ["Chapter", "Capítulo"], section: ["Section", "Sección"], exploreHs: ["Want to Learn More?", "¿Quieres aprender más?"], exploreCol: ["Go deeper", "Profundiza"],
    optionalReading: ["Optional reading.", "Lectura opcional."], readingNote: ["In English. Not an assignment: your Speaking Lab lesson is the main instruction.", "En inglés. No es una tarea: tu lección de Speaking Lab es la instrucción principal."],
    say: ["Say it:", "Pronúncialo:"], cognate: ["Cognate", "Cognado"],
    nrSay: ["Hear how to say", "Escuchar cómo se dice"], nrDef: ["Listen to the definition of", "Escuchar la definición de"],
    nrQuestion: ["Listen to the question", "Escuchar la pregunta"], nrExpl: ["Listen to the explanation", "Escuchar la explicación"],
    nrDefOf: ["the definition of", "la definición de"], nrQ: ["the question", "la pregunta"], nrChoice: ["choice", "opción"], nrE: ["the explanation", "la explicación"],
    // TA1-04 (Nov 30, Mr. Bennett): the general note no longer uses a Module 6 word, and it warns about false cognates. When
    // the module's language file is visible (data/learn/language/mN.json), cognateHtml shows module-specific examples instead.
    tryFirst: ["Try it first.", "Inténtalo primero."], revealBtn: ["I made my attempt: show the examples", "Ya lo intenté: mostrar los ejemplos"],
    revealPrint: ["The example drawings are in the answer notes at the end, so you can try first.", "Los dibujos de ejemplo están en las notas de respuestas al final, para que puedas intentarlo primero."],
    revealNotes: ["Examples to compare with your attempt", "Ejemplos para comparar con tu intento"],
    cognateNote: ["Cognates look alike and share a meaning in English and Spanish, like communication and comunicación. Some look-alikes are false cognates, so check the meaning in context.", "Los cognados se parecen y comparten un significado en inglés y en español, como communication y comunicación. Algunas palabras parecidas son cognados falsos, así que comprueba el significado en contexto."],
    cogHead: ["Cognate connections", "Conexiones con cognados"], cogThis: ["From this lesson and module", "De esta lección y este módulo"],
    cogWatch: ["Watch out", "Cuidado"], cogTrans: ["Not every word is a cognate", "No todas las palabras son cognados"],
    modePartner: ["With a partner", "Con un compañero"], modeSolo: ["On your own", "Por tu cuenta"], modeGroup: ["In a small group", "En un grupo pequeño"],
    practiceKick: ["Speaking practice", "Práctica oral"], tips: ["Tips", "Consejos"], skip: ["Skip for now", "Omitir por ahora"],
    speakNote: ["Ungraded speaking practice with real people. Nothing is recorded or collected. If your class can't do it right now, skip it: you can come back anytime.", "Práctica oral sin calificación, con personas reales. No se graba ni se recoge nada. Si tu clase no puede hacerla ahora, omítela: puedes volver cuando quieras."],
    openLab: ["Open", "Abrir"], opensNew: ["(opens in a new tab)", "(se abre en una pestaña nueva)"], hsPath: ["High school", "Preparatoria"], colPath: ["College", "Universidad"]
  };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  /** Escaped text with **bold** (the only formatting content files may use). */
  function fmt(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
  function ui(k, o) { return UI[k][o.lang === "es" ? 1 : 0]; }
  /** A field in the reader's language, falling back to English (marked) when the Spanish is not written yet. */
  function pickT(v, o) {
    if (!isObj(v)) return { t: "", lang: "en", fb: false };
    var want = o.lang === "es" ? "es" : "en", x = v[want], empty = Array.isArray(x) ? !x.length || x.every(function (s) { return !norm(s); }) : !norm(x);
    if (want === "es" && empty) return { t: v.en, lang: "en", fb: true };
    return { t: x, lang: want, fb: false };
  }
  var other = function (v, o) { var lg = o.lang === "es" ? "en" : "es"; return isObj(v) && v[lg] && (Array.isArray(v[lg]) ? v[lg].length : norm(v[lg])) ? { t: v[lg], lang: lg } : null; };
  var langAttr = function (p, o) { return p.lang !== (o.lang === "es" ? "es" : "en") ? ' lang="' + p.lang + '"' : ""; };
  var soon = function (p, o) { return p.fb ? ' <span class="lr-soon">(' + ui("esSoon", o) + ")</span>" : ""; };
  /** Text in a tag. With guided language support the other language appears underneath (as elsewhere in Speaking Lab). */
  function T(tag, v, o, cls, noAlt) {
    var p = pickT(v, o), alt = !noAlt && o.support === "guided" ? other(v, o) : null;
    if (Array.isArray(p.t)) return p.t.map(function (s, i) {
      var a = alt && Array.isArray(alt.t) && alt.t[i] ? '<span class="sl2-alt lr-alt" lang="' + alt.lang + '">' + fmt(alt.t[i]) + "</span>" : "";
      return "<" + tag + (cls ? ' class="' + cls + '"' : "") + langAttr(p, o) + ">" + fmt(s) + (i === p.t.length - 1 ? soon(p, o) : "") + a + "</" + tag + ">";
    }).join("");
    var a1 = alt && !Array.isArray(alt.t) ? '<span class="sl2-alt lr-alt" lang="' + alt.lang + '">' + fmt(alt.t) + "</span>" : "";
    return "<" + tag + (cls ? ' class="' + cls + '"' : "") + langAttr(p, o) + ">" + fmt(p.t) + soon(p, o) + a1 + "</" + tag + ">";
  }
  function plain(v, o) { var p = pickT(v, o); return norm(Array.isArray(p.t) ? p.t.join(" ") : p.t); }
  var ICONS = { yes: "✓", no: "✗", star: "★", link: "→", eq: "?", pic: "▣" };
  function figure(im, o, forPrint) {
    if (!im) return "";
    var alt = plain(im.alt, o), cap = im.caption ? T("span", im.caption, o, "lr-cap", true) : "";
    if (!im.present) {
      // Missing visuals never leave a gap for students; teachers see what is planned. Print gives the description.
      if (forPrint) return '<p class="lr-imgtext">[' + ui("image", o) + ": " + esc(alt) + "]</p>";
      return o.teacher ? tnotes(o, '<p class="lr-visual-missing" role="note"><span aria-hidden="true">' + ICONS.pic + "</span> <b>" + ui("visualPlanned", o) + ":</b> " + esc(alt) + "</p>") : "";
    }
    // Refinement D: { en, es } files for visuals with words; the reader's language, falling back to English.
    var pickSrc = function (v) { return isObj(v) ? v[o.lang === "es" ? "es" : "en"] || v.en : v; };
    var dims = im.width && im.height ? ' width="' + im.width + '" height="' + im.height + '"' : "";
    // The printable version loads every picture right away (Nov 28): a lazy image far down the page may never be fetched
    // before printing in some browsers, and a printed lesson must not miss a picture. Screens keep lazy loading.
    var img = function (src, cls) { return '<img class="lr-img' + (cls ? " " + cls : "") + '" src="' + esc(pickSrc(src)) + '" alt="' + esc(alt) + '"' + dims + (forPrint ? ' loading="eager"' : ' loading="lazy"') + ' decoding="async">'; };
    var pics = im.dark && !forPrint ? img(im.src, "lr-img-light") + img(im.dark, "lr-img-dark") : img(im.src);
    // C3: a diagram (or comparison) can be enlarged in place, in a dialog over the lesson; never in print.
    // Dec 3 (Module 1 artwork): an illustration with words in it (it has a text version) can be enlarged too, for phones.
    var zoom = !forPrint && (im.kind === "diagram" || im.kind === "comparison" || (im.kind === "illustration" && (im.text || im.hook))) ? '<button type="button" class="lr-zoom" data-lr-zoom aria-haspopup="dialog"><span aria-hidden="true">⤢</span> ' + ui(im.kind === "illustration" || im.kind === "photo" ? "enlargePic" : "enlarge", o) + "</button>" : "";
    // C9: scene artwork (raster illustrations and photos) is shown edge to edge; small images keep their own width.
    var scene = (im.kind === "illustration" || im.kind === "photo") && /\.(webp|png|jpg)$/.test(String(pickSrc(im.src)));
    var fc = "lr-figure" + (im.layout === "hero" ? " lr-figure--hero" : "") + (im.hook ? " lr-figure--hook" : "") + (im.size === "small" ? " lr-figure--small" : "") + (scene ? " lr-figure--scene" : "");
    // C9.1: the full text of an infographic, one click away (screen readers get a short alt, then this). Not in print: the
    // printed picture carries the same words. Never narrated (narration reads the card text only; tested).
    var txt = im.text && !forPrint ? '<details class="lr-figtext"><summary>' + ui("textVersion", o) + "</summary>" + T("p", im.text, o) + "</details>" : "";
    var fig = '<figure class="' + fc + '"' + (im.size === "small" && im.width ? ' style="--lr-imgw:' + im.width + 'px"' : "") + ">" + pics + '<figcaption>' + zoom + cap + (im.aiCredit && !forPrint ? d1Credit(im, o) : (im.credit ? ' <span class="lr-credit"' + (!o.teacher && o.lang === "es" ? ' lang="es"' : "") + ">" + esc(o.teacher ? im.credit : creditFor(studentCredit(im.credit), o)) + "</span>" : "")) + "</figcaption>" + txt + "</figure>";
    // TA1 follow-up: a discovery image stays folded until the student has tried the task; print moves it to the answer notes.
    if (im.reveal && !o.revealNow) return '<div class="lr-tryfirst"><p><b>' + ui("tryFirst", o) + "</b> " + esc(plain(im.reveal.prompt, o)) + "</p>" +
      (forPrint ? '<p class="lr-small">' + ui("revealPrint", o) + "</p>" : '<details class="lr-reveal"><summary>' + ui("revealBtn", o) + "</summary>" + fig + "</details>") + "</div>";
    return fig;
  }
  /** Day 1 scene art (private follow-up to beta.4, Dec 10, 2026): one illustration placed on a lesson card from
      data/learn/art/<lesson>.json (never the lesson file, so the cleared lesson text is untouched). The whole frame (width
      and height kept, never cropped), alt text in the reader's language, a visible title, the learner prompt as text, the
      same description as visible text one disclosure away (a text equivalent, e.g. for spot-the-difference), and an optional
      short dialogue folded. Nothing is stored, scored or required. Pure; tested. */
  function sceneHtml(a, o, forPrint, slot) {
    if (!a || !a.src) return "";
    var es = o.lang === "es", l2 = es ? "es" : "en", hid = "lr-sc-" + String(slot || "").replace(/[^a-z0-9]/gi, "-");
    var pick = function (v) { return isObj(v) ? (v[l2] || v.en || "") : (v || ""); };
    var fig = figure({ src: a.src, present: true, kind: "illustration", layout: "inline", width: a.width, height: a.height, alt: a.alt, credit: pick(a.credit), license: a.license, aiCredit: a.ai === true ? { tool: a.tool || null } : null }, o, forPrint);
    var prompt = a.prompt ? '<p class="lr-scene-prompt"><b>' + ui("sceneThink", o) + "</b> " + esc(pick(a.prompt)) + "</p>" : "";
    // Dec 11 pilot (picture-led Day 1, Mr. Bennett): on the pilot card the question and a partner-or-note invitation come
    // right after the picture, before the card's own takeaway text.
    // Dec 12: listening, giving the speaker time and respectful disagreement are named as three short things to practice
    // while partners talk (the explanation itself follows the talk: cardBody).
    if (o.pilotScene && !forPrint) prompt = '<div class="lr-scene-prompt lr-pilot-q"><p><b>' + ui("pilotQ", o) + '</b></p><p>' + ui("pilotTry", o) + "</p>" +
      '<p class="lr-pilot-prh">' + ui("pilotPracH", o) + '</p><ul class="lr-pilot-practice"><li>' + ui("pilotListen", o) + "</li><li>" + ui("pilotWait", o) + "</li><li>" + ui("pilotDisagree", o) + "</li></ul></div>";
    // Dec 13 (Day 1 walkthrough): picture → scenario → question, directly under the picture (DAY1W).
    if (o.d1scene) prompt = '<p class="d1-setup">' + esc(o.d1scene.setup[l2 === "es" ? 1 : 0]) + '</p><p class="d1-q"><b>' + esc(o.d1scene.question[l2 === "es" ? 1 : 0]) + "</b></p>";
    if (forPrint) return '<section class="lr-scene" data-lr-scene="' + esc(slot || "") + '"><h3 class="lr-h4">' + esc(pick(a.title)) + "</h3>" + fig + prompt + "</section>";
    var desc = '<details class="lr-scene-desc"' + (o.pilotScene ? " open" : "") + '><summary>' + ui("sceneDesc", o) + '</summary><p lang="' + l2 + '">' + esc(pick(a.alt)) + "</p></details>";
    var dlg = a.dialogue && Array.isArray(a.dialogue[l2]) ? '<details class="lr-scene-dlg"><summary>' + ui("sceneDlg", o) + '</summary><ol class="lr-scene-lines" lang="' + l2 + '">' +
      a.dialogue[l2].map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol></details>" : "";
    return '<section class="lr-scene" aria-labelledby="' + hid + '" data-lr-scene="' + esc(slot || "") + '"><h3 class="lr-h4" id="' + hid + '">' + esc(pick(a.title)) + "</h3>" + fig + prompt + desc + dlg + "</section>";
  }
  function mllBlock(c, o, vocab) {
    var m = c.mll; if (!m) return "";
    var parts = [];
    if (m.frames) { var f = pickT(m.frames, o); parts.push('<div class="lr-mll-part"><h3 class="lr-h4">' + ui("frames", o) + '</h3><ul class="lr-frames"' + langAttr(f, o) + ">" + f.t.map(function (s, i) {
      var a = o.support === "guided" ? other(m.frames, o) : null;
      return "<li>" + fmt(s) + (a && a.t[i] ? '<span class="sl2-alt lr-alt" lang="' + a.lang + '">' + fmt(a.t[i]) + "</span>" : "") + "</li>"; }).join("") + "</ul></div>"); }
    if (m.tip) parts.push('<div class="lr-mll-part"><h3 class="lr-h4">' + ui("tip", o) + "</h3>" + T("p", m.tip, o) + "</div>");
    if (m.visual) parts.push('<div class="lr-mll-part"><h3 class="lr-h4">' + ui("visual", o) + "</h3>" + T("p", m.visual, o) + "</div>");
    if (m.terms && m.terms.length) parts.push('<div class="lr-mll-part"><h3 class="lr-h4">' + ui("words", o) + '</h3><ul class="lr-chips">' + m.terms.map(function (id) { var v = vocab[id]; return v ? "<li>" + esc(plain(v.term, o)) + (o.support !== "independent" ? ' <span class="sl2-alt" lang="' + (o.lang === "es" ? "en" : "es") + '">' + esc(other(v.term, o) ? other(v.term, o).t : "") + "</span>" : "") + "</li>" : ""; }).join("") + "</ul></div>");
    if (!parts.length) return "";
    // Guided and supported: open. Independent: folded, one click away.
    // C12 Phase D: Growing Independence (growing) and Independent Application (independent) start the language-help panel folded; it always opens.
    return o.support === "independent" || o.support === "growing" ? '<details class="lr-mll"><summary>' + ui("help", o) + "</summary>" + parts.join("") + "</details>" : '<aside class="lr-mll" aria-label="' + ui("help", o) + '">' + parts.join("") + "</aside>";
  }
  /* Jan 6 readiness (Dec 15, 2026): a lesson link to a site route showed the route itself as its name ("#/research/sources").
     Research & Academic Integrity Studio routes now read by the names that studio uses (js/research.js); any other route
     keeps the old fallback. Where a preview holds the studio, the name shows as plain text (js/beta.js, fixHeld). */
  var RS_PARTS = { sources: ["Source Detective", "Detective de fuentes"], evidence: ["Evidence Explorer", "Explorador de evidencia"], integrity: ["Plagiarism Investigator", "Investigador de plagio"],
    paraphrase: ["Paraphrasing Workshop", "Taller de paráfrasis"], cite: ["Citation Builder", "Constructor de citas"], portfolio: ["Speech Research Portfolio", "Portafolio de investigación"], apa: ["APA Academy (college)", "Academia APA (universidad)"] };
  function routeName(r, o) {
    var m = /^#\/research(?:\/([a-z]+))?\/?$/.exec(r || ""), e = o && o.lang === "es" ? 1 : 0; if (!m) return r;
    var studio = ["Research & Academic Integrity Studio", "Estudio de investigación e integridad académica"][e];
    return m[1] && RS_PARTS[m[1]] ? RS_PARTS[m[1]][e] + " · " + studio : studio;
  }
  function linkHtml(l, o) {
    var why = l.why ? T("span", l.why, o, "lr-why", true) : "", name, href, ext = false;
    if (l.lab) { var n = o.labs && o.labs[l.lab]; name = n ? n[o.lang === "es" ? 1 : 0] : l.lab; href = "#/labs/" + l.lab; }
    else if (l.studio) { var s = o.studios && o.studios[l.studio]; if (!s) return ""; name = plain(s.title, o); href = s.route || s.href || ""; ext = /^https:/.test(href); if (o.adHref) href = o.adHref(href); if (s.status !== "available") href = ""; }
    else { name = routeName(l.route, o); href = l.route; }
    var a = href ? '<a class="btn lr-linkbtn" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(name) + (ext ? ' <span class="sr">' + ui("opensNew", o) + "</span> ↗" : "") + "</a>" : '<span class="btn lr-linkbtn is-off" aria-disabled="true">' + esc(name) + "</span>";
    return "<li>" + a + why + "</li>";
  }
  function checkPreview(k, o, forPrint) {
    if (!k) return "";
    var opts = (k.options || []).map(function (op, i) { return '<li><span class="lr-letter" aria-hidden="true">' + String.fromCharCode(65 + i) + "</span> " + esc(plain(op.text, o)) + "</li>"; }).join("");
    var head = T("p", k.prompt, o, "lr-prompt", true);
    if (forPrint) return head + '<p class="lr-small">' + ui(k.kind === "multi" ? "circleAll" : "circle", o) + '</p><ol class="lr-opts lr-opts-print" type="A">' + opts + "</ol>";
    var notes = o.teacher ? '<details class="lr-notes tnotes sl2-noprint" data-tnotes><summary>' + ui("answerNotes", o) + '</summary><ul class="lr-notelist">' + (k.options || []).map(function (op, i) {
      return '<li class="' + (op.correct ? "is-ok" : "is-no") + '"><b><span aria-hidden="true">' + (op.correct ? ICONS.yes : ICONS.no) + "</span> " + String.fromCharCode(65 + i) + " · " + ui(op.correct ? "correct" : "notCorrect", o) + ":</b> " + esc(plain(op.feedback, o)) + "</li>"; }).join("") +
      "</ul><p><b>" + ui("explanation", o) + ":</b> " + esc(plain(k.explanation, o)) + "</p></details>" : "";
    return head + '<ol class="lr-opts" aria-label="' + esc(plain(k.prompt, o)) + '">' + opts + '</ol><p class="lr-small lr-practice">' + ui("practiceSoon", o) + "</p>" + notes;
  }
  /* ---------- Refinement A: textbook readings ----------
     Assigned readings are never authored in lessons: they come from the pacing text of a class meeting's planned days
     ("Read Ch. 13"), shown once per meeting with the edition for the pathway (high school: LibreTexts 4e; college:
     OpenALG Manifold 4.2, data/textbooks.json). Lessons add only optional "explore" section links. */
  function pacingText(pacing, key, path) {
    if (!pacing || !pacing.weeks || !KEY_RE.test(key || "")) return "";
    var e = (pacing.weeks[Number(key.slice(1, 3))] || [])[Number(key.slice(4)) - 1];
    return Array.isArray(e) ? (path === "col" ? e[1] || e[0] : e[0]) || "" : e || "";
  }
  /** Chapters a pacing text assigns: "Read Ch. 13." → [13]; "Read Ch. 12 and Ch. 8." → [12, 8]. */
  function pacingChapters(text) {
    var out = [];
    String(text || "").replace(/\bRead((?:\s+(?:and\s+)?Ch\.\s?\d+,?)+)/g, function (m, g) { g.replace(/Ch\.\s?(\d+)/g, function (x, n) { n = Number(n); if (out.indexOf(n) < 0) out.push(n); }); });
    return out;
  }
  function editionFor(textbooks, path) { return ((textbooks && textbooks.editions) || []).filter(function (e) { return e.pathways.indexOf(path) >= 0; })[0] || null; }
  function chapterLink(textbooks, n, path) {
    var ed = editionFor(textbooks, path), c = textbooks && textbooks.chapters && textbooks.chapters[String(n)], x = ed && c && c[ed.id];
    return x ? { chapter: n, title: x.title, url: x.url, edition: ed.id, editionTitle: ed.title } : null;
  }
  /** The assigned readings of a class meeting (its planned days, in order), each chapter once. */
  function assignedReadings(keys, pacing, textbooks, path) {
    var seen = {}, out = [];
    (keys || []).forEach(function (k) { pacingChapters(pacingText(pacing, k, path)).forEach(function (n) {
      if (seen[n]) return; seen[n] = 1; var l = chapterLink(textbooks, n, path); if (l) out.push(Object.assign({ key: k }, l)); }); });
    return out;
  }
  /** What one concept placement shows: nothing for a review, and only the first concept placed on that planned day shows
      the day's assignment (two concepts on one day never repeat it). */
  function placementAssigned(p, manifest, pacing, textbooks, path) {
    if (!p || p.kind !== "initial" || !p.key) return [];
    // TA3 decisions (Dec 1, 21:28, §3): a placement marked assignedReading: false (the TA1-33 orientation) never carries the
    // day's textbook reading; it stays with the day's first academic lesson (Respectful Classroom Communication on w01d1).
    if (p.assignedReading === false) return [];
    var first = ((manifest && manifest.placements) || []).filter(function (x) { return x.key === p.key && x.kind === "initial" && !x.awaiting && x.assignedReading !== false; })
      .sort(function (a, b) { return a.order - b.order; })[0];
    return first && first.lesson === p.lesson ? assignedReadings([p.key], pacing, textbooks, path) : [];
  }
  /** Optional readings of a lesson for a pathway (role explore), in file order. */
  function exploreReadings(L, path) { return (L.readings || []).filter(function (x) { return x.role === "explore" && x.path === path; }); }
  /** Grade-free answer checking: right only when exactly the correct options are chosen. Never stored (only the
      check id goes into the progress record, as attempted and, if right, correct). */
  function checkResult(k, sel) {
    var opts = (k && k.options) || [], ids = opts.map(function (x) { return x.id; });
    sel = (sel || []).filter(function (id, i, a) { return ids.indexOf(id) >= 0 && a.indexOf(id) === i; });
    var good = opts.filter(function (x) { return x.correct; }).map(function (x) { return x.id; });
    var ok = sel.length > 0 && sel.length === good.length && good.every(function (id) { return sel.indexOf(id) >= 0; });
    return { empty: !sel.length, right: ok, selected: sel, found: sel.filter(function (id) { return good.indexOf(id) >= 0; }).length,
      extra: sel.filter(function (id) { return good.indexOf(id) < 0; }).length, total: good.length };
  }
  function countLine(res, o) {
    var es = o.lang === "es";
    var a = es ? "Elegiste " + res.found + " de las " + res.total + " respuestas correctas" : "You chose " + res.found + " of the " + res.total + " correct answers";
    return a + (res.extra ? (es ? " y " + res.extra + (res.extra === 1 ? " que no es correcta." : " que no son correctas.") : " and " + res.extra + (res.extra === 1 ? " that isn't." : " that aren't.")) : ".");
  }
  function feedbackHtml(k, o, res) {
    if (!res) return "";
    if (res.empty) return '<p class="lr-fbnote">' + ui("chooseFirst", o) + "</p>";
    var opts = k.options || [];
    return '<div class="lr-fbbox ' + (res.right ? "is-ok" : "is-no") + '"><p class="lr-verdict"><span aria-hidden="true">' + (res.right ? ICONS.yes : "↻") + "</span> <b>" + ui(res.right ? "right" : "notYet", o) + "</b>" +
      (k.kind === "multi" && !res.right ? " " + countLine(res, o) : "") + "</p>" +
      '<ul class="lr-fblist">' + res.selected.map(function (id) { var i = -1; opts.forEach(function (x, j) { if (x.id === id) i = j; }); var op = opts[i];
        return "<li><b>" + ui("yourChoice", o) + " " + String.fromCharCode(65 + i) + ":</b> " + esc(plain(op.feedback, o)) + "</li>"; }).join("") + "</ul>" +
      // Dec 10 (private follow-up): on an opening hook the explanation waits for the right choice too, so a wrong choice
      // gets only what happened and why, and the learner can try again without being handed the answer.
      ((o.gate || k.hook) && !res.right ? "" : '<p class="lr-expl"><b>' + ui("explanation", o) + ":</b> " + esc(plain(k.explanation, o)) + (o.lessonId ? " " + narr(o, "check:" + o.lessonId + ":" + k.id + ":explain", "mini", { subject: ui("nrE", o), label: ui("nrExpl", o) }) : "") + "</p>") +
      (res.right ? "" : '<p class="lr-small">' + ui(o.gate ? "tryAgainGate" : "tryAgain", o) + "</p>") + "</div>";
  }
  /** TA6.2f §3 (Dec 3): a hook's "after" picture (what happened next) is drawn after the feedback box, outside the live
      region, with its credit directly under the picture (was inside the feedback, between the choice and the explanation).
      Shown once any answer has been checked, right or not (unchanged); Enlarge shows it full size. */
  function afterHtml(k, o, res) {
    if (!k || !k.after || !k.after.src || !res || res.empty) return "";
    return '<div class="lr-after"><p class="lr-afterh">' + ui("afterHead", o) + "</p>" + figure({ src: k.after.src, present: true, kind: "illustration", layout: "inline", width: k.after.width, height: k.after.height, alt: k.after.alt, credit: k.after.credit, hook: true }, o) + "</div>";
  }
  /** An answerable knowledge check: native radio buttons or checkboxes in a fieldset, a Check button and a live region.
      o.checks[id] = { sel, result } (page memory only); o.prior[id] = true when answered correctly before. */
  function checkInteractive(k, o) {
    if (!k) return "";
    var st = (o.checks && o.checks[k.id]) || {}, sel = st.sel || [], multi = k.kind === "multi", id = esc(k.id);
    var notes = checkPreview(k, o, false).split('<details class="lr-notes tnotes sl2-noprint" data-tnotes>');
    return '<fieldset class="lr-check" data-lr-check="' + id + '" aria-describedby="lr-hint-' + id + '"><legend class="lr-prompt">' + T("span", k.prompt, o, "", false).replace(/^<span>|<\/span>$/g, "") + "</legend>" +
      // TA1-13: Check the Goal already says "try as many times … never graded" once, above the objective; no repeat here.
      '<p class="lr-small" id="lr-hint-' + id + '">' + ui(multi ? "chooseAll" : "chooseOne", o) + (o.gate ? "" : " " + ui("practiceNote", o)) + "</p>" +
      (o.lessonId ? narr(o, "check:" + o.lessonId + ":" + k.id, "mini", { subject: ui("nrQ", o), label: ui("nrQuestion", o) }) : "") +
      '<ul class="lr-choices">' + (k.options || []).map(function (op, i) {
        return '<li><label class="lr-choice"><input type="' + (multi ? "checkbox" : "radio") + '" name="lr-' + id + '" value="' + esc(op.id) + '"' + (sel.indexOf(op.id) >= 0 ? " checked" : "") +
          '> <span class="lr-letter" aria-hidden="true">' + String.fromCharCode(65 + i) + "</span> <span>" + esc(plain(op.text, o)) + "</span></label>" +
          // Dec 7 (choice-ids scheme): the choice's own clip, beside (never inside) the label, named by the letter shown here.
          (o.lessonId && o.checkScheme === "choice-ids" ? narr(o, "check:" + o.lessonId + ":" + k.id + ":opt-" + op.id, "mini", { subject: ui("nrChoice", o) + " " + String.fromCharCode(65 + i) }) : "") + "</li>"; }).join("") + "</ul>" +
      '<p class="lr-checkrow"><button type="button" class="btn primary lr-checkbtn" data-lr-check-go="' + id + '">' + ui("checkBtn", o) + "</button>" +
      (o.prior && o.prior[k.id] ? ' <span class="lr-prior"><span aria-hidden="true">' + ICONS.yes + "</span> " + ui("priorRight", o) + "</span>" : "") + "</p>" +
      '<div class="lr-fb" id="lr-fb-' + id + '" role="status" aria-live="polite">' + feedbackHtml(k, o, st.result) + "</div>" +
      (k.after ? '<div class="lr-afterslot" id="lr-after-' + id + '">' + afterHtml(k, o, st.result) + "</div>" : "") + "</fieldset>" +
      (notes[1] ? '<details class="lr-notes tnotes sl2-noprint" data-tnotes>' + notes[1] : "");
  }
  /** The student's own practice record, in plain words (never a grade, mastery or submission). rec = { summary, history, mode }. */
  function recordHtml(rec, o) {
    if (!rec || !rec.summary) return "";
    var s = rec.summary, lines = [];
    lines.push(ui(s.finished ? "recordAll" : "recordSome", o));
    if (s.checks) lines.push(ui("recordChecks", o) + " " + s.correct + " " + ui("of", o) + " " + s.checks + ".");
    var earlier = (rec.history || []).filter(function (h) { return h.finished; })[0];
    if (earlier && o.placement && o.placement.kind === "review") lines.push(ui("recordEarlier", o).replace("{d}", esc(o.fmtDate ? o.fmtDate(earlier.finished) : earlier.finished)));
    return '<section class="lr-record" aria-labelledby="lr-rec-h"><h2 class="lr-h3" id="lr-rec-h">' + ui("record", o) + "</h2><p>" + lines.map(esc).join(" ") + '</p><p class="lr-small">' +
      ui(rec.mode === "memory" ? "recordMemory" : "recordNote", o) + "</p></section>";
  }
  function readingItem(x, o, forPrint) {
    // A title that already names its chapter or section ("Chapter 13: …", "13.2 …") isn't prefixed again.
    var title = plain(x.title, o), named = /^(chapter|cap[ií]tulo|section|secci[oó]n)\s+\d|^\d+\.\d+\b/i.test(title);
    var label = named ? title : x.edition === "lumen" ? title + " · Lumen Learning" : (x.section ? ui("section", o) + " " + x.section + ": " : ui("chapter", o) + " " + x.chapter + ": ") + title;   // Dec 17: Lumen supplemental pages
    var link = forPrint ? "<b>" + esc(label) + "</b>" : '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(label) + ' <span class="sr">' + ui("opensNew", o) + "</span> ↗</a>";
    return "<li>" + link + (x.why ? " " + T("span", x.why, o, "lr-why", true) : "") + "</li>";
  }
  function exploreBlock(list, o, open, forPrint) {
    if (!list || !list.length) return "";
    var head = ui(o.path === "col" ? "exploreCol" : "exploreHs", o), items = '<ul class="lr-readlist">' + list.map(function (x) { return readingItem(x, o, forPrint); }).join("") + "</ul>";
    return open ? '<section class="lr-read"><h2 class="lr-h3">' + head + '</h2><p class="lr-small">' + ui("readingNote", o) + "</p>" + items + "</section>"
      : '<details class="lr-read"><summary>' + head + ' <span class="lr-small">(' + ui("optionalReading", o).replace(/\.$/, "") + ")</span></summary>" + '<p class="lr-small">' + ui("readingNote", o) + "</p>" + items + "</details>";
  }
  /** Assigned reading for this class: from pacing (o.assigned), shown near the start, never authored by the lesson. */
  function assignedBlock(list, o, forPrint) {
    if (!list || !list.length) return "";
    return '<aside class="lr-assigned" aria-label="' + ui("assignedTitle", o) + '"><p class="lr-kicker"><span aria-hidden="true">▤</span> ' + ui("assignedTitle", o) + '</p><ul class="lr-readlist">' + list.map(function (a) {
      var ed = plain(a.editionTitle, o), label = ui("chapter", o) + " " + a.chapter + ": " + a.title;
      return "<li>" + (forPrint ? "<b>" + esc(label) + "</b>" : '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(label) + ' <span class="sr">' + ui("opensNew", o) + "</span> ↗</a>") + ' <span class="lr-small">' + esc(ed) + "</span></li>"; }).join("") +
      '</ul><p class="lr-small">' + ui("assignedNote", o) + "</p></aside>";
  }
  function practiceBody(c, o, forPrint, nextIndex) {
    var mode = c.mode === "solo" ? "modeSolo" : c.mode === "group" ? "modeGroup" : "modePartner";
    var frames = c.frames ? (function () { var f = pickT(c.frames, o), alt = o.support === "guided" ? other(c.frames, o) : null;
      return '<div class="lr-mll-part"><h3 class="lr-h4">' + ui("frames", o) + '</h3><ul class="lr-frames"' + langAttr(f, o) + ">" + f.t.map(function (x, i) { return "<li>" + fmt(x) + (alt && alt.t[i] ? '<span class="sl2-alt lr-alt" lang="' + alt.lang + '">' + fmt(alt.t[i]) + "</span>" : "") + "</li>"; }).join("") + "</ul></div>"; })() : "";
    var tips = c.tips ? (function () { var tp = pickT(c.tips, o), list = '<ul class="lr-list"' + langAttr(tp, o) + ">" + tp.t.map(function (x) { return "<li>" + fmt(x) + "</li>"; }).join("") + "</ul>";
      return forPrint ? '<h3 class="lr-h4">' + ui("tips", o) + "</h3>" + list : '<details class="lr-tips"><summary>' + ui("tips", o) + "</summary>" + list + "</details>"; })() : "";
    return '<p class="lr-kicker lr-practicekick"><span aria-hidden="true">◎</span> ' + ui("practiceKick", o) + " · " + ui(mode, o) + " · " + ui("about", o) + " " + c.minutes + " " + ui("min", o) + "</p>" +
      T("p", c.prompt, o, "lr-practice-prompt") + (frames ? '<aside class="lr-mll" aria-label="' + ui("frames", o) + '">' + frames + "</aside>" : "") + tips +
      (forPrint ? "" : '<p class="lr-small">' + ui("speakNote", o) + '</p><p><button type="button" class="btn lr-skip" data-lr-go="' + nextIndex + '">' + ui("skip", o) + " →</button></p>");
  }
  /** Narration controls (L4): o.narr(id, kind, extra) comes from the browser (js/narration.js); without it, nothing.
      extra: { subject, verb, label } for the control's accessible name. */
  function narr(o, id, kind, extra) { return o && typeof o.narr === "function" && !o.forPrint ? o.narr(id, kind, extra || {}) || "" : ""; }
  /** The body of one card (shared by the guided card and the printable version). */
  /* Symbols and Meaning candidate (Nov 29): the Symbol Lab. Four words, each with its shared definition and possible
     associations to explore (including "no particular feeling" and "prefer not to answer"). Choices are toggles on the
     screen only: nothing is stored, sent, scored or required, and no one is asked to explain a personal experience. */
  function locker49(spanish,print) {
    var t=function(en,es){return spanish?es:en};
    var url='https://docs.google.com/presentation/d/'+t('1XqkGCrVo6dEy7mQGwZ_tqkz6cHkUo05INguN2wuPj6M','1ZWBgWO699pKUlL4UU31tRVqwsCmQOa1l7I_sXwRFaow')+'/copy';
    var objects=[
      ['🎸','Guitar','Guitarra','My grandpa taught me my first song.','Mi abuelo me enseñó mi primera canción.'],
      ['🏀','Basketball','Balón','I met my best friend playing basketball.','Conocí a mi mejor amiga jugando al baloncesto.'],
      ['📚','Books','Libros','Mysteries make me feel like a detective.','Las novelas de misterio me hacen sentir detective.'],
      ['🎓','Cap','Birrete','I want to be the first in my family to go to college.','Quiero ser la primera de mi familia en ir a la universidad.'],
      ['🐶','Dog','Perro','Caring for my rescue dog taught me patience.','Cuidar a mi perro adoptado me enseñó a tener paciencia.'],
      ['🚲','Bike','Bicicleta','I learned to fix a flat so I could ride to school.','Aprendí a reparar una llanta para ir a la escuela en bici.'],
      ['🌱','Plant','Planta','My first tomato grew in a cup by the window.','Mi primer tomate creció en un vaso junto a la ventana.'],
      ['🎧','Music','Música','Music calms me down before I speak.','La música me calma antes de hablar.'],
      ['📷','Camera','Cámara','I love finding new angles in my neighborhood.','Me encanta fotografiar mi barrio desde distintos ángulos.'],
      ['🌎','Globe','Globo','I dream of seeing the northern lights.','Sueño con ver la aurora boreal.']
    ];
    var task=t('Make one slide with at least 10 items that represent you. Choose only things you feel comfortable sharing. Drawings and icons are welcome. Personal photos are optional.','Crea una diapositiva con al menos 10 objetos que te representen. Comparte solo lo que te resulte cómodo. Puedes usar dibujos e íconos. Las fotos personales son opcionales.');
    var present=t('Introduce yourself to the class and explain your items. You must present to earn the speech points.','Preséntate ante la clase y explica tus objetos. Debes exponer para recibir los puntos de la presentación.');
    var head=t('My virtual locker','Mi casillero virtual');
    if(print)return '<h3>'+head+'</h3><p>'+task+' '+present+'</p><p>'+url+'</p>';
    var won=false;try{won=root.localStorage.getItem('speakup-locker49')==='earned'}catch(ignore){}
    return '<section class="vl49" data-notr lang="'+t('en','es')+'"><style>'+
    '.vl49{margin:20px 0;padding:clamp(12px,2vw,24px);border:1px solid #9185d3;border-radius:20px;line-height:1.45}.vl49 *{box-sizing:border-box}.vl49 h3,.vl49 h4{margin:8px 0;font-weight:800}.vl49 h3{font-size:1.55em}.vl49 p{margin:8px 0 14px}.vl49 .rack{padding:12px;background:linear-gradient(130deg,#403383,#201941);border:4px solid #8976e2;border-radius:12px;box-shadow:inset 0 4px 9px #13073980}.vl49 .vent{width:64px;height:13px;border-block:3px solid #181031;background:linear-gradient(#0000 30%,#181031 30% 70%,#0000 70%);margin:0 auto 10px}.vl49 .slots{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.vl49 button{cursor:pointer;font:inherit;font-weight:650;min-height:44px;white-space:normal;overflow-wrap:anywhere;background:#faf9ff;color:#241b50;border:1px solid #bfb5e3;border-radius:11px;padding:9px}.vl49 .slots button{font-size:14px;padding:7px 2px;border-bottom:4px solid #b9b0e3}.vl49 button[aria-pressed=true]{background:#ffe49b;color:#332154;border-color:#db9410}.vl49 button:focus-visible,.vl49 a:focus-visible{outline:3px solid #f19721;outline-offset:2px}.vl49 .slots span{display:block;font-size:32px}.vl49 .maya{color:#fff;padding:12px 4px 1px;min-height:54px}.vl49 details{border-top:1px solid #978bc888;padding:13px 0}.vl49 summary{font-weight:750;cursor:pointer}.vl49 .answers{display:grid;gap:7px}.vl49 .answers button{text-align:left}.vl49 .go49{display:inline-block;color:white;background:#5032b4;border-radius:12px;padding:12px 16px;font-weight:700;margin-bottom:10px}.vl49 .award49:not([hidden]){display:flex;align-items:center;gap:14px;background:#322275;color:white;border-radius:13px;padding:12px;margin-top:12px}.vl49 .portrait49{position:relative;overflow:hidden;border-radius:10px;flex:none;width:68px;height:68px;background:white}.vl49 .portrait49:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,#6e51cc 0 9px,#4b31a5 9px 12px);transform-origin:left;transform:scaleX(0)}@media(prefers-reduced-motion:no-preference){.vl49 .new49 .portrait49:after{animation:unlock49 1s ease-out}@keyframes unlock49{from{transform:scaleX(1)}to{transform:scaleX(0)}}}@media(max-width:650px){.vl49 .slots{grid-template-columns:repeat(2,minmax(0,1fr))}.vl49 .slots span{display:inline;font-size:20px;margin-right:4px}}'+
    '</style><b>'+t('INTRODUCTION SPEECH','DISCURSO DE PRESENTACIÓN')+'</b><h3>'+head+'</h3><p>'+t('Maya chose ten symbols for her locker. Pick an object. What would you guess about Maya? Now read her story.','Maya eligió diez símbolos para su casillero. Elige un objeto. ¿Qué te imaginas sobre Maya? Ahora lee su historia.')+'</p>'+
    '<div class="rack"><div class="vent"></div><div class="slots">'+objects.map(function(o){return '<button type="button" data-story="'+esc(t(o[3],o[4]))+'" aria-pressed="false"><span aria-hidden="true">'+o[0]+'</span>'+t(o[1],o[2])+'</button>'}).join('')+'</div><div class="maya" role="status">'+t('Choose an item to read Maya’s story.','Elige un objeto para leer la historia de Maya.')+'</div></div>'+
    '<h4>'+t('One ball, two stories','Un balón, dos historias')+'</h4><p>'+t('For Maya, basketball means friendship. Jordan dreams of playing professionally. How can the same ball mean different things?','Para Maya, el baloncesto representa la amistad. Jordan sueña con jugar profesionalmente. ¿Cómo puede un mismo balón tener dos significados?')+'</p>'+
    '<div class="answers">'+[
    [t('Each person needs a different definition of basketball.','Cada persona necesita una definición distinta del baloncesto.'),t('Both know what a basketball is. What does each person connect it with?','Ambos saben qué es un balón. ¿Con qué lo relaciona cada uno?')],
    [t('Their experiences shape what the ball represents to them.','Sus experiencias influyen en lo que el balón representa para cada persona.'),t('Exactly. The object is the same. Its personal meaning changes. Ask “What does it mean to you?”','Exacto. El objeto es el mismo. El significado personal cambia. Pregunta «¿Qué significa para ti?»')],
    [t('The ball tells us both want the same career.','El balón indica que ambos quieren la misma profesión.'),t('Maya mentioned a friend. What did Jordan mention?','Maya habló de una amiga. ¿Qué mencionó Jordan?')]].map(function(o){return '<button type="button" data-answer49="'+esc(o[1])+'" aria-pressed="false">'+o[0]+'</button>'}).join('')+'</div><p role="status" class="reply49"></p>'+
    '<details open><summary>'+t('Your turn · Make your locker','Tu turno · Crea tu casillero')+'</summary><p>'+t('In your journal, sketch three items and write what each means to you. Then open your copy in Google Slides.','Dibuja tres objetos en tu diario y escribe qué significa cada uno para ti. Luego abre tu copia en Presentaciones de Google.')+'</p><p>'+task+'</p><a class="go49" target="_blank" rel="noopener noreferrer" href="'+url+'">'+t('Make my locker ↗','Crear mi casillero ↗')+'</a><p>'+t('Already made a copy? Open it in Drive. Return to this tab to practice.','¿Ya hiciste una copia? Ábrela en Drive. Vuelve a esta pestaña para practicar.')+'</p></details>'+
    '<details><summary>'+t('Practice with a partner or on your own','Practica en pareja o por tu cuenta')+'</summary><p>'+t('Point to one item. Explain why it belongs in your locker. Ask your partner what they learned about you.','Señala un objeto y explica por qué está en tu casillero. Pregunta a tu compañero qué aprendió de ti.')+'</p><ul>'+[t('Hi, I’m ___. My locker shows ___.','Hola, me llamo ___. Mi casillero muestra ___.'),t('I included ___ because ___.','Incluí ___ porque ___.'),t('Another thing I care about is ___.','Otra cosa que me importa es ___.'),t('I hope you remember ___ about me.','Espero que recuerden que ___.')].map(function(l){return '<li>'+l+'</li>'}).join('')+'</ul></details><p><b>'+present+'</b></p><p>'+t('The Quick Check and journal are practice. The speech is a separate performance grade.','El repaso y el diario son de práctica. El discurso se califica aparte como presentación oral.')+'</p>'+
    '<div class="award49" '+(won?'':'hidden')+'><span class="portrait49"><img alt="" width="68" height="68" src="media/companion/duke-portrait-256.webp"></span><div><b>'+t('Identity Unlocked','Identidad desbloqueada')+'</b><br>'+t('Locker practice badge · 1.3','Insignia de práctica · 1.3')+'</div></div></section>';
  }
  function lockerClick49(e){
    var b=e.target.closest&&e.target.closest('.vl49 button');if(!b)return;
    var host=b.closest('.vl49'),story=b.hasAttribute('data-story');
    b.parentElement.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
    host.querySelector(story?'.maya':'.reply49').textContent=(story?'Maya · ':'')+b.getAttribute(story?'data-story':'data-answer49');
    var award=host.querySelector('.award49');
    if(award.hidden&&host.querySelector('[data-story][aria-pressed=true]')&&host.querySelector('[data-answer49][aria-pressed=true]')){
      award.hidden=false;award.classList.add('new49');award.setAttribute('role','status');
      try{root.localStorage.setItem('speakup-locker49','earned')}catch(ignore){}
    }
  }
  function symbolLabHtml(lab, o, forPrint) {
    var words = lab.words || [];
    if (forPrint) return '<ul class="lr-list">' + words.map(function (w) { return "<li><b>" + esc(plain(w.word, o)) + ":</b> " + esc(plain(w.denotation, o)) + "</li>"; }).join("") + "</ul>";
    var es = o.lang === "es";
    return '<div class="lr-symlab">' + words.map(function (w, i) {
      var id = "lr-sym-" + i;
      return '<div class="lr-symword" role="group" aria-labelledby="' + id + '"><p class="lr-symhead" id="' + id + '"><b>' + esc(plain(w.word, o)) + "</b> · <span>" + (es ? "Definición compartida: " : "Shared definition: ") + esc(plain(w.denotation, o)) + "</span></p>" +
        '<p class="lr-small">' + (es ? "Asociaciones posibles (elige las que quieras o ninguna):" : "Possible associations (choose any, or none):") + '</p><p class="lr-symchips">' +
        (w.choices || []).map(function (ch) { return '<button type="button" class="lr-symchip" aria-pressed="false" data-lr-sym>' + esc(plain(ch, o)) + "</button>"; }).join(" ") + "</p></div>";
    }).join("") + (lab.note ? '<p class="lr-small lr-symnote">' + esc(plain(lab.note, o)) + " " + (es ? "Nada se guarda ni se comparte." : "Nothing is saved or shared.") + "</p>" : "") + "</div>";
  }
  /* Module 1 consistency A-4 (Mr. Bennett, Nov 29 evening: "review longer instructional cards for readability and
     meaningful chunking"): a paragraph longer than CHUNK_WORDS English words is shown as two paragraphs, split at the
     sentence boundary nearest its middle (each language at its own boundary). Display only: the words, the card, its
     narration script and revision are unchanged, so existing recordings stay valid. */
  var CHUNK_WORDS = 60;
  function splitMid(t) {
    var parts = String(t).match(/[^.!?]+[.!?]+["”»)]*\s*/g); if (!parts || parts.join("") !== String(t)) return null;
    // TA1 (Nov 30): an abbreviation is not a sentence end ("2 p.m. during", "2 p. m. durante"): a piece that starts with a
    // lowercase letter joins the one before it, so a paragraph never breaks mid-sentence.
    parts = parts.reduce(function (a, x) { if (a.length && /^\s*[a-záéíóúñü]/.test(x)) a[a.length - 1] += x; else a.push(x); return a; }, []);
    if (parts.length < 2) return null;
    var total = String(t).length, run = 0, best = -1, bestD = Infinity;
    for (var i = 0; i < parts.length - 1; i++) { run += parts[i].length; var d = Math.abs(run - total / 2); if (d < bestD) { bestD = d; best = i; } }
    return [parts.slice(0, best + 1).join("").trim(), parts.slice(best + 1).join("").trim()];
  }
  function chunkBody(b) {
    if (!isObj(b) || !Array.isArray(b.en)) return b;
    var en = [], es = Array.isArray(b.es) ? [] : b.es, changed = false;
    b.en.forEach(function (p, i) {
      var ps = Array.isArray(b.es) ? b.es[i] : null, se = words(p) > CHUNK_WORDS ? splitMid(p) : null, ss = se && ps != null ? splitMid(ps) : null;
      if (se && (ps == null || ss)) { en.push(se[0], se[1]); if (ss) es.push(ss[0], ss[1]); changed = true; }
      else { en.push(p); if (Array.isArray(b.es) && ps != null) es.push(ps); }
    });
    return changed ? Object.assign({}, b, { en: en, es: es }) : b;
  }
  /** TA1-28 (Dec 1): the cognate tag on a vocabulary term. A single word keeps "Cognate". In a phrase, only the words the
      module's word-level data lists as true cognates are named ("Cognate: physical / físico"); without that data a phrase
      gets no tag, so a phrase is never called a cognate as a whole and nothing is inferred from spelling. */
  function cogTag(L, v, o) {
    var en = String(v.term && v.term.en || ""), esT = String(v.term && v.term.es || "");
    if (!/\s/.test(en.trim())) return '<span class="lr-cognate">' + ui("cognate", o) + "</span>";
    var m = /^u(\d)-/.exec(L && L.id || ""), D = m && o.language && o.language[m[1]], low = function (x) { return x.toLowerCase().split(/[\s,;()\/]+/); };
    var W = D && Array.isArray(D.words) ? D.words.filter(function (w) { return w && w.kind === "true" && low(en).indexOf(String(w.en).toLowerCase()) >= 0 && low(esT).indexOf(String(w.es).toLowerCase()) >= 0; }) : [];
    if (!W.length) return "";
    var es = o.lang === "es";
    return '<span class="lr-cognate">' + ui("cognate", o) + ": " + W.map(function (w) { return esc(es ? w.es : w.en) + ' / <span lang="' + (es ? "en" : "es") + '">' + esc(es ? w.en : w.es) + "</span>"; }).join(", ") + "</span>";
  }
  /** TA1-04: module-specific cognate support on a vocabulary card, from data/learn/language/mN.json (o.language[N], present
      only when that file is visible to this viewer). True cognates from this card, then this lesson, then the module; one
      partial or false cognate to watch for; one ordinary translation for contrast. "" when there is no module data. */
  function cognateHtml(L, terms, o) {
    var m = /^u(\d)-/.exec(L && L.id || ""), D = m && o.language && o.language[m[1]];
    if (!D || !Array.isArray(D.words)) return "";
    var es = o.lang === "es", W = D.words.filter(function (w) { return w && w.en && w.es && D.kinds && D.kinds[w.kind]; });
    var card = terms.map(function (v) { return String(v.term && v.term.en || "").toLowerCase(); });
    var here = function (w) { return (w.lessons || []).indexOf(L.id) >= 0; };
    var rank = function (w) { return card.indexOf(w.en.toLowerCase()) >= 0 ? 0 : here(w) ? 1 : 2; };
    var pick = function (kinds) { return W.filter(function (w) { return kinds.indexOf(w.kind) >= 0; }).map(function (w, i) { return [rank(w), i, w]; })
      .sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }); };
    var trues = pick(["true"]).slice(0, 6), watch = pick(["false", "partial"])[0], trans = pick(["translation"])[0];
    var kind = function (k) { return '<span class="lr-cogkind">' + esc(D.kinds[k][es ? "es" : "en"]) + "</span>"; };
    var pair = function (w, sep) { return '<span lang="en">' + esc(w.en) + '</span> <span aria-hidden="true">' + sep + '</span><span class="sr">' + (sep === "≠" ? (es ? " no es " : " is not ") : (es ? " y " : " and ")) + '</span> <span lang="es">' + esc(w.es) + "</span>"; };
    var h = '<aside class="lr-cog" aria-label="' + esc(ui("cogHead", o)) + '"><h3 class="lr-h4">' + esc(ui("cogHead", o)) + "</h3>" +
      (D.intro ? '<p class="lr-small">' + esc(D.intro[es ? "es" : "en"]) + "</p>" : "") +
      '<p class="lr-small lr-cogsub">' + esc(ui("cogThis", o)) + '</p><ul class="lr-coglist">' + trues.map(function (w) { return "<li>" + pair(w, "→") + " " + kind(w.kind) + "</li>"; }).join("") + "</ul>";
    if (watch) h += '<p class="lr-cogwatch"><b>' + esc(ui("cogWatch", o)) + ":</b> " + pair(watch, watch.kind === "false" ? "≠" : "≈") + " " + kind(watch.kind) + (watch.note ? " " + esc(watch.note[es ? "es" : "en"]) : "") + "</p>";
    if (trans) h += '<p class="lr-small"><b>' + esc(ui("cogTrans", o)) + ":</b> " + pair(trans, "→") + " " + kind(trans.kind) + (trans.note ? " " + esc(trans.note[es ? "es" : "en"]) : "") + "</p>";   // TA6.2 (Dec 2): audience → público carries its «audiencia» caution
    return h + "</aside>";
  }
  var PILOT = { "u1-classroom-orientation/c02": true };   // Dec 11 picture-led Day 1 pilot (one card)
  // Pilot wording (pilotQ/pilotTry, EN+ES): approved by Mr. Bennett for the public prototype preview only, Dec 12, 2026; independent fluent Spanish review pending (follows the preview). The release test reads this record.
  var PILOT_REVIEW = { publicPreview: "approved 2026-12-12", fluentSpanish: "pending" };
  // Dec 12 (Day 1 talk first, Classroom Guide): the change was approved by Mr. Bennett; the new strings (pilotPrac*,
  // pilotMore, guide*) are Claude's drafts awaiting his wording review and independent fluent Spanish review.
  var DAY1_REVIEW = { change: "approved 2026-12-12", wording: "pending", fluentSpanish: "pending" };
  function pilotArtOf(L, c, o, forPrint) { return PILOT[(L && L.id) + "/" + c.id] && !forPrint && L && o.art && o.art[L.id] && o.art[L.id].scenes ? o.art[L.id].scenes[c.id] : null; }
  /** Day 1's Classroom Guide: the procedural cards, word for word, each folded under its heading, with the same Listen
      control (the same recordings: the text is unchanged). Reference only: nothing is recorded, required or scored. */
  function guideHtml(L, o, back, openId) {
    var go = Object.assign({}, o, { inGuide: true });
    var item = function (c) {
      return '<details class="lr-guide-item" data-lr-gcard="' + esc(c.id) + '"' + (openId === c.id ? " open" : "") + '><summary><h3 class="lr-h3">' + esc(plain(c.heading, o)) + "</h3></summary>" +
        '<div class="lr-guide-body">' + narr(go, "concept:" + L.id + ":" + c.id, "card") + '<div class="lr-content">' + cardBody(L, c, go, false) + "</div></div></details>";
    };
    // Dec 13: the word "deadline" (from c19) with its own word and definition recordings; c19's other terms are mapped to the
    // private Module 2 Research & Citation plan, which stays locked.
    var dl = (L.vocabulary || []).filter(function (v) { return v.id === "deadline"; })[0], term = dl ? plain(dl.term, o) : "";
    var words = dl ? '<details class="lr-guide-item" data-lr-gcard="deadline"' + (openId === "deadline" ? " open" : "") + '><summary><h3 class="lr-h3">' + esc(term) + '</h3></summary><div class="lr-guide-body"><dl class="lr-vocab"><div class="lr-term">' + T("dt", dl.term, o) +
      '<dd class="lr-termmeta">' + narr(go, "pron:" + L.id + ":deadline", "mini", { verb: "say", subject: term, label: ui("nrSay", o) + " " + term }) + narr(go, "vocab:" + L.id + ":deadline", "mini", { subject: ui("nrDefOf", o) + " " + term, label: ui("nrDef", o) + " " + term }) +
      "</dd><dd>" + T("p", dl.def, o, "lr-def") + "</dd></div></dl></div></details>" : "";
    var rules = ruleCards(L, o.path);
    return '<div class="lr-lesson lr-guide" data-notr data-lr-guide="' + esc(L.id) + '">' +
      '<div class="lr-head"><p class="app-eyebrow">' + ui("guideEyebrow", o) + '</p><h1 class="sl2-h1 lr-title" id="lr-guide-h" tabindex="-1">' + ui("guideH", o) + "</h1>" +
      '<p class="lr-summary">' + ui("guideLead", o) + '</p><p class="lr-guide-back sl2-noprint"><a href="' + esc(back || "#/concept/" + L.id) + '" data-lr-guide-back>← ' + ui(back ? "guideBack" : "guideBackLesson", o) + "</a></p></div>" +
      '<section class="lr-guide-sec" aria-labelledby="lr-gs-routines"><h2 class="lr-h2" id="lr-gs-routines">' + esc(d1s("routinesH", o)) + '</h2><div class="lr-guide-list">' + guideCards(L, o.path).map(item).join("") + words + "</div></section>" +
      (rules.length ? '<section class="lr-guide-sec" aria-labelledby="lr-gs-rules"><h2 class="lr-h2" id="lr-gs-rules">' + esc(d1s("rulesH", o)) + '</h2><div class="lr-guide-list">' + rules.map(item).join("") + "</div></section>" : "") +
      '<p class="lr-guide-safe" role="note"><b>' + ui("guideSafety", o) + '</b> <a href="#/concept/' + esc(L.id) + '/card/c23">' + ui("guideSafetyLink", o) + "</a></p>" +
      '<p class="sr" role="status" aria-live="polite" id="lr-live"></p></div>';
  }
  function guideLinkHtml(L, o) { return L && L.id === DAY1.lesson ? '<p class="lr-guidelink sl2-noprint"><a href="#/concept/' + esc(L.id) + '/guide" data-lr-guidelink>' + ui("guideLink", o) + " →</a></p>" : ""; }
  /* ---------- Dec 13: Lessons 2–10 walkthrough renderer (LW; private batches) ---------- */
  function lwBody(L, c, o, w, forPrint, vocab) {
    var es = o.lang === "es", pre = [], pend = !forPrint && o.d1pend === c.id;
    if (w.flip && !forPrint) {
      var fl = d1Flip(L, c, o, vocab).replace(esc(d1s("flipH", o)), esc(lws("flipH", o)));
      return fl + (root.SLTermHelp ? root.SLTermHelp.fold((c.terms || []).map(function (id) { return vocab[id] && vocab[id].term; }).filter(Boolean), es ? "es" : "en", o.support) : "") +
        (cognateHtml(L, (c.terms || []).map(function (id) { return vocab[id]; }).filter(Boolean), o) || "");
    }
    var retired = !forPrint && L && root.SLCardChecks && root.SLCardChecks.superseded(L.id,c.id,true);
    if (retired && (w.act==="choice" || (w.act==="respond" && (pitchPath(L) || L.id==="u1-ethical-communication")))) w=Object.assign({},w,{setup:null,question:null,after:[],img:null,hideRest:false,act:null});
    if (w.img === "card" && c.image && c.image.layout !== "hero") pre.push(figure(c.image, o, forPrint));
    else if (w.img && w.img.key) {
      var src = { en: "media/learn/" + L.id + "/vr-" + w.img.key + ".en.svg", es: "media/learn/" + L.id + "/vr-" + w.img.key + ".es.svg" };
      pre.push(figure({ src: src, present: true, kind: "diagram", width: w.img.w, height: w.img.h, alt: { en: w.img.alt[0], es: w.img.alt[1] }, credit: LWCRED, license: "original" }, o, forPrint));
    }
    // The PVLEGS poster (the card's own graphic component) leads when the question is about it.
    if (w.graphicFirst && c.speakingWay && root.SLSpeakingWay) pre.push(root.SLSpeakingWay.graphic(es ? "es" : "en", { idx: c.id, links: !!c.speakingWayLinks && !forPrint }));
    if (w.setup) pre.push('<p class="d1-setup">' + esc(w.setup[es ? 1 : 0]) + "</p>");
    if (w.question) pre.push('<p class="d1-q"><b>' + esc(w.question[es ? 1 : 0]) + "</b></p>");
    if (w.act === "respond") pre.push(forPrint ? "" : d1Taps(c.id, o, ["tapPartner", "tapNotebook", "tapSolo"], ui("pilotTry", o)));
    if (!retired && w.act === "choice") pre.push(d1Choice(c.id, w, o, forPrint));
    var after = [];
    if (forPrint && w.feedback) after.push('<p class="lr-small"><b>' + esc(lws("why", o)) + ":</b> " + esc(w.feedback[es ? 1 : 0]) + "</p>");
    if (w.fold && c.body) after.push('<div class="d1-explain"><h3 class="lr-h4">' + esc(lws(w.fold, o)) + "</h3>" + (forPrint ? "" : narr(o, "concept:" + L.id + ":" + c.id, "card")) + T("p", chunkBody(c.body), o) + "</div>");
    (w.after || []).forEach(function (x) { after.push('<p class="d1-afternote">' + esc(x[es ? 1 : 0]) + "</p>"); });
    if (w.link && !forPrint) after.push('<p class="d1-glink sl2-noprint"><a href="#/concept/' + DAY1.lesson + "/guide/" + w.link[2] + '" data-lr-guidelink>' + esc(w.link[es ? 1 : 0]) + " →</a></p>");
    var c2 = Object.assign({}, c, { image: w.img && !(c.image && c.image.layout === "hero") ? null : c.image, body: w.fold ? null : c.body, speakingWay: w.graphicFirst ? false : c.speakingWay });
    var rest = cardBody(L, c2, Object.assign({}, o, { lwInner: true }), forPrint);
    if (w.hideRest && !forPrint) { after.push(rest); rest = ""; }   // the card's own examples would give the answer away: they follow the attempt
    if (w.practice && !forPrint && !studioOn(L, c)) rest = rest.replace(/<p class="lr-small">[^<]*<\/p><p><button type="button" class="btn lr-skip"[\s\S]*?<\/button><\/p>/, "") +
      '<p class="lr-small lw-solo">' + esc(w.solo ? w.solo[es ? 1 : 0] : lws("pracSolo", o)) + "</p>" + d1Taps(c.id, o, ["tapPracPartner", "tapPracSolo"], "");
    var afterHtml = after.length ? '<div class="d1-after" data-d1-after="' + c.id + '"' + (pend ? " hidden" : "") + ">" + after.join("") + "</div>" : "";
    // A hook or scenario question already on the card comes first; the card's own text follows it (as before).
    return w.act ? pre.join("") + afterHtml + rest : pre.join("") + rest + afterHtml;
  }
  function lwExit(L, c, o) {
    var X = LW.lessons[L.id]; if (!X || !X.exit || X.exitOn !== c.id) return "";
    return '<div class="lw-exit"><h3 class="lr-h4">' + esc(lws("exitH", o)) + "</h3><p>" + esc(X.exit[o.lang === "es" ? 1 : 0]) + "</p></div>";
  }
  /* ---------- Dec 13: Day 1 walkthrough renderer (DAY1W; private checkpoint) ---------- */
  function d1s(k, o) { return (DAY1W.s[k] || LW.s[k])[o.lang === "es" ? 1 : 0]; }
  var D1SVG = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + d + "</svg>"; };
  var D1ICON = [D1SVG('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'), D1SVG('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
    D1SVG('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>'), D1SVG('<path d="M4 17l6-6 4 4 6-7"/><path d="M15 8h5v5"/>')];
  function d1lang(o) { return o.lang === "es" ? "es" : "en"; }
  /** The Four Habits graphic as text (selectable, reflows on a phone, read by a screen reader as a list). */
  function d1Habits(o) {
    var es = o.lang === "es";
    return '<figure class="d1-gfx d1-habits" aria-labelledby="d1-hab-h"><p class="d1-gfx-eyebrow" aria-hidden="true">Speaking Lab · ' + (es ? "Día 1" : "Day 1") + '</p><h3 class="d1-gfx-h" id="d1-hab-h">' + esc(d1s("habitsH", o)) + '</h3><p class="d1-gfx-sub">' + esc(d1s("habitsSub", o)) + "</p>" +
      '<ol class="d1-hab-list">' + DAY1W.habits.map(function (h, i) { return '<li class="d1-hab d1-hab-' + (i + 1) + '"><span class="d1-hab-i" aria-hidden="true">' + D1ICON[i] + '</span><span class="d1-hab-n" aria-hidden="true">0' + (i + 1) + '</span><b class="d1-hab-t">' + esc(h[es ? 1 : 0]) + '</b><span class="d1-hab-x">' + esc(h[es ? 3 : 2]) + "</span></li>"; }).join("") +
      '</ol><p class="d1-gfx-foot" aria-hidden="true">' + esc(d1s("habitsFoot", o)) + "</p></figure>";
  }
  /** Words Matter: one before → after example (separate from the notebook task, so it never gives the answer away). */
  function d1Words(o) {
    return '<figure class="d1-gfx d1-words" aria-labelledby="d1-wm-h"><h3 class="d1-gfx-h" id="d1-wm-h">' + esc(d1s("wmH", o)) + '</h3><p class="d1-gfx-sub">' + esc(d1s("wmSub", o)) + "</p>" +
      '<div class="d1-wm-row"><p class="d1-wm-box d1-wm-before"><span class="d1-wm-k">' + esc(d1s("wmBefore", o)) + "</span> " + esc(d1s("wmB", o)) + '</p><span class="d1-wm-arrow" aria-hidden="true">→</span>' +
      '<p class="d1-wm-box d1-wm-after"><span class="d1-wm-k">' + esc(d1s("wmAfter", o)) + "</span> " + esc(d1s("wmA", o)) + "</p></div></figure>";
  }
  function d1Taps(cid, o, keys, ask) {
    var sel = o.d1sel && o.d1sel[cid];
    return '<div class="d1-act" role="group" aria-labelledby="d1-tl-' + cid + '" data-d1-act="' + cid + '">' + (ask ? '<p class="d1-ask">' + esc(ask) + "</p>" : "") + '<p class="d1-tl" id="d1-tl-' + cid + '">' + esc(d1s("tapsLabel", o)) + '</p><p class="d1-taps">' +
      keys.map(function (k) { return '<button type="button" class="btn d1-tap" data-d1-tap="' + cid + '" data-d1-k="' + k + '" aria-pressed="' + (sel === k) + '">' + esc(d1s(k, o)) + "</button>"; }).join(" ") +
      '</p><p class="lr-small d1-tapnote">' + esc(d1s("tapNote", o)) + "</p></div>";
  }
  function d1Feedback(cid, d, sel, o) {
    if (!sel) return "";
    var es = o.lang === "es", v = d.best ? (sel === d.best ? d1s(d.lw ? "rightV" : "fitsBest", o) : d1s(d.lw ? "notQuite" : "fitsOther", o)) : d1s("anyFits", o);
    if (sel === "tapOwn") v = d1s("anyFits", o);
    if (d.fbBy && d.fbBy[sel]) return '<div class="lr-fbbox is-ok"><p class="lr-verdict"><b>' + esc(d.fbBy[sel][es ? 1 : 0]) + "</b></p><p>" + esc(d.fbBy[sel][es ? 3 : 2]) + "</p></div>";   // Dec 14: feedback for the choice made
    return '<div class="lr-fbbox is-ok"><p class="lr-verdict"><b>' + esc(v) + "</b></p><p>" + esc(d.feedback[es ? 1 : 0]) + "</p></div>";
  }
  function d1Choice(cid, d, o, forPrint) {
    var es = o.lang === "es", sel = o.d1sel && o.d1sel[cid];
    if (forPrint) return '<p class="lr-prompt">' + esc(d.question[es ? 1 : 0]) + '</p><ul class="lr-list">' + d.options.map(function (x, i) { return "<li><b>" + String.fromCharCode(65 + i) + ".</b> " + esc(x[es ? 2 : 1]) + "</li>"; }).join("") + "</ul>";
    return '<fieldset class="lr-check d1-choice" data-d1-act="' + cid + '"><legend class="sr">' + esc(d.question[es ? 1 : 0]) + '</legend><ul class="lr-choices">' + d.options.map(function (x, i) {
      return '<li><label class="lr-choice"><input type="radio" name="d1-' + cid + '" value="' + x[0] + '"' + (sel === x[0] ? " checked" : "") + '> <span class="lr-letter" aria-hidden="true">' + String.fromCharCode(65 + i) + "</span> <span>" + esc(x[es ? 2 : 1]) + "</span></label></li>"; }).join("") +
      '</ul><p class="lr-checkrow"><button type="button" class="btn primary lr-checkbtn" data-d1-check="' + cid + '">' + esc(d1s("checkBtn", o)) + "</button>" +
      (d.own ? ' <button type="button" class="btn d1-tap" data-d1-tap="' + cid + '" data-d1-k="tapOwn" aria-pressed="' + (sel === "tapOwn") + '">' + esc(d1s("tapOwn", o)) + "</button>" : "") +
      '</p><div class="lr-fb" role="status" aria-live="polite" id="d1-fb-' + cid + '">' + d1Feedback(cid, d, sel, o) + "</div></fieldset>";
  }
  function d1Flip(L, c, o, vocab) {
    return '<p class="d1-flip-h">' + esc(d1s("flipH", o)) + '</p><ul class="d1-flips" data-d1-act="' + c.id + '">' + (c.terms || []).map(function (id) {
      var v = vocab[id]; if (!v) return ""; var term = plain(v.term, o), up = o.d1flip && o.d1flip[c.id + ":" + id];
      return '<li class="d1-fc' + (up ? " is-back" : "") + '" data-d1-fc="' + esc(id) + '"><div class="d1-fc-face d1-fc-front"' + (up ? " hidden" : "") + '><p class="d1-fc-term" lang="' + d1lang(o) + '">' + esc(term) + "</p>" +
        narr(o, "pron:" + L.id + ":" + v.id, "mini", { verb: "say", subject: term, label: d1s("hearWord", o) + " · " + term, idle: d1s("hearWord", o) }) + "</div>" +
        '<div class="d1-fc-face d1-fc-back"' + (up ? "" : " hidden") + '><p class="d1-fc-term-s" aria-hidden="true">' + esc(term) + '</p><p class="d1-fc-def" lang="' + d1lang(o) + '">' + esc(plain(v.def, o)) + "</p>" +
        ((typeof window!=="undefined" && window.SLWordPractice?.html(L.id,v.id,o.lang)) || ((v.example||v.displayExample) ? '<p class="d1-fc-ex" lang="' + d1lang(o) + '"><b>' + esc(ui("exampleOf", o)) + "</b> " + esc(plain(v.example||v.displayExample, o)) + "</p>" : "")) +   // Dec 21 standards (private): the lesson's own example
        narr(o, "vocab:" + L.id + ":" + v.id, "mini", { subject: ui("nrDefOf", o) + " " + term, label: d1s("hearDef", o) + " · " + term, idle: d1s("hearDef", o) }) + "</div>" +
        '<button type="button" class="btn d1-fc-btn" data-d1-flip="' + c.id + ":" + esc(id) + '" aria-pressed="' + !!up + '">' + esc(d1s(up ? "flipBack" : "flipShow", o)) + '<span class="sr"> · ' + esc(term) + "</span></button></li>"; }).join("") + "</ul>";
  }
  function d1Link(o, key, card) { return '<p class="d1-glink sl2-noprint"><a href="#/concept/' + DAY1.lesson + "/guide/" + card + '" data-lr-guidelink>' + esc(d1s(key, o)) + " →</a></p>"; }
  function d1Scene(L, c, o, d, forPrint) {
    var es = o.lang === "es";
    if (d.scene === "placeholder") {
      var ph = forPrint ? "" : '<figure class="d1-placeholder" data-d1-placeholder><p><span class="d1-tag">' + esc(d1s("placeholderTag", o)) + "</span> " + esc(d.placeholder[es ? 1 : 0]) + "</p></figure>";
      return '<section class="lr-scene d1-scene" data-lr-scene="' + L.id + "/" + c.id + '">' + ph + '<p class="d1-setup">' + esc(d.setup[es ? 1 : 0]) + '</p><p class="d1-q"><b>' + esc(d.question[es ? 1 : 0]) + "</b></p></section>";
    }
    var a = o.art && o.art[L.id] && o.art[L.id].scenes ? o.art[L.id].scenes[d.scene] : null;
    if (!a) return '<section class="lr-scene d1-scene"><p class="d1-setup">' + esc(d.setup[es ? 1 : 0]) + '</p><p class="d1-q"><b>' + esc(d.question[es ? 1 : 0]) + "</b></p></section>";
    return sceneHtml(a, Object.assign({}, o, { d1scene: d }), forPrint, L.id + "/" + c.id);
  }
  /** One Day 1 overlay card (lesson path only; the Classroom Guide and teacher review of the file show the cards as written). */
  function d1Body(L, c, o, d, forPrint, vocab) {
    var es = o.lang === "es", out = [], pend = !forPrint && o.d1pend === c.id, hide = pend ? " hidden" : "";
    if (d.scene) out.push(d1Scene(L, c, o, d, forPrint));
    if (d.settings && !forPrint) out.push('<ul class="d1-settings" aria-label="' + esc(d1s("settingsL", o)) + '">' + d.settings.map(function (x, i) { return '<li' + (i === d.settingOn ? ' class="is-on" aria-current="true"' : "") + ">" + esc(x[es ? 1 : 0]) + "</li>"; }).join("") + "</ul>");
    if (d.notebook) out.push('<div class="d1-note"><h3 class="lr-h4">' + esc(d1s("notebookH", o)) + '</h3><p class="d1-note-task">' + esc(d1s("notebookTask", o)) + "</p></div>");
    if (d.act === "flip") {
      if (forPrint) return null;   // print keeps the card as written
      out.push(d1Flip(L, c, o, vocab));
      if (root.SLTermHelp) out.push(root.SLTermHelp.fold((c.terms || []).map(function (id) { return vocab[id] && vocab[id].term; }).filter(Boolean), es ? "es" : "en", o.support));
      var cg = cognateHtml(L, (c.terms || []).map(function (id) { return vocab[id]; }).filter(Boolean), o); if (cg) out.push(cg);
      return out.join("");
    }
    if (d.act === "respond") out.push(forPrint ? (d.ask ? '<p class="d1-ask">' + esc(d.ask[es ? 1 : 0]) + "</p>" : "") : d1Taps(c.id, o, d.notebook ? ["tapWroteRead", "tapWrote", "tapSolo"] : ["tapPartner", "tapNotebook", "tapSolo"], d.ask ? d.ask[es ? 1 : 0] : ""));
    if (d.act === "choice") out.push(d1Choice(c.id, d, o, forPrint));
    var after = [];
    if (forPrint && d.feedback) after.push('<p class="lr-small"><b>' + esc(d1s("explainH", o)) + ":</b> " + esc(d.feedback[es ? 1 : 0]) + "</p>");
    (d.after || []).forEach(function (x) { after.push('<p class="d1-afternote">' + esc(x[es ? 1 : 0]) + "</p>"); });
    if (d.explain && c.body) after.push('<div class="d1-explain"><h3 class="lr-h4">' + esc(d1s("explainH", o)) + "</h3>" + (forPrint ? "" : narr(o, "concept:" + L.id + ":" + c.id, "card")) + T("p", chunkBody(c.body), o) + "</div>");
    if (d.graphic === "habits") after.push(d1Habits(o));
    else if (d.graphic === "wordsAfter") after.push(d1Words(o));
    else if (c.image && d.explain && !(c.image.layout === "hero")) after.push(figure(c.image, o, forPrint));
    if (after.length) out.push('<div class="d1-after" data-d1-after="' + c.id + '"' + hide + ">" + after.join("") + "</div>");
    if (d.graphic === "words") out.push(d1Words(o));
    if (d.reminders) out.push('<div class="d1-remind"><h3 class="lr-h4">' + esc(d1s("remindH", o)) + '</h3><ul class="lr-list"><li>' + esc(d1s("remind1", o)) + "</li><li>" + esc(d1s("remind2", o)) + "</li><li>" + esc(d1s("remind3", o)) + "</li></ul></div>" + (forPrint ? "" : d1Link(o, "fullWords", "c16")));
    return out.join("");
  }
  /** The Day 1 wrap-up under the finish picture (c20): one notebook instruction, an optional stem, and a privacy line. */
  /* Dec 13 (Checkpoint B): one compact, keyboard-operable credit control replaces the repeated caption under each Day 1 AI
     scene. The full disclosure is folded by default. It names the generating tool only when the art file records one (a.tool):
     the Day 1 art files do not, so no tool is named until Mr. Bennett confirms it (never invented). Print keeps the caption. */
  function d1Credit(im, o) {
    var es = o.lang === "es", tool = im.aiCredit && im.aiCredit.tool;
    return ' <details class="lr-aicred"><summary>' + (es ? "Ilustración con IA · Créditos" : "AI illustration · Credits") + '</summary><p lang="' + (es ? "es" : "en") + '">' +
      (es ? "Ilustración generada con IA para The Speaking Lab" + (tool ? " (" + esc(isObj(tool) ? tool.es || tool.en : tool) + ")" : "") + ". La herramienta de IA creó la imagen; los estudiantes y el salón son ficticios, no estudiantes reales. La pregunta y el texto de la lección están en la página, no en la imagen."
        : "AI-generated illustration made for The Speaking Lab" + (tool ? " (" + esc(isObj(tool) ? tool.en : tool) + ")" : "") + ". An AI image tool created the picture; the students and classroom are fictional, not real students. The lesson's question and text are on the page, not in the picture.") + "</p></details>";
  }
  function d1HeadNarr(L, c, o) {
    if (L && L.id === DAY1.lesson && !o.inGuide) {
      if (c.day1) return "";
      if (DAY1W.held.indexOf(c.id) >= 0) return '<p class="lr-small d1-held" role="note">' + esc(d1s("heldAudio", o)) + "</p>";
      var d = day1Of(L, c); if (d && d.explain) return "";   // the recording opens with the card's own text, in the explanation
    }
    var w = lwOf(L, c); if (w && w.fold && c.body) return "";   // Lessons 2–10: the recording sits with the card's own text
    if (studioOn(L, c)) return "";   // PRIVATE pilot (Dec 15): the card's recording reads the prompt the Practice Studio replaces on screen
    return pilotArtOf(L, c, o, false) && c.body ? "" : narr(o, "concept:" + L.id + ":" + c.id, "card");
  }
  function d1Wrap(L, o, forPrint) {
    var a = o.art && o.art[L.id] && o.art[L.id].complete ? o.art[L.id].complete.c20 : null, pick = function (v) { return isObj(v) ? v[d1lang(o)] || v.en : v || ""; };
    var pic = a && a.src ? figure({ src: a.src, present: true, kind: "illustration", layout: "inline", width: a.width, height: a.height, alt: a.alt, credit: pick(a.credit), license: a.license, aiCredit: a.ai === true ? { tool: a.tool || null } : null }, o, forPrint) : "";
    return '<section class="d1-wrap" data-d1-finish aria-labelledby="d1-wrap-h">' + pic + '<h3 class="lr-h4" id="d1-wrap-h">' + esc(d1s("wrapH", o)) + '</h3><p class="d1-wrap-task">' + esc(d1s("wrapTask", o)) + '</p><p class="d1-wrap-stem">' + esc(d1s("wrapStem", o)) +
      '</p><p class="lr-small d1-wrap-priv">' + esc(d1s("wrapPrivacy", o)) + "</p></section>";
  }
  function cardBody(L, c, o, forPrint) {
    var vocab = {}; (L.vocabulary || []).forEach(function (v) { vocab[v.id] = v; });
    var out = [];
    // Dec 13: Day 1's picture-led overlay (lesson path only; the Classroom Guide passes o.inGuide and shows cards as written).
    var d1 = !o.inGuide && day1Of(L, c);
    if (d1 && (d1.scene || d1.act)) { var d1h = d1Body(L, c, o, d1, forPrint, vocab); if (d1h !== null) return d1h; }
    if (d1 && d1.wrap && c.body) c = Object.assign({}, c, { body: { en: c.body.en.slice(0, 1), es: (c.body.es || []).slice(0, 1) }, list: null });
    // Dec 13: Lessons 2–10 walkthrough overlay (LW).
    var lw = !o.inGuide && !o.lwInner && lwOf(L, c);
    if (lw) return lwBody(L, c, o, lw, forPrint, vocab) + lwExit(L, c, o);
    if (!o.lwInner && !o.inGuide && lwOn(L)) { var lx = lwExit(L, c, o); if (lx) return cardBody(L, c, Object.assign({}, o, { lwInner: true }), forPrint) + lx; }
    if (c.type === "intro") {
      out.push('<div class="lr-eq"><p class="lr-kicker"><span aria-hidden="true">' + ICONS.eq + "</span> " + ui("eq", o) + "</p>" + T("p", L.essentialQuestion, o, "lr-eqtext") + "</div>");
      var ob = L.objectives || {};
      if (forPrint) out.push('<ul class="lr-goals">' + (o.path === "col" && ob.college ? '<li><b>' + ui("colobj", o) + ":</b> " + T("span", ob.college, o, "", true) + "</li>" : "") +
        "<li><b>" + ui("lobj", o) + ":</b> " + T("span", ob.learn, o, "", true) + "</li><li><b>" + ui("langobj", o) + ":</b> " + T("span", ob.lang, o, "", true) + "</li></ul>");
      else if(!o.inGuide && o.path!=='col' && root.SLBuild && root.SLBuild.preview && openings77[L.id] && openings77[L.id].speak) out.push(opening77(L,o,ob));
      // Dec 21 standards (private): on screen the opening shows the two-card objective pair. The labels stay the approved,
      // narrated ones ("Today's goal" / "Language goal", C10.4), so the card's recording still matches what it shows.
      else out.push('<div class="lr-goals lr-goalpair goalpair">' + '<section class="goalpair-learn"><h3>' + ui("lobj", o) + "</h3><p>" + T("span", ob.learn, o, "", true) + "</p>" +
        (o.path === "col" && ob.college ? '<p class="goalpair-col"><b>' + ui("colobj", o) + ":</b> " + T("span", ob.college, o, "", true) + "</p>" : "") +
        '</section><section class="goalpair-speak"><h3>' + ui("langobj", o) + "</h3><p>" + T("span", ob.lang, o, "", true) + "</p></section></div>");
    }
    // Dec 11 pilot (picture-led Day 1): on Day 1's opening activity (u1-classroom-orientation c02, "Be Kind. Be
    // Respectful.") the approved Mateo scene comes first, then the question and invitation, then the card's own text. Only
    // this card; every other card keeps its order. Narration still reads the card's own text, unchanged.
    var pilotArt = PILOT[(L && L.id) + "/" + c.id] && !forPrint && L && o.art && o.art[L.id] && o.art[L.id].scenes ? o.art[L.id].scenes[c.id] : null;
    if (pilotArt) out.push(sceneHtml(pilotArt, Object.assign({}, o, { pilotScene: true }), forPrint, L.id + "/" + c.id));
    // Dec 12 (Day 1 talk first): on the pilot card the partner response comes before the explanation. The card's own text
    // (unchanged) and its Listen control (the same recording) open after the talk; print shows the text as always.
    if (pilotArt && c.body) out.push('<details class="lr-pilot-more"><summary class="btn">' + ui("pilotMore", o) + "</summary>" + narr(o, "concept:" + L.id + ":" + c.id, "card") + T("p", chunkBody(c.body), o) + "</details>");
    else if (c.body) out.push(T("p", chunkBody(c.body), o));
    // Finding 027 (Nov 29, draft): The Bulldog Speaking Way poster and Duke's per-skill coaching panels (SLSpeakingWay).
    if (root.SLSpeakingWay && c.speakingWay) out.push(root.SLSpeakingWay.graphic(o.lang === "es" ? "es" : "en", { idx: c.id, links: !!c.speakingWayLinks && !forPrint }));
    if (root.SLSpeakingWay && c.speakingWayLetter) out.push(root.SLSpeakingWay.coach(c.speakingWayLetter, o.lang === "es" ? "es" : "en", { forPrint: !!forPrint }));
    if (c.list) { var li = pickT(c.list, o); out.push('<ul class="lr-list"' + langAttr(li, o) + ">" + li.t.map(function (s) { return "<li>" + fmt(s) + "</li>"; }).join("") + "</ul>"); }
    if (c.type === "vocabulary") {
      var anyCognate = false;
      var flash = !forPrint;   // Dec 21 standards (private): each term is a flashcard: recall first, then open to check
      if (flash) out.push('<p class="lr-flashcue">' + (o.lang === "es" ? "Di qué significa cada término. Voltea la tarjeta para comprobarlo y vuelve a voltearla para practicar." : "Say what each term means. Flip the card to check, then flip it back to try again.") + "</p>");
      out.push((flash ? '<div class="lr-vocab lr-flashes">' : '<dl class="lr-vocab">') + (c.terms || []).map(function (id) { var v = vocab[id]; if (!v) return "";
        var say = v.pronounce && (v.pronounce[o.lang === "es" ? "es" : "en"] || ""), cog = v.cognate === true; anyCognate = anyCognate || cog;
        var term = plain(v.term, o), nm = forPrint ? "" : narr(o, "pron:" + L.id + ":" + v.id, "mini", { verb: "say", subject: term, label: ui("nrSay", o) + " " + term }) +
          narr(o, "vocab:" + L.id + ":" + v.id, "mini", { subject: ui("nrDefOf", o) + " " + term, label: ui("nrDef", o) + " " + term });
        var extra = (say ? '<span class="lr-say"><span class="lr-small">' + ui("say", o) + "</span> " + esc(say) + "</span>" : "") + (cog ? cogTag(L, v, o) : "") + nm;
        // TA1-28: Level 2 shows the other language's term beside the term (Level 1 already shows it underneath, via T).
        var gl2 = !forPrint && o.support === "supported" && root.SLTermHelp ? root.SLTermHelp.gloss(v.term, o.lang === "es" ? "es" : "en", o.support) : "";
        var back = T("p", v.def, o, "lr-def") + ((typeof window!=="undefined" && window.SLWordPractice?.html(L.id,v.id,o.lang)) || ((v.example||v.displayExample) ? '<p class="lr-ex"><b>' + ui("exampleOf", o) + "</b> " + esc(plain(v.example||v.displayExample, o)) + "</p>" : "")) +
          // TA1-16 (prototype): Word Coach folded under the term (js/wordcoach.js), using this card's narration hook.
          (!forPrint && root.SLWordCoach ? root.SLWordCoach.forTerm(L.id, v.id, o, function (nid, kind, extra) { return narr(o, nid, kind, extra); }) : "");
        if (flash) return '<details class="lr-term lr-flash" data-lr-flash="' + esc(v.id) + '"><summary class="lr-flashfront"><span class="lr-flashprompt">' + T("span", v.term, o, "lr-flashterm") + (gl2 || "") + '</span>' +
          '<span class="lr-flashhint lr-flip-show">' + (o.lang === "es" ? "↻ Voltear tarjeta" : "↻ Flip card") + '</span><span class="lr-flashhint lr-flip-back">' + (o.lang === "es" ? "↻ Volver al término" : "↻ Flip back") + '</span></summary>' +
          '<div class="lr-flashback">' + T("p", v.term, o, "lr-flashbacktitle", true) + (extra ? '<div class="lr-termmeta">' + extra + "</div>" : "") + back + "</div></details>";
        return '<div class="lr-term">' + (gl2 ? T("dt", v.term, o).replace(/<\/dt>$/, gl2 + "</dt>") : T("dt", v.term, o)) + (extra ? '<dd class="lr-termmeta">' + extra + "</dd>" : "") + "<dd>" + back + "</dd></div>"; }).join("") + (flash ? "</div>" : "</dl>"));
      // TA1-28: Levels 3–4: the translations stay one tap away (folded), never shown automatically.
      if (!forPrint && root.SLTermHelp) out.push(root.SLTermHelp.fold((c.terms || []).map(function (id) { return vocab[id] && vocab[id].term; }).filter(Boolean), o.lang === "es" ? "es" : "en", o.support));
      var cg = cognateHtml(L, (c.terms || []).map(function (id) { return vocab[id]; }).filter(Boolean), o);
      if (cg) out.push(cg); else if (anyCognate) out.push('<p class="lr-small lr-cognatenote"><span class="lr-cognate">' + ui("cognate", o) + "</span> " + ui("cognateNote", o) + "</p>");
    }
    // Nov 28 (finding 003): a scenario question first (choose, then "Check my response"); the card's own labelled examples
    // follow, folded, so no label gives the answer away before the student responds.
    var scen = !forPrint && o.scenarios ? o.scenarios[L.id + ":" + c.id] : null;
    // TA6.2 (Mr. Bennett, Dec 2, 23:23): an opening hook is a scenario on a concept card (scen.hook): the same scenario
    // question (never stored or scored, retry without penalty), without the example-comparison fold.
    if (scen && c.type !== "example" && !scen.hook) scen = null;
    if (scen && scen.hook) out.push('<div class="lr-scenario lr-hook"><p class="lr-kicker">' + ui("scenKick", o) + "</p>" + checkInteractive(scen, Object.assign({}, o, { lessonId: null })) + "</div>");
    else if (scen) out.push('<div class="lr-scenario"><p class="lr-kicker">' + ui("scenKick", o) + "</p>" + checkInteractive(scen, Object.assign({}, o, { lessonId: null })) + '</div><details class="lr-compare"><summary>' + ui("scenCompare", o) + "</summary>");
    if (c.type === "example") out.push('<ul class="lr-examples">' + (c.examples || []).map(function (e) {
      var yes = e.kind !== "nonExample", why = forPrint ? '<p class="lr-whytext"><b>' + ui("why", o) + "</b> " + esc(plain(e.why, o)) + "</p>" : '<details class="lr-whybox"><summary>' + ui("why", o) + "</summary>" + T("p", e.why, o) + "</details>";
      var label = e.label && plain(e.label, o) ? esc(plain(e.label, o)) : ui(yes ? "example" : "nonExample", o);
      return '<li class="lr-exitem ' + (yes ? "is-yes" : "is-no") + '"><p class="lr-exlabel"><span aria-hidden="true">' + (yes ? ICONS.yes : ICONS.no) + "</span> " + label + "</p>" + T("p", e.text, o, "lr-extext") + why + "</li>"; }).join("") + "</ul>" + (scen ? "</details>" : ""));
    if (L && L.id === "u1-symbols-and-meaning" && c.id === "c07") out.push(locker49(o.lang === "es",forPrint));
    if (c.type === "practice" && c.symbolLab) out.push(symbolLabHtml(c.symbolLab, o, forPrint));
    // PRIVATE pilot (Dec 15): a Practice Studio placed on this card (js/practice-studio.js) replaces the card's prompt on screen;
    // print keeps the card's own text. The card's Continue rule is unchanged.
    // The two ad-detective.html cases now run inline through SL79, not an optional practice link.
    if (c.type === "practice") out.push(!forPrint && L && L.id && root.SLPracticeStudio && root.SLPracticeStudio.covers(L.id, c.id) ? root.SLPracticeStudio.html(L.id, c, o) : practiceBody(c, o, forPrint, o.nextIndex));
    // TA1-14 (Nov 30, prototype): an optional Speaking Practice Reflection after the practice (js/practice.js); never required.
    if (c.type === "practice" && !forPrint && root.SLPractice && L && L.id) out.push(root.SLPractice.slotHtml(L.id, c.id, o));
    // TA1-17 (Nov 30, prototype): a brief reminder linking to the optional Speech Anxiety Toolkit on chosen cards.
    if (!forPrint && root.SLToolkit && L && L.id) out.push(root.SLToolkit.reminderHtml(L.id, c.id, o));
    if (c.type === "check" && !forPrint && L && root.SLCardChecks && root.SLCardChecks.superseded(L.id,c.id,true)) return out.join("");
    if (c.type === "check") out.push(forPrint || o.interactive === false ? checkPreview(c.check, o, forPrint) : checkInteractive(c.check, o));
    // TA1-15 (Nov 30, prototype): Remember & Explore flip cards (js/explore.js) replace the list on screen when they exist;
    // print and lessons without cards keep the original takeaways list.
    var exh = c.type === "takeaways" && !forPrint && root.SLExplore && L ? root.SLExplore.html(L, c, o) : "";
    // TA1-26 (Nov 30, prototype): the interactive Bulldog Speaking Way takeaway replaces its card's list on screen (print keeps it).
    if (!exh && c.type === "takeaways" && !forPrint && L && root.SLSpeakingWay && root.SLSpeakingWay.takeawayHtml) exh = root.SLSpeakingWay.takeawayHtml(L.id, c.id, o.lang);
    if (exh) out.push(exh);
    else if (c.type === "takeaways") { var pt = pickT(c.points, o); out.push('<ul class="lr-take"' + langAttr(pt, o) + ">" + pt.t.map(function (s) { return '<li><span aria-hidden="true" class="lr-star">' + ICONS.star + "</span> " + fmt(s) + "</li>"; }).join("") + "</ul>"); }
    // Finding 031 (Nov 29, candidate): optional "Explore the Theory" links to related Theory Library entries. Links only:
    // nothing is recorded, nothing unlocks, and the entry offers "Back to your lesson" (page memory).
    if (c.type === "takeaways" && !forPrint && root.SLTheory && L && L.id) out.push(root.SLTheory.exploreHtml(L.id, o.lang === "es" ? "es" : "en", "", o.path === "col" ? "col" : "hs"));
    if (c.type === "lab") out.push(forPrint ? '<ul class="lr-list">' + (c.links || []).map(function (l) { var x = linkHtml(l, o).replace(/<[^>]+>/g, " "); return "<li>" + norm(x) + "</li>"; }).join("") + "</ul>" : '<ul class="lr-links">' + (c.links || []).map(function (l) { return linkHtml(l, o); }).join("") + "</ul>");
    // TA1-29 (Nov 30, prototype): the realistic note-card example replaces this card's old graphic on screen (print keeps it).
    var sbSwap = !forPrint && root.SLSpeech && L && root.SLSpeech.replacesImage(L.id, c.id);
    if (!(c.image && c.image.layout === "hero") && !sbSwap) out.push(figure(c.image, o, forPrint)); // C9: a hero image is drawn before the heading
    // Dec 10 (private follow-up): a Day 1 scene placed on this card, after its own text and picture (data/learn/art/*.json).
    var art = L && o.art && o.art[L.id] && o.art[L.id].scenes ? o.art[L.id].scenes[c.id] : null;
    if (art && !pilotArt) out.push(sceneHtml(art, o, forPrint, L.id + "/" + c.id));
    // TA1-19 / TA1-20 (Nov 30, prototype): vocal-delivery tools, checks and practice after the card's text and picture (js/vocal.js).
    if (!forPrint && root.SLVocal && L) out.push(root.SLVocal.html(L, c, o));
    if (!forPrint && root.SLOrient && L) out.push(root.SLOrient.html(L, c, o));   // TA1-33 (Dec 1, prototype): readiness lab, email composer (js/orientation.js)
    if (!forPrint && root.SLSpeech && L) out.push(root.SLSpeech.lessonHtml(L, c));   // TA1-29/30 (Nov 30, prototype): note cards and outlines
    out.push(mllBlock(c, o, vocab));
    if (!forPrint && c.readingIds) out.push(exploreBlock((L.readings || []).filter(function (x) { return c.readingIds.indexOf(x.id) >= 0 && x.role === "explore" && x.path === o.path; }), o, false, false));
    // RC9: optional poster links and the recurring PVLEGS reference on rehearsal lessons (never in print; data: speaking-way.json placements).
    if (root.SLSpeakingWay && root.SLSpeakingWay.asides && !forPrint) out.push(root.SLSpeakingWay.asides(L.id, c.id, o.lang === "es" ? "es" : "en"));
    if (d1 && d1.wrap) out.push(d1Wrap(L, o, forPrint));
    if (d1 && d1.link && !forPrint) out.push(d1Link(o, d1.link[0], d1.link[1]));
    return out.join("");
  }
  /** TA1-24: teacher information is always inside one closed "Teacher Instructional Notes" panel (o.teacher = notesOn()). */
  function tnotes(o, inner) { return '<details class="tnotes sl2-noprint" data-tnotes><summary>' + ui("tnotes", o) + "</summary>" + inner + "</details>"; }
  function chips(L, o, P) {
    var c = [], t = [];
    // TA1-24: content status (draft / approved / language review / version) is teacher information: it sits in the closed
    // Teacher Instructional Notes panel, never as a student label.
    if (L.status === "placeholder") t.push('<span class="lr-chip is-warn">' + ui("placeholder", o) + "</span>");
    else if (L.status === "draft") t.push('<span class="lr-chip is-draft">' + ui("draft", o) + "</span>");
    else t.push('<span class="lr-chip is-ok">' + ui("approved", o) + "</span>");
    var rv = L.review || {}, r = function (x) { return ui(x === "approved" ? "reviewOk" : "reviewDraft", o); };
    t.push('<span class="lr-chip">' + ui("langReview", o) + ": " + ui("english", o) + " " + r(rv.en) + " · " + ui("spanish", o) + " " + r(rv.es) + "</span>", '<span class="lr-chip">v' + esc(L.version) + "</span>");
    if (P && P.kind === "review") c.push('<span class="lr-chip is-review">' + ui("review", o) + "</span>");
    if (P && P.kind === "extended") c.push('<span class="lr-chip is-ext">' + ui("extChip", o) + "</span>");
    if (o.path === "col") c.push('<span class="lr-chip">' + ui("colPath", o) + "</span>");
    return '<p class="lr-chips-row">' + c.join(" ") + "</p>" + (o.teacher ? tnotes(o, '<p class="lr-chips-row">' + t.join(" ") + "</p>") : "");
  }
  /* TA1-24: what a student reads in a credit. The AI disclosure and the tool stay (the validator requires both); development
     history (handoff and package dates, draft or placement notes, finding numbers, who integrated it) is teacher information. */
  var DEVBIT = /handoff|package|\bTA\d|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w* \d|\b20\d\d\b|draft|placed|generating tool|full size|cropped|no written language|integration|for review/i;
  function studentCredit(t) {
    var segs = String(t || "").replace(/\s*\(([^()]*)\)/g, function (m, x) { return DEVBIT.test(x) || /^(Claude|ChatGPT)$/.test(x) ? "" : m; })
      .replace(/\s+for TA\d-\d+/g, "").replace(/,\s*draft for review/i, "").split(/;\s*/), first = segs.shift();
    return [first].concat(segs.filter(function (x) { return !DEVBIT.test(x); })).join("; ").replace(/\s*\.?\s*$/, ".").replace(/\.\.$/, ".");
  }
  /* D-24-1 (Mr. Bennett, approved Nov 30, 2026, 23:41 CT): transparent, tool-specific AI disclosure, in the student's language.
     Confirmed ChatGPT image generation: "AI-generated illustration (ChatGPT image generation)" / «Ilustración generada por IA
     (generación de imágenes de ChatGPT)». Code-drawn SVGs, AI-assisted vector work and human or textbook sources keep their own
     accurate labels; an original SVG diagram is never called an AI-generated image. Development history stays teacher-only. */
  var CREDIT_ES = [
    [/Illustration supplied by Mr\. Bennett for The Speaking Lab; fictional students, not Wyandotte students/g, "Ilustración proporcionada por el Sr. Bennett para The Speaking Lab; estudiantes ficticios, no estudiantes de Wyandotte"],
    [/Original AI-generated instructional illustration created for The Speaking Lab using OpenAI's ChatGPT image generation/g, "Ilustración didáctica original generada por IA para The Speaking Lab con la generación de imágenes de ChatGPT de OpenAI"],   // TA6 (Dec 2, 16:51): Mr. Bennett's credit wording (D-24-1); Spanish for fluent review
    [/AI-generated illustration \(ChatGPT image generation\)/g, "Ilustración generada por IA (generación de imágenes de ChatGPT)"],
    [/Original AI-assisted vector illustration by ChatGPT/g, "Ilustración vectorial original creada con ayuda de IA (ChatGPT)"],
    [/Original bilingual SVG diagram composed with ChatGPT \(AI-assisted\)/g, "Diagrama SVG bilingüe original compuesto con ChatGPT (con ayuda de IA)"],
    [/Original bilingual infographic composed by ChatGPT/g, "Infografía bilingüe original compuesta con ChatGPT"],
    [/Original bilingual diagram by ChatGPT/g, "Diagrama bilingüe original hecho con ChatGPT"],
    [/Original vector artwork by ChatGPT/g, "Ilustración vectorial original hecha con ChatGPT"],
    [/Original vector diagram by ChatGPT/g, "Diagrama vectorial original hecho con ChatGPT"],
    [/Original diagram for The Speaking Lab, drawn with code/g, "Diagrama original de The Speaking Lab, dibujado con código"],
    [/AI-assisted illustration supplied by Mr\. Bennett/g, "Ilustración creada con ayuda de IA, aportada por el Sr. Bennett"],
    [/AI-assisted illustration/g, "ilustración creada con ayuda de IA"],
    [/fictional people and settings where depicted/g, "personas y lugares ficticios cuando aparecen"],
    [/fictional people and settings?, not Wyandotte students/g, "personas y lugares ficticios, no estudiantes de Wyandotte"],
    [/fictional people/g, "personas ficticias"],
    [/ for The Speaking Lab/g, " para The Speaking Lab"]
  ];
  function creditFor(t, o) { if (!o || o.lang !== "es") return t; CREDIT_ES.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }
  /* TA1-24: an "original" source names the AI assistance once for students, not who wrote or adapted what (teacher notes do). */
  function studentAuthor(s, o) { return s.type === "original" && /ChatGPT|Claude/.test(s.author || "") ? (o.lang === "es" ? "creado con ayuda de IA" : "created with AI assistance") : s.author; }
  function sourcesBlock(L, o, open) {
    var items = (L.sources || []).map(function (s) {
      var au = o.teacher ? s.author : studentAuthor(s, o);
      var bits = [esc(s.title), au ? esc(au) : "", s.publisher ? esc(s.publisher) : "", s.license && s.license !== "original" ? esc(s.license) : ""].filter(Boolean).join(" · ");
      return "<li>" + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + bits + ' <span class="sr">' + ui("opensNew", o) + "</span></a>" : bits) + "</li>"; }).join("");
    return open ? '<section class="lr-sources"><h2 class="lr-h3">' + ui("sources", o) + "</h2><ul>" + items + "</ul></section>" : '<details class="lr-sources"><summary>' + ui("sources", o) + "</summary><ul>" + items + "</ul></details>";
  }
  /** One guided card: progress, the card, Back/Continue. i is 0-based; i === cards.length is the end panel. */
  function guided(L, o, i) {
    var P = o.placement || { kind: "initial" }, cards = placementCards(L, P, o.path), n = cards.length;
    i = Math.max(0, Math.min(i, n));
    var mins = placementMinutes(L, P, o.path), end = i === n, c = cards[i];
    var steps = '<nav class="lr-progress" aria-label="' + ui("cards", o) + '">' + (end ? "" : '<p class="lr-scope">' + ui("progScope", o) + "</p>") + '<p class="lr-count" id="lr-count">' + (end ? ui(o.endExtra ? "wrapTitle" : "endTitle", o) : ui("card", o) + " " + (i + 1) + " " + ui("of", o) + " " + n) + '</p><ol class="lr-steps">' +
      cards.map(function (k, j) { return '<li><button type="button" class="lr-dot' + (j < i ? " is-past" : "") + '" data-lr-go="' + j + '"' + (j === i ? ' aria-current="step"' : "") + (o.d1front != null && j > o.d1front ? ' aria-disabled="true"' : "") + ' aria-label="' + ui("goTo", o) + " " + (j + 1) + ": " + esc(plain(k.heading, o)) + '"></button></li>'; }).join("") +
      '</ol><div class="lr-bar" aria-hidden="true"><span style="width:' + Math.round(100 * Math.min(i + (end ? 0 : 1), n) / Math.max(n, 1)) + '%"></span></div></nav>';
    var reviewIntro = P.kind === "review" && i === 0 && L.reviewPlan && L.reviewPlan.intro ? T("p", L.reviewPlan.intro, o, "lr-reviewintro") : "";
    o = Object.assign({}, o, { nextIndex: i + 1 });
    var resume = o.resumed && !end && i > 0 ? '<p class="lr-resume sl2-noprint" role="note">' + ui("resumed", o).replace("{n}", i + 1) + ' <button type="button" class="linkbtn" data-lr-go="0">' + ui("fromStart", o) + "</button></p>" : "";
    // C12 Phase B: with o.endExtra (SkillScore Challenge + what's next, js/skillscore.js) the end panel becomes the completion
    // screen; the practice record, optional readings and sources stay, folded and less prominent.
    // Beyond the Lesson (Nov 28): the optional closing conversation sits after the last card and before the SkillScore
    // Challenge, on first-time placements only (never on reviews or Extended Learning); never a step, never required.
    var recap = end && o.recap && P.kind !== "review" && P.kind !== "extended" ? o.recap : "";
    var body = end && o.endExtra
      ? '<article class="lr-card lr-end lr-complete" aria-labelledby="lr-h"><h2 class="lr-h2" id="lr-h" tabindex="-1">' + ui("wrapTitle", o) + "</h2>" + recap + (o.ccEnd || "") + (o.lsEnd || "") + o.endExtra +
        '<details class="lr-endmore"><summary>' + ui("record", o) + " · " + ui("sources", o) + "</summary>" + recordHtml(o.record, o) + sourcesBlock(L, o, false) + "</details>" + exploreBlock(exploreReadings(L, o.path), o, false, false) + "</article>"
      : end
      ? '<article class="lr-card lr-end" aria-labelledby="lr-h"><h2 class="lr-h2" id="lr-h" tabindex="-1">' + ui("endTitle", o) + '</h2><p class="lr-text">' + ui("endBody", o) + "</p>" + recap + (o.ccEnd || "") +
        '<p class="sl2-btns"><button type="button" class="btn" data-lr-go="0">' + ui("start", o) + '</button> <a class="btn" href="#/concept/' + esc(L.id) + (P.kind === "review" ? "/review" : "") + '/print">' + ui("print", o) + "</a></p>" + recordHtml(o.record, o) + exploreBlock(exploreReadings(L, o.path), o, true, false) + sourcesBlock(L, o, true) + "</article>"
      : '<article class="lr-card lr-type-' + esc(c.type) + (c.path === "col" ? " is-col" : "") + (c.image && c.image.layout === "hero" ? " has-hero" : "") + (c.image && c.image.layout === "hero" && o.scenarios && o.scenarios[L.id + ":" + c.id] && o.scenarios[L.id + ":" + c.id].hook ? " is-hook" : "") + '" aria-labelledby="lr-h" data-lr-card="' + esc(c.id) + '">' +
        // TA6.2f §3: on an opening-hook card the hero picture is shown shorter (CSS .lr-figure--hook) so the question is
        // visible on a district laptop without scrolling; Enlarge shows it full size. The approved file is unchanged.
        (c.image && c.image.layout === "hero" ? figure(o.scenarios && o.scenarios[L.id + ":" + c.id] && o.scenarios[L.id + ":" + c.id].hook ? Object.assign({}, c.image, { hook: true }) : c.image, o, false) : "") +
        (c.path === "col" ? '<p class="lr-kicker lr-colkick">' + ui("college", o) + "</p>" : "") + reviewIntro +
        T("h2", c.heading, o, "lr-h2", true).replace("<h2", '<h2 id="lr-h" tabindex="-1"') + d1HeadNarr(L, c, o) +   // Dec 12: the pilot card's Listen opens with its explanation

        '<div class="lr-content">' + cardBody(L, c, o, false) + "</div>" + (o.ccBox || "") /* Dec 13: card checks (js/cardchecks.js) */ + (o.lsBox || "") /* Finding 019: the student's learning supports (js/supports.js) */ +
        (o.teacher ? tnotes(o, '<p class="lr-meta">' + esc(c.id) + " · " + esc(c.type) + (c.path && c.path !== "all" ? " · " + esc(c.path) : "") + " · " + (c.sourceIds || []).map(esc).join(", ") + "</p>") : "") + "</article>";
    var nav = '<div class="lr-nav sl2-noprint"><button type="button" class="btn lr-back" data-lr-go="' + (i - 1) + '"' + (i === 0 ? " disabled" : "") + ">← " + ui("back", o) + "</button>" +
      (end ? "" : '<button type="button" class="btn primary lr-next' + (o.d1pend === (c && c.id) ? " is-locked" : "") + '" data-lr-go="' + (i + 1) + '"' + (o.d1pend === (c && c.id) ? ' aria-disabled="true" aria-describedby="d1-gatehint"' : "") + ">" + ui(i === n - 1 ? "finish" : "cont", o) + " →</button>") +
      // Dec 13 (Day 1): a teaching card's quick activity opens Continue; any answer counts and nothing is stored (page memory).
      "</div>" + (!end && o.d1pend === (c && c.id) ? '<p class="lr-small d1-gatehint sl2-noprint" id="d1-gatehint">' + esc(d1s("gateHint", o)) + "</p>" : "");
    return '<div class="lr-lesson" data-notr data-lr-lesson="' + esc(L.id) + '" data-lr-index="' + i + '">' +
      '<div class="lr-head"><p class="app-eyebrow">' + (P.kind === "extended" ? ui("extended", o) : o.lang === "es" ? "Aprende el concepto de hoy" : "Learn Today's Concept") + (mins ? " · " + ui("lessonEst", o).replace("{m}", mins) : "") + "</p>" +   // Dec 14: says it is this lesson's estimate, not the class meeting's length
      T("h1", L.title, o, "sl2-h1 lr-title", true) + T("p", L.summary, o, "lr-summary", true) + chips(L, o, P) + assignedBlock(o.assigned, o, false) + guideLinkHtml(L, o) + "</div>" +
      // C12 Phase E: the optional Speaking Lab Conversation (js/conversations.js fills the slot), first card of a first-time
      // placement only: never on review placements, later cards or the end panel, never a step and never required.
      (i === (o.convoAt || 0) && o.convo && P.kind !== "review" ? o.convo : "") +   // PRIVATE pilot (Dec 15): o.convoAt = the pilot's card (c03); 0 otherwise
      steps + resume +
      // Finding 010: revisiting a card after the challenge started: one way back, and the score is never touched.
      (!end && o.backToChallenge ? '<p class="lr-return sl2-noprint"><button type="button" class="linkbtn" data-lr-go="' + n + '">↩ ' + ui("backSk", o) + '</button> <span class="sl2-small">' + ui("backSkNote", o) + "</span></p>" : "") +
      '<div class="lr-stage">' + body + "</div>" + nav +
      '<p class="sr" role="status" aria-live="polite" id="lr-live"></p>' + (end ? "" : sourcesBlock(L, o, false)) + "</div>";
  }
  /** The printable, accessible alternative: every card of the pathway in order; answer notes on the last page. */
  function printable(L, o) {
    var P = o.placement || { kind: "initial" }, cards = placementCards(L, P, o.path), checks = cards.filter(function (c) { return c.type === "check" && c.check; });
    var mins = placementMinutes(L, P, o.path);
    var body = cards.map(function (c, i) {
      return '<section class="lr-pcard' + (c.path === "col" ? " is-col" : "") + '">' + (c.image && c.image.layout === "hero" ? figure(c.image, o, true) : "") + '<h2 class="lr-h3"><span class="lr-pnum">' + (i + 1) + ".</span> " + esc(plain(c.heading, o)) + (c.path === "col" ? " <small>(" + ui("college", o) + ")</small>" : "") + "</h2>" + cardBody(L, c, o, true) + "</section>";
    }).join("");
    // TA1 follow-up: discovery images (image.reveal) are printed with the answer notes, after the student's attempt.
    var reveals = cards.filter(function (c) { return c.image && c.image.reveal && c.image.present; }).map(function (c) { return '<div class="lr-ans"><p><b>' + esc(plain(c.heading, o)) + "</b></p>" + figure(c.image, Object.assign({}, o, { revealNow: true }), true) + "</div>"; }).join("");
    var notes = checks.length || reveals ? '<section class="lr-answers"><h2 class="lr-h2">' + ui("answerPage", o) + "</h2>" + checks.map(function (c) { var k = c.check;
      return '<div class="lr-ans"><p><b>' + esc(plain(c.heading, o)) + "</b>: " + esc(plain(k.prompt, o)) + "</p><ul>" + (k.options || []).map(function (op, i) {
        return "<li><b>" + String.fromCharCode(65 + i) + " · " + ui(op.correct ? "correct" : "notCorrect", o) + ".</b> " + esc(plain(op.feedback, o)) + "</li>"; }).join("") + "</ul><p><b>" + ui("explanation", o) + ":</b> " + esc(plain(k.explanation, o)) + "</p></div>"; }).join("") + (reveals ? '<h3 class="lr-h3">' + ui("revealNotes", o) + "</h3>" + reveals : "") + "</section>" : "";
    return '<div class="lr-print" data-notr data-lr-print="' + esc(L.id) + '">' +
      '<p class="sl2-noprint lr-printbar"><button type="button" class="btn primary" data-lr-print-now>' + ui("printNow", o) + '</button> <a class="btn" href="#/concept/' + esc(L.id) + (P.kind === "review" ? "/review" : "") + '">← ' + ui("back", o) + "</a></p>" +
      '<div class="lr-phead"><h1 class="sl2-h1">' + esc(plain(L.title, o)) + "</h1><p>" + esc(plain(L.summary, o)) + "</p>" + chips(L, Object.assign({}, o, { teacher: false }), P) +
      '<p class="lr-small">' + (mins ? ui("about", o) + " " + mins + " " + ui("min", o) + " · " : "") + ui(o.path === "col" ? "colPath" : "hsPath", o) + (checks.length ? " · " + ui("noteAnswers", o) : "") + "</p></div>" +
      assignedBlock(o.assigned, o, true) + body + exploreBlock(exploreReadings(L, o.path), o, true, true) + notes + sourcesBlock(L, o, true) + "</div>";
  }
  var view = { figure: figure, UI: UI, esc: esc, fmt: fmt, pickT: pickT, cardBody: cardBody, guided: guided, printable: printable, chips: chips, checkInteractive: checkInteractive, feedbackHtml: feedbackHtml, afterHtml: afterHtml, recordHtml: recordHtml, linkHtml: linkHtml, studentCredit: studentCredit, tnotes: tnotes };

  /* D-010-1 (Mr. Bennett, Nov 29, 2026): Teacher-Led Classroom Mode. The teacher projects a short class code for one date;
     a student who types it follows the teacher's pace in today's class meeting on that device. The code is derived from
     the date and the public teacher-code hash, so it is a classroom pacing convenience, never security. */
  var CLASS_ALPHA = "ACDEFHJKLMNPRTUVWXY3479";
  function classCode(day, salt) {
    var str = String(salt || "") + "|" + String(day || ""), h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) >>> 0 : (h * 16777619) >>> 0; }
    var out = ""; for (var j = 0; j < 4; j++) { out += CLASS_ALPHA[h % CLASS_ALPHA.length]; h = Math.floor(h / CLASS_ALPHA.length) ^ (j * 2654435761 >>> 0); h = h >>> 0; }
    return out;
  }
  function classCodeMatch(typed, day, salt) { return String(typed || "").toUpperCase().replace(/[^A-Z0-9]/g, "") === classCode(day, salt); }

  var core = {
    classCode: classCode, classCodeMatch: classCodeMatch,
    SCHEMA: SCHEMA, ROUTES: ROUTES, CARD_LIMITS: CARD_LIMITS, EXPECT: EXPECT, TITLES: TITLES,
    rev: rev, norm: norm, words: words, cardsFor: cardsFor, resumeCard: resumeCard, guideCards: guideCards, ruleCards: ruleCards, day1Clip: day1Clip, DAY1: DAY1, DAY1W: DAY1W, LW: LW, lwGated: lwGated,
    validateLesson: validateLesson, validateManifest: validateManifest, validateObjectiveChecks: validateObjectiveChecks, validateNarration: validateNarration,
    objectivesRev: objectivesRev, parseNarrationId: parseNarrationId, narrationPath: narrationPath, scriptFor: scriptFor, cardScript: cardScript,
    audioState: audioState, lessonNarrationIds: lessonNarrationIds, checkScheme: checkScheme, dailyNarrationIds: dailyNarrationIds, expectId: expectId, expectKey: expectKey,
    placementId: placementId, placementsFor: placementsFor, fallbacksFor: fallbacksFor, extendedCatalog: extendedCatalog,
    CORE_ID_RE: CORE_ID_RE, EXT_ID_RE: EXT_ID_RE, GROUP_KEYS: GROUP_KEYS, visible: visible, placementCards: placementCards, placementMinutes: placementMinutes,
    objectiveChecksFor: objectiveChecksFor, lessonChecksFor: lessonChecksFor, stages: stages,
    checkResult: checkResult, pacingText: pacingText, pacingChapters: pacingChapters, chapterLink: chapterLink, assignedReadings: assignedReadings,
    placementAssigned: placementAssigned, onView: onView, stageTypes: stageTypes, meetingTiming: meetingTiming, exploreReadings: exploreReadings, emptyProgress: emptyProgress, readProgress: readProgress, onCard: onCard, onAnswer: onAnswer, onStage: onStage, onGoal: onGoal, summary: summary, history: history,
    view: view
  };

  /* ---------- browser: data loading (L1) and the teacher/preview renderer (L2) ---------- */
  var api = { core: core, dialogue77: dialogue77 };
  if (root.document && root.fetch) {
    var get = function (url, empty) {
      if(root.SLBuild?.preview && root.SLBuild.build?.commit && /^data\/learn\/(index|u6-[a-z-]+)\.json$/.test(url))url+="?v="+encodeURIComponent(root.SLBuild.build.commit);
      return root.fetch(url, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : empty; })
        .catch(function () { return empty; }).then(function (j) { return isObj(j) ? j : empty; });
    };
    var cache = {};
    var ctx = function () {
      var teacher = false;
      try { var D = root.SL_DATA || {}; teacher = root.localStorage.getItem("speakup-teacher-ok") === (D.access && D.access.teacher && D.access.teacher.codeHash); } catch (e) {}
      return { teacher: teacher, preview: !!(root.SLBuild && root.SLBuild.preview) };
    };
    api.ctx = ctx;
    /* TA1-24 (Mr. Bennett, Nov 30, 2026): teacher instructional notes (status, ids, answer notes, planned visuals, conversation
       alignment) show only with the teacher code, or in Master Tester Mode when "Show teacher notes" is on. The development
       preview alone is a student's view: it may still open draft content (allowed()), but never shows teacher notes. */
    var notesOn = function () { if (ctx().teacher) return true; try { return !!(root.SLTester && root.SLTester.notes && root.SLTester.notes()); } catch (e) { return false; } };
    api.notesOn = notesOn;
    /* Finding 010 (Mr. Bennett, Nov 29, 2026): proficiency-based progression. A Module lesson is locked while the lesson
       before it in the module (manifest order) has a SkillScore Challenge that is not complete on this pathway (80, or a
       teacher's authorization). Never for teacher view, review placements, Extended Learning or a lesson file; never for a
       lesson already complete (no relock); release dates still apply first. A classroom pacing control, not security. */
    // TA1-12: Master Tester Mode (preview builds only, js/tester.js) lifts the locks without recording anything as complete.
    var testerFree = function () { try { return !!(root.SLTester && root.SLTester.free()); } catch (e) { return false; } };
    api.testerFree = testerFree;
    /* TA6.1 (Mr. Bennett, Dec 2, 2026, D1): the SkillScore 80 lock between lessons is RETIRED as an access gate. Access is
       cumulative by module (an open module's approved lessons are all open; earlier modules never relock). lockOf now
       always returns null, so every former lock path (lock panel, skips, course-map tag) is inert. SkillScore 80 still
       defines lesson completion, badges and My Learning Journey. The old rule lives on as a non-blocking recommendation:
       nudgeOf (the previous lesson in module order whose Challenge is not yet at 80), shown as "Recommended next". */
    function lockOf() { return null; }
    function nudgeOf(id, path) {
      var S = root.SLSkill; if (!S || !S.gate || !S.core || !api.manifest || ctx().teacher || testerFree() || !/^u\d-/.test(id || "")) return null;
      var own = S.gate(id, path); if (own.required && own.met) return null;
      var nav = S.core.nextLesson(api.manifest, id); if (!nav.prev) return null;
      var g = S.gate(nav.prev.lesson, path); if (!g.required || g.met) return null;
      return { prev: nav.prev.lesson, key: nav.prev.key, best: g.best || 0, need: g.need || 80, error: !!g.error };   // error: the Challenge failed to load
    }
    api.lockOf = lockOf; api.nudgeOf = nudgeOf;
    /* TA6.2 (Mr. Bennett, Dec 2, 14:56 D4, authorized 16:51): the Classroom Orientation comes first. Until it is complete (the
       eight core situations, or a teacher's accommodation date), a core module lesson or Module Review shows a short panel
       that links to the orientation. Never the orientation itself, Extended Learning, Resources or the teacher view; in the
       development preview only with Master Tester "Normal student restrictions". */
    function studentRules() { var c = ctx(); if (c.teacher) return false; if (!c.preview) return true; try { return !!(root.SLTester && root.SLTester.restricted && root.SLTester.restricted()); } catch (e) { return false; } }

    function enrichOpening(L){
      if(!L||!/^(u1-|u2-audience-analysis$|u2-apa-references$|u2-oral-citations$)/.test(L.id)||!root.SLBuild||!root.SLBuild.preview)return;
      var examples={"initiative": {"en": "I asked to rehearse before anyone assigned partners.", "es": "Pedí ensayar antes de que formaran parejas."}, "responsibility": {"en": "I brought the notes I promised.", "es": "Traje los apuntes que prometí."}, "respect": {"en": "I waited for Maya to finish her thought.", "es": "Esperé a que Maya terminara su idea."}, "accommodation": {"en": "A speaker uses a seated microphone.", "es": "Una persona usa un micrófono mientras está sentada."}, "academic-integrity": {"en": "I named the author of the idea I used.", "es": "Mencioné al autor de la idea que usé."}, "paraphrase": {"en": "The report says 12 bikes. I say the club fixed a dozen and credit the report.", "es": "El informe dice 12 bicicletas. Digo que el club reparó una docena y cito el informe."}, "oral-citation": {"en": "According to the Bike Club’s April report…", "es": "Según el informe de abril del Club de Ciclismo…"}, "deadline": {"en": "Submit the outline by Friday at noon.", "es": "Entrega el esquema antes del mediodía del viernes."}, "audience": {"en": "The students voting on the new lunch plan.", "es": "Los estudiantes que votan sobre el plan del almuerzo."}, "distraction": {"en": "A side conversation draws attention away from Jordan.", "es": "Una conversación aparte desvía la atención de Jordan."}, "symbol": {"en": "A ticket can stand for a first concert.", "es": "Una entrada puede representar tu primer concierto."}, "thought-reference": {"en": "When I hear “home,” I picture our kitchen.", "es": "Cuando oigo «hogar», imagino nuestra cocina."}, "referent": {"en": "The actual kitchen I mean when I say “our kitchen.”", "es": "La cocina real a la que me refiero cuando digo «nuestra cocina»."}, "convention": {"en": "Our team agreed that a raised hand means stop.", "es": "El equipo acordó que levantar la mano significa parar."}, "denotation": {"en": "A bulldog is a breed of dog.", "es": "El bulldog es una raza de perro."}, "connotation": {"en": "At Wyandotte, a bulldog can suggest school pride.", "es": "En Wyandotte, un bulldog puede evocar orgullo escolar."}, "context": {"en": "A whistle means something different at practice and at a concert.", "es": "Un silbato significa algo distinto en un entrenamiento y en un concierto."}, "signifier": {"en": "The letters D-O-G on a page.", "es": "Las letras P-E-R-R-O en una página."}, "signified": {"en": "The idea of a dog those letters bring to mind.", "es": "La idea de un perro que evocan esas letras."}, "symbolic-interactionism": {"en": "Through years of cheering together, the team makes a gesture mean unity.", "es": "Tras años de animar juntos, el equipo da a un gesto el sentido de unión."}, "sender": {"en": "Imani explains the plan.", "es": "Imani explica el plan."}, "receiver": {"en": "Jordan listens to the plan.", "es": "Jordan escucha el plan."}, "message": {"en": "“Let’s try a second lunch line.”", "es": "«Probemos una segunda fila para el almuerzo»."}, "channel": {"en": "Maya delivers her invitation in a voice message.", "es": "Maya envía su invitación por mensaje de voz."}, "encoding": {"en": "Mateo turns his idea into a sketch.", "es": "Mateo convierte su idea en un dibujo."}, "decoding": {"en": "Jordan reads the arrow as “turn left.”", "es": "Jordan interpreta la flecha como «gira a la izquierda»."}, "noise": {"en": "The bell covers the last word.", "es": "El timbre tapa la última palabra."}, "feedback": {"en": "A puzzled look makes Imani rephrase her point.", "es": "Una mirada de confusión hace que Imani reformule su idea."}, "worldview": {"en": "A student who bikes to school sees safe routes as a priority.", "es": "Para quien va en bici a la escuela, las rutas seguras son una prioridad."}, "clarification": {"en": "“By the door on our left or yours?”", "es": "«¿Junto a la puerta a nuestra izquierda o a la tuya?»"}, "semantic-noise": {"en": "“Pitch” makes me think of baseball during a lesson about voice.", "es": "En una clase sobre la voz, «tono» me hace pensar en colores."}, "physical-noise": {"en": "A fan drowns out the directions.", "es": "Un ventilador impide oír las instrucciones."}, "physiological-noise": {"en": "A headache makes it hard to focus.", "es": "Un dolor de cabeza dificulta la concentración."}, "psychological-noise": {"en": "I keep worrying about a test while my partner speaks.", "es": "Sigo pensando en el examen mientras habla mi compañero."}, "speech-anxiety": {"en": "My hands shake before I start.", "es": "Me tiemblan las manos antes de empezar."}, "rehearsal": {"en": "I say my opening twice to a friend.", "es": "Practico el inicio dos veces con una amiga."}, "strategy": {"en": "I take a slow breath before my first line.", "es": "Respiro despacio antes de mi primera frase."}, "vocal-delivery": {"en": "I stress “four” so the new meeting time is clear.", "es": "Destaco «cuatro» para aclarar la nueva hora de la reunión."}, "posture": {"en": "I sit upright with relaxed shoulders.", "es": "Me siento con la espalda recta y los hombros relajados."}, "eye-contact": {"en": "I look up from my notes to connect with listeners.", "es": "Levanto la mirada de mis notas para conectar con el público."}, "pace": {"en": "I slow down when I give the address.", "es": "Hablo más despacio al dar la dirección."}, "plagiarism": {"en": "I present someone else’s paragraph as my own.", "es": "Presento el párrafo de otra persona como si fuera mío."}, "attribution": {"en": "“The Bike Club reported that number in April.”", "es": "«El Club de Ciclismo publicó esa cifra en abril»."}, "disclosure": {"en": "“I used a spelling tool to check my outline.”", "es": "«Usé un corrector ortográfico para revisar mi esquema»."}, "keyword": {"en": "“Lunch” reminds me to tell the cafeteria story.", "es": "«Almuerzo» me recuerda que debo contar la historia de la cafetería."}, "speaking-outline": {"en": "My card says “wait → two lines → one week.”", "es": "Mi tarjeta dice «espera → dos filas → una semana»."}, "extemporaneous": {"en": "I rehearse the plan and explain it from brief notes.", "es": "Ensayo el plan y lo explico con notas breves."}, "topic": {"en": "Lunch lines at our school.", "es": "Las filas del almuerzo en nuestra escuela."}, "general-purpose": {"en": "I want to persuade.", "es": "Quiero persuadir."}, "specific-purpose": {"en": "I want the principal to try two lines for a week.", "es": "Quiero que la dirección pruebe dos filas durante una semana."}, "central-idea": {"en": "Two lunch lines could shorten the wait.", "es": "Dos filas podrían reducir la espera."}, "preview": {"en": "“First the wait, then our plan, then how we’ll test it.”", "es": "«Primero la espera, luego el plan y después cómo lo probaremos»."}, "main-point": {"en": "Students lose time to eat while they wait.", "es": "Al esperar, los estudiantes pierden tiempo para comer."}, "transition": {"en": "“Now that we know the problem, let’s look at a solution.”", "es": "«Ahora que conocemos el problema, veamos una solución»."}, "signpost": {"en": "“My second reason is…”", "es": "«Mi segunda razón es…»"}, "preparation-outline": {"en": "My planning document includes full claims, evidence and sources.", "es": "Mi esquema de preparación incluye argumentos completos, pruebas y fuentes."}};
      (L.vocabulary||[]).forEach(function(v){if(!v.example&&examples[v.id])v.displayExample=examples[v.id]});
      var speech={"u1-speaking-way":["I can mark my opening, rehearse it twice and coach a partner.","Puedo marcar mi inicio, ensayarlo dos veces y ayudar a mi pareja."],"u1-delivery-fundamentals": ["I can say the same reminder two ways and ask a partner which version made the time clearer.", "Puedo decir el mismo recordatorio de dos maneras y preguntar a mi compañero en cuál se entendió mejor la hora."], "u1-ethical-communication": ["I can explain an idea in my own words and give credit aloud for a borrowed fact.","Puedo explicar una idea con mis palabras y citar en voz alta la fuente de un dato ajeno."], "u1-keyword-rehearsal": ["I can give a short pitch from keywords and ask a listener to repeat my main idea.", "Puedo presentar una propuesta con palabras clave y pedir a quien me escucha que repita mi idea principal."]};
      if(speech[L.id])L.objectives.lang={en:speech[L.id][0],es:speech[L.id][1]};
      if(voiceNumber(L.id))L.title=voiceTitles[L.id];
      if(voiceNumber(L.id)===21){L.minutes={hs:23,col:23};L.objectives.learn={en:"I can use a listener’s words to explain what they know, care about or need.",es:"Puedo usar lo que dice una persona para explicar qué sabe, qué le interesa o qué necesita."};L.objectives.lang={en:"I can give two people the same invitation in different ways and explain one change I made.",es:"Puedo hacer la misma invitación de dos maneras y explicar un cambio que hice."};L.summary={en:"I can adapt an invitation using what each listener tells me.",es:"Puedo adaptar una invitación según lo que me diga cada persona."};L.essentialQuestion={en:"How does knowing your audience change what you say?",es:"¿Cómo cambia lo que dices cuando conoces a tu público?"}}
      if(voiceNumber(L.id)===27){L.minutes={hs:25,col:25};L.summary={en:"I can build an APA 7 reference and check it against the source.",es:"Puedo elaborar una referencia APA 7 y compararla con la fuente."};L.objectives.learn=L.summary;L.objectives.lang={en:"I can explain what one part of a reference tells a reader and how I checked it.",es:"Puedo explicar qué le dice al lector una parte de la referencia y cómo la verifiqué."}}
      if(voiceNumber(L.id)===28){L.minutes={hs:20,col:20};L.summary={en:"I can explain how four clues help a listener judge a fact.",es:"Puedo explicar cómo cuatro pistas ayudan a quien escucha a evaluar un dato."};L.objectives.learn=L.summary;L.objectives.lang={en:"I can introduce a source aloud: who it is, why they know, where it appeared and when.",es:"Puedo presentar una fuente en voz alta: quién es, por qué lo sabe, dónde apareció y cuándo."}}
      if(voiceNumber(L.id)===10){L.summary={"en":"I can turn my speech into brief cues that help me remember each idea.","es":"Puedo convertir mi discurso en pistas breves que me ayuden a recordar cada idea."};L.objectives.lang={"en":"I can rehearse with one card, change one cue and explain what improved.","es":"Puedo ensayar con una sola tarjeta, cambiar una pista y explicar qué mejoró."};L.minutes={hs:32,col:32};L.essentialQuestion={"en":"How can a few words help me give a whole speech?","es":"¿Cómo pueden unas pocas palabras ayudarme a dar un discurso completo?"}}
      // Dec 21 fix 1 (Scout for Steven): the seven-step 1.2 shows its own summary (its learning objective) wherever Today lists it, not the old lesson's
      if(voiceNumber(L.id)===9)L.summary={"en":"I can explain how my choice of words, sources and AI help affects trust.","es":"Puedo explicar cómo influyen mis palabras, mis fuentes y el uso de la IA en la confianza del público."};
      if(voiceNumber(L.id)===8)L.summary={en:'I can use PVLEGS to mark my opening, rehearse it twice and coach a partner.',es:'Puedo usar PVLEGS para marcar mi inicio, ensayarlo dos veces y ayudar a mi pareja.'};
      if(voiceNumber(L.id)===7)L.summary={en:'I can deliver one line two ways and check what stood out.',es:'Puedo decir una frase de dos maneras y comprobar qué se destacó.'};
      if(voiceNumber(L.id)===6)L.summary={en:'I can check a worried thought and rehearse my opening with a realistic plan.',es:'Puedo cuestionar una preocupación y ensayar mi inicio con un plan realista.'};
      if(voiceNumber(L.id)===5)L.summary={en:'I can use feedback to clarify my story and check the outcome.',es:'Puedo usar la retroalimentación para aclarar mi historia y comprobar el resultado.'};
      if(voiceNumber(L.id)===4){L.summary={en:'I can explain how speakers and listeners create meaning together.',es:'Puedo explicar cómo colaboran quienes hablan y quienes escuchan para construir el significado.'};}
      if(voiceNumber(L.id)===2)L.summary={en:"I can explain how a nonverbal clue can change what the same words seem to mean.",es:"Puedo explicar cómo una pista no verbal puede cambiar el significado que les damos a las mismas palabras."};
      // Dec 21 fix 2 (corrected 12:47 by Scout for Steven): 1.3 is the approved eight-step "My virtual locker" lesson; one title wherever it is listed, matching My Modules and the lesson's own first step
      if(L.id==="u1-symbols-and-meaning")L.title={en:"My virtual locker",es:"Mi casillero virtual"};
    }
    var voiceTitles={"u1-keyword-rehearsal":{"en":"Say It, Don’t Read It","es":"Dilo sin leerlo"},"u2-audience-analysis":{en:"Who’s in the Room?",es:"¿Quién te escucha?"},"u2-apa-references":{en:"Building APA 7 References",es:"Elaboración de referencias APA 7"},"u2-oral-citations":{en:"Citing Sources Out Loud",es:"Citas orales de fuentes"},"u1-ethical-communication":{"en":"What makes someone a trustworthy speaker?","es":"¿Qué hace que confiemos en quien habla?"},"u1-speaking-way":{en:"PVLEGS: The Bulldog Speaking Way",es:"PVLEGS: La manera Bulldog de hablar"},"u1-delivery-fundamentals":{en:"Same Words, Different Meanings",es:"Mismas palabras, distintos significados"},"u1-speech-anxiety":{en:"What If I Get Nervous?",es:"¿Y si siento nervios?"},"u1-communication-barriers":{en:"Did My Message Get Through?",es:"¿Se entendió mi mensaje?"},"u1-transactional-communication":{en:"Are You Listening?",es:"¿Me estás escuchando?"},"u1-classroom-orientation": {"en": "Finding Your Voice", "es": "Encuentra tu voz"}, "u1-respectful-audience": {"en": "Same Words, Different Meanings", "es": "Mismas palabras, distintos significados"}};
    function comicLink19(id,es){if(id!=='u1-communication-barriers'||!root.SLBuild?.preview||GL?.F?.path==='col')return '';
      const q=new URLSearchParams(root.location.search);q.set('lang',es?'es':'en');q.set('dark',root.document.documentElement.dataset.theme==='dark'?'1':'0');
      return '<li><a class="cm-maplink mw-link" href="communication-comics.html?'+view.esc(q.toString())+'">'+(es?'Cómics de comunicación':'Communication Comics')+'</a></li>'}
    function voiceNumber(id) {
      if(!root.SLBuild||!root.SLBuild.preview||!voiceTitles[id])return 0;
      if(id==='u1-classroom-orientation'&&new URLSearchParams(root.location.search).get('essentials')==='1')return 0;
      return id==='u1-keyword-rehearsal'?10:id==='u2-audience-analysis'?21:id==='u2-apa-references'?27:id==='u2-oral-citations'?28:id==='u1-ethical-communication'?9:id==='u1-speaking-way'?8:id==='u1-delivery-fundamentals'?7:id==='u1-speech-anxiety'?6:id==='u1-communication-barriers'?5:id==='u1-transactional-communication'?4:id==='u1-classroom-orientation'?1:2
    }
    /** Dec 21 fix 3: where the earlier 1.2 cards still show (print, college path), they are an ungraded archive: no code to submit. */
    function archive12(lang){var es=lang==="es",q=new URLSearchParams(root.location.search);q.delete("essentials");q.set("lang",es?"es":"en");
      return '<div class="cc-draftend" data-cc-archive><p><strong>'+(es?"Archivo · práctica sin calificación":"Archive · ungraded practice")+"</strong></p><p>"+(es?"Esta es la versión anterior de la lección 1.2. No da un código de Canvas. Para la tarea 1.2 de Canvas, usa la lección de siete pasos.":"This is the earlier version of Lesson 1.2. It gives no Canvas code. For Canvas Assignment 1.2, use the seven-step lesson.")+'</p><p><a class="btn primary" href="lesson12.html?'+q.toString()+'">'+(es?"Abrir la lección 1.2 de siete pasos":"Open the seven-step Lesson 1.2")+" →</a></p></div>"}
    function legacyDone(L,pth){try{var C=CC();if(!C||!L)return false;var ids=ccIdsLegacy(L,cardsFor(L,pth));if(!ids.length)return false;var S=C.summary(L.id,ids);return S.answered>=S.n||!!(C.honored&&C.scoredOnly&&C.scoredOnly(L.id)&&C.honored(L.id,ids))}catch(e){return false}}
    function voiceStatus(id){try{if((id==='u1-transactional-communication'||id==='u1-communication-barriers'||id==='u1-speech-anxiety'||id==='u1-delivery-fundamentals'||id==='u1-speaking-way'||id==='u1-ethical-communication'||id==='u1-keyword-rehearsal'||id==='u2-audience-analysis'||id==='u2-apa-references'||id==='u2-oral-citations')&&root.SL79?.earned(id)){let state=JSON.parse(root.localStorage.getItem('voice-v2:'+id)||'{}');return Object.assign({},state,{done:true})}return JSON.parse(root.localStorage.getItem('voice-v2:'+id)||'{}')||{}}catch(e){return {}}}
    function lockerScreen79(s){return root.SL79&&s?.screen==='concept'&&s.place?.kind==='initial'&&GL.F.path!=='col'&&s.place.lesson==='u1-symbols-and-meaning'}
    function voiceScreen(s){return s&&s.screen==='concept'&&s.place&&s.place.kind==='initial'&&GL.F.path!=='col'&&voiceNumber(s.place.lesson)}
    function voiceFrame(el,L,o,num){
      var existing=el.querySelector('#voiceLesson');
      if(existing&&existing.lang===o.lang&&existing.dataset.lid===L.id)return;
      var f=root.document.createElement('iframe'),q=new URLSearchParams(root.location.search);
      q.delete('essentials');q.set('lang',o.lang);q.set('dark',root.localStorage.getItem('speakup-theme')==='dark'?'1':'0');
      f.id='voiceLesson';f.lang=o.lang;f.dataset.lid=L.id;f.title=voiceTitles[L.id][o.lang]||voiceTitles[L.id].en;
      f.style.cssText='width:100%;border:0;display:block;height:760px';
      f.src=(num===10?'lesson110.html':num===21?'lesson21.html':num===27?'lesson27.html':num===28?'lesson28.html':num===9?'lesson19.html':num===8?'lesson18.html':num===7?'lesson17.html':num===6?'lesson16.html':num===5?'lesson15.html':num===4?'lesson14.html':num===1?'finding-your-voice.html':'lesson12.html')+'?'+q.toString();
      var links=root.document.createElement('div');links.style.padding='8px 0';
      var guide=root.document.createElement('a');guide.href='#/concept/u1-classroom-orientation/guide';guide.textContent=Lx('Course Essentials · Classroom guide','Información del curso · Guía de clase');links.appendChild(guide);
      var readiness=root.document.createElement('a');var q2=new URLSearchParams(location.search);q2.set('essentials','1');readiness.href='?'+q2.toString()+'#/concept/u1-classroom-orientation';readiness.textContent=Lx('Classroom readiness','Preparación para la clase');links.appendChild(root.document.createTextNode(' · '));links.appendChild(readiness);
      if(num===4||num===5||num===6||num===7||num===8||num===9||num===21||num===27||num===28)el.replaceChildren(f);else el.replaceChildren(f,links)
    }
    root.addEventListener('message',function(e){
      var f=root.document.getElementById('voiceLesson'),d=e.data;
      if(!f||e.origin!==root.location.origin||e.source!==f.contentWindow||!d||d.wyVoice!==voiceNumber(f.dataset.lid)||!Number.isFinite(d.height))return;
      f.style.height=Math.max(360,Math.min(10000,d.height))+'px';
      if(d.top&&f.getBoundingClientRect().top<0)f.scrollIntoView({block:'start'});
      var id=f.dataset.lid,done=d.done===true&&Array.isArray(d.score)&&d.score.length===2&&d.score.every(function(a){return Array.isArray(a)&&typeof a[0]==='boolean'&&typeof a[1]==='boolean'});
      if((id==='u1-transactional-communication'||id==='u1-communication-barriers'||id==='u1-speech-anxiety'||id==='u1-delivery-fundamentals'||id==='u1-speaking-way'||id==='u1-ethical-communication'||id==='u1-keyword-rehearsal'||id==='u2-audience-analysis'||id==='u2-apa-references'||id==='u2-oral-citations')&&!done&&voiceStatus(id).done)done=true;
      var record={done:done,step:d.step,viewed:true,finished:done,score:done?d.score:null};
      try{root.localStorage.setItem('voice-v2:'+id,JSON.stringify(record))}catch(ignore){}
      var next=root.document.querySelector('.cm-nav .cm-next'),hint=root.document.getElementById('cm-hint');
      if(next&&f.closest('.cm-main')){next.disabled=!done;if(hint)hint.textContent=done?'':Lx('Finish the lesson above to continue.','Termina la lección de arriba para continuar.')}
    });
    function orientOf(id) {
      if(root.SLBuild&&root.SLBuild.preview&&/^u1-/.test(id))return null;
      var O = root.SLOrient; if (!O || !O.required || !O.required() || !studentRules() || !/^u\d-/.test(id || "") || id === O.LESSON) return null;
      return O.complete() ? null : { orient: true, prev: O.LESSON };
    }
    function orientLoaded() { return root.SLOrient && root.SLOrient.loaded ? root.SLOrient.loaded() : Promise.resolve(); }
    function orientHtml(L) {
      var es = lng() === "es", O = root.SLOrient;
      return '<section class="lr-lock or-first" aria-labelledby="lr-lock-h" data-lr-orient="' + view.esc(L && L.id || "") + '"><p class="lr-lockicon" aria-hidden="true">🧭</p>' +
        '<h2 class="lr-h2" id="lr-lock-h" tabindex="-1">' + (es ? "Primero, la Orientación de la clase" : "Classroom Orientation comes first") + "</h2>" +
        "<p>" + (es ? "Antes de las lecciones, completa la Orientación de la clase: cómo funciona nuestra clase y las ocho situaciones principales de Preparación para la clase. No es una calificación; puedes intentarlo cuantas veces quieras."
          : "Before the lessons, complete the Classroom Orientation: how our class works and the eight core Classroom Readiness situations. It is not a grade, and you can try as often as you like.") + "</p>" +
        '<p><a class="btn primary" href="?essentials=1#/concept/' + view.esc(O ? O.LESSON : "u1-classroom-orientation") + '">' + (es ? "Ir a la Orientación de la clase" : "Go to the Classroom Orientation") + " →</a></p>" +
        (O && O.excuseHtml ? O.excuseHtml(es) : "") + "</section>";
    }
    api.orientOf = orientOf; api.orientHtml = orientHtml; api.orientLoaded = orientLoaded;
    /** TA6.1: the module of a core lesson id (u3-… → 3), or null for Extended Learning and other files. */
    function moduleOf(id) { var m = /^u(\d)-/.exec(String(id || "")); return m ? +m[1] : null; }
    /** TA6.1 route guard (closes the gap found in TA5-W02): a core lesson of a module that is not open yet shows its
        calendar-derived opening date instead of the lesson. Teacher view, the development preview (unless Master Tester
        "Normal student restrictions" is on) and teacher-opened modules behave as before, through SL2.unitOpen. */
    function moduleClosed(id) {
      var n = moduleOf(id); if (!n || !X || !X.unitOpen || X.unitOpen(n)) return null;
      var u = X.unitById ? X.unitById(n) : null, info = u && X.unitInfo ? X.unitInfo(u) : null;
      return { unit: n, at: info && info.at ? info.at : null };
    }
    api.moduleOf = moduleOf; api.moduleClosed = moduleClosed;
    /** TA6.2 dashboard: the saved place (screen id) of a class meeting on this device, or null. Reads only. */
    api.dayPlace = function (day) { try { var P = loadP(), d = P && P.days && P.days[day]; return d && d.stage || null; } catch (e) { return null; } };
    function closedHtml(mc) {
      var es = lng() === "es", d = mc.at && X && X.fmtAt ? X.fmtAt(mc.at) : null;
      return '<div class="sl2-card lr-msg lr-closed" data-lr-closed="' + mc.unit + '"><h1 class="sl2-h1" tabindex="-1">' + (es ? "Módulo " : "Module ") + mc.unit + (d ? (es ? " · Se abre el " + view.esc(d) : " · Opens " + view.esc(d)) : (es ? " · Todavía no está abierto" : " · Not open yet")) + "</h1><p>" +
        (es ? "Esta lección se abrirá con su módulo. Los módulos que ya están abiertos siguen disponibles para aprender y repasar." : "This lesson opens with its module. Modules that are already open stay available for learning and review.") +
        '</p><p><a class="btn primary" href="#/today">' + (es ? "Ir al aprendizaje de hoy" : "Go to Today's Learning") + "</a></p></div>";
    }
    api.closedHtml = closedHtml;
    var SKREADY = false, SKWAIT = false;
    function lockHtml(L, lk, path, goIndex) {
      var es = lng() === "es", T2 = function (v) { return view.esc(isObj(v) ? (es ? v.es || v.en : v.en) : v || ""); };
      var P = LCACHE[lk.prev], pt = P ? T2(P.title) : view.esc(lk.prev), lt = T2(L.title);
      var go = goIndex >= 0 ? '<button type="button" class="btn primary" data-cm-goend="' + goIndex + '">' + (es ? "Ir al Desafío SkillScore" : "Go to the SkillScore Challenge") + "</button>"
        : '<a class="btn primary" href="#/concept/' + view.esc(lk.prev) + '/challenge">' + (es ? "Ir al Desafío SkillScore" : "Go to the SkillScore Challenge") + "</a>";
      return '<section class="lr-lock" aria-labelledby="lr-lock-h" data-lr-locked="' + view.esc(L.id) + '"><p class="lr-lockicon" aria-hidden="true">🔒</p>' +
        '<h2 class="lr-h2" id="lr-lock-h" tabindex="-1">' + (es ? "Esta lección se desbloquea con SkillScore 80" : "This lesson unlocks at SkillScore 80") + "</h2>" +
        "<p>" + (es ? "Llega a SkillScore 80 en «" + pt + "» para abrir «" + lt + "». Tu SkillScore más alto allí hasta ahora: " + lk.best + "."
          : "Reach a SkillScore of 80 in “" + pt + "” to open “" + lt + ".” Your highest SkillScore there so far: " + lk.best + ".") + "</p>" +
        "<p>" + (es ? "Tu práctica, tu puntaje y tu lugar guardado se conservan. Las lecciones que ya completaste siempre quedan abiertas para repasar. La práctica no es una calificación de Canvas."
          : "Your practice, your score and your saved place are kept. Lessons you have completed always stay open for review. Practice is not a Canvas grade.") + "</p>" +
        // Morning review (Nov 29): when the previous lesson's Challenge failed to load, say so and offer Try again; never a
        // silent pass. The teacher's authorization below stays the explicit exception.
        (lk.error ? '<p class="lr-lockerr" role="alert">' + (es ? "No se pudo cargar el Desafío SkillScore de esa lección. Es un problema de conexión; tu trabajo se guarda."
          : "The SkillScore Challenge for that lesson didn't load. It's a connection problem; your work is saved.") + ' <button type="button" class="btn" data-sk-retry="' + view.esc(lk.prev) + '">' + (es ? "Intentar de nuevo" : "Try again") + "</button></p>" : "") +
        '<p class="sl2-btns">' + go + "</p>" + (root.SLSkill && root.SLSkill.overrideHtml ? root.SLSkill.overrideHtml(lk.prev, path, lng()) : "") + "</section>";
    }
    api.lockHtml = lockHtml;
    /* Finding 011 outside the class meeting: the same goal checks (the lesson's planned day), the same rule and record. */
    var RGC = {};
    function goalGateOf(L, r, o) {
      if (ctx().teacher || testerFree() || !/^u1-/.test(L.id || "")) return null; // Module 1 only for now, as in the class meeting (TA1-12: Master Tester Mode skips it, recording nothing)
      var pid = placementOf(L, r), key = String(pid).split("@")[1] || ""; if (!/^w\d\dd[1-5]$/.test(key)) return null;
      var D = root.SL_DATA || {}, own = lessonChecksFor(key, L, api.objchecks, o.path, ctx());
      var checks = own.length ? own : objectiveChecksFor([key], api.objchecks, D.lessons && D.lessons.days, o.path, ctx());
      if (!checks.length) return null;
      var gid = key + (own.length ? "." + L.id : "") + (o.path === "col" ? ":col" : ""), P = loadP(); if (P.goals && P.goals[gid]) return null;
      return { key: key, gid: gid, checks: checks, own: own.length > 0 };
    }
    function routeGoalHtml(L, g, o) {
      var es = lng() === "es", D = root.SL_DATA || {}, d = ((D.lessons && D.lessons.days) || {})[g.key] || {}, pick2 = function (v) { return isObj(v) ? (es ? v.es || v.en : v.en) : v || ""; };
      if (g.own && L.objectives) d = { learn: L.objectives.learn, lang: L.objectives.lang, col: L.objectives.college };
      var col = o.path === "col" && d.col, learn = pick2(col ? d.col : d.learn), lang = pick2(d.lang), st = RGC[g.gid] || (RGC[g.gid] = {});
      if(L.objectives && !g.checks.some(function(c){return c.aligns==="lang"})) lang=pick2(L.objectives.lang)||lang;
      var paired = !!(root.SLBuild && root.SLBuild.preview && o.path!=="col" && learn && lang && /^u1-(transactional-communication|communication-barriers|delivery-fundamentals|speech-anxiety|speaking-way|ethical-communication|keyword-rehearsal)$/.test(L.id));
      var scene = ((L.cards||[])[0]||{}).image, opening = "";
      if(paired){
        if(L.id==="u1-transactional-communication") opening='<img class="m1-goalphoto" src="media/art/m1/why-mateo-960.webp" alt="'+(es?'Mateo sostiene una tarjeta frente a sus compañeros.':'Mateo holds a note card as his classmates listen.')+'">';
        else if(scene && scene.present && typeof scene.src==="string" && /\.webp$/.test(scene.src)) opening='<img class="m1-goalphoto" src="'+view.esc(scene.src)+'" alt="'+view.esc(pick2(scene.alt))+'">';
        else opening='<img class="m1-goalphoto" src="media/art/m1/maya-presents-960.webp" alt="'+(es?'Maya presenta ante sus compañeros.':'Maya presents to her classmates.')+'">';
      }
      var pair=paired?'<div class="m1-gatepair"><section><h2>'+(es?'Objetivo de aprendizaje':'Learning objective')+'</h2><p>'+view.esc(learn)+'</p></section><section><h2>'+(es?'Objetivo de expresión oral':'Speaking objective')+'</h2><p>'+view.esc(lang)+'</p></section></div>':'';
      return '<section class="lr-goalgate" data-lr-goal="' + view.esc(g.gid) + '" aria-labelledby="lr-goal-h"><p class="app-eyebrow">' + view.esc(pick2(L.title)) + '</p>' +
        '<h1 class="sl2-h1" id="lr-goal-h" tabindex="-1">' + (es ? "Revisa la meta" : "Check the Goal") + "</h1>" +
        opening + (paired ? dialogue77(L.id,es) : '') +
        pair + (paired ? '<p class="cm-note">'+(es?'Elige la respuesta que coincide con la meta. Puedes volver a intentarlo. No se califica.':'Choose the answer that matches the goal. You can try again. This is ungraded.')+'</p>' :
        '<p class="cm-note">' + (es ? "Lee el objetivo y elige la respuesta que coincide con él. Inténtalo las veces que necesites. Nunca se califica." : "Read the objective, then choose the answer that matches it. Try as many times as you need. It is never graded.") + "</p>") +
        g.checks.map(function (c) {
          var k = Object.assign({}, c, { id: c.key + c.id }), dd = d;
          if (c.lesson && LCACHE[c.lesson] && LCACHE[c.lesson].objectives) { var o2 = LCACHE[c.lesson].objectives; dd = { learn: o2.learn, lang: o2.lang, col: o2.college }; }
          var f = c.aligns === "col" && dd.col ? "col" : c.aligns === "lang" && dd.lang ? "lang" : "learn", txt = pick2(dd[f]);
          var lab = f === "lang" ? (es ? "Objetivo de lenguaje" : "Language objective") : f === "col" ? (es ? "Objetivo de aprendizaje (universidad)" : "College learning objective") : (es ? "Objetivo de aprendizaje" : "Learning objective");
          return '<div class="gl-objcheck cm-choices cg-item" data-gl-objcheck="' + view.esc(k.id) + '">' + (txt && !paired ? '<div class="cm-obj"><p class="cm-objk">' + lab + '</p><p class="cm-objt">' + view.esc(txt) + "</p></div>" : "") +
            view.checkInteractive(k, Object.assign({}, o, { gate: true, checks: st, lessonId: null })) + "</div>"; }).join("") + '<div class="lr-goalready"></div></section>';
    }
    function routeGoalCheck(box, id, fs) {
      if (!CUR || !CUR.L || !fs) return;
      var o = opts({ kind: CUR.r.kind }), g = goalGateOf(CUR.L, CUR.r, o); if (!g) { draw(); return; }
      var c0 = g.checks.filter(function (c) { return c.key + c.id === id; })[0]; if (!c0) return;
      var k = Object.assign({}, c0, { id: id }), sel = Array.prototype.map.call(fs.querySelectorAll("input:checked"), function (x) { return x.value; });
      var res = checkResult(k, sel), st = RGC[g.gid] || (RGC[g.gid] = {}); st[id] = { sel: res.selected, result: res };
      var fb = $("lr-fb-" + id); if (fb) fb.innerHTML = view.feedbackHtml(k, Object.assign({}, o, { gate: true }), res);
      if (res.right && g.checks.every(function (c) { var x = st[c.key + c.id]; return x && x.result && x.result.right; })) {
        saveP(onGoal(loadP(), g.gid, "check", todayIso()));
        var es = lng() === "es";
        var rb = box.querySelector(".lr-goalready"); if (rb) rb.innerHTML = ('<div class="cm-ready" role="status"><p class="cm-ready-h"><span aria-hidden="true">✓ </span>' + (es ? "¡Todo listo para aprender!" : "You're ready to learn!") + '</p><p><button type="button" class="btn primary" data-lr-go="0">' + (es ? "Empezar la lección" : "Start the lesson") + " →</button></p></div>") +
          (root.SLDuke ? root.SLDuke.html("goalSuccess", { lang: es ? "es" : "en", context: CUR.L.id, compact: true }) : "");
        var b = box.querySelector(".cm-ready .btn"); if (b) b.focus();
      }
    }
    /** Resolves once the manifest, the objective checks and the narration list are loaded (or found missing). */
    api.ready = Promise.all([
      get("data/learn/index.json", { schema: 1, placements: [] }),
      get("data/learn/objective-checks.json", { schema: 1, days: {} }),
      get("data/narration.json", { schema: 1, items: {} }),
      // Nov 28 (finding 003): scenario questions (draft: teacher view and preview only until approved; never in production).
      get("data/learn/scenarios/u1-meeting1.json", { schema: 1, scenarios: {} })
    ]).then(function (v) { api.manifest = v[0]; api.objchecks = v[1]; api.narration = v[2]; api.scenarios = visible(v[3].status, ctx()) ? v[3].scenarios || {} : {};
      // TA6.2: a scenario may carry its own status (a draft hook in an approved file); it shows only where drafts show.
      Object.keys(api.scenarios).forEach(function (k) { var q = api.scenarios[k]; if (q && q.status && !visible(q.status, ctx())) { api.scenarios = Object.assign({}, api.scenarios); delete api.scenarios[k]; } });
      return api; })
      // TA1-04: module language support (cognates), only the files the manifest lists; drafts stay hidden from students.
      .then(function (a) { var Lm = isObj(a.manifest.language) ? a.manifest.language : {}; a.language = {};
        return Promise.all(Object.keys(Lm).filter(function (k) { return /^\d$/.test(k) && /^data\/learn\/language\/m\d\.json$/.test(Lm[k]); }).map(function (k) {
          return get(Lm[k], null).then(function (d) { if (d && visible(d.status, ctx())) a.language[k] = d; }); })).then(function () { return a; }); })
      // Dec 10 (private follow-up): scene art listed in the manifest (data/learn/art/<lesson>.json). A draft file is drawn only on
      // this computer (local review), never on the preview or the student site, until its status is approved.
      .then(function (a) { var Am = isObj(a.manifest.art) ? a.manifest.art : {}; a.art = {};
        return Promise.all(Object.keys(Am).filter(function (k) { return ID_RE.test(k) && Am[k] === "data/learn/art/" + k + ".json"; }).map(function (k) {
          return get(Am[k], null).then(function (d) { if (d && d.lesson === k && (d.status === "approved" || isLocal())) a.art[k] = d; }); })).then(function () { return a; }); })
      // Finding 031 (Nov 29, candidate): wait for the Theory Library's data too (theory.js loads first), never failing without it.
      .then(function (a) { var t = root.SLTheory && root.SLTheory.ready; return t ? t.then(function () { return a; }, function () { return a; }) : a; });
    /** One concept lesson (cached), or null if it is missing, invalid, or not visible to this viewer. */
    api.lesson = function (id) {
      if (!ID_RE.test(id || "")) return Promise.resolve(null);
      if (!cache[id]) cache[id] = get("data/learn/" + id + ".json", null).then(function (L) {
        enrichOpening(L);
        if (!L) return null;
        var v = validateLesson(L, { file: id });
        if (v.errors.length) { if (ctx().teacher || ctx().preview) console.warn("Concept lesson " + id + " has errors:", v.errors); return null; }
        // Finding 027: a lesson that shows The Bulldog Speaking Way waits for its words (never blocks: ready resolves either way).
        var sw = true; /* RC9: any lesson may carry a Speaking Way aside (poster link or PVLEGS reference), so wait for its words */
        return sw && root.SLSpeakingWay && root.SLSpeakingWay.ready ? root.SLSpeakingWay.ready.then(function () { return L; }) : L;
      });
      return cache[id].then(function (L) { var ok = L && visible(L.status, ctx()) ? L : null; if (ok) LCACHE[id] = ok; return ok; });
    };
    var LCACHE = {}; // L5: lessons this viewer may see, once loaded (for the checklist, Quick Teach and the Lesson Manager)
    /** Everything L2–L5 need for one class meeting, from the existing lesson model (SL2.lessonModel → lesson keys).
        Returns { keys, placements, objchecks, stages } with the visible concept lessons loaded. */
    /** L6.1: the first class (date) in which this group meets each placement, from the schedule engine and the page's
        own planner (week 0 "Getting started" shares w01d1 with week 1). Cached per group and semester start. */
    var FIRST = {};
    function firstMeetings(g) {
      var Xx = root.SL2, S = root.SLSchedule; if (!Xx || !S || !Xx.opts || !Xx.dayParts) return {};
      var o = Xx.opts(g), k = g + "|" + (o && o.start || ""); if (FIRST[k]) return FIRST[k];
      var out = {};
      try { S.meetings(o).forEach(function (m) { if (m.extendOf) return; var dp = Xx.dayParts(null, m.date, g); if (!dp) return;
        placementsFor(dp.keys, api.manifest).forEach(function (p) { if (!out[p.id]) out[p.id] = m.date; }); }); } catch (e) { out = {}; }
      return (FIRST[k] = out);
    }
    api.firstMeetings = firstMeetings;
    /** Finding 025: the first class date (this group's live schedule) whose planned days include a lesson key. */
    api.keyFirstDate = function (key, g) {
      g = g || (root.SL2 && root.SL2.group ? root.SL2.group() : null); var Xx = root.SL2, S = root.SLSchedule; if (!g || !Xx || !S || !Xx.opts || !Xx.dayParts) return null;
      try { var ms = S.meetings(Xx.opts(g)); for (var i = 0; i < ms.length; i++) { if (ms[i].extendOf) continue; var dp = Xx.dayParts(null, ms[i].date, g); if (dp && dp.keys && dp.keys.indexOf(key) >= 0) return ms[i].date; } } catch (e) {}
      return null;
    };
    api.forMeeting = function (day, group) {
      return api.ready.then(function () {
        var SL2 = root.SL2, M = SL2 && SL2.lessonModel ? SL2.lessonModel(day, group) : null;
        if (!M) return null;
        var D = root.SL_DATA || {}, keys = M.keys || [], path = typeof level !== "undefined" && level === "col" && SL2.colUnlocked && SL2.colUnlocked() ? "col" : "hs";
        var pls = placementsFor(keys, api.manifest);
        // C8 (authorized short-week protection): a lesson whose own day folded for this group, offered here as optional.
        var gk = SL2.groupKey ? SL2.groupKey(group) : null;
        if (gk && SL2.keyFolded && !M.extendOf) pls = pls.concat(fallbacksFor(keys, api.manifest, gk, function (k) { return SL2.keyFolded(k, group); }));
        return Promise.all(pls.map(function (p) { return api.lesson(p.lesson); })).then(function (ls) {
          var shown = pls.map(function (p, i) { return ls[i] && placementCards(ls[i], p, path).length ? Object.assign({ lessonData: ls[i] }, p) : null; }).filter(Boolean);
          var oc = objectiveChecksFor(keys, api.objchecks, D.lessons && D.lessons.days, path, ctx());
          // L6.1: a placement this group already met in an earlier class (not an extended lesson's own continuation).
          var first = firstMeetings(group), prog = loadP().placements;
          shown.forEach(function (p) { var f = first[p.id]; if (f && f < day && !M.extendOf) p.repeat = { first: f, finished: !!(prog[p.id] && prog[p.id].finished) }; });
          var st = stages({
            journal: !!M.journal, share: !!(M.journal && M.journal.share), objchecks: oc, speech: !(group === "odd" && M.meeting && M.meeting.unit === 1 && /^2027-01-/.test(day)) && M.agenda.some(function (a) { return a.speech; }),
            concepts: shown.map(function (p) { return { id: p.id, kind: p.kind, title: p.lessonData.title, minutes: placementMinutes(p.lessonData, p, path), repeat: p.repeat || null, fallback: p.fallback || null }; }),
            apply: !!(M.activities.length || shown.some(function (p) { return (p.lessonData.apply || []).length; })), exit: !!M.exit
          });
          return { day: day, group: group, keys: keys, path: path, placements: shown, objchecks: oc, stages: st };
        });
      });
    };

    /* ---------- L2: the renderer in the browser (teacher view and the development preview only) ----------
       Routes: #/concept (lessons and "preview a file"), #/concept/<id>, #/concept/<id>/review, …/print.
       Students never reach a lesson yet (L5 brings lessons into Today's Lesson): the route shows a short notice.
       L3 progress (speakup-learn-v1, per placement; core.onCard/onAnswer): saved in this browser for students and on the
       development preview (whose storage is separate, slpreview:). Teacher view on the student site and lesson files
       opened from this computer keep practice in page memory only, so they never change a student's record.
       Chosen answers live only on the screen (and in CHECKS, page memory) and are never stored. */
    var LOCAL = {}, POS = {}, PREV = {}, CUR = null, FOCUS = false, idxMsg = "", CHECKS = {}, RESUMED = {}, MEMP = null;
    // Dec 13 (Day 1 walkthrough): page memory only. PASS: the saved place when the lesson was opened (cards before it count as
    // already done, so a returning student is never sent back). D1M: which quick activities were tried, never what was chosen
    // beyond redrawing the same screen; nothing here is stored, sent or scored.
    var PASS = {}, D1M = {};
    var AT_CARD = null;   // Learning Studio pilot: reopen at this card id on the next draw (api.redrawAt)
    function d1mem(key) { return D1M[key] || (D1M[key] = { act: {}, sel: {}, flip: {}, cc: {}, ccSel: {} }); }
    /** The first Day 1 teaching card, from the saved place on, whose quick activity has not been tried (null: none). */
    function d1front(cards, key) {
      var M = d1mem(key), L = CUR && CUR.L, g = L && L.id === DAY1.lesson ? DAY1W.gated : lwGated(L, cards, api.scenarios || {});
      for (var k = PASS[key] || 0; k < cards.length; k++) if ((g.indexOf(cards[k].id) >= 0 && !M.act[cards[k].id] && !d1tried(cards[k], key)) || ccPend(cards[k].id, key)) return k;
      return null;
    }
    /* Dec 13 (card checks, js/cardchecks.js; Module 1 pilot): a teaching card's quick check. Its first try is kept (right or
       not, very fast or not; never the choice). A new completion answers it once before Continue; any answer opens it. */
    var CC = function () { return root.SLCardChecks || null; };
    function ccPend(cid, key) { if(root.SL79?.catalog[CUR?.L?.id] && opts().path!=="col")return false; var C = CC(), L = CUR && CUR.L; return !!(C && L && CUR.src === "site" && C.of(L.id, cid) && !d1mem(key).cc[cid] && !C.rec(L.id, cid) && !ccMode(L, cid)); }   // Dec 17: optional checks never hold Continue
    /** Dec 17 (Steven Bennett, approvals 1 and 2): "superseded" = a question from before a "replace" redesign (optional
        practice, never required or recorded); "honored" = a current question for a student whose earlier completion of
        the lesson is honored (optional for them). Records and codes are never changed. */
    function ccMode(L, cid) { if(root.SL79?.catalog[L?.id]&&opts().path!=="col")return "superseded"; var C = CC(); if (!C || !C.superseded || !L) return ""; var w = L.id === DAY1.lesson ? DAY1W.cards[cid] : lwOf(L, { id: cid }), own = (L.cards || []).some(function (c) { return c.id === cid && c.type === "check" && c.check; });
      if (C.superseded(L.id, cid, !!((w && w.act === "choice" && w.best) || own))) return "superseded";
      var only = C.scoredOnly(L.id); if (only && only.indexOf(cid) >= 0 && C.honored(L.id, ccLegacy(L))) return "honored"; return ""; }
    function ccLegacy(L) { if (CCLEG[L.id]) return CCLEG[L.id]; var C = CC(), cards = null; cards = (L.cards || []); return cards.filter(function (c) { var w = L.id === DAY1.lesson ? DAY1W.cards[c.id] : lwOf(L, c); return C.original(L.id, c.id) || (w && w.act === "choice" && w.best) || (c.type === "check" && c.check); }).map(function (c) { return c.id; }); }
    /** The card's own walkthrough activity is still to do (the check stays hidden until it is done). */
    function ccHeld(L, cards, c, key) { var g = L.id === DAY1.lesson ? DAY1W.gated : lwGated(L, cards, api.scenarios || {}); return g.indexOf(c.id) >= 0 && !d1mem(key).act[c.id] && !d1tried(c, key); }
    /** The scored check ids on this path: authored checks, and walkthrough choices that have one right answer. */
    function ccIds(L, cards) {
      if(voiceNumber(L.id))return [];
      return ccIdsLegacy(L, cards);
    }
    /** Dec 21 fix 3: the scored set a lesson had before the voice lessons (used only to keep credit a student already earned). */
    function ccIdsLegacy(L, cards) {
      if(L.id==="u1-symbols-and-meaning" && root.SLBuild && root.SLBuild.preview && CC() && CC().rec(L.id,"locker55a") && CC().rec(L.id,"locker55b")) return ["locker55a","locker55b"]; var C = CC(); if (!C) return []; var only = C.scoredOnly ? C.scoredOnly(L.id) : null; return cards.filter(function (c) { var w = L.id === DAY1.lesson ? DAY1W.cards[c.id] : lwOf(L, c); return (!only || only.indexOf(c.id) >= 0) && (C.of(L.id, c.id) || (w && w.act === "choice" && w.best) || (c.type === "check" && c.check)); }).map(function (c) { return c.id; }); }   // Dec 16: scoredOnly = 1.8 V6 "replace" (Mr. Bennett's choice; off by default)
    /* Dec 16 grading policy: the end screen names the cards whose question is still unanswered, and, where a redesign
       replaced the scored set (card-check data staged.scoring "replace"), the earlier set so a finished earlier code is kept. */
    /** Dec 21 standards (private): a brief completion celebration at any score. It reads the lesson's existing completion
        state only (nothing stored); the confetti runs once per page visit and never under reduced motion (CSS). */
    var WON = {};
    function winHtml(L, o) { var es = o.lang === "es", first = !WON[L.id]; WON[L.id] = 1;
      var bits = ""; for (var k = 0; k < 18; k++) bits += '<i aria-hidden="true" style="left:' + (k % 2 ? 80 + (k % 9) * 2 : 3 + (k % 9) * 2) + "%;--d:" + (k * 137 % 600) + "ms;background:" + ["#ffda65", "#61efcd", "#e4cbff", "#ff918c", "#fff"][k % 5] + '"></i>';
      return '<div class="lr-win' + (first ? " once" : "") + '" role="group" aria-label="' + (es ? "Lección completa" : "Lesson complete") + '">' + bits +
        '<svg aria-hidden="true" width="48" height="48" viewBox="0 0 56 56"><circle cx="28" cy="28" r="27" fill="#ffda65"/><circle cx="28" cy="28" r="22" fill="none" stroke="#c47c15" stroke-width="1.5"/><path d="M15 28l9 9 17-19" fill="none" stroke="#36236b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "<h3>" + (es ? "¡Lección completa!" : "Lesson complete!") + "</h3><p>" + (es ? "Cuenta tu participación, sin importar el puntaje. Tu código de Canvas está abajo." : "Your participation counts at any score. Your Canvas code is below.") + "</p></div>"; }
    function ccOpt(L, cards, lang) {
      var C = CC(), ids = ccIds(L, cards), st = {}; try { st = (JSON.parse(root.localStorage.getItem(C.KEY) || "null") || {}).l || {}; } catch (e) {}
      var mine = st[L.id] || {}, legacy = null;
      if (C.scoredOnly && C.scoredOnly(L.id)) legacy = (pitchPath(L) && cards.length===8 ? L.cards.filter(function(c){return c.path!=="col";}) : cards).filter(function (c) { var w = L.id === DAY1.lesson ? DAY1W.cards[c.id] : lwOf(L, c); return C.original(L.id, c.id) || (w && w.act === "choice" && w.best) || (c.type === "check" && c.check); }).map(function (c) { return c.id; });
      return { legacy: legacy, missing: cards.filter(function (c) { return ids.indexOf(c.id) >= 0 && !mine[c.id]; }).map(function (c) { var h = c.heading || c.title; return h ? (lang === "es" ? (h.es || h.en) : h.en) : c.id; }) };
    }
    var CCLEG = {};  // Dec 17: each lesson's earlier scored set on this path ("replace" redesigns only)
    var CCIDS = {};  // page memory: each lesson's scored check ids on this student's path (set when the lesson draws)
    /** Dec 17: a lesson's scored ids and earlier set without drawing it (the lesson must be loaded: LCACHE). */
    function ccSets(lid) { var L = LCACHE[lid]; if (!L || !CC()) return null; var cards = placementCards(L, { kind: "initial" }, opts().path); return { ids: ccIds(L, cards), legacy: ccOpt(L, cards, lng()).legacy }; }
    /** Dec 17 (Scout's release checks): a lesson's Quick Check status for My Progress and the checklist, from the same
        records as the lesson's end screen. state: "none" (no checks), "todo", "partial", "complete", "honored". */
    api.ccStatus = function (lid) {
      if(root.SL79 && opts().path!=="col"){
        if(root.SL79.catalog[lid])return root.SL79.status(lid);
        const vn=voiceNumber(lid);
        if(vn||lid==="u1-symbols-and-meaning"){
          const state79=vn?voiceStatus(lid):null;
          let raw79={};
          try{raw79=JSON.parse(root.localStorage.getItem(vn===21?'audience21-v1':vn===27?'apa27-v1':vn===28?'oralcite28-v1':vn===9?'ethics19-v1':vn===8?'pvlegs18-v1':vn===7?'delivery17-v1':vn===6?'confidence16-v1':vn===5?'barriers15-v2':vn?(vn===1?'voice11PreviewV4':'wySeven12v1'):'speaking-lab-virtual-locker-1.3-v55')||'{}')||{}}catch{}
          const work=vn>=5?raw79:vn?raw79.S?.[raw79.u]:raw79;
          const answers=vn===21?[work?.first1,work?.first2]:vn?[work?.a,work?.b]:work?.answers||[];
          const count=answers.filter(x=>x!=null).length;
          const ok=vn?state79.done:raw79.finished||CC()?.rec(lid,"locker55a")&&CC()?.rec(lid,"locker55b");
          if(ok||count)return {state:ok?'complete':'partial',answered:ok?2:count,n:2,where:vn===21?'2.1':vn===27?'2.7':vn===28?'2.8':'1.'+(vn||3)};
        }
      }
      var C = CC(), S0 = ccSets(lid); if (!C || !S0 || !S0.ids.length) return { state: "none" };
      var S = C.summary(lid, S0.ids), hon = S.answered < S.n && C.honored(lid, S0.legacy);
      return { state: hon ? "honored" : S.answered >= S.n ? "complete" : S.answered ? "partial" : "todo", n: S.n, answered: S.answered, right: S.right, where: C.assignment(lid, lng()) }; };
    api.ccReady = function (lid) { var C = CC(); return Promise.all([api.lesson(lid), C && C.ready ? C.ready(lid) : null]); };
    api.ccWrap = function (items, lang) { var C = CC(); if (!C || !C.wrapHtml) return ""; return C.wrapHtml(items.map(function (it) { if(voiceNumber(it.lid))return {lid:it.lid,title:voiceTitles[it.lid][lang]||it.title,ids:[],voice:voiceStatus(it.lid),num:voiceNumber(it.lid)}; var S0 = !CCIDS[it.lid] ? ccSets(it.lid) : null; if (S0) { CCIDS[it.lid] = S0.ids; if (S0.legacy) CCLEG[it.lid] = S0.legacy; }   // Dec 17: from the lesson data, not the stored answers
      var ids = CCIDS[it.lid]; if (!ids) { try { var st = JSON.parse(root.localStorage.getItem(C.KEY) || "null"); ids = st && st.l && st.l[it.lid] ? Object.keys(st.l[it.lid]) : []; } catch (e) { ids = []; } } return { lid: it.lid, ids: ids, title: it.title, legacy: CCLEG[it.lid] || null }; }), lang); };
    var CCAT = {};   // page memory: when each card was shown (for the "very fast" flag; never stored)
    function ccFast(cid) { var C = CC(), st = root.document.querySelector('[data-lr-card="' + cid + '"]'); return !!(C && CCAT[cid] && Date.now() - CCAT[cid] < C.fastLimit(CUR.L.id, C.wordsIn(st))); }
    /** A check or scenario question already tried (this page, or a check attempt in the saved record) counts as tried. */
    function d1tried(c, key) {
      var pid = CUR && CUR.pid, st = pid && CHECKS[pid] || {}, sc = api.scenarios && CUR && CUR.L ? api.scenarios[CUR.L.id + ":" + c.id] : null;
      if (c.check && st[c.check.id]) return true;
      if (sc && st[sc.id]) return true;
      if (c.check && CUR && CUR.d1att && CUR.d1att.indexOf(c.check.id) >= 0) return true;
      return false;
    }
    root.addEventListener("message",function(e){
      var frame=root.document.getElementById("locker55");
      if(!frame||e.origin!==root.location.origin||e.source!==frame.contentWindow||!e.data)return;
      if(e.data.lockerTop){frame.scrollIntoView({block:"start"});return}
      if(!e.data.locker55)return;
      frame.style.height=Math.min(6000,Math.max(270,Number(e.data.height)))+"px";
      if(frame.syncLocker)frame.syncLocker(e.data)
    });
    var PKEY = "speakup-learn-v1";
    var X = root.SL2;
    // The page keeps lang and level as top-level script variables (not window properties).
    var lng = function () { return typeof lang !== "undefined" && lang === "es" ? "es" : "en"; };
    var Lx = function (en, es) { return lng() === "es" ? es : en; };
    var allowed = function () { var c = ctx(); return c.teacher || c.preview; };
    var studioMap = function () { var m = {}; ((root.SL_DATA || {}).studios || { experiences: [] }).experiences.forEach(function (s) { m[s.id] = s; }); return m; };
    function vctx() { var D = root.SL_DATA || {}, M = api.manifest || { placements: [] };
      return { labs: D.units && D.units.labNames, studios: studioMap(), file: null, textbooks: D.textbooks,
        assignedChapters: function (id, path) { var out = []; M.placements.forEach(function (p) { if (p.lesson === id && p.kind === "initial" && p.assignedReading !== false) pacingChapters(pacingText(D.pacing, p.key, path)).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); }); return out; } }; }
    /** The assigned reading this view shows: from pacing, only on the lesson's first placement for that day, never on a review
        or a file preview (core.placementAssigned). */
    function assignedFor(L, r, path) {
      if (!CUR || CUR.src === "file" || r.kind === "review" || r.kind === "extended") return [];
      var D = root.SL_DATA || {}, M = api.manifest || { placements: [] };
      var p = M.placements.filter(function (x) { return x.lesson === L.id && x.kind === "initial" && (r.key ? x.key === r.key : true); })[0];
      return placementAssigned(p, M, D.pacing, D.textbooks, path);
    }
    function opts(P) {
      var lv = typeof level !== "undefined" && level === "col" && X && X.colUnlocked && X.colUnlocked() ? "col" : "hs";
      return { lang: lng(), path: PREV.path || lv, support: PREV.support || (X && X.supportLevel ? X.supportLevel() : "supported"), teacher: notesOn(),
        placement: P || { kind: "initial" }, labs: vctx().labs, studios: studioMap(), adHref: root.SLBuild && root.SLBuild.preview ? root.SLBuild.adHref : null,
        lessonId: CUR && CUR.L && CUR.L.id, narr: narrHook, scenarios: api.scenarios || {}, language: api.language || {}, art: api.art || {}, checkScheme: core.checkScheme({ narration: api.narration }) };
    }
    var $ = function (id) { return root.document.getElementById(id); };
    function parseArgs(a) {
      a = a || [];
      if (!a.length) return { page: "index" };
      var m = String(a[0]).match(/^(.+)@(w\d\dd[1-5])$/);
      // C8: an Extended Learning lesson has one fixed placement, <id>@extended (never a planned day).
      // C12 Phase C: ".../card/cNN" opens that card (the Unit Review's study plan links to the card to revisit).
      var ci = a.indexOf("card"), card = ci >= 0 && /^c\d{2}$/.test(String(a[ci + 1])) ? a[ci + 1] : null;
      if (a.indexOf("challenge") > 0) card = "__end"; // Finding 010: …/challenge opens the lesson wrap-up (the SkillScore Challenge)
      if ((a.length === 2 || a.length === 3) && a[1] === "guide") return { page: "guide", id: a[0], key: null, kind: "initial", card: null, open: a.length === 3 && /^(c\d{2}|deadline)$/.test(String(a[2])) ? a[2] : null };   // Dec 12: Day 1's Classroom Guide (Dec 13: …/guide/cNN opens that topic)
      return { page: a[a.length - 1] === "print" ? "print" : "lesson", id: m ? m[1] : a[0], key: m ? m[2] : null, kind: EXT_ID_RE.test(String(a[0])) ? "extended" : a[1] === "review" ? "review" : "initial", card: card };
    }
    /* ---------- L3: where practice is kept ---------- */
    function storeMode() { if (CUR && CUR.src === "file") return "memory"; var c = ctx(); if (c.preview) return "local"; if (c.teacher) return "memory"; return "local"; }
    function loadP() {
      if (storeMode() === "memory") return MEMP || (MEMP = emptyProgress());
      var raw = null; try { raw = root.localStorage.getItem(PKEY); } catch (e) {}
      return readProgress(raw);
    }
    function saveP(P) {
      if (storeMode() === "memory") { MEMP = P; return; }
      try { root.localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) {}
    }
    /** The placement this view records to: the route's explicit lesson@key, else the manifest's placement of that kind.
        A lesson file from this computer, or a lesson not placed on any day, records to <id>@preview (page memory). */
    /** Unreviewed recordings play only on a local copy (this computer), never on a published site. */
    /** The development preview (its address + data/preview.json, js/build.js); never the student site. */
    function isPreviewBuild() { try { return !!(root.SLBuild && root.SLBuild.preview); } catch (e) { return false; } }
    function isLocal() { try { return root.location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname); } catch (e) { return false; } }
    /** L4: the narration control for one id in the current lesson (js/narration.js draws it; audioState decides). */
    function narrHook(id, kind, extra) {
      if (!root.SLNarration || !CUR || !CUR.L) return "";
      var D = root.SL_DATA || {}, lang = lng(), L = CUR.L, c = ctx();
      var data = { lessons: (D.lessons && D.lessons.days) || {}, journals: (D.journals && D.journals.journals) || [], units: (D.units && D.units.units) || [],
        learn: (function () { var m = {}; m[L.id] = L; return m; })(), objchecks: api.objchecks, narration: api.narration, expect: EXPECT,
        skills: (function () { var m = {}, B = root.SLSkill && root.SLSkill.bankNow ? root.SLSkill.bankNow(L.id) : null; if (B) m[L.id] = B; return m; })() };
      var st = audioState(id, lang, data, { local: isLocal(), preview: isPreviewBuild() });
      var card = null, m = id.match(/^concept:[^:]+:(c\d+)$/); if (m) (L.cards || []).forEach(function (x) { if (x.id === m[1]) card = x; });
      if (m && root.SLStudio && root.SLStudio.audioHeld && root.SLStudio.audioHeld(L.id, m[1])) return allowed() && c.teacher ? '<p class="nr nr-note" data-nr-state="held"><span aria-hidden="true">🔈</span> ' + esc(lang === "es" ? "Grabación retenida: no coincide con el resumen escrito aprobado." : "Recording withheld: it doesn't match the approved written recap.") + "</p>" : "";   // Dec 17: approval 4
      // A transcript is offered when the recording's script differs from the text on the card (an override).
      var transcript = !!(card && st.script && norm(st.script) !== norm(cardScript(L, card, lang)));
      // Classroom policy: "Use earbuds with teacher permission." once per lesson, beside the first playable card control.
      var reminder = false;
      if (card && kind === "card" && root.SLNarration.core.mode(st, { kind: "card" }) === "play") {
        var first = null, path = opts({ kind: CUR.r.kind }).path;
        placementCards(L, { kind: CUR.r.kind }, path).some(function (x) {
          var s2 = audioState("concept:" + L.id + ":" + x.id, lang, data, { local: isLocal(), preview: isPreviewBuild() });
          if (root.SLNarration.core.mode(s2, { kind: "card" }) === "play") { first = x.id; return true; } return false; });
        reminder = first === card.id;
      }
      return root.SLNarration.html(st, Object.assign({ lang: lang, kind: kind, teacher: allowed() && c.teacher, transcript: transcript, reminder: reminder }, extra || {}));
    }
    function placementOf(L, r) {
      if (CUR && CUR.src === "file") return L.id + "@preview";
      if (EXT_ID_RE.test(L.id)) return L.id + "@extended"; // C8: never a calendar key, points or obligations
      var M = api.manifest || { placements: [] };
      var p = M.placements.filter(function (x) { return x.lesson === L.id && (r.key ? x.key === r.key : x.kind === r.kind); })[0];
      return p ? L.id + "@" + p.key : L.id + "@preview";
    }
    var todayIso = function () { try { return X && X.today ? X.today() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } };
    /* D-010-1: Teacher-Led Classroom Mode is stored for one date only ({ v, day }) and ends by itself the next day. It never
       writes SkillScore, Check the Goal or badges. Independent learning (lesson routes, other days) keeps every requirement. */
    var CLASS_KEY = "speakup-classmode-v1";
    function classSalt() { var D = root.SL_DATA || {}; return (D.access && D.access.teacher && D.access.teacher.codeHash) || ""; }
    function classModeOn(day) {
      return false;   // Module 1 beta.3: Teacher-Led Classroom Mode is not available in this build
      if (!day || day !== todayIso()) return false;
      try { var r = JSON.parse(root.localStorage.getItem(CLASS_KEY) || "null"); return !!(r && r.day === day); } catch (e) { return false; }
    }
    api.classCode = function (day) { return classCode(day || todayIso(), classSalt()); };
    api.classModeOn = function (day) { return classModeOn(day || todayIso()); };
    api.classModeSet = function (on, day) {
      try { root.localStorage.setItem(CLASS_KEY, JSON.stringify({ v: 1, day: on ? day || todayIso() : null })); } catch (e) {}   // ending the mode writes day: null (learn.js never removes keys)
    };
    /** The saved-position key for the current view: placement and pathway (cards differ by pathway). */
    function posKey() { return placementOf(CUR.L, CUR.r) + "|" + opts({ kind: CUR.r.kind }).path; }
    function checkOf(L, id) { var k = null; (L.cards || []).forEach(function (c) { if (c.check && c.check.id === id) k = c.check; }); return k; }
    function toolbar(r, o) {
      var seg = function (key, val, label) { var on = o[key] === val; return '<button type="button" class="lr-seg' + (on ? " is-on" : "") + '" data-lr-pv="' + key + ":" + val + '" aria-pressed="' + on + '">' + label + "</button>"; };
      return '<div class="lr-tools sl2-noprint" role="group" aria-label="' + Lx("Teacher preview options", "Opciones de vista previa del maestro") + '">' +
        '<p class="lr-tools-note">' + Lx("Teacher preview. Students don't see concept lessons yet.", "Vista previa del profesor. Los estudiantes todavía no ven las lecciones de concepto.") + (CUR && CUR.src === "file" ? " <b>" + Lx("Opened from a file on this computer: not saved and not on the site.", "Abierto desde un archivo de esta computadora: no se guarda ni está en el sitio.") + "</b>" : "") +
          " " + (storeMode() === "memory" ? Lx("Practice here is kept only until you leave this page and never changes a student's record.", "La práctica aquí se conserva solo hasta que salgas de esta página y nunca cambia el registro de un estudiante.") : Lx("Practice is saved on this preview site only, separately from the student site.", "La práctica se guarda solo en este sitio de vista previa, separada del sitio de los estudiantes.")) + "</p>" +
        '<span class="lr-segs" role="group" aria-label="' + Lx("Pathway", "Trayectoria") + '">' + seg("path", "hs", Lx("High school", "Preparatoria")) + seg("path", "col", Lx("College", "Universidad")) + "</span>" +
        '<span class="lr-segs" role="group" aria-label="' + Lx("Language support", "Apoyo de idioma") + '">' + seg("support", "guided", Lx("Guided", "Guiado")) + seg("support", "supported", Lx("Supported", "Con apoyo")) + seg("support", "independent", Lx("Independent", "Independiente")) + "</span>" +
        '<span class="lr-toollinks"><a href="#/concept/' + view.esc(r.id) + (r.kind === "review" ? "/review" : "") + (r.page === "print" ? "" : "/print") + '">' + (r.page === "print" ? Lx("Card view", "Vista de tarjetas") : Lx("Printable version", "Versión para imprimir")) + '</a> · <a href="#/concept">' + Lx("All concept lessons", "Todas las lecciones de concepto") + "</a></span></div>";
    }
    function problems(v) {
      if (!v || (!v.errors.length && !v.warnings.length) || !notesOn()) return "";
      var li = function (a, cls) { return a.map(function (x) { return '<li class="' + cls + '">' + view.esc(x) + "</li>"; }).join(""); };
      return '<details class="lr-valid sl2-noprint"' + (v.errors.length ? " open" : "") + "><summary>" + Lx("Validator", "Validador") + ": " + v.errors.length + " " + Lx("errors", "errores") + ", " + v.warnings.length + " " + Lx("warnings", "advertencias") + "</summary><ul>" + li(v.errors, "is-err") + li(v.warnings, "is-warn") + "</ul></details>";
    }
    function load(id) {
      if (LOCAL[id]) return Promise.resolve({ L: LOCAL[id], src: "file" });
      if (!ID_RE.test(id || "")) return Promise.resolve(null);
      // Finding 027: the concept route also waits for The Bulldog Speaking Way's words when the lesson shows them.
      return get("data/learn/" + id + ".json", null).then(function (L) {
        enrichOpening(L);
        if (!L) return null;
        var sw = true; /* RC9: any lesson may carry a Speaking Way aside (poster link or PVLEGS reference), so wait for its words */
        return sw && root.SLSpeakingWay && root.SLSpeakingWay.ready ? root.SLSpeakingWay.ready.then(function () { return { L: L, src: "site" }; }, function () { return { L: L, src: "site" }; }) : { L: L, src: "site" };
      });
    }
    function draw() {
      var el = $("lr-root"); if (!el || !CUR) return;
      var r = CUR.r, o = opts({ kind: r.kind }), toolbar0 = toolbar;
      // L5: inside Today's Lesson (Guided Learning) there is no teacher toolbar, and students never see validator notes.
      if (CUR.embedded || !notesOn()) toolbar = function () { return ""; };  // TA1-24: no teacher toolbar without teacher notes
      // Nov 28 (display hygiene): inside the class meeting, card ids and teacher notes appear only with the teacher code,
      // never on a student's or a reviewer's preview screen.
      if (CUR.embedded) o.teacher = !!(allowed() && notesOn());
      try { drawInner(el, r, o); } finally { toolbar = toolbar0; }
    }
    function drawInner(el, r, o) {
      if (!CUR.L) { el.innerHTML = '<div class="sl2-card lr-msg"><h1 class="sl2-h1">' + Lx("Lesson not found", "Lección no encontrada") + "</h1><p>" + Lx("There is no concept lesson with that name on the site yet.", "Todavía no hay una lección de concepto con ese nombre en el sitio.") + ' <a href="#/concept">' + Lx("All concept lessons", "Todas las lecciones de concepto") + "</a></p></div>"; return; }
      if (CUR.v.errors.length) { el.innerHTML = toolbar(r, o) + '<div class="sl2-card lr-msg"><h1 class="sl2-h1">' + view.esc(CUR.L.id || r.id) + "</h1><p>" + Lx("This lesson has validation errors, so it isn't shown. Fix them (or report them to the content author) and open it again.", "Esta lección tiene errores de validación, por eso no se muestra. Corrígelos (o infórmalos al autor del contenido) y vuelve a abrirla.") + "</p></div>" + problems(CUR.v); return; }
      // Dec 12: the Classroom Guide is reference material: no gate, lock or Check the Goal stands in front of it, and it records nothing.
      if (r.page === "guide") {
        el.innerHTML = guideCards(CUR.L, o.path).length ? guideHtml(CUR.L, o, GUIDE_FROM, r.open) : '<div class="sl2-card lr-msg"><h1 class="sl2-h1">' + Lx("Lesson not found", "Lección no encontrada") + "</h1></div>";
        var gopen = r.open ? el.querySelector('[data-lr-gcard="' + r.open + '"] summary') : null, gh = gopen || el.querySelector("#lr-guide-h");
        if (gh) { gh.focus(); if (gopen && gopen.scrollIntoView) gopen.scrollIntoView({ block: "start" }); }
        return;
      }
      o.assigned = assignedFor(CUR.L, r, o.path);
      // Finding 010: a lesson whose previous lesson is not complete yet (SkillScore 80 or a teacher's authorization) shows
      // the lock panel instead of its cards or printable version, on every route (bookmarks, links, Full Lesson view).
      // Until every SkillScore bank is known (js/skillscore.js loads last) a Module lesson waits, so a fresh load or a
      // bookmark never shows a locked lesson's cards for a moment. A slow or missing skillscore.js never hangs it (8 s).
      if (!SKREADY && CUR.src === "site" && /^u\d-/.test(CUR.L.id) && !ctx().teacher) {
        el.innerHTML = '<p class="sl2-small">' + Lx("Loading…", "Cargando…") + "</p>";
        if (!SKWAIT) { SKWAIT = true; var done = function () { if (SKREADY) return; SKREADY = true; if (CUR) draw(); };
          var tryReady = function () { if (root.SLSkill && root.SLSkill.ready) root.SLSkill.ready.then(done); else root.setTimeout(tryReady, 100); }; tryReady(); root.setTimeout(done, 8000); }
        return;
      }
      if(CUR.src==='site'&&r.kind==='initial'&&r.page!=='print'&&o.path!=='col'&&voiceNumber(CUR.L.id)){
        voiceFrame(el,CUR.L,o,voiceNumber(CUR.L.id));return;
      }
      var ok0 = CUR.src === "site" && r.kind === "initial" ? orientOf(CUR.L.id) : null;   // TA6.2 (D4)
      if (ok0) { el.innerHTML = toolbar(r, o) + orientHtml(CUR.L); var hh = el.querySelector("#lr-lock-h"); if (hh) hh.focus(); return; }
      var lk = CUR.src === "site" && r.kind === "initial" ? lockOf(CUR.L.id, o.path) : null;
      if (lk) { if (!LCACHE[lk.prev]) api.lesson(lk.prev).then(function () { if (CUR && CUR.L && CUR.L.id === r.id) draw(); }); el.innerHTML = toolbar(r, o) + lockHtml(CUR.L, lk, o.path, -1); return; }
      if(CUR.src==="site" && CUR.L.id==="u1-symbols-and-meaning" && r.kind==="initial" && r.page!=="print" && o.path!=="col" && root.SLBuild && root.SLBuild.preview){
        var lesson55=CUR.L, pid55=placementOf(lesson55,r), frame55=el.querySelector("#locker55");
        if(frame55 && frame55.lang===o.lang)return;
        var query55=new URLSearchParams(location.search); query55.set("lang",o.lang);query55.delete("practice");
        el.innerHTML='<iframe id="locker55" title="'+Lx("1.3 My virtual locker","1.3 Mi casillero virtual")+'" lang="'+o.lang+'" style="display:block;width:100%;height:800px;border:none" src="locker55.html?'+view.esc(query55.toString())+'"></iframe>';
        frame55=el.querySelector("#locker55");
        frame55.syncLocker=function(d){
          var checker=CC(), answers=d.attempts;
          if(!checker || !Array.isArray(answers))return;
          var ids=["locker55a","locker55b"],finished=!!(d.earned79&&answers[0]&&answers[1]);if(!finished)answers=[];
          answers.forEach(function(a,j){if(a&&ids[j]&&!checker.rec(lesson55.id,ids[j]))checker.record(lesson55.id,ids[j],a[0],a[1])});
          if(finished){CCIDS[lesson55.id]=ids;frame55.earned79=true;let b=root.document.querySelector('.cm-main .cm-next');if(b){b.disabled=false;b.removeAttribute('aria-disabled');b.classList.remove('is-locked')}}
          if(finished)try{root.localStorage.setItem("speakup-locker49","earned")}catch(ignore){}
          var cards55=placementCards(lesson55,o.placement,o.path),c=cards55[finished?cards55.length-1:Math.min(d.step,cards55.length-2)];
          if(c)saveP(onCard(loadP(),pid55,lesson55,c.id,cards55,todayIso()));
        };
        return;
      }
      // Finding 011: opened on its own (a link, a bookmark, Continue to Next Lesson), a lesson first asks its Check the Goal.
      var flow79=root.SL79?.catalog[CUR.L.id] && CUR.src==="site" && r.kind==="initial" && o.path!=="col" && !o.teacher;
      var gg = !flow79 && (!CUR.embedded || CUR.standalone) && CUR.src === "site" && r.kind === "initial" ? goalGateOf(CUR.L, r, o) : null;
      if (gg) { el.innerHTML = toolbar(r, o) + routeGoalHtml(CUR.L, gg, o); return; }
      if (r.page === "print") { el.innerHTML = toolbar(r, o) + problems(CUR.v) + view.printable(CUR.L, o); return; }
      var L = CUR.L, pid = placementOf(L, r), cards = placementCards(L, o.placement, o.path), key = posKey(), P = loadP();
      // Learning Studio pilot: switching views (or the studio's order arriving) reopens the same card by id, not by position.
      if (AT_CARD) { var at2 = AT_CARD === "__end" ? cards.length : -1; cards.forEach(function (c, j) { if (c.id === AT_CARD) at2 = j; }); if (at2 >= 0) POS[key] = at2; PASS[key] = null; AT_CARD = null; }
      if (r.card) { var want = r.card === "__end" ? cards.length : -1; cards.forEach(function (c, j) { if (c.id === r.card) want = j; }); if (want >= 0) { POS[key] = want; RESUMED[key] = false; } r.card = null; }
      if (POS[key] == null) {
        // Resume at the saved card when it still exists (a MAJOR revision resets it: core.summary/entry).
        var saved = resumeCard(L, summary(P, pid, L, []).card, cards), at = -1;   // Dec 12: a card moved to the Classroom Guide resumes at the next Day 1 card
        cards.forEach(function (c, j) { if (c.id === saved) at = j; });
        POS[key] = flow79 && root.SL79.read(L.id).atEnd ? cards.length : at > 0 ? at : 0; RESUMED[key] = at > 0;
      }
      var i = Math.min(POS[key], cards.length);
      // Dec 13 (Day 1): a new completion cannot skip a teaching card's quick activity (Continue, the card dots, a link or a
      // bookmark all stop at it). Not for a lesson already finished, a review, or teacher view; Back and revisits stay open.
      CUR.pid = pid; CUR.d1att = ((P.placements[pid] || {}).attempted || []).slice();
      var d1on = !flow79 && (L.id === DAY1.lesson || lwOn(L)) && !o.teacher && o.placement.kind !== "review" && !(P.placements[pid] && P.placements[pid].finished), d1f = null;
      if (d1on) {
        if (PASS[key] == null) { var sv = resumeCard(L, summary(P, pid, L, []).card, cards), sa = 0; cards.forEach(function (c, j) { if (c.id === sv) sa = j; }); PASS[key] = sa; }
        d1f = d1front(cards, key);
        if (d1f != null && i > d1f) { i = POS[key] = d1f; o.d1stopped = true; }
      }
      var M1 = d1mem(key); o.d1sel = M1.sel; o.d1flip = M1.flip; o.d1front = d1on ? d1f : null; o.d1pend = d1on && d1f === i && i < cards.length ? cards[i].id : null; CUR.d1cards = cards;
      if (i < cards.length) {
        var wasDone = !!(P.placements[pid] && P.placements[pid].finished);
        P = onCard(P, pid, L, cards[i].id, cards, todayIso()); saveP(P);
        if (!o.teacher && CUR.src==="site" && o.placement.kind!=="review") {
          try { root.localStorage.setItem("speakup-resume-preview", L.id); } catch(ignore) {}
        }
        // Phase 1 (Dec 10, 2026, approved 22:34): the moment the lesson's cards are first finished, in page memory only, so
        // the wrap-up can say "Lesson complete. Nice work!" once (js/skillscore.js). A refresh, a later visit or a review
        // finds "finished" already saved and never sees it again. Nothing new is stored.
        if (!wasDone && P.placements[pid] && P.placements[pid].finished) root.SLJustFinished = L.id;
      }
      var checkIds = cards.filter(function (c) { return c.check; }).map(function (c) { return c.check.id; });
      var e = P.placements[pid] || { correct: [] }, prior = {}; (e.correct || []).forEach(function (id) { prior[id] = true; });
      o.checks = CHECKS[pid] || (CHECKS[pid] = {}); o.prior = prior; o.resumed = !!RESUMED[key];
      o.record = { summary: summary(P, pid, L, checkIds), history: history(P, L.id, pid), mode: storeMode() };
      o.fmtDate = function (d) { try { return X && X.fmtLong ? X.fmtLong(d) : d; } catch (err) { return d; } };
      CUR.pid = pid; CUR.key = key;
      // C12 Phase B: the completion screen (SkillScore Challenge, badge, what's next) on the end panel of a site lesson.
      var SK = root.SLSkill && root.SLSkill.ui && CUR.src === "site" && i >= cards.length ? root.SLSkill.ui : null;
      o.endExtra = SK ? SK.end(L, { lang: o.lang, path: o.path, teacher: o.teacher, kind: r.kind, cards: cards.map(function (c) { return c.id; }), headings: cards.map(function (c) { return plain(c.heading, o); }) }) : "";
      // Finding 010: after the challenge has started, every card offers the way back to it (the record is untouched).
      o.backToChallenge = !(root.SLBuild && root.SLBuild.preview) && !(CC() && CC().scoredOnly(L.id)) && CUR.src === "site" && i < cards.length && !!(root.SLSkill && root.SLSkill.bankNow && root.SLSkill.bankNow(L.id)) && !!(e && e.finished);
      // C12 Phase E: a slot for the lesson's optional Speaking Lab Conversation (site lessons only; js/conversations.js).
      var CV = root.SLConv && root.SLConv.slot && CUR.src === "site" ? root.SLConv : null;
      o.convo = CV ? CV.slot(L.id) : "";
      o.convoAt = CV && CV.at ? Math.max(0, cards.map(function (c) { return c.id; }).indexOf(CV.at(L.id))) : 0;
      o.recap = CV && CV.recapSlot ? CV.recapSlot(L.id) : "";
      // Finding 019: Learning Support Manager scaffolds (site lessons; nothing when no supports are active).
      var LS = root.SLSupports && CUR.src === "site" ? root.SLSupports : null;
      o.lsBox = LS && i < cards.length ? LS.cardHtml(L.id, cards[i].id) : ""; o.lsEnd = LS && i >= cards.length ? LS.endHtml(L.id) : "";
      var CCx = CC() && CUR.src === "site" ? CC() : null, ccM = d1mem(key);
      o.ccBox = !flow79 && CCx && i < cards.length && ccMode(L,cards[i].id)!=="superseded" ? CCx.html(L.id, cards[i].id, o.lang, d1on && ccHeld(L, cards, cards[i], key), ccM.ccSel[cards[i].id], ccMode(L, cards[i].id)) : "";
      if (CCx) { CCIDS[L.id] = ccIds(L, cards); var lg0 = ccOpt(L, cards, o.lang).legacy; if (lg0) CCLEG[L.id] = lg0; }   // Dec 14: remembered so the class wrap-up can list this lesson's code
      o.ccEnd = !flow79 && CCx && i >= cards.length && !o.teacher ? (voiceNumber(L.id) === 2 ? archive12(o.lang) : CCx.endHtml(L.id, ccIds(L, cards), o.lang, ccOpt(L, cards, o.lang))) : "";
      if (o.ccEnd && /^u1-/.test(L.id)) { var stC = api.ccStatus(L.id).state; if (stC === "complete" || stC === "honored") o.ccEnd = winHtml(L, o) + o.ccEnd; }
      if (i < cards.length && CUR.ccShown !== key + ":" + cards[i].id) { CUR.ccShown = key + ":" + cards[i].id; CCAT[cards[i].id] = Date.now(); }
      el.innerHTML = toolbar(r, o) + problems(CUR.v) + view.guided(L, o, i);
      if (CUR.embedded && api.cmSyncHead && !flow79) api.cmSyncHead();
      if (LS && i < cards.length) LS.chunk(el);
      if (CV && (i === (o.convoAt || 0) || i >= cards.length)) CV.fill(el, { lang: o.lang, teacher: o.teacher, instructor: !!ctx().teacher, support: o.support, local: isLocal(), cards: L.cards.map(function (c) { return { id: c.id, heading: c.heading }; }) });
      if (flow79) {
        root.SL79.render(el,L,o,i,cards,function(){
          saveP(onCard(loadP(),pid,L,cards[cards.length-1].id,cards,todayIso()));
          root.SLJustFinished=L.id;root.document.dispatchEvent(new root.CustomEvent("sl-check-recorded",{detail:L.id}));
        });
      }
      if (SK) SK.after();
      if(root.SLBuild?.preview && cards[i]?.type==='practice' && !el.querySelector('.score18')){
        var target18=el.querySelector('.lr-stage article')||el.querySelector('article');
        if(target18){
          var panel18=root.document.createElement('details'),label18=root.document.createElement('summary');
          panel18.className='score18';panel18.style.margin='1rem 0';
          label18.textContent=o.lang==='es'?'Partitura del discurso · Marcar y ensayar mis palabras (opcional)':'Speech score · Mark and rehearse my words (optional)';
          label18.style.cursor='pointer';panel18.appendChild(label18);target18.appendChild(panel18);
          panel18.ontoggle=function(){
            if(!panel18.open||panel18.querySelector('iframe'))return;
            var frame=root.document.createElement('iframe');
            frame.title=label18.textContent;frame.style.cssText='display:block;width:100%;height:min(75vh,740px);border:0';
            frame.src='lesson18.html?'+new URLSearchParams({rehearse:L.id,lang:o.lang,dark:root.document.documentElement.dataset.theme==='dark'?'1':'0'});
            panel18.appendChild(frame);
          };
        }
      }
      if (root.SLNarration && root.SLNarration.sync) root.SLNarration.sync(); // keeps playing only if the same item is still shown
      if (CUR.embedded && api.cmGateSync) root.setTimeout(api.cmGateSync, 0);
      if (o.d1stopped) { var lv0 = $("lr-live"); if (lv0) root.setTimeout(function () { lv0.textContent = d1s("gateHint", o); }, 60); }
      if (FOCUS) { FOCUS = false; var hh = $("lr-h"); if (hh) { hh.focus({ preventScroll: true }); var top = hh.getBoundingClientRect().top; if (top < 70 || top > root.innerHeight - 80) hh.scrollIntoView({ block: "start" }); }
        var live = $("lr-live"), cnt = $("lr-count"); if (live && cnt && hh) {
          var step79=el.querySelector(".step79");
          live.textContent=(step79?step79.textContent:cnt.textContent)+": "+(hh.title||hh.textContent);
        } }
      if (typeof root.applyLang === "function") { /* the lesson area is data-notr: the page dictionary never rewrites it */ }
    }
    function indexHtml() {
      var M = api.manifest || { placements: [] };
      var rows = M.placements.map(function (p) {
        var have = LOCAL[p.lesson] ? Lx("opened from a file", "abierto desde un archivo") : p.awaiting ? Lx("awaiting content", "esperando contenido") : Lx("on the site", "en el sitio");
        var link = LOCAL[p.lesson] || !p.awaiting ? '<a href="#/concept/' + view.esc(p.lesson) + (p.kind === "review" ? "/review" : "") + '">' + Lx("Open", "Abrir") + "</a>" : "—";
        return "<tr><td><code>" + view.esc(p.lesson) + "</code></td><td>" + view.esc(p.key) + "</td><td>" + (p.kind === "review" ? Lx("review", "repaso") : Lx("first lesson", "primera lección")) + "</td><td>" + have + "</td><td>" + link + "</td></tr>"; }).join("");
      var local = Object.keys(LOCAL).filter(function (id) { return !M.placements.some(function (p) { return p.lesson === id; }); }).map(function (id) { return '<li><a href="#/concept/' + view.esc(id) + '">' + view.esc(id) + "</a> (" + Lx("not placed on a day yet", "aún sin día asignado") + ")</li>"; }).join("");
      return '<div class="lr-index" data-notr><p class="app-eyebrow">' + Lx("Teacher preview", "Vista previa del profesor") + '</p><h1 class="sl2-h1">' + Lx("Concept lessons", "Lecciones de concepto") + "</h1>" +
        '<p class="sl2-lead">' + Lx("Guided note-card lessons for Learn Today's Concept. Students don't see them yet: each appears in Today's Lesson only after Mr. Bennett approves it.", "Lecciones guiadas en tarjetas para Aprende el concepto de hoy. Los estudiantes todavía no las ven: cada una aparece en la Lección de hoy solo después de que el Sr. Bennett la apruebe.") + "</p>" +
        '<section class="sl2-card lr-sec"><h2 class="sl2-h3">' + Lx("Placed on the calendar", "En el calendario") + '</h2><div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col">' + Lx("Lesson", "Lección") + '</th><th scope="col">' + Lx("Planned day", "Día planeado") + '</th><th scope="col">' + Lx("Kind", "Tipo") + '</th><th scope="col">' + Lx("Content", "Contenido") + '</th><th scope="col"><span class="sr">' + Lx("Open", "Abrir") + "</span></th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
        '<p class="sl2-small">' + Lx("Dates come from the schedule (run node tests/tools/learn-validate.mjs --schedule).", "Las fechas vienen del calendario (node tests/tools/learn-validate.mjs --schedule).") + "</p></section>" +
        '<section class="sl2-card lr-sec"><h2 class="sl2-h3">' + Lx("Preview a lesson file from this computer", "Ver un archivo de lección de esta computadora") + "</h2>" +
        '<p>' + Lx("Choose a lesson .json file (for example one delivered by the curriculum team) to see it as students will. The file is read in this browser tab only: it is never uploaded, saved or added to the site.", "Elige un archivo .json de lección (por ejemplo, uno entregado por el equipo de currículo) para verlo como lo verán los estudiantes. El archivo se lee solo en esta pestaña: nunca se sube, se guarda ni se agrega al sitio.") + "</p>" +
        '<p><label class="lr-file">' + Lx("Lesson file", "Archivo de lección") + ' <input type="file" id="lrFile" accept=".json,application/json"></label></p><div id="lrFileMsg" role="status" aria-live="polite">' + idxMsg + "</div>" + (local ? "<ul>" + local + "</ul>" : "") + "</section></div>";
    }
    /* TA6.2 walkthrough refinement (Mr. Bennett, Dec 2, 23:03): every module uses Module 1's Guided Learning workspace.
       A core module lesson opened on its own route (#/concept/uN-…) shows the module's lesson sidebar beside the same
       lesson view; #/unit/N (choosing a module) opens the right lesson through moduleEntry. No second interface: the
       lesson area is the existing concept renderer (Check the Goal, saved place, module access, orientation and Master
       Tester behave exactly as before); the sidebar only links. The legacy tabs stay as secondary resources. */
    function moduleLessons(n) {
      var M = api.manifest || { placements: [] }, seen = {};
      return M.placements.filter(function (p) { return p.kind === "initial" && !p.awaiting && String(p.lesson).indexOf("u" + n + "-") === 0; })
        .slice().sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : (a.order || 0) - (b.order || 0); })
        .filter(function (p) { if (seen[p.lesson]) return false; seen[p.lesson] = 1; return true; })
        .map(function (p) { var first = M.placements.filter(function (x) { return x.lesson === p.lesson && x.kind === "initial"; })[0]; return { lesson: p.lesson, key: p.key, pid: p.lesson + "@" + first.key }; });
    }
    /** Which lesson choosing Module n opens: the unfinished lesson last worked on, else the first one not finished, else
        the first lesson. Only lessons this viewer may open count. Resolves { lesson, list, reason } (reason "none" when
        the module has no Guided Learning lessons this viewer can open yet). Reads only. */
    function moduleEntry(n) {
      return api.ready.then(function () {
        var list = moduleLessons(n);
        return Promise.all(list.map(function (x) { return api.lesson(x.lesson); })).then(function (Ls) {
          var vis = list.filter(function (x, i) { x.L = Ls[i]; return !!Ls[i]; });
          if (!vis.length) return { lesson: null, list: list, visible: [], reason: list.length ? "none-visible" : "none" };
          var P = loadP(), rec = function (x) { return (P.placements || {})[x.pid] || {}; };
          // Records keep dates only: among lessons last opened on the same day, the one furthest along in the module wins.
          var open = vis.filter(function (x) { var e = rec(x); return e.viewed && !e.finished; }).sort(function (a, b) { return String(rec(b).viewed).localeCompare(String(rec(a).viewed)) || vis.indexOf(b) - vis.indexOf(a); });
          var pick = open[0] || vis.filter(function (x) { return !rec(x).finished; })[0] || vis[0];
          return { lesson: pick.lesson, list: list, visible: vis, reason: open[0] ? "resume" : rec(pick).finished ? "first" : vis.indexOf(pick) === 0 ? "start" : "next" };
        });
      });
    }
    /** TA6.2f §2 (Dec 3, 2026): the one definition of Module progress, used by the dashboard, the module sidebar and the
        class-meeting course map, so they can never disagree again.
        - The lessons: the module's lessons this viewer can open on this site (moduleEntry().visible). On the
          development preview that is all 10 Module 1 lessons; on the student site, the approved ones only.
        - A lesson is complete when its own requirement is met:
            · a lesson with a SkillScore challenge: SkillScore 80 on the student's pathway, or a teacher's authorization
              (SLSkill.gate; Finding 010, unchanged);
            · the Classroom Orientation: its prerequisite (SLOrient.complete(); G-2, Dec 7, 2026);
            · a lesson without a challenge (The Bulldog Speaking Way): every card finished (its practice record's `finished` date).
        Reads only: no record is written, renamed or migrated. Resolves { total, done, lessons: [{ lesson, L, pid,
        requirement: "skill" | "cards", complete, by }] }. */
    function moduleProgress(n, path) {
      // SLSkill.ready loads every listed Challenge first, so "has a challenge" is known, never guessed.
      var SR = root.SLSkill && root.SLSkill.ready ? root.SLSkill.ready.then(null, function () {}) : Promise.resolve();
      var OL = root.SLOrient && root.SLOrient.loaded ? root.SLOrient.loaded().then(null, function () {}) : Promise.resolve();
      return Promise.all([moduleEntry(n), SR, OL, CC() && n == 1 && CC().ready("u1-")]).then(function (v) {   // Dec 18: only Module 1 has Quick Check data (card-checks/u1.json); other modules made a 404 request
        var E = v[0], P = loadP(), pth = path === "col" ? "col" : "hs";
        var lessons = (E.visible || []).map(function (x) {
          var g = null; try { g = root.SLSkill && root.SLSkill.gate ? root.SLSkill.gate(x.lesson, pth) : null; } catch (e) { g = null; }
          if(pth==='hs'&&voiceNumber(x.lesson)){
            var vs=voiceStatus(x.lesson), lg=!vs.done&&legacyDone(x.L,pth);   // Dec 21 fix 3: credit already earned on the earlier lesson is kept (read only)
            return {lesson:x.lesson,L:Object.assign({},x.L,{title:voiceTitles[x.lesson]}),pid:x.pid,requirement:'cards',complete:!!vs.done||lg,by:vs.done?'cards':lg?'legacy':null,gate:null,rec:vs}
          }
          var rec = (P.placements || {})[x.pid] || {};
          var skill = !!(g && g.required !== false); // required null = not known: never counted complete by cards
          // G-2 (Mr. Bennett, Dec 7, 2026, 16:47, approved): the Classroom Orientation is complete exactly when its prerequisite
          // is met (SLOrient.complete(): the eight core Readiness situations, or a teacher's accommodation date), not when every
          // card is finished (13 of its cards are reference-only under the first-day plan). Where the orientation's
          // requirement isn't shown (SLOrient.required() false), the card rule below still applies.
          var OR = root.SLOrient, orient = !skill && OR && x.lesson === OR.LESSON && OR.required && OR.required();
          if (orient) { var oc = !!OR.complete(); return { lesson: x.lesson, L: x.L, pid: x.pid, requirement: "readiness", complete: oc, by: oc ? "readiness" : null, gate: g, rec: rec }; }
          if(pth==="hs" && root.SL79){
            var custom79=["u2-topic-and-purpose","u2-credible-sources","u2-gale-search-strategies","u2-reading-research-notes"].includes(x.lesson);
            if(custom79||root.SL79.catalog[x.lesson]){
              var finished79=custom79?!!root.SLBeta?.projectEarned(x.lesson):root.SL79.earned(x.lesson);
              return {lesson:x.lesson,L:x.L,pid:x.pid,requirement:"practice",complete:finished79,by:finished79?"practice":null,gate:null,rec:rec};
            }
          }
          var practice = api.ccStatus(x.lesson).state;
          if (practice !== "none" && n == 1) {
            var earned = practice === "complete" || practice === "honored";
            return {lesson:x.lesson,L:x.L,pid:x.pid,requirement:"practice",complete:earned,by:earned?"practice":null,gate:g,rec:rec};
          }
          var complete = skill ? !!(g.met && g.by) : !!rec.finished;
          return { lesson: x.lesson, L: x.L, pid: x.pid, requirement: skill ? "skill" : "cards", complete: complete, by: skill ? (complete ? g.by : null) : (complete ? "cards" : null), gate: g, rec: rec };
        });
        var extra=Number(n)===6&&pth==="hs"?2:0, finished=0;
        if(extra)try{finished=JSON.parse(root.localStorage.getItem("speaking-lab.bitzer.lesson.1")||"{}").done?1:0}catch(_){}
        if(extra)try{if(JSON.parse(root.localStorage.getItem("speaking-lab.two-voices.62")||"{}").earned)finished++}catch(_){}
        return { total: lessons.length+extra, done: lessons.filter(function (r) { return r.complete; }).length+finished, lessons: lessons };
      });
    }
    api.moduleLessons = moduleLessons; api.moduleEntry = moduleEntry; api.moduleProgress = moduleProgress;
    var BADGESP = null;
    root.document.addEventListener("sl-check-recorded", function (evt) {
      if (CUR && CUR.L && CUR.L.id === evt.detail && /^u1-/.test(evt.detail) && $("mw-side")) moduleSide(1, evt.detail);
    });
    function bitzerIntro(es){
  var q=new URLSearchParams(location.search);q.delete("essentials");q.set("lang",es?"es":"en");
  q.set("dark",document.body.classList.contains("dark")||document.documentElement.dataset.theme==="dark"?"1":"0");
  var state={};try{state=JSON.parse(localStorage.getItem("speaking-lab.bitzer.lesson.1")||"{}")||{}}catch(_){}
  var label=es?"¿Por qué hablar ahora?":"Why Speak Now?";
  var mark=state.done?(es?" · Completada":" · Complete"):state.i?(es?" · Continuar":" · Resume"):"";
  var two={};try{two=JSON.parse(localStorage.getItem("speaking-lab.two-voices.62")||"{}")||{}}catch(_){}
  return '<li data-notr><a class="cm-maplink mw-link" href="why-speak-now.html?'+q.toString().replace(/&/g,"&amp;")+'">6.1 · '+label+mark+'</a></li><li data-notr><a class="cm-maplink mw-link" href="two-voices.html?'+q.toString().replace(/&/g,"&amp;")+'">6.2 · '+(es?'Dos voces, un movimiento · King y Malcolm X':'Two Voices, One Movement · King and Malcolm X')+(two.earned?(es?' · Completada':' · Complete'):two.i?(es?' · Continuar':' · Resume'):'')+'</a></li>';
}
    function moduleSide(n, curId) {
      var side = $("mw-side"); if (!side) return;
      var es = lng() === "es", Xu = X && X.unitById ? X.unitById(n) : null, title = Xu ? (es && Xu.titleEs ? Xu.titleEs : (X.trText ? X.trText(Xu.title) : Xu.title)) : "";
      BADGESP = BADGESP || get("data/lesson-badges.json", { badges: [] });
      var path = (root.SL2 && root.SL2.path && root.SL2.path() === "col") ? "col" : "hs";
      // TA6.2f §2: the same lessons and the same "complete" as the dashboard and the course map (moduleProgress).
      Promise.all([moduleProgress(n, path), BADGESP]).then(function (v) {
        var R = v[0], G = v[1] || {};
        var E = { visible: R.lessons.map(function (r) { return { lesson: r.lesson, L: r.L, pid: r.pid, r: r }; }) };
        var hasReview = (G.unitAchievements || []).some(function (a) { return a.unit === n && a.requires && a.requires.quiz != null; });
        var items = (Number(n)===6?bitzerIntro(es):"")+E.visible.map(function (x) {
          var e = x.r.rec;
          var done = x.r.complete, tag = done ? (es ? "Lección completa" : "Lesson complete") : e.viewed && !e.finished ? (es ? "En progreso" : "In progress") : e.finished ? (es ? "Tarjetas terminadas" : "Cards finished") : "";
          var t = x.L.title ? (es ? x.L.title.es || x.L.title.en : x.L.title.en) : x.lesson;
          if(Number(n)===6 && root.SLToday?.roster[x.lesson])t=root.SLToday.roster[x.lesson][0]+" · "+t;
          return '<li><a class="cm-maplink mw-link' + (x.lesson === curId ? " is-current" : "") + '" href="#/concept/' + view.esc(x.lesson) + '"' + (x.lesson === curId ? ' aria-current="page"' : "") + ">" + view.esc(t) + (tag ? '<span class="cm-mapdate">' + tag + "</span>" : "") + "</a></li>"+comicLink19(x.lesson,es);
        }).join("");
        var more = [hasReview ? ["#/review/u" + n, es ? "Repaso del módulo" : "Module Review"] : null, ["#/unit/" + n + "/lessons", es ? "Lecciones y diarios" : "Lessons and journals"], ["#/unit/" + n + "/guide", es ? "Guía del módulo" : "Module guide"], ["#/unit/" + n + "/labs", es ? "Laboratorios y estudios" : "Labs and studios"]].filter(Boolean)
          .map(function (m) { return '<li><a href="' + m[0] + '">' + m[1] + "</a></li>"; }).join("");
        var s2 = $("mw-side"); if (!s2) return;
        s2.innerHTML = '<details class="mw-drawer" open><summary class="mw-head"><span class="mw-mod">' + (es ? "Módulo " : "Module ") + n + "</span> " + view.esc(title) +
          '<span class="mw-count">' + (es ? R.done + " de " + R.total + " lecciones completas" : R.done + " of " + R.total + " lessons complete") + "</span></summary>" +
          '<nav aria-label="' + (es ? "Lecciones del Módulo " : "Module ") + n + (es ? "" : " lessons") + '"><ol class="mw-list">' + items + "</ol></nav>" +
          '<p class="mw-more-h">' + (es ? "Más en este módulo" : "More in this module") + '</p><ul class="mw-more">' + more + "</ul></details>";
        if (root.matchMedia && root.matchMedia("(max-width: 1000px)").matches) { var d = s2.querySelector("details"); if (d) d.open = false; }
      });
    }
    /* Dec 12, 2026 (release-blocking; Mr. Bennett narrowed a desktop window and the lesson seemed to disappear): the lesson
       list's open state was chosen only when the sidebar was drawn, so a list opened on a wide window stayed open, above the
       lesson and a screen tall, after the window crossed 1000px. Now crossing the breakpoint (either way, without a refresh)
       only toggles the drawer: narrow = compact (closed), wide = open beside the lesson. The lesson is never redrawn, so the
       card, answers and progress stay; the lesson's position on screen is kept when the list closes; focus inside the list
       moves to its summary. On a narrow window the student can still open the list (summary), and Esc closes it. Today's
       Learning's course map (an overlay under 1000px) is closed when the window crosses the breakpoint too. */
    var MWQ = root.matchMedia ? root.matchMedia("(max-width: 1000px)") : null;
    function mwSync(narrow) {
      var d = root.document.querySelector("#mw-side > details.mw-drawer");
      if (d && d.open === narrow) {
        var a = $("lr-root"), y0 = a ? a.getBoundingClientRect().top : 0, ae = root.document.activeElement, sum = d.querySelector("summary");
        var inside = !!(ae && d.contains(ae) && ae !== sum);
        d.open = !narrow;
        if (narrow && a) { var dy = a.getBoundingClientRect().top - y0; if (dy && root.scrollY > 0) root.scrollBy(0, dy); }
        if (narrow && inside && sum) sum.focus();
      }
      var mp = $("cm-map"); if (mp && mp.classList.contains("is-open")) { mp.classList.remove("is-open"); var tg = root.document.querySelector(".cm-maptoggle"); if (tg) tg.setAttribute("aria-expanded", "false"); }
    }
    if (MWQ) { var mwOn = function (e) { mwSync(!!e.matches); }; if (MWQ.addEventListener) MWQ.addEventListener("change", mwOn); else if (MWQ.addListener) MWQ.addListener(mwOn); }
    root.document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !MWQ || !MWQ.matches) return;
      var d = root.document.querySelector("#mw-side > details.mw-drawer[open]"); if (!d || !d.contains(root.document.activeElement)) return;
      d.open = false; var sm = d.querySelector("summary"); if (sm) sm.focus();
    });
    /* Dec 12: the Classroom Guide's "Back" returns to the address the student came from (Today's Learning, a lesson card,
       Resources), kept in page memory only; opened directly, it returns to the lesson. */
    var GUIDE_FROM = null;
    root.addEventListener("hashchange", function (e) {
      var to = root.location.hash || "", from = String(e.oldURL || "").split("#")[1];
      if (/^#\/concept\/[^/]+\/guide(\/[a-z0-9]+)?$/.test(to)) { if (from != null && !/\/guide(\/[a-z0-9]+)?$/.test(from)) GUIDE_FROM = "#" + from; } else GUIDE_FROM = null;
    });
    root.addEventListener("beforeprint", function () { Array.prototype.forEach.call(root.document.querySelectorAll(".lr-guide-item"), function (d) { d.open = true; }); });
    function viewConcept(r) {
      var a0 = parseArgs(r.args);
      var mwN = a0.page === "lesson" && moduleOf(a0.id);   // TA6.2: module lessons get the module's lesson sidebar
      // L5: students may open an APPROVED lesson (for example its printable version); everything else stays "Coming soon".
      if (mwN) return '<div class="wrap sl2 app-view lr-wrap mw-wrap" id="sl2-main"><div class="mw-shell"><aside class="mw-side" id="mw-side" data-notr></aside><div id="lr-root" data-notr><p class="sl2-small">' + Lx("Loading…", "Cargando…") + "</p></div></div></div>";
      if (!allowed() && a0.page !== "index" && !mwN) return '<div class="wrap sl2 app-view lr-wrap" id="sl2-main"><div id="lr-root" data-notr><p class="sl2-small">' + Lx("Loading…", "Cargando…") + "</p></div></div>";
      if (!allowed()) return '<div class="wrap sl2 app-view" id="sl2-main"><div class="sl2-card lr-msg" data-notr><h1 class="sl2-h1">' + Lx("Coming soon", "Próximamente") + "</h1><p>" + Lx("Concept lessons are being prepared. You'll find them in Today's Lesson when they are ready.", "Las lecciones de concepto se están preparando. Las encontrarás en la Lección de hoy cuando estén listas.") + '</p><p><a class="btn primary" href="#/today">' + Lx("Today's Lesson", "Lección de hoy") + "</a></p></div></div>";
      return '<div class="wrap sl2 app-view lr-wrap" id="sl2-main"><div id="lr-root" data-notr><p class="sl2-small">' + Lx("Loading…", "Cargando…") + "</p></div></div>";
    }
    function afterConcept(r) {
      var a = parseArgs(r.args);
      var mwN0 = a.page === "lesson" && moduleOf(a.id);
      if (mwN0 && $("mw-side")) { var mc9 = !ctx().teacher ? moduleClosed(a.id) : null; if (!mc9) moduleSide(mwN0, a.id); else { var sd = $("mw-side"); if (sd) sd.remove(); } }
      if (!allowed()) {
        if (a.page === "index") return;
        // api.lesson only returns lessons students may see (approved); anything else is "Coming soon".
        Promise.all([api.ready, orientLoaded()]).then(function () { return api.lesson(a.id); }).then(function (L) {
          var el = $("lr-root"); if (!el) return;
          if (!L) { el.innerHTML = '<div class="sl2-card lr-msg"><h1 class="sl2-h1">' + Lx("Coming soon", "Próximamente") + "</h1><p>" + (a.kind === "extended" ? Lx("This Extended Learning lesson is being prepared.", "Esta lección de Aprendizaje ampliado se está preparando.") + ' <a href="#/extended">' + Lx("Extended Learning", "Aprendizaje ampliado") + "</a>" : Lx("Concept lessons are being prepared. You'll find them in Today's Lesson when they are ready.", "Las lecciones de concepto se están preparando. Las encontrarás en la Lección de hoy cuando estén listas.")) + "</p></div>"; return; }
          var mc = moduleClosed(L.id); if (mc) { el.innerHTML = closedHtml(mc); var h0 = el.querySelector("h1"); if (h0) h0.focus(); return; }   // TA6.1 route guard
          // RC10 (Nov 30): a student opening an approved lesson on its own route is "embedded" (no teacher toolbar) but NOT
          // inside the class meeting, so its Check the Goal still comes first (Finding 011): standalone marks that.
          CUR = { r: a, L: L, src: "site", v: validateLesson(L, vctx()), embedded: true, standalone: true }; draw();
        });
        return;
      }
      if (a.page === "index") { api.ready.then(function () { var el = $("lr-root"); if (el) el.innerHTML = indexHtml(); }); return; }
      // Wait for the manifest: the placement (and so the saved record) depends on it.
      Promise.all([api.ready, orientLoaded()]).then(function () { return load(a.id); }).then(function (got) {
        // TA6.1: the module guard also applies in the development preview when Master Tester "Normal student restrictions"
        // is on (SL2.unitOpen follows the real dates then). Never in teacher view; otherwise the preview opens all modules.
        var mc0 = !ctx().teacher && got && got.L ? moduleClosed(got.L.id) : null;
        if (mc0) { var el = $("lr-root"); if (el) { el.innerHTML = closedHtml(mc0); var h1 = el.querySelector("h1"); if (h1) h1.focus(); } return; }
        var c = vctx(); c.file = a.id;
        CUR = { r: a, L: got && got.L, src: got && got.src, v: got ? validateLesson(got.L, c) : null };
        draw();
      });
    }
    root.document.addEventListener("click",lockerClick49);
    // Symbol Lab chips: a pressed state on the screen only (never stored).
    root.document.addEventListener("click", function (e) { var t = e.target && e.target.closest ? e.target.closest("[data-lr-sym]") : null; if (t) t.setAttribute("aria-pressed", String(t.getAttribute("aria-pressed") !== "true")); });
    /* Dec 13 (Day 1 walkthrough): the quick activities. A tap, one checked answer (right or not) or one flipped card opens
       Continue. Page memory only: nothing is stored, sent or graded, and the page never claims to know a partner talk happened. */
    root.document.addEventListener("click", function (e) {
      // The whole quiet card surface flips; keep audio, Word Coach, links, and text selection independent.
      var target = e.target, flashCard = target && target.closest && target.closest(".lr-flash[open], .d1-fc");
      if (flashCard && !target.closest("button,a,input,select,textarea,summary,label,[role=button],[contenteditable],.lr-termmeta,.lr-flashback details") && !(root.getSelection && String(root.getSelection()))) {
        if (flashCard.matches(".lr-flash[open]")) { flashCard.open = false; return; }
        var flipBtn = flashCard.querySelector("[data-d1-flip]"); if (flipBtn) { flipBtn.click(); return; }
      }
      var t = e.target && e.target.closest ? e.target.closest("[data-d1-tap],[data-d1-check],[data-d1-flip]") : null; if (!t || !CUR || !CUR.L || (CUR.L.id !== DAY1.lesson && !lwOn(CUR.L))) return;
      var cfg = function (id) { return CUR.L.id === DAY1.lesson ? DAY1W.cards[id] || {} : lwOf(CUR.L, { id: id }) || {}; };
      var key = posKey(), M = d1mem(key), o1 = { lang: lng() }, cid;
      if (t.hasAttribute("data-d1-flip")) {
        var f = t.getAttribute("data-d1-flip"), li = t.closest(".d1-fc"), up = !M.flip[f]; cid = f.split(":")[0]; M.flip[f] = up;
        li.classList.toggle("is-back", up); li.querySelector(".d1-fc-front").hidden = up; li.querySelector(".d1-fc-back").hidden = !up;
        t.setAttribute("aria-pressed", String(up)); t.firstChild.nodeValue = d1s(up ? "flipBack" : "flipShow", o1);
      } else if (t.hasAttribute("data-d1-tap")) {
        cid = t.getAttribute("data-d1-tap"); M.sel[cid] = t.getAttribute("data-d1-k");
        Array.prototype.forEach.call(root.document.querySelectorAll('[data-d1-tap="' + cid + '"]'), function (b) { b.setAttribute("aria-pressed", String(b === t)); });
        var fb0 = $("d1-fb-" + cid); if (fb0 && cfg(cid).feedback) fb0.innerHTML = d1Feedback(cid, cfg(cid), M.sel[cid], o1);
      } else {
        cid = t.getAttribute("data-d1-check"); var fs = t.closest("fieldset"), s1 = fs && fs.querySelector("input:checked"), fb = $("d1-fb-" + cid);
        if (!s1) { if (fb) fb.textContent = d1s("chooseFirst", o1); return; }
        if (cfg(cid).best && CC() && !ctx().teacher && CUR.src === "site" && ccMode(CUR.L, cid) !== "superseded") CC().record(CUR.L.id, cid, s1.value === cfg(cid).best, ccFast(cid));   // Dec 13: the first try is scored
        M.sel[cid] = s1.value; Array.prototype.forEach.call(root.document.querySelectorAll('[data-d1-tap="' + cid + '"]'), function (b) { b.setAttribute("aria-pressed", "false"); });
        if (fb) fb.innerHTML = d1Feedback(cid, cfg(cid), s1.value, o1);
      }
      d1unlock(cid, key);
    });
    /* Dec 13: a card check (js/cardchecks.js). The first try is recorded (site lessons, never teacher view); feedback shows;
       any answer opens Continue once the card's own activity is done. */
    root.document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-cc-check]") : null; if (!t || !CUR || !CUR.L || !CC()) return;
      var cid = t.getAttribute("data-cc-check"), k = CC().of(CUR.L.id, cid), fs = t.closest("fieldset"), s1 = fs && fs.querySelector("input:checked"), fb = $("cc-fb-" + cid), lang = lng();
      if (!k) return;
      if (!s1) { if (fb) fb.textContent = lang === "es" ? "Elige una respuesta primero." : "Choose an answer first."; return; }
      if (!ctx().teacher && CUR.src === "site" && ccMode(CUR.L, cid) !== "superseded") CC().record(CUR.L.id, cid, s1.value === k.best, ccFast(cid));
      var key = posKey(), M = d1mem(key); M.ccSel[cid] = s1.value; M.cc[cid] = true;
      if (fb) fb.innerHTML = CC().verdict(k, s1.value, lang);
      if (CUR.L.id === DAY1.lesson || lwOn(CUR.L)) d1unlock(cid, key);
    });
    api.redraw = function () { if (CUR && CUR.L && root.document.querySelector("[data-lr-lesson]")) draw(); };
    /** Redraw at a card id (Learning Studio pilot: its card order differs from Classic view). */
    /** Sprint (Dec 15): a Learning Studio component that stands in for a card's unscored quick activity (studio.json
        "replaces": true) counts as that activity's one try: it opens the card's quick check and Continue exactly as the
        activity would (page memory only, as before). Scored activities are never replaced (js/studio-kit.js checks). */
    api.activityDone = function (cid) { if (CUR && CUR.L && cid && (CUR.L.id === DAY1.lesson || lwOn(CUR.L))) d1unlock(cid, posKey()); };
    /** The card's walkthrough activity (null: none): lets the kit refuse to replace a scored one. */
    api.activityOf = function (lessonId, cid) { var L = CUR && CUR.L && CUR.L.id === lessonId ? CUR.L : null; var w = L ? lwOf(L, { id: cid }) : null; return w ? { act: w.act || null, practice: !!w.practice, scored: !!(w.act === "choice" && w.best) } : null; };
    api.redrawAt = function (cid) { if (CUR && CUR.L && root.document.querySelector("[data-lr-lesson]")) { AT_CARD = cid || null; draw(); } };
    /** Opens Continue after a card's quick activity, without a redraw (focus stays where the student is). */
    function d1unlock(cid, key) {
      var M = d1mem(key), o1 = { lang: lng() };
      var was = M.act[cid]; M.act[cid] = true;
      var af = root.document.querySelector('[data-d1-after="' + cid + '"]'); if (af) af.hidden = false;
      var cw = root.document.querySelector('[data-cc-wrap="' + cid + '"]'); if (cw && cw.hidden) cw.hidden = false;
      if (ccPend(cid, key)) { if (!was) { var lvc = $("lr-live"); if (lvc) lvc.textContent = d1s("gateHint", o1); } return; }   // Dec 13: the quick check comes next
      var nx = root.document.querySelector(".lr-next.is-locked");
      if (nx && root.document.querySelector('[data-lr-card="' + cid + '"]')) {
        nx.classList.remove("is-locked"); nx.removeAttribute("aria-disabled"); nx.removeAttribute("aria-describedby");
        if (api.cmGateSync) api.cmGateSync();
        var gh = $("d1-gatehint"); if (gh) gh.remove();
        var fr = CUR.d1cards ? d1front(CUR.d1cards, key) : null;
        Array.prototype.forEach.call(root.document.querySelectorAll(".lr-dot"), function (d, j) { if (fr == null || j <= fr) d.removeAttribute("aria-disabled"); });
        if (!was) { var lv = $("lr-live"); if (lv) lv.textContent = d1s("gateOpen", o1); }
      }
    }
    root.document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-lr-go],[data-lr-pv],[data-lr-print-now],[data-lr-check-go]") : null; if (!t || !CUR) return;
      if (t.closest("[data-gl-objcheck]")) return; // L5: objective checks in Guided Learning have their own handler
      if (t.hasAttribute("data-lr-check-go")) {
        // Check an answer: feedback in the live region; only the check id is recorded (attempted, and correct if right).
        var kid = t.getAttribute("data-lr-check-go"), scn = null, k = checkOf(CUR.L, kid), fs = t.closest("fieldset");
        if (!k) Object.keys(api.scenarios || {}).forEach(function (sk) { if (sk.indexOf(CUR.L.id + ":") === 0 && api.scenarios[sk].id === kid) k = scn = api.scenarios[sk]; });
        if (!k || !fs) return;
        var sel = Array.prototype.map.call(fs.querySelectorAll("input:checked"), function (x) { return x.value; });
        var res = checkResult(k, sel), cpid = placementOf(CUR.L, CUR.r), store = CHECKS[cpid] || (CHECKS[cpid] = {});
        store[kid] = { sel: res.selected, result: res };
        // Dec 13: one attempt (right or not) opens Continue on a walkthrough lesson's check or scenario question.
        var ccard = t.closest("[data-lr-card]");
        if (ccard && !res.empty && !scn) { if (CC() && !ctx().teacher && CUR.src === "site" && (CUR.L.id === DAY1.lesson || lwOn(CUR.L)) && ccMode(CUR.L, ccard.getAttribute("data-lr-card")) !== "superseded") CC().record(CUR.L.id, ccard.getAttribute("data-lr-card"), res.right, ccFast(ccard.getAttribute("data-lr-card"))); }   // Dec 13: the lesson's own check counts in the quick-check score (first try)
        if (ccard && !res.empty && (CUR.L.id === DAY1.lesson || lwOn(CUR.L))) d1unlock(ccard.getAttribute("data-lr-card"), posKey());
        if (!res.empty && !scn) saveP(onAnswer(loadP(), placementOf(CUR.L, CUR.r), CUR.L, kid, res.right)); // a scenario is never recorded
        var fb = $("lr-fb-" + kid); if (fb) { fb.innerHTML = view.feedbackHtml(k, opts({ kind: CUR.r.kind }), res); if (root.SLNarration && root.SLNarration.sync) root.SLNarration.sync(); }
        var aslot = $("lr-after-" + kid); if (aslot) aslot.innerHTML = view.afterHtml(k, opts({ kind: CUR.r.kind }), res);   // TA6.2f §3
        // Dec 3 (TA6.2b review): bring a revealed "after" picture into view; focus stays on Check (keyboard users keep their place).
        var aft = aslot && aslot.querySelector(".lr-after img");
        if (aft && aft.scrollIntoView) {
          var still = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
          var show = function () { try { aft.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" }); } catch (e) {} };
          if (aft.complete && aft.naturalHeight) show(); else aft.addEventListener("load", show, { once: true });   // after layout: an unloaded image has no height yet
        }
        return;
      }
      if (t.hasAttribute("data-lr-print-now")) { root.print(); return; }
      if (t.hasAttribute("data-lr-pv")) { var kv = t.getAttribute("data-lr-pv").split(":"); PREV[kv[0]] = kv[1]; draw(); var b = root.document.querySelector('[data-lr-pv="' + kv[0] + ":" + kv[1] + '"]'); if (b) b.focus(); return; }
      if (t.disabled) return;
      if (t.getAttribute("aria-disabled") === "true") {   // Dec 13 (Day 1): Continue opens after the card's quick activity
        var lv = $("lr-live"), act = root.document.querySelector(".lr-stage [data-cc-wrap]:not([hidden]) input") || root.document.querySelector(".lr-stage [data-d1-act] button, .lr-stage [data-d1-act] input");
        if (lv) lv.textContent = d1s("gateHint", { lang: lng() }); if (act) act.focus(); return;
      }
      var key = posKey();
      POS[key] = Math.max(0, Number(t.getAttribute("data-lr-go")) || 0); RESUMED[key] = false; FOCUS = true; draw();
      if (CUR && CUR.embedded && api.cmSyncHead) api.cmSyncHead();
    });
    /* C3: enlarge a diagram without leaving the lesson. A modal <dialog> (focus stays inside; Esc, Close or a click outside
       the picture closes it) shows the same file the card shows; focus returns to the button. Nothing is stored. The dialog
       lives inside the figure (the top layer shows it over the page), so nothing is added outside the lesson area. */
    root.document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest && e.target.closest("[data-lr-zoom]"); if (!t) return;
      var fig = t.closest("figure"), imgs = fig ? [].slice.call(fig.querySelectorAll("img.lr-img")) : [];
      var im = imgs.filter(function (x) { return x.offsetParent !== null; })[0] || imgs[0]; if (!im) return;
      var es = (root.document.documentElement.getAttribute("lang") || "").indexOf("es") === 0;
      var d = root.document.createElement("dialog"); d.className = "lr-zoomdlg"; d.setAttribute("aria-label", im.alt);
      var pic = root.document.createElement("img"); pic.src = im.currentSrc || im.src; pic.alt = im.alt; pic.className = "lr-zoomimg";
      var close = root.document.createElement("button"); close.type = "button"; close.className = "btn lr-zoomclose"; close.textContent = es ? "Cerrar" : "Close";
      d.appendChild(close); d.appendChild(pic);
      close.addEventListener("click", function () { d.close(); });
      d.addEventListener("click", function (ev) { if (ev.target === d) d.close(); });
      d.addEventListener("close", function () { d.remove(); if (t.isConnected) t.focus(); });
      fig.appendChild(d);
      if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
      close.focus();
    });
    root.document.addEventListener("keydown", function (e) {
      if (!CUR || CUR.r.page !== "lesson" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var t = e.target; if (!t.closest || !t.closest(".lr-card") || t.closest("a,button,input,select,textarea,summary,label,dialog")) return;
      // Nov 28: inside the class meeting the card's own buttons are replaced by the one Previous/Continue pair.
      var btn = root.document.querySelector(CUR.embedded ? (e.key === "ArrowRight" ? ".cm-next, .cm-again" : ".cm-prev") : (e.key === "ArrowRight" ? ".lr-next" : ".lr-back")); if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
    });
    root.document.addEventListener("change", function (e) {
      if (!e.target || e.target.id !== "lrFile" || !e.target.files || !e.target.files[0]) return;
      var f = e.target.files[0], rd = new root.FileReader();
      if (f.size > 2000000) { idxMsg = '<p class="is-err">' + Lx("That file is too large for a lesson.", "Ese archivo es demasiado grande para una lección.") + "</p>"; var m0 = $("lrFileMsg"); if (m0) m0.innerHTML = idxMsg; return; }
      rd.onload = function () {
        var L = null; try { L = JSON.parse(String(rd.result)); } catch (err) { L = null; }
        var msg;
        if (!isObj(L) || !ID_RE.test(L.id || "")) msg = '<p class="is-err">' + Lx("That isn't a concept lesson file (it needs an id such as u6-ethos-pathos-logos).", "Ese no es un archivo de lección de concepto (necesita un id como u6-ethos-pathos-logos).") + "</p>";
        else { LOCAL[L.id] = L; idxMsg = ""; root.location.hash = "#/concept/" + L.id; return; }
        idxMsg = msg; var m = $("lrFileMsg"); if (m) m.innerHTML = msg;
      };
      rd.readAsText(f);
    });
    // A visual that fails to load becomes its text description (teachers) or disappears (students): never a broken image.
    root.document.addEventListener("error", function (e) {
      var im = e.target; if (!im || im.tagName !== "IMG" || !im.classList.contains("lr-img")) return;
      var fig = im.closest("figure"); if (!fig) return;
      var p = root.document.createElement("p"); p.className = "lr-visual-missing"; p.setAttribute("role", "note");
      p.textContent = Lx("Image not available: ", "Imagen no disponible: ") + im.alt;
      if (allowed()) fig.replaceWith(p); else fig.remove();
    }, true);
    api.preview = { local: LOCAL, pos: POS, options: PREV, parse: parseArgs, storeMode: storeMode, KEY: PKEY };
    api.narrHook = narrHook; // Nov 28: SkillScore questions use the same narration controls (js/skillscore.js)

    /* ---------- L5: Guided Learning in Today's Lesson ----------
       One stage at a time, from the same stage model (core.stages via api.forMeeting) and the same lesson model as the
       Full Lesson view (student.js viewDay → SL2.glPieces). Moving between steps only saves the place (days[date].stage);
       it never marks anything complete or graded. Concepts use the note-card renderer above (drafts only in teacher view
       and on the preview). Narration uses js/narration.js. Nothing typed is collected; journals stay handwritten. */
    var GL = null;
    var GLUI = {
      steps: ["Today's steps", "Los pasos de hoy"], step: ["Step", "Paso"], of: ["of", "de"], back: ["Previous step", "Paso anterior"], cont: ["Next step", "Siguiente paso"],
      start: ["Return to the beginning", "Volver al principio"], plan: ["See today's full agenda", "Ver la agenda completa de hoy"],
      planH: ["Today at a glance", "Hoy de un vistazo"], optReview: ["Optional review", "Repaso opcional"], lead: ["Today has {n} steps, listed above. Open the full agenda to see what each step involves and about how long it takes.", "Hoy hay {n} pasos, arriba. Abre la agenda completa para ver de qué se trata cada paso y cuánto tiempo toma más o menos."], agendaH: ["The agenda", "La agenda"], expect: ["What to expect", "Qué esperar"],
      about: ["About", "Unos"], min: ["min (estimate)", "min (estimado)"], estNote: ["Times are estimates, not timers. Go at the pace of your class.", "Los tiempos son estimaciones, no temporizadores. Sigue el ritmo de tu clase."],
      resumed: ["Welcome back: you're on step {n}, where you left off.", "Bienvenido de nuevo: estás en el paso {n}, donde te quedaste."], fromStart: ["Start from the first step", "Empezar desde el primer paso"],
      noGrade: ["Moving between steps doesn't mark anything as done or graded. Canvas is where grades live.", "Pasar de un paso a otro no marca nada como hecho ni calificado. Las calificaciones están en Canvas."],
      success: ["Success criteria", "Criterios de éxito"], exitCheck: ["Exit check: test yourself against today's success criteria.", "Revisión final: compárate con los criterios de éxito de hoy."],
      exitRefl: ["Exit reflection", "Reflexión final"], checkNote: ["Practice: try again as many times as you like. Your answers aren't saved or graded.", "Práctica: inténtalo las veces que quieras. Tus respuestas no se guardan ni se califican."],
      draft: ["Teacher preview: draft concept lessons and checks appear here. Students see only approved content.", "Vista previa del profesor: aquí aparecen lecciones y preguntas en borrador. Los estudiantes solo ven contenido aprobado."],
      fromConcept: ["From today's concept", "Del concepto de hoy"], none: ["There is no lesson for this class yet.", "Todavía no hay lección para esta clase."],
      handwritten: ["Journals are written by hand. Nothing you write is collected here.", "Los diarios se escriben a mano. Aquí no se recoge nada de lo que escribes."],
      types: { individual: ["Individual learning", "Aprendizaje individual"], partner: ["Partner discussion", "Conversación en pareja"], speaking: ["Speaking practice", "Práctica oral"],
        presentation: ["Formal presentations", "Presentaciones formales"], writing: ["Writing by hand", "Escritura a mano"], independent: ["Independent practice", "Práctica independiente"] }
    };
    var gx = function (k) { return GLUI[k][lng() === "es" ? 1 : 0]; };
    var tl = function (o) { return isObj(o) ? o[lng()] || o.en || "" : o || ""; };
    // Nov 28: plain-string titles (units.json) are translated through the page's own reviewed dictionary, as student.js does.
    var tlx = function (o) { var s = tl(o); return typeof root.trText === "function" ? root.trText(s) : s; };
    var manualFullToday = false;
    function glMode() {
      if (root.SLToday && /^#\/today(?:$|[?\/])/.test(root.location.hash) && !manualFullToday) return "guided";
      try { var P = loadP(); return P.pref && P.pref.view === "full" ? "full" : "guided"; } catch (e) { return "guided"; } }
    function dayNarrData() {
      var D = root.SL_DATA || {};
      return { lessons: (D.lessons && D.lessons.days) || {}, journals: (D.journals && D.journals.journals) || [], units: (D.units && D.units.units) || [], learn: LCACHE /* Dec 9: goal:<lesson>:… scripts */, objchecks: api.objchecks, narration: api.narration, expect: EXPECT };
    }
    /** Daily narration (objectives, journal, Stand & Share, agenda, exit, stage descriptions): the L4 player, same rules. */
    function narrDay(id, kind, extra) {
      if (!root.SLNarration || !parseNarrationId(id)) return "";
      var st = audioState(id, lng(), dayNarrData(), { local: isLocal(), preview: isPreviewBuild() });
      return root.SLNarration.html(st, Object.assign({ lang: lng(), kind: kind || "mini", teacher: allowed() && ctx().teacher }, extra || {}));
    }
    function typeExtra(st) {
      var x = { speech: !!(GL && GL.pieces && GL.pieces.speech) };
      if (st.kind === "concept" && GL && GL.F) GL.F.placements.forEach(function (p) { if (p.id === st.placement) x.practice = placementCards(p.lessonData, p, GL.F.path).some(function (c) { return c.type === "practice"; }); });
      return x;
    }
    function typeLabel(st) {
      var out = stageTypes(st, typeExtra(st)).map(function (k) { return GLUI.types[k][lng() === "es" ? 1 : 0]; });
      // L6: the agenda step also names the activity types Mr. Bennett set for its items (never inferred).
      if (st.kind === "agenda" && GL && GL.pieces && GL.pieces.agendaTypes && root.SLManage) root.SLManage.AGENDA_TYPES.forEach(function (t) {
        var lab = tl(t.label); if (GL.pieces.agendaTypes.indexOf(t.id) >= 0 && out.indexOf(lab) < 0) out.push(lab); });
      return out.join(" · ");
    }
    function estLabel(m) { return m ? gx("about") + " " + m + " " + gx("min") : ""; }
    function glOpts() {
      var D = root.SL_DATA || {};
      return { lang: lng(), path: GL.F.path, support: X && X.supportLevel ? X.supportLevel() : "supported", teacher: false, placement: { kind: "initial" }, checks: GL.checks, prior: {}, labs: D.units && D.units.labNames, studios: studioMap(), adHref: root.SLBuild && root.SLBuild.preview ? root.SLBuild.adHref : null };
    }
    function glPlan(open) {
      var list = GL.F.stages.map(function (st, j) {
        var ty = typeLabel(st), est = estLabel(st.minutes);
        return '<li><button type="button" class="linkbtn" data-gl-go="' + j + '">' + view.esc(tl(st.title)) + "</button>" + (st.optional ? ' <span class="gl-type is-opt">' + gx("optReview") + "</span>" : "") + (ty ? ' <span class="gl-type">' + view.esc(ty) + "</span>" : "") + (est ? ' <span class="lr-small">· ' + est + "</span>" : "") +
          '<br><span class="lr-small">' + view.esc(tl(st.expect)) + "</span></li>";
      }).join("");
      return '<details class="gl-plan sl2-noprint"' + (open ? " open" : "") + "><summary>" + gx("plan") + '</summary><div class="gl-plan-body"><h3 class="sl2-h3">' + gx("planH") + '</h3><ol class="gl-planlist">' + list + "</ol>" +
        '<h3 class="sl2-h3">' + gx("agendaH") + "</h3>" + (GL.pieces.agenda || "") + '<p class="lr-small">' + gx("estNote") + "</p></div></details>";
    }
    function glBody(st) {
      var P = GL.pieces || {}, F = GL.F, D = root.SL_DATA || {}, days = (D.lessons && D.lessons.days) || {};
      var nd = function (id, x) { return narrDay(id, "mini", x); };
      switch (st.kind) {
        case "objectives": {
          // C10.2: each Listen button sits beside the objective it reads (before, a class with two planned days showed a row
          // of unlabelled Listen buttons under the objectives). The college pathway hears the college objective it sees.
          var ks = F.keys.filter(function (k) { return days[k]; }), multi = ks.length > 1, part = function (n) { return multi ? " (" + Lx("part ", "parte ") + (n + 1) + ")" : ""; };
          // String placement (no DOM writes outside #gl-root): the objectives are one <div class="sl2-obj"> per planned day with
          // two <h3> headings (learning, language), and the success criteria one <li> per criterion (student.js viewDay).
          var objHtml = P.objectives || "", sucHtml = P.success || "", sucHead = "";
          var after = function (html, tag, n, add) { var i = -1; for (var c = 0; c <= n; c++) { i = html.indexOf(tag, i + 1); if (i < 0) return null; } return html.slice(0, i) + add + html.slice(i); };
          var blocks = objHtml.split('<div class="sl2-obj">');
          if (blocks.length - 1 === ks.length) {
            objHtml = blocks[0] + ks.map(function (k, n) {
              var colObj = F.path === "col" && days[k].col, b = blocks[n + 1];
              var b1 = after(b, "</h3>", 0, " " + nd("day:" + k + ":" + (colObj ? "col" : "learn"), { subject: Lx("the learning objective", "el objetivo de aprendizaje") + part(n) })) || b;
              return '<div class="sl2-obj">' + (after(b1, "</h3>", 1, " " + nd("day:" + k + ":lang", { subject: Lx("the language objective", "el objetivo de lenguaje") + part(n) })) || b1);
            }).join("");
          } else objHtml += '<p class="gl-narr">' + ks.map(function (k) { return nd("day:" + k + ":learn", { subject: Lx("the learning objective", "el objetivo de aprendizaje") }) + nd("day:" + k + ":lang", { subject: Lx("the language objective", "el objetivo de lenguaje") }); }).join("") + "</p>";
          if (sucHtml && !multi) sucHead = " " + nd("day:" + ks[0] + ":success", { subject: gx("success") });
          else if (sucHtml) {
            // Several planned days share the class: one Listen at the first criterion of each day's group.
            var at = 0, total = (sucHtml.match(/<\/li>/g) || []).length, marks = [];
            ks.forEach(function (k, n) { var cnt = ((days[k].success || {})[lng()] || []).length; if (cnt) marks.push([at, nd("day:" + k + ":success", { subject: gx("success") + part(n) })]); at += cnt; });
            if (at === total) marks.slice().reverse().forEach(function (m) { sucHtml = after(sucHtml, "</li>", m[0], " " + m[1]) || sucHtml; });
            else sucHead = " " + ks.map(function (k) { return nd("day:" + k + ":success", { subject: gx("success") }); }).join("");
          }
          return objHtml + (sucHtml ? '<h3 class="sl2-h3">' + gx("success") + sucHead + "</h3>" + sucHtml : "");
        }
        case "objcheck":
          return '<p class="lr-small">' + gx("checkNote") + "</p>" + F.objchecks.map(function (c) {
            var k = Object.assign({}, c, { id: c.key + c.id });
            return '<div class="gl-objcheck" data-gl-objcheck="' + view.esc(k.id) + '">' + nd(c.nid, { subject: Lx("the question", "la pregunta") }) + view.checkInteractive(k, glOpts()) + "</div>"; }).join("");
        case "journal":
          return P.journal + '<p class="gl-narr">' + (P.journalId ? nd("journal:" + P.journalId + ":prompt", { subject: Lx("the journal prompt", "la pregunta del diario") }) + nd("journal:" + P.journalId + ":frames", { subject: Lx("the sentence starters", "los inicios de oración") }) : "") + "</p>" +
            '<p class="lr-small">' + gx("handwritten") + "</p>";
        case "share":
          return P.share + (P.journalId ? '<p class="gl-narr">' + nd("journal:" + P.journalId + ":share", { subject: Lx("the Stand & Share instructions", "las instrucciones de Levántate y comparte") }) + "</p>" : "");
        case "agenda":
          return (P.agenda || "") + '<p class="gl-narr">' + F.keys.map(function (k) { return nd("day:" + k + ":agenda", { subject: Lx("the agenda", "la agenda") }); }).join("") + "</p>";
        case "concept":
          return '<div id="lr-root" class="gl-concept" data-notr><p class="sl2-small">' + Lx("Loading…", "Cargando…") + "</p></div>";
        case "apply":
          var links = []; F.placements.forEach(function (p) { (p.lessonData.apply || []).forEach(function (l) { links.push(view.linkHtml(l, glOpts())); }); });
          return (P.apply || "") + (links.length ? '<h3 class="sl2-h3">' + gx("fromConcept") + '</h3><ul class="lr-links">' + links.join("") + "</ul>" : "");
        case "reflect":
          return (P.exit ? '<p><b>' + gx("exitRefl") + ":</b> " + view.esc(P.exit) + " " + F.keys.map(function (k) { return nd("day:" + k + ":exit", { subject: gx("exitRefl") }); }).join("") + "</p>" : "<p>" + gx("exitCheck") + "</p>") +
            (P.success ? '<h3 class="sl2-h3">' + gx("success") + "</h3>" + P.success : "") + '<p class="lr-small">' + gx("noGrade") + "</p>" + finishedEarly();
      }
      return "";
    }
    function glConcept(st) {
      var p = null; GL.F.placements.forEach(function (x) { if (x.id === st.placement) p = x; });
      if (!p) return;
      CUR = { r: { page: "lesson", id: p.lesson, key: p.key, kind: p.kind }, L: p.lessonData, src: "site", v: validateLesson(p.lessonData, vctx()), embedded: true };
      draw();
    }
    /* ---------- Nov 28, 2026: the class meeting (visual design handoff + Module 1 acceptance findings 001–009) ----------
       One sequence, one Previous/Continue pair, one course map. Built ONLY from the same stage model (api.forMeeting →
       core.stages) and the same lesson pieces (SL2.glPieces) as before; nothing new is scheduled here.
       Order: journal → Stand & Share → concise agenda → for each lesson: its own goals (lessons.json, per planned day) →
       Check the Goal (that day's objective checks) → its cards (the real card renderer; its own navigation is replaced by
       this one) → closing + SkillScore → next lesson … → Apply (when there are labs) → class wrap-up.
       Screens without data are left out (never fabricated). Moving between screens saves only the place
       (days[date].stage = the screen id) and never marks anything done or graded. */
    var CMUI = {
      map: ["Course map", "Mapa del curso"], myCourse: ["My course", "Mi curso"], lessons: ["lessons", "lecciones"], agendaLink: ["Today's agenda", "Agenda de hoy"],
      prev: ["Previous", "Anterior"], cont: ["Continue", "Continuar"], again: ["Start the class again", "Volver al inicio de la clase"],
      meeting: ["Class meeting", "Reunión de clase"], lessonOf: ["Lesson {n} of {t} · today", "Lección {n} de {t} · hoy"], stepOf: ["Step {n} of {t}", "Paso {n} de {t}"],
      cardOf: ["Card {n} of {t}", "Tarjeta {n} de {t}"], endPanel: ["Lesson wrap-up", "Cierre de la lección"], about: ["about {m} min", "unos {m} min"], aboutLesson: ["lesson: about {m} min", "lección: unos {m} min"], meetingLen: ["Class meeting: {m} minutes. Lesson times are estimates.", "Reunión de clase: {m} minutos. Los tiempos de las lecciones son estimaciones."],
      today: ["Today", "Hoy"], hs: ["High school", "Preparatoria"], col: ["College", "Universidad"], opens: ["Opens {d}", "Se abre el {d}"], locked: ["Locked", "Bloqueada"],
      soon: ["Coming soon", "Próximamente"], done: ["Earlier class", "Clase anterior"], openUnit: ["Open this module", "Abrir este módulo"], current: ["Current module", "Módulo actual"],
      full: ["One-page view of today", "Ver todo el día en una página"], unitLinks: ["Lessons and journals", "Lecciones y diarios"], guide: ["Module guide", "Guía del módulo"], labs: ["Labs and studios", "Laboratorios y estudios"],
      getReady: ["Get ready · Lesson {n}", "Prepárate · Lección {n}"], whatLearn: ["What will I learn?", "¿Qué voy a aprender?"],
      learnObj: ["Learning objective", "Objetivo de aprendizaje"], langObj: ["Language objective", "Objetivo de lenguaje"], colObj: ["College learning objective", "Objetivo de aprendizaje (universidad)"],
      noSubmit: ["No submission during this step. The class wrap-up names any assigned work.", "No se entrega nada en este paso. El cierre de la clase indica cualquier tarea asignada."],
      allGoals: ["All of today's goals and success criteria", "Todas las metas y criterios de éxito de hoy"],
      quick: ["Quick check · before the lesson", "Revisión rápida · antes de la lección"], checkH: ["Check the Goal", "Revisa la meta"],
      checkNote: ["Practice: answer, check your response and try again as often as you like. Nothing is saved or graded.", "Práctica: responde, revisa tu respuesta e inténtalo las veces que quieras. No se guarda ni se califica."],
      yourMeeting: ["Your class meeting", "Tu reunión de clase"], goalH: ["Today's goal", "La meta de hoy"],
      // TA6.2 (Dec 2, 23:23): the meeting's steps are grouped into named phases (still one screen at a time).
      phases: ["Today's phases", "Las fases de hoy"], phaseOf: ["Phase {n} of {t}: {p}", "Fase {n} de {t}: {p}"],
      ph_ready: ["Get Ready", "Prepárate"], ph_connect: ["Connect", "Conecta"], ph_learn: ["Learn", "Aprende"], ph_practice: ["Practice", "Practica"], ph_show: ["Show What You Know", "Demuestra lo que sabes"], planH: ["Here's the plan for today", "Este es el plan de hoy"],
      planLead: ["{n} short lessons, one journal and a class wrap-up. You'll see each lesson's goals when you reach it.", "{n} lecciones cortas, un diario y un cierre de clase. Verás las metas de cada lección cuando llegues a ella."],
      planLead1: ["One lesson, one journal and a class wrap-up. You'll see the lesson's goals when you reach it.", "Una lección, un diario y un cierre de clase. Verás las metas de la lección cuando llegues a ella."],
      journalShare: ["Journal and Stand & Share", "Diario y Levántate y comparte"], journalShareT: ["10 minutes of writing by hand, then share with someone new", "10 minutos de escritura a mano y luego comparte con alguien nuevo"],
      applyT: ["Practice in a lab", "Practica en un laboratorio"], wrap: ["Class wrap-up", "Cierre de la clase"], wrapT: ["Look back at today's goals and check for assigned work", "Repasa las metas de hoy y revisa si hay tareas asignadas"],
      teacherAgenda: ["Mr. Bennett's agenda for today (with audio)", "La agenda del Sr. Bennett para hoy (con audio)"],
      teacherAgendaPlain: ["Mr. Bennett's agenda for today", "La agenda del Sr. Bennett para hoy"],   // Phase 2 (Dec 10): when no agenda recording plays
      jKick: ["Daily Learning Journal #{n} · Write by hand", "Diario de aprendizaje #{n} · Escribe a mano"],
      wrapKick: ["Before you go", "Antes de irte"], wrapH: ["Class wrap-up", "Cierre de la clase"], assigned: ["Assigned in Canvas", "Asignado en Canvas"],
      noAssigned: ["Nothing is assigned in Canvas for this class meeting.", "No hay nada asignado en Canvas para esta reunión de clase."],
      shareKick: ["Stand & Share · one partner", "Levántate y comparte · una pareja"], agendaKick: ["Today", "Hoy"],
      applyKick: ["Apply · ungraded practice", "Aplica · práctica sin calificación"], draft: ["Preview: draft lessons and checks are shown here. Students see only approved content.", "Vista previa: aquí se muestran lecciones y preguntas en borrador. Los estudiantes solo ven contenido aprobado."],
      resumed: ["Welcome back: you're where you left off.", "Bienvenido de nuevo: estás donde te quedaste."], fromStart: ["Start from the beginning", "Empezar desde el principio"],
      hint: ["One step at a time", "Un paso a la vez"], closeMap: ["Close the course map", "Cerrar el mapa del curso"],
      unlock80: ["Unlocks at SkillScore 80", "Se desbloquea con SkillScore 80"], completed: ["Completed", "Completada"], openLearn: ["Open for Learning and Review", "Disponible para aprender y repasar"], wrapLink: ["Class wrap-up", "Cierre de la clase"], applyLink: ["Apply", "Aplica"],
      complete: ["Complete", "Completa"],
      ready: ["You're ready to learn!", "¡Todo listo para aprender!"], readyT: ["You understand today's learning goal. Continue to the lesson.", "Comprendes el objetivo de aprendizaje de hoy. Continúa con la lección."],
      readyBefore: ["You already showed you understand this goal ({d}). Continue whenever you're ready.", "Ya demostraste que comprendes esta meta ({d}). Continúa cuando quieras."],
      readyTeacher: ["Your teacher allowed you to continue ({d}).", "Tu profesor te permitió continuar ({d})."],
      goalNeed: ["Answer the goal check correctly to continue.", "Responde bien la revisión de la meta para continuar."],
      // TA1-13 (Nov 30): one short direction; the objective sits directly above each question.
      goalRule: ["Read the objective, then choose the answer that matches it. Try as many times as you need. It is never graded.", "Lee el objetivo y elige la respuesta que coincide con él. Inténtalo las veces que necesites. Nunca se califica."],
      goalObj: ["Today's objectives (look back any time)", "Objetivos de hoy (consúltalos cuando quieras)"],
      goalOvr: ["Teacher: allow this student to continue", "Profesor: permitir que este estudiante continúe"],
      goalOvrT: ["For accommodations, modifications, technical difficulties or class pacing. Only today's date is saved in this browser, never a reason.", "Para adaptaciones, modificaciones, problemas técnicos o el ritmo de la clase. Solo se guarda la fecha de hoy en este navegador, nunca un motivo."],
      code: ["Teacher code", "Código del profesor"], allow: ["Allow advancement", "Permitir avanzar"], badCode: ["That code isn't right.", "Ese código no es correcto."],
      // D-010-1: Teacher-Led Classroom Mode (today's class only; nothing is awarded or recorded as proficiency).
      tlAsk: ["Is your teacher leading the class right now?", "¿Tu profesor está dirigiendo la clase ahora?"],
      tlAskT: ["Type the class code your teacher shows to follow the class at your teacher's pace today. Your own SkillScore and Check the Goal stay open for you to finish.", "Escribe el código de la clase que muestra tu profesor para seguir la clase a su ritmo hoy. Tu SkillScore y tu Revisa la meta quedan abiertos para que los termines."],
      tlCode: ["Class code", "Código de la clase"], tlJoin: ["Follow the class", "Seguir la clase"],
      tlBad: ["That isn't today's class code. Check the board and try again.", "Ese no es el código de la clase de hoy. Revisa el pizarrón e inténtalo de nuevo."],
      tlOn: ["Teacher-led class today", "Clase dirigida por tu profesor hoy"],
      tlOnT: ["You're following your teacher's pace in today's class. Anything you haven't finished — Check the Goal or SkillScore 80 — stays pending, and nothing is awarded for following along.", "Sigues el ritmo de tu profesor en la clase de hoy. Lo que no hayas terminado (Revisa la meta o SkillScore 80) queda pendiente, y no se otorga nada por seguir la clase."],
      tlOff: ["Return to working on my own", "Volver a trabajar a mi ritmo"],
      tlPend: ["Proficiency pending: reach SkillScore 80 in “{p}” when you can. Following the class doesn't change that.", "Competencia pendiente: llega a SkillScore 80 en «{p}» cuando puedas. Seguir la clase no cambia eso."],
      // RC7 (D-010-2): unfinished independent requirements, visible and one click from resuming; the code doesn't sync devices.
      tlList: ["Still to finish on your own:", "Pendiente para terminar a tu ritmo:"],
      tlNone: ["Nothing pending in today's lessons.", "No hay nada pendiente en las lecciones de hoy."],
      tlGoalItem: ["Check the Goal: “{p}”", "Revisa la meta: «{p}»"],
      tlSkillItem: ["SkillScore 80: “{p}” (best so far: {b})", "SkillScore 80: «{p}» (tu mejor resultado: {b})"],
      tlResume: ["Resume", "Retomar"],
      tlSync: ["The class code only lets you follow along on this device today. It doesn't connect to your teacher's screen or move your device for you.", "El código de la clase solo te permite seguir la clase en este dispositivo hoy. No se conecta con la pantalla de tu profesor ni mueve tu dispositivo por ti."],
      tlGoal: ["Teacher-led class: you may continue with the class. This Check the Goal stays open for you to finish later.", "Clase dirigida por tu profesor: puedes continuar con la clase. Esta Revisa la meta queda abierta para que la termines después."]
    };
    var cmx = function (k, vars) { var s = CMUI[k][lng() === "es" ? 1 : 0]; Object.keys(vars || {}).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); }); return s; };
    var keyOrder = function (k) { var m = /^w(\d\d)d([1-5])$/.exec(k || ""); return m ? +m[1] * 10 + +m[2] : 999; };
    /** The screens of this meeting, in order, from the stage model and the per-day objective checks. */
    function cmScreens(F) {
      var S = F.stages, D = root.SL_DATA || {}, days = (D.lessons && D.lessons.days) || {}, out = [], has = function (k) { return S.filter(function (s) { return s.kind === k; })[0]; };
      var concepts = S.filter(function (s) { return s.kind === "concept"; }), lessonCount = concepts.length, seenKey = {};
      // TA6.2 Scout review (Mr. Bennett, Dec 2, 23:23): the goal and a short agenda come first, before the journal.
      out.push(Object.assign({ screen: "agenda" }, has("agenda")));
      if (has("journal")) out.push(Object.assign({ screen: "journal" }, has("journal")));
      if (has("share")) out.push(Object.assign({ screen: "share" }, has("share")));
      var goalsFor = function (key, n, lessonData) {
        // A second lesson on the same planned day with its own objectives gets its own goals and Check the Goal.
        // Combined RC8 (Nov 29): only a lesson written with its own Check the Goal (entries marked lesson: <id>, as the
        // Symbols and Speaking Way candidates are) gets this second goals screen; other shared days (w13d1 …) keep the
        // approved flow of one goals screen per planned day.
        // TA3 decisions (Dec 1, 21:28, §3): a lesson with its own Check the Goal that OPENS a shared day (the TA1-33
        // orientation on w01d1) also gets its own goals and check, and the day's goals then introduce the next lesson
        // (Respectful Classroom Communication). Only when a later lesson on the same day can carry the day's goals.
        var later = !seenKey[key] && lessonData && concepts.slice(n).some(function (c) { return c.placement.split("@")[1] === key && !c.optional && !c.fallbackOf; });
        var lc = (seenKey[key] || later) && lessonData ? lessonChecksFor(key, lessonData, api.objchecks, F.path, ctx()) : [];
        if ((seenKey[key] || later) && lessonData && lessonData.objectives && lessonData.objectives.learn && lc.length) {
          var lid = lessonData.id;
          out.push({ id: "goals:" + key + ":" + lid, screen: "goals", kind: "goals", key: key, own: true, lessonNo: n, lessonData: lessonData, title: TITLES.objectives, expect: EXPECT.objectives, expectKey: "objectives" });
          if (lc.length) out.push({ id: "check:" + key + ":" + lid, screen: "check", kind: "check", key: key, own: true, checks: lc, gid: key + "." + lid, lessonNo: n, lessonData: lessonData, title: TITLES.objcheck, expect: EXPECT.objcheck, expectKey: "objcheck" });
          return;
        }
        if (seenKey[key] || !days[key]) return; seenKey[key] = 1;
        out.push({ id: "goals:" + key, screen: "goals", kind: "goals", key: key, lessonNo: n, lessonData: lessonData, title: TITLES.objectives, expect: EXPECT.objectives, expectKey: "objectives" });
        if ((F.checksByKey[key] || []).length) out.push({ id: "check:" + key, screen: "check", kind: "check", key: key, lessonNo: n, lessonData: lessonData, title: TITLES.objcheck, expect: EXPECT.objcheck, expectKey: "objcheck" });
      };
      // Planned days without a concept lesson (a speech day, for example) keep their goals and check, after the agenda.
      F.keys.filter(function (k) { return !concepts.some(function (c) { return c.placement.split("@")[1] === k; }); }).forEach(function (k) { goalsFor(k, 0, null); });
      concepts.forEach(function (c, n) {
        var p = F.placements.filter(function (x) { return x.id === c.placement; })[0], key = c.placement.split("@")[1];
        if (!(p&&F.path!=="col"&&voiceNumber(p.lesson))&&!c.optional && !c.fallbackOf) goalsFor(key, n + 1, p ? p.lessonData : null);
        out.push(Object.assign({ screen: "concept", lessonNo: n + 1, lessonData: p ? p.lessonData : null, place: p }, c));
      });
      out.forEach(function (s) { s.lessonCount = lessonCount; });
      if (has("apply")) out.push(Object.assign({ screen: "apply" }, has("apply")));
      out.push(Object.assign({ screen: "wrap" }, has("reflect"), { title: { en: CMUI.wrap[0], es: CMUI.wrap[1] } }));
      return out;
    }
    function posKeyFor(pid) { return pid + "|" + opts({ kind: "initial" }).path; }
    function cmCards(s) { return s.place ? placementCards(s.place.lessonData, s.place, GL.F.path) : []; }
    /* Finding 010: a lesson's screens (goals, check, cards) are locked while the lesson before it is not complete. Optional
       reviews and short-week fallbacks are never locked. A locked lesson shows one lock panel (its first screen). */
    function cmLock(s) {
      if (!s || !s.lessonData || !s.lessonNo || ["goals", "check", "concept"].indexOf(s.screen) < 0 || s.optional || s.fallbackOf) return null;
      if (s.screen === "concept" && s.place && s.place.kind !== "initial") return null;
      if (cmTeacherLed()) return null;   // D-010-1: the teacher leads today's class; the lesson's own proficiency stays pending
      if (testerFree()) return null;     // TA1-12: Master Tester Mode (preview only); nothing is recorded as complete
      return orientOf(s.lessonData.id) || lockOf(s.lessonData.id, GL.F.path);   // TA6.2 (D4): orientation first
    }
    function cmTeacherLed() { return !!(GL && GL.day && classModeOn(GL.day)); }
    /** D-010-1: what would lock this lesson without the teacher-led class (shown as "pending", never hidden). */
    // TA6.1 (D1): the teacher-led banner's "Proficiency pending" note now reads the non-blocking recommendation (nudgeOf),
    // because lockOf no longer locks anything.
    function cmPendingLock(s) { return s && s.lessonData && s.lessonNo && !s.optional && !s.fallbackOf && cmTeacherLed() ? nudgeOf(s.lessonData.id, GL.F.path) : null; }
    function cmFirstOf(n) { var j = -1; GL.screens.forEach(function (x, k) { if (j < 0 && x.lessonNo === GL.screens[n].lessonNo && cmLock(x)) j = k; }); return j < 0 ? n : j; }
    function cmTarget(n, d) {
      var SC = GL.screens; n = Math.max(0, Math.min(n, SC.length - 1));
      if (cmLock(SC[n])) return cmFirstOf(n);
      // Finding 011: a lesson's cards open only after its Check the Goal (the course map and saved places included).
      if (SC[n].screen === "concept" && SC[n].lessonNo) { var ck = -1; SC.forEach(function (x, j) { if (ck < 0 && x.screen === "check" && x.lessonNo === SC[n].lessonNo && j < n) ck = j; }); if (ck >= 0 && goalNeeded(gkey(SC[ck]))) return ck; }
      return n;
    }
    /** The course map: all six units; the current one expanded with its lessons (released by date for this class group,
        approved for this viewer), later ones collapsed and visibly locked. Text, not color alone, says what is locked. */
    function firstMeeting() {
      return GL.F.path !== "col" && GL.screens.some(function (s) {
        return s.screen === "concept" && s.placement && s.placement.split("@")[0] === DAY1.lesson;
      });
    }
    function cmMap() {
      var D = root.SL_DATA || {}, units = (D.units && D.units.units) || [], cur = GL.pieces.unit || 1, t = X && X.today ? X.today() : "";
      var first = api.firstMeetings ? api.firstMeetings(GL.group) : {}, here = {}; GL.F.placements.forEach(function (p) { here[p.id] = 1; });
      var fmt = function (d) { try { return X.fmtShort ? X.fmtShort(d) : d; } catch (e) { return d; } };
      var idx = function (scr) { var j = -1; GL.screens.forEach(function (s, n) { if (j < 0 && s.screen === scr) j = n; }); return j; };
      // Finding 010: the class wrap-up (and Apply) stay one click away, so a student still working toward 80 can follow the class.
      var topItems = [["agenda", cmx("agendaLink")], ["journal", tl(TITLES.journal)], ["apply", cmx("applyLink")], ["wrap", cmx("wrapLink")]].filter(function (x) { return idx(x[0]) >= 0; }).map(function (x) {
        var j = idx(x[0]); return '<li><button type="button" class="cm-maplink' + (GL.i === j ? " is-current" : "") + '" data-cm-go="' + j + '"' + (GL.i === j ? ' aria-current="step"' : "") + ">" + view.esc(x[1]) + "</button></li>"; }).join("");
      var msParams = new URLSearchParams(location.search);
      msParams.set('lang',lng()); msParams.set('from','today'); msParams.set('dark',document.documentElement.getAttribute('data-theme')==='dark'?'1':'0');
      topItems += '<li><a class="cm-maplink" href="my-speeches.html?'+view.esc(msParams.toString())+'">'+(lng()==='es'?'Mis discursos':'My Speeches')+'</a></li>';
      var unitHtml = units.map(function (u) {
        var info = X.unitInfo ? X.unitInfo(u) : { open: true }, isCur = u.id === cur, title = tlx(u.title), list = "";
        var pls = (api.manifest.placements || []).filter(function (p) { return p.kind === "initial" && p.lesson.indexOf("u" + u.id + "-") === 0 && !p.awaiting; })
          .sort(function (a, b) { return keyOrder(a.key) - keyOrder(b.key) || (a.order || 0) - (b.order || 0); });
        var seen = {}; pls = pls.filter(function (p) { if (seen[p.lesson]) return false; seen[p.lesson] = 1; return true; });
        if (isCur) list = '<ul class="cm-maplist">' + (Number(u.id)===6?bitzerIntro(lng()==="es"):"") + pls.map(function (p, mapIndex) {
          var item = root.SLToday && root.SLToday.roster[p.lesson];
          var prefix = item ? '<span class="tdNum">'+item[0]+'</span>' : '';
          var pid = p.lesson + "@" + p.key, L = LCACHE_PUBLIC(p.lesson), name = L ? tl(L.title) : null, d = first[pid];
          if (item && voiceTitles[p.lesson]) name = voiceTitles[p.lesson][lng()];
          if (item && p.lesson==="u1-symbols-and-meaning") name=Lx("My Virtual Locker","Mi casillero virtual");
          if (here[pid]) { var later = firstMeeting() && p.lesson !== DAY1.lesson, j = -1; GL.screens.forEach(function (s, n) { if (j < 0 && (!later && s.key === p.key && s.screen === "goals" || s.placement === pid)) j = n; });
            var on = GL.screens[GL.i] && (GL.screens[GL.i].placement ? GL.screens[GL.i].placement === pid : !later && GL.screens[GL.i].key === p.key);
            if (j >= 0 && cmLock(GL.screens[j])) return '<li><span class="cm-maplink is-locked" data-cm-locked="' + view.esc(p.lesson) + '"><span aria-hidden="true">🔒</span> ' + view.esc(name || p.lesson) + ' <span class="cm-tag">' + cmx("unlock80") + "</span></span></li>";
            return '<li><button type="button" class="cm-maplink' + (later ? "" : " is-today") + (on ? " is-current" : "") + '" data-cm-go="' + j + '"' + (on ? ' aria-current="step"' : "") + ">" + prefix + view.esc(name || p.lesson) + (later && mapIndex>1 ? "" : '<span class="cm-tag">' + (later ? Lx("Up next", "Después") : cmx("today")) + "</span>") + (function () { try { var g0 = root.SLSkill && root.SLSkill.gate ? root.SLSkill.gate(p.lesson, GL.F.path) : null; return g0 && g0.required && g0.met ? ' <span class="cm-tag">' + cmx("completed") + "</span>" : ""; } catch (e0) { return ""; } })() + "</button></li>"+comicLink19(p.lesson,lng()==="es"); }   // TA6.1: today's lesson also shows Completed
          if (!name) return '<li><span class="cm-maplink is-locked">' + cmx("soon") + "</span></li>";
          // TA6.1 (D3): every approved lesson of an open module is open for learning and review (no per-lesson date lock;
          // dated class pages keep their schedule). "Completed" = SkillScore 80 or a teacher's authorization (the gate).
          var SG = root.SLSkill, gg = null; try { gg = SG && SG.gate ? SG.gate(p.lesson, GL.F.path) : null; } catch (eg) { gg = null; }
          // TA6.2f §2: "Completed" follows moduleProgress (SkillScore lessons: the gate; lessons without a challenge: every card finished).
          var recP = (loadP().placements || {})[pid] || {}, doneP = gg && gg.required !== false ? !!(gg && gg.required && gg.met && gg.by) : !!recP.finished;
          var qc = api.ccStatus(p.lesson).state;
          if (/^u1-/.test(p.lesson) && qc !== "none" && p.lesson!==DAY1.lesson) doneP = qc==="complete" || qc==="honored";
          return '<li><a class="cm-maplink" href="#/concept/' + view.esc(p.lesson) + '">' + prefix + view.esc(name) + (doneP ? ' <span class="cm-tag">' + cmx("completed") + "</span>" : "") + "</a></li>"+comicLink19(p.lesson,lng()==="es");
        }).join("") + "</ul>";
        // TA6.1 labels (D8, Spanish for fluent review): Current Module / Open for Learning and Review / Opens [date].
        var state = root.SLBeta && info.open && u.id > 1 ? Lx("Review draft", "Borrador para revisión") : isCur ? cmx("current") : info.open ? cmx("openLearn") : (info.at ? cmx("opens", { d: X.fmtAt ? X.fmtAt(info.at) : fmt(String(info.at).slice(0, 10)) }) : cmx("locked"));   // TA6.1 acceptance: one complete date format everywhere (weekday, date, release time)
        var body = isCur ? list : info.open ? '<p class="cm-mapnote"><a href="#/unit/' + u.id + '">' + cmx("openUnit") + "</a></p>" : "";
        return '<li class="cm-unit' + (isCur ? " is-current" : "") + (info.open ? "" : " is-locked") + '" data-module="' + u.id + '"><details' + (isCur ? " open" : "") + "><summary>" + (info.open ? "" : '<span aria-hidden="true">🔒 </span>') +
          view.esc(Lx("Module ", "Módulo ") + u.id + " · " + title) + (state ? '<span class="cm-mapstate">' + view.esc(state) + "</span>" : "") + "</summary>" + body + "</details></li>";
      }).join("");
      var unitN = cur, n = (api.manifest.placements || []).filter(function (p) { return p.kind === "initial" && p.lesson.indexOf("u" + unitN + "-") === 0; }).map(function (p) { return p.lesson; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length;
      return '<nav class="cm-map" id="cm-map" aria-label="' + cmx("map") + '"><div class="cm-mapin"><button type="button" class="cm-mapclose" data-cm-map="close" aria-label="' + cmx("closeMap") + '">×</button>' +
        // TA6.2f §2: the count is filled from moduleProgress (cmMapCount), the same numbers as the dashboard and sidebar.
        '<p class="cm-maph">' + cmx("myCourse") + '</p><p class="cm-mapsub" data-cm-mapcount="' + unitN + '">' + view.esc(Lx("Module ", "Módulo ") + unitN) + "</p>" +
        '<ul class="cm-maptop">' + topItems + '</ul><ul class="cm-units">' + unitHtml + "</ul>" +
        '<div class="cm-mapfoot"><ul><li><a href="#/unit/' + unitN + '/lessons">' + cmx("unitLinks") + '</a></li><li><a href="#/unit/' + unitN + '/guide">' + cmx("guide") + '</a></li><li><a href="#/unit/' + unitN + '/labs">' + cmx("labs") + "</a></li>" +
        '<li><button type="button" class="linkbtn" data-gl-mode="full">' + cmx("full") + "</button></li></ul>" + (X.supportToggle ? '<div class="cm-support" data-notr>' + X.supportToggle(true) + "</div>" : "") + "</div></div></nav>";
    }
    function LCACHE_PUBLIC(id) { return LCACHE[id] || null; }
    /** One audio row (the existing player; nothing new plays): Listen controls for the given narration ids. */
    function cmAudio(items) {
      var h = items.map(function (x) { return narrDay(x[0], "mini", { subject: x[1] }); }).filter(Boolean).join(" ");
      return h ? '<div class="cm-audio">' + h + "</div>" : "";
    }
    function cmObjBox(label, text, nid, subj) {
      return '<div class="cm-obj"><p class="cm-objk">' + view.esc(label) + " " + narrDay(nid, "mini", { subject: subj }) + '</p><p class="cm-objt">' + view.esc(text) + "</p></div>";
    }
    /** Consistency audit A-1 (Nov 29): when the day's objective is broader than this lesson's own learning objective, say which
        part this lesson teaches (the lesson's objective, word for word). */
    function cmFocus(s, dayLearn) {
      var ob = s && s.lessonData && s.lessonData.objectives, own = ob ? tl(GL.F.path === "col" && ob.college ? ob.college : ob.learn) : "";
      if (!own || !dayLearn || own.trim() === String(dayLearn).trim()) return "";
      return '<p class="cm-focus"><b>' + view.esc(Lx("This lesson's focus:", "El enfoque de esta lección:")) + "</b> " + view.esc(own) + "</p>";
    }
    /** TA3 decisions (§3): a lesson with its own goals may carry its own success criteria (objectives.success, EN/ES lists). */
    function cmOwnSuccess(s) {
      var sc = s && s.own && s.lessonData && s.lessonData.objectives && s.lessonData.objectives.success, items = sc ? (sc[lng()] || sc.en || []) : [];
      if (!items.length) return "";
      return '<h3 class="sl2-h3">' + view.esc(gx("success")) + " " + narrDay("goal:" + s.lessonData.id + ":success", "mini", { subject: gx("success") }) + '</h3><ul class="cm-success">' + items.map(function (x) { return "<li>" + view.esc(x) + "</li>"; }).join("") + "</ul>";
    }
    function cmGoals(s) {
      var D = root.SL_DATA || {}, d = ((D.lessons && D.lessons.days) || {})[s.key] || {};
      // A lesson with its own goals on a shared day (Symbols and Meaning candidate): the lesson's own objectives.
      if (s.own && s.lessonData && s.lessonData.objectives) { var ob = s.lessonData.objectives; d = { learn: ob.learn, lang: ob.lang, col: ob.college }; }
      var col = GL.F.path === "col" && d.col;
      var learn = col ? tl(d.col) : tl(d.learn), lang = tl(d.lang);
      var pend = cmPendingLock(s), PL = pend && LCACHE[pend.prev];
      return '<p class="cm-kick">' + view.esc(cmx("getReady", { n: s.lessonNo || 1 })) + '</p><h2 class="cm-ch">' + view.esc(cmx("whatLearn")) + "</h2>" +
        (pend ? '<p class="cm-tl-note" role="note">' + view.esc(cmx("tlPend", { p: PL ? tl(PL.title) : pend.prev })) + "</p>" : "") +
        (learn ? cmObjBox(col ? cmx("colObj") : cmx("learnObj"), learn, (s.own ? "goal:" + s.lessonData.id : "day:" + s.key) + ":" + (col ? "col" : "learn"), Lx("the learning objective", "el objetivo de aprendizaje")) : "") +
        (lang ? cmObjBox(cmx("langObj"), lang, (s.own ? "goal:" + s.lessonData.id : "day:" + s.key) + ":lang", Lx("the language objective", "el objetivo de lenguaje")) : "") +
        cmFocus(s, learn) +
        '<p class="cm-note">' + view.esc(cmx("noSubmit")) + "</p>" +
        cmOwnSuccess(s) +
        '<details class="cm-fold"><summary>' + cmx("allGoals") + "</summary>" + (GL.pieces.objectives || "") + (GL.pieces.success ? '<h3 class="sl2-h3">' + gx("success") + "</h3>" + GL.pieces.success : "") + "</details>";
    }
    /* Finding 011 (Mr. Bennett, Nov 29, 2026): Check the Goal = understanding what I will learn. Continue stays disabled
       until every goal-check question of that planned day is answered correctly (unlimited attempts, never graded); the
       answer is never shown before an attempt, and wrong answers get the choice's own feedback, not the answer. Success
       says "You're ready to learn!" and is kept (speakup-learn-v1 goals: day id → date, never the answers). Teacher view
       and a teacher's authorization (code on the student's device; date only) are never blocked. */
    function goalId(key) { return key + (GL && GL.F && GL.F.path === "col" ? ":col" : ""); }
    function goalRec(key) { var P = loadP(); return P.goals && P.goals[goalId(key)] || null; }
    // Module 1 only for now (the overnight directive does not authorize expansion into Modules 2–6).
    // A goal key is the planned day ("w01d1") or, for a lesson with its own goals on a shared day, "w01d1.<lesson id>".
    function gkey(s) { return s.gid || s.key; }
    function goalChecks(gk) { if (!GL || !GL.F) return []; if (gk.indexOf(".") < 0) return GL.F.checksByKey[gk] || []; var x = (GL.screens || []).filter(function (s) { return s.gid === gk; })[0]; return x ? x.checks || [] : []; }
    function goalPending(key) { return !!(GL && GL.F && goalChecks(key).length) && (GL.pieces && GL.pieces.unit) === 1 && !ctx().teacher && !testerFree() && !goalRec(key); }
    function goalNeeded(key) { return goalPending(key) && !cmTeacherLed(); }   // D-010-1: in a teacher-led class the check stays pending, not blocking
    /** D-010-1: the student's entry to Teacher-Led Classroom Mode (the class code the teacher shows today). */
    function cmClassJoin() {
      return "";   // Module 1 beta.3 (Dec 10, 2026): no Teacher-Led class code in this build
      if (!GL || GL.day !== todayIso() || cmTeacherLed() || ctx().teacher) return "";
      return '<details class="cm-classjoin sl2-noprint"><summary>' + view.esc(cmx("tlAsk")) + '</summary><p class="sl2-small">' + view.esc(cmx("tlAskT")) + "</p>" +
        '<p><label>' + view.esc(cmx("tlCode")) + ' <input type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" class="cm-class-code" id="cm-class-code"></label> ' +
        '<button type="button" class="btn" data-cm-classjoin="1">' + view.esc(cmx("tlJoin")) + '</button></p><p class="sl2-small" role="status" aria-live="polite" id="cm-class-msg"></p></details>';
    }
    /** RC7 (D-010-2): what this student still has to finish on their own in today's lessons, each with a button that
        resumes it (Check the Goal, or the lesson's SkillScore Challenge). Nothing here is awarded or recorded. */
    function cmPending() {
      if (!GL || !GL.screens || ctx().teacher) return [];
      var out = [], seen = {}, S = root.SLSkill, SC = GL.screens;
      SC.forEach(function (x, n) {
        if (x.screen !== "concept" || !x.lessonData || !x.lessonNo || x.optional || x.fallbackOf || (x.place && x.place.kind !== "initial") || seen[x.lessonData.id]) return;
        seen[x.lessonData.id] = 1;
        var t = tl(x.lessonData.title), ck = -1; SC.forEach(function (y, k) { if (ck < 0 && y.screen === "check" && y.lessonNo === x.lessonNo) ck = k; });
        if (ck >= 0 && goalPending(SC[ck].key)) out.push({ kind: "goal", title: t, go: ck });
        try { var g = S && S.gate ? S.gate(x.lessonData.id, GL.F.path) : null; if (g && g.required && !g.met) out.push({ kind: "skill", title: t, end: n, best: g.best || 0 }); } catch (e) {}
      });
      return out;
    }
    function cmPendingHtml() {
      var P = cmPending(); if (!P.length) return '<p class="cm-tl-none">' + view.esc(cmx("tlNone")) + "</p>";
      return '<div class="cm-tl-pending"><p class="cm-tl-ph">' + view.esc(cmx("tlList")) + '</p><ul>' + P.map(function (x) {
        return x.kind === "goal" ? '<li>' + view.esc(cmx("tlGoalItem", { p: x.title })) + ' <button type="button" class="linkbtn sl2-noprint" data-cm-go="' + x.go + '">' + view.esc(cmx("tlResume")) + "</button></li>"
          : '<li>' + view.esc(cmx("tlSkillItem", { p: x.title, b: String(x.best) })) + ' <button type="button" class="linkbtn sl2-noprint" data-cm-goend="' + x.end + '">' + view.esc(cmx("tlResume")) + "</button></li>";
      }).join("") + "</ul></div>";
    }
    function cmClassBanner() {
      if (!cmTeacherLed()) return "";
      return '<div class="cm-teacherled" role="note"><p class="cm-tl-h"><span aria-hidden="true">👩‍🏫 </span>' + view.esc(cmx("tlOn")) + "</p><p>" + view.esc(cmx("tlOnT")) +
        ' <button type="button" class="linkbtn sl2-noprint" data-cm-classoff="1">' + view.esc(cmx("tlOff")) + "</button></p>" + cmPendingHtml() + '<p class="sl2-small">' + view.esc(cmx("tlSync")) + "</p></div>";
    }
    function cmGoalReady(key, fresh) {
      var g = goalRec(key), fmt = function (d) { try { return X.fmtShort ? X.fmtShort(d) : d; } catch (e) { return d; } };
      if (!g) return "";
      return '<div class="cm-ready" role="status"><p class="cm-ready-h"><span aria-hidden="true">✓ </span>' + view.esc(cmx("ready")) + "</p><p>" +
        view.esc(fresh ? cmx("readyT") : g.by === "teacher" ? cmx("readyTeacher", { d: fmt(g.on) }) : cmx("readyBefore", { d: fmt(g.on) })) + "</p></div>" +
        // Finding 015: Duke celebrates a goal check the student answered (not a teacher's authorization).
        (g.by === "check" && root.SLDuke ? root.SLDuke.html("goalSuccess", { lang: lng(), context: key, compact: true }) : "");
    }
    function cmGoalOvr(key) {
      return "";   // Module 1 beta.3: no teacher-code override in this build
      var k = view.esc(key);
      return '<details class="sk-ovr sl2-noprint"><summary>' + cmx("goalOvr") + '</summary><p class="sl2-small">' + cmx("goalOvrT") + "</p>" +
        (X && X.teacherOn && X.teacherOn() ? "" : '<p><label>' + cmx("code") + ' <input type="password" autocomplete="off" class="cm-goal-code" id="cm-goal-code-' + k + '"></label></p>') +
        '<p><button type="button" class="btn" data-goal-ovr="' + k + '">' + cmx("allow") + '</button></p><p class="sl2-small" role="status" aria-live="polite" id="cm-goal-msg-' + k + '"></p></details>';
    }
    function cmCheck(s) {
      var D = root.SL_DATA || {}, d = ((D.lessons && D.lessons.days) || {})[s.key] || {};
      if (s.own && s.lessonData && s.lessonData.objectives) { var ob0 = s.lessonData.objectives; d = { learn: ob0.learn, lang: ob0.lang, col: ob0.college }; }
      var col = GL.F.path === "col" && d.col, learn = col ? tl(d.col) : tl(d.learn), lang = tl(d.lang);
      var need = goalNeeded(gkey(s));
      // TA1-13 (Mr. Bennett, Nov 30): each question sits directly under the objective it asks about (aligns: learn, lang or col;
      // a lesson's own check uses that lesson's objectives), with the objective's narration when an approved recording exists.
      var objOf = function (c) {
        var dd = d, own = !!s.own;
        if (!own && c.lesson && LCACHE[c.lesson] && LCACHE[c.lesson].objectives) { var o2 = LCACHE[c.lesson].objectives; dd = { learn: o2.learn, lang: o2.lang, col: o2.college }; own = true; }
        var f = c.aligns === "col" && dd.col ? "col" : c.aligns === "lang" && dd.lang ? "lang" : "learn";
        return { label: f === "col" ? cmx("colObj") : f === "lang" ? cmx("langObj") : cmx("learnObj"), text: tl(dd[f]), nid: (own ? "goal:" + (c.lesson || s.lessonData.id) : "day:" + s.key) + ":" + f,
          subj: f === "lang" ? Lx("the language objective", "el objetivo de lenguaje") : Lx("the learning objective", "el objetivo de aprendizaje") };
      };
      return '<p class="cm-kick">' + view.esc(cmx("quick")) + '</p><h2 class="cm-ch">' + view.esc(cmx("checkH")) + "</h2>" + '<p class="cm-note">' + view.esc(cmx("goalRule")) + "</p>" +
        goalChecks(gkey(s)).map(function (c) {
          var k = Object.assign({}, c, { id: c.key + c.id }), ob = objOf(c);
          return '<div class="gl-objcheck cm-choices cg-item" data-gl-objcheck="' + view.esc(k.id) + '">' + (ob.text ? cmObjBox(ob.label, ob.text, ob.nid, ob.subj) : "") +
            // Dec 7 (choice-ids scheme): the question, then each choice as its own clip in the order shown; otherwise one clip.
            cmAudio(core.checkScheme({ narration: api.narration }) === "choice-ids" ? [[c.nid, Lx("the question", "la pregunta")]].concat((c.options || []).map(function (op, i) { return [c.nid + ":opt-" + op.id, Lx("choice ", "opción ") + String.fromCharCode(65 + i)]; }))
              : [[c.nid, Lx("the question and choices", "la pregunta y las opciones")]]) + view.checkInteractive(k, Object.assign(glOpts(), { gate: true })) + "</div>"; }).join("") +
        '<div id="cm-ready-box">' + cmGoalReady(gkey(s), false) + "</div>" + (need ? cmClassJoin() + cmGoalOvr(gkey(s)) : cmTeacherLed() && goalPending(gkey(s)) ? '<p class="cm-tl-note" role="note">' + view.esc(cmx("tlGoal")) + "</p>" : "");
    }
    /** TA6.2 (Dec 2, 23:23): the five named phases of a class meeting. Every screen belongs to one; only phases the
        meeting actually has are shown. */
    var PHASES = ["ready", "connect", "learn", "practice", "show"];
    function phaseOf(s) { var k = s && s.screen; return k === "agenda" ? "ready" : k === "journal" || k === "share" ? "connect" : k === "apply" ? "practice" : k === "wrap" ? "show" : "learn"; }
    function cmPhases() { var have = {}; GL.screens.forEach(function (x) { have[phaseOf(x)] = 1; }); return PHASES.filter(function (p) { return have[p]; }); }
    function cmPhaseStrip(s) {
      if (root.SLToday) return root.SLToday.pathway(GL.screens, s, phaseOf, cmx, view.esc);
      var ps = cmPhases(), cur = phaseOf(s);
      return '<ol class="cm-phases" aria-label="' + view.esc(cmx("phases")) + '">' + ps.map(function (p, j) {
        var here = p === cur, past = ps.indexOf(cur) > j;
        return '<li class="cm-ph' + (here ? " is-here" : past ? " is-past" : "") + '" data-cm-phase="' + p + '"' + (here ? ' aria-current="step"' : "") + '><span class="cm-ph-n" aria-hidden="true">' + (j + 1) + "</span>" + view.esc(cmx("ph_" + p)) + "</li>";
      }).join("") + "</ol>";
    }
    // Keep the approved bilingual project wording shared by My Modules and the guide.
    api.projectLabels = function () {
      return { title: Lx("Current module project", "Proyecto del módulo actual"),
        link: Lx("Requirements and rubric", "Requisitos y rúbrica") };
    };
    function meetingGoal(F, pieces) {
      var placement = F.placements.find(function (p) { return !p.fallback && !(p.repeat && p.repeat.finished) && p.lessonData && p.lessonData.objectives; });
      var o = placement && placement.lessonData.objectives;
      return (o && tl(F.path === "col" && o.college ? o.college : o.learn)) || pieces.focus || pieces.title || "";
    }
    function cmGoal() {
      // The day's learning objective(s) from lessons.json (authoritative), one per planned day of the meeting.
      var D = root.SL_DATA || {}, days = (D.lessons && D.lessons.days) || {}, seen = {}, out = [];
      var nids = [];
      GL.F.keys.forEach(function (k) { var col = GL.F.path === "col" && d0(k) && d0(k).col && d0(k).col.learn, d = days[k], o = d && (col ? d.col.learn : d.learn), t = o ? tlx(o) : ""; if (t && String(t).trim() && !out.length && !seen[t]) { seen[t] = 1; out.push(t); nids.push("day:" + k + ":" + (col ? "col" : "learn")); } });
      function d0(k) { return days[k]; }
      if (!out.length) {
        var goal = meetingGoal(GL.F, GL.pieces);
        if (goal) out.push(goal);
      }
      /* Phase 2 (Dec 10, 2026; Mr. Bennett's walkthrough, approved 22:34): one Listen on the visible goals. One goal: its own
         recording (day:<key>:learn, the same words; audioState plays it only when it matches). Two or more: one Listen that
         plays them in order (js/narration.js), each one's own control folded into it. */
      var mini = nids.map(function (id) { return narrDay(id, "mini", { subject: Lx("today's goal", "la meta de hoy") }); }), have = mini.filter(Boolean).length;
      /* Jan 6 readiness (Dec 15, 2026; Mr. Bennett, 07:12 CT): Day 1 showed two Listen players side by side, the step's Listen
         ("this step: directions, then the reading") and a second one for the goals. The step's Listen already plays the goal
         recordings in page order, so the goals' own controls are folded into it, as in the wrap-up (wrapAud): narration.js
         hides [data-nr-seqonly] while the step's Listen is shown and still plays them in the sequence; with fewer than two
         recordings on the screen they show on their own. No recording is dropped or changed. */
      var ctl = have ? '<span data-nr-seqonly>' + mini.filter(Boolean).join(" ") + "</span>" : "";
      return out.length ? '<div class="cm-goal" data-cm-goal><p class="cm-kick">' + view.esc(cmx("goalH")) + (ctl ? " " + ctl : "") + "</p>" + '<p class="cm-goal-t">' + view.esc(out[0]) + '</p></div>' : "";
    }
    function cmAgenda() {
      var P = GL.pieces, screens = GL.screens;
      var now = [], detail = [];
      function fold(label, body) {
        return body ? '<details class="cm-fold ag-fold"><summary>' + view.esc(label) + '</summary>' + body + '</details>' : "";
      }
      function item(title, time, note) {
        return '<li><span>' + view.esc(title) + '</span>' +
          (time ? '<small>' + view.esc(time) + '</small>' : '') +
          (note ? '<p>' + view.esc(note) + '</p>' : '') + '</li>';
      }
      function list(items) { return items.length ? '<ol class="ag-list">' + items.join("") + '</ol>' : ""; }
      var first = firstMeeting();
      screens.forEach(function (step) {
        var title, time = "", note = "", future = false;
        if (step.screen === "journal") {
          title = cmx("journalShare"); time = Lx("10 min writing", "10 min de escritura"); note = cmx("journalShareT");
        } else if (step.screen === "concept") {
          title = tl(step.title); note = step.lessonData ? tl(step.lessonData.summary) : "";
          if (step.optional) title = Lx("Optional · ", "Opcional · ") + title;
          if (first && step.placement.split('@')[0] === DAY1.lesson) title = Lx('Finding Your Voice','Encuentra tu voz');
          if (step.minutes && !(first && step.placement.split("@")[0] === DAY1.lesson)) time = Lx("About ", "Aprox. ") + step.minutes + " min";
          future = first && step.placement.split("@")[0] !== DAY1.lesson;

        } else if (step.screen === "apply") { title = tl(TITLES.apply); note = cmx("applyT"); }
        else if (step.screen === "wrap") { title = cmx("wrap"); note = cmx("wrapT"); }
        else return;
        if (!future) { now.push(item(title, time)); detail.push(item(title, time, note)); }
      });
      if (P.speech) {
        var ix = P.journalId ? 1 : 0;
        var presentation = item(Lx("Present and listen","Presenta y escucha"));
        now.splice(ix,0,presentation); detail.splice(ix,0,presentation);
      }
      var resume = GL.agendaReturn > 0 && screens[GL.agendaReturn] ? GL.agendaReturn : 0;
      var action = '<button class="btn primary ag-action sl2-noprint" type="button" ' +
        (resume ? 'data-ag-resume data-cm-go="' + resume + '"' : 'data-cm-step="1"') + '>' +
        view.esc(resume ? Lx("Continue where you left off", "Continuar donde lo dejaste") :
          Lx("Start today’s learning", "Empezar la lección de hoy")) + ' →</button>';
      var D0 = root.SL_DATA || {}, blk = D0.calendar && D0.calendar.block && D0.calendar.block.minutes;   // Dec 14: the meeting length, from the calendar
      return '<div class="ds-agenda-hero"><div><p class="cm-kick">' + view.esc(cmx("yourMeeting")) + '</p><h2 class="cm-ch">' + view.esc(Lx("Today’s Agenda","Agenda de hoy")) + '</h2><p class="ds-agenda-line">' + view.esc(first ? Lx("Finding Your Voice", "Encuentra tu voz") : P.title || cmx("planH")) + '</p>' + '</div><img src="media/phase1/today-plan-960.webp" srcset="media/phase1/today-plan-960.webp 960w, media/phase1/today-plan-1600.webp 1600w" sizes="(max-width: 620px) 100vw, 560px" alt="" decoding="async"></div>' + cmGoal() +
        '<p class="cm-kick ag-label">' + Lx("Today’s activities","Actividades de hoy") + '</p>' + list(now) +
        (P.important || "") + '<div data-ag-open></div>' + action +
        fold(Lx("View full agenda", "Ver la agenda completa"),
          (blk ? '<p>' + view.esc(cmx("meetingLen", {m:blk})) + '</p>' : '') + list(detail) + (P.moreGoals || "") + (!screens.some(function(x){return x.screen === "concept";}) ? P.directionBlock || "" : "") +
          cmAudio(GL.F.keys.map(function (k) { return ["day:" + k + ":agenda", Lx("the agenda", "la agenda")]; })));
    }
    /* 008: the journal timer. Optional and never advances the class: Start / Pause / Resume / Reset / Hide, the teacher's
       duration (10 minutes) or approved extended time, elapsed time measured from the clock (accurate after sleeping tabs),
       and the state kept for this class day in this browser (speakup-timer-v1: date, minutes, start time, elapsed, hidden). */
    var TKEY = "speakup-timer-v1", TT = null, CMSEEN = {};
    function tLoad() { var t = null; try { t = JSON.parse(root.localStorage.getItem(TKEY) || "null"); } catch (e) {} return t && t.day === GL.day ? t : { day: GL.day, min: (root.SLSupports && root.SLSupports.journalMinutes && root.SLSupports.journalMinutes()) || 10 /* Finding 019: the teacher-set journal time */, startedAt: null, elapsed: 0, hidden: false }; }
    function tSave(t) { try { root.localStorage.setItem(TKEY, JSON.stringify({ day: t.day, min: t.min, startedAt: t.startedAt, elapsed: t.elapsed, hidden: !!t.hidden })); } catch (e) {} }
    function tLeft(t) { var el = t.elapsed + (t.startedAt ? Date.now() - t.startedAt : 0); return Math.max(0, t.min * 60000 - el); }
    function tFmt(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); }
    function cmTimer() {
      var t = tLoad(), left = tLeft(t), run = !!t.startedAt;
      if (t.hidden) return '<div class="cm-timer is-hidden"><button type="button" class="btn" data-cm-timer="show">' + Lx("Show the writing timer", "Mostrar el temporizador") + "</button></div>";
      var opt = function (m, lab) { return '<option value="' + m + '"' + (t.min === m ? " selected" : "") + ">" + lab + "</option>"; };
      var pct = Math.round(100 * (1 - left / (t.min * 60000)));
      return '<div class="cm-timer" data-cm-timerbox><p class="cm-kick">' + Lx("Writing time", "Tiempo para escribir") + '</p>' +
        '<div class="cm-ring" style="--p:' + pct + '"><span class="cm-time" id="cm-time" role="timer" aria-label="' + Lx("Time left", "Tiempo restante") + '">' + tFmt(left) + "</span></div>" +
        '<p class="cm-tbtns">' + (left <= 0 ? "" : '<button type="button" class="btn primary" data-cm-timer="' + (run ? "pause" : "start") + '">' + (run ? Lx("Pause", "Pausar") : t.elapsed > 0 ? Lx("Resume", "Reanudar") : Lx("Start", "Iniciar")) + "</button> ") +
        '<button type="button" class="btn" data-cm-timer="reset">' + Lx("Reset", "Reiniciar") + '</button> <button type="button" class="btn" data-cm-timer="hide">' + Lx("Hide timer", "Ocultar") + "</button></p>" +
        '<label class="cm-tdur">' + Lx("Time", "Tiempo") + ' <select data-cm-timer="min"' + (run ? " disabled" : "") + ">" + opt(10, Lx("10 minutes (class)", "10 minutos (clase)")) + opt(15, Lx("15 minutes (extended time)", "15 minutos (tiempo extendido)")) + opt(20, Lx("20 minutes (extended time)", "20 minutos (tiempo extendido)")) + "</select></label>" +
        '<p class="cm-note">' + (left <= 0 ? Lx("Time is up. Finish your thought; Continue when your class is ready.", "Se acabó el tiempo. Termina tu idea; continúa cuando tu clase esté lista.") : Lx("Time is a guide, not a deadline.", "El tiempo es una guía, no una fecha límite.")) + '</p><p class="sr" role="status" aria-live="polite" id="cm-tlive"></p></div>';
    }
    function tTick() {
      if (TT) { root.clearInterval(TT); TT = null; }
      var t = tLoad(); if (!t.startedAt) return;
      TT = root.setInterval(function () {
        var el = $("cm-time"); if (!el || !GL) { root.clearInterval(TT); TT = null; return; }
        var t2 = tLoad(), left = tLeft(t2); el.textContent = tFmt(left);
        var ring = el.parentNode; if (ring) ring.style.setProperty("--p", Math.round(100 * (1 - left / (t2.min * 60000))));
        var live = $("cm-tlive"), s = Math.ceil(left / 1000);
        if (live && (s === 300 || s === 60)) live.textContent = s === 300 ? Lx("Five minutes left.", "Quedan cinco minutos.") : Lx("One minute left.", "Queda un minuto.");
        if (left <= 0) { t2.elapsed = t2.min * 60000; t2.startedAt = null; tSave(t2); root.clearInterval(TT); TT = null; cmRedrawCard(); var l2 = $("cm-tlive"); if (l2) l2.textContent = Lx("Writing time is up.", "Se acabó el tiempo para escribir."); }
      }, 1000);
    }
    /* Module 1 artwork R02 (Dec 3): an optional illustration on a journal screen, from data/prototypes/journal-art.json
       ({ journals: { j01: image } }). The real prompt, frames and Stand & Share are unchanged; the picture comes after them.
       Shown while the file is listed and approved, or for staff (preview, teacher view, local copy). Public packages hold the
       file until Mr. Bennett clears it (tools/release/public-tree.mjs PRIVATE_PROTOTYPES). */
    var JART = null, jartAsked = false;
    function jartFor(id) {
      if (!id) return null;
      var Dd = root.SL_DATA || {}, P = Dd.prototypes;
      if (!(P && P.files && P.files.indexOf("journal-art.json") >= 0)) return null;
      if (!JART && !jartAsked && root.SLProtoFetch) { jartAsked = true; root.SLProtoFetch("journal-art.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (j) { JART = j || {}; if (j) cmRedrawCard(); }); }
      var staff = false; try { staff = !!(root.SLBuild && root.SLBuild.preview) || !!ctx().teacher || isLocal(); } catch (e) {}
      return JART && JART.journals && JART.journals[id] && (JART.status === "approved" || staff) ? JART.journals[id] : null;
    }
    function cmJournal() {
      var P = GL.pieces, art = jartFor(P.journalId);
      return '<div class="cm-jgrid"><div class="cm-jmain"><p class="cm-kick">' + view.esc(cmx("jKick", { n: P.number || "" })) + '</p><h2 class="cm-ch">' + view.esc(P.journalTitle || tl(TITLES.journal)) + "</h2>" +
        (P.journalBody || P.journal || "") + (P.journalId ? cmAudio([["journal:" + P.journalId + ":prompt", Lx("the journal prompt", "la pregunta del diario")], ["journal:" + P.journalId + ":frames", Lx("the sentence starters", "los inicios de oración")]]) : "") +
        '<p class="cm-note">' + gx("handwritten") + "</p>" + (art ? '<div class="cm-jart" data-cm-jart="' + view.esc(P.journalId) + '">' + view.figure(art, { lang: lng(), teacher: false }) + "</div>" : "") + "</div>" + cmTimer() + "</div>";
    }
    function cmShare() {
      var P = GL.pieces;
      return '<p class="cm-kick">' + view.esc(cmx("shareKick")) + '</p><h2 class="cm-ch">' + view.esc(tl(TITLES.share)) + "</h2>" + (P.share || "") +
        (P.journalId ? cmAudio([["journal:" + P.journalId + ":share", Lx("the Stand & Share instructions", "las instrucciones de Levántate y comparte")]]) : "");
    }
    function cmWrap() {
      var P = GL.pieces, codes = wrapCodes(), fold = firstMeeting() && GL.F.keys.length > 1;
      return '<p class="cm-kick">' + view.esc(cmx("wrapKick")) + '</p><h2 class="cm-ch">' + view.esc(cmx("wrapH")) + "</h2>" +
        (P.exit ? '<p><b>' + gx("exitRefl") + ":</b> " + view.esc(P.exit) + "</p>" + wrapAud(cmAudio(GL.F.keys.map(function (k) { return ["day:" + k + ":exit", gx("exitRefl")]; }))) : "<p>" + gx("exitCheck") + "</p>") +
        (P.success ? '<h3 class="sl2-h3">' + gx("success") + "</h3>" + (fold ? '<details class="cm-fold"><summary>' + Lx("Check only the goals you practiced today", "Revisa solo las metas que practicaste hoy") + "</summary>" : "") + P.success + wrapAud(cmAudio(GL.F.keys.map(function (k) { return ["day:" + k + ":success", gx("success")]; }))) + (fold ? "</details>" : "") : "") +
        // 006/007 and finding 12: Canvas is named only when this meeting has assigned work; never a pretend submission.
        (P.canvas ? '<div class="cm-assigned"><p class="cm-kick">' + cmx("assigned") + "</p>" + P.canvas + "</div>" : '<p class="cm-note">' + (codes ? Lx("Submit each code and reflection in the matching Canvas assignment. Check Canvas for due dates.", "Entrega cada código con su reflexión en la tarea correspondiente de Canvas. Consulta las fechas de entrega en Canvas.") : cmx("noAssigned")) + "</p>") +
        (GL.pieces.tasks ? '<div class="cm-tasks">' + GL.pieces.tasks(GL.day, !!GL.tasksOpen) + "</div>" : "") +
        '<p class="cm-note">' + gx("noGrade") + "</p>" + codes + finishedEarly();
    }
    /** Dec 14 (next preview): the wrap-up showed a second Listen (the success criteria) beside the step's Listen, which already
        plays the directions and then the success criteria. The section's own control is folded into the step's Listen whenever
        that Listen is shown (narration.js hides [data-nr-seqonly] then and still plays it in the sequence); with only one
        recording on the screen it shows on its own. No recording is dropped. */
    function wrapAud(h) { return h ? '<div data-nr-seqonly>' + h + "</div>" : ""; }
    /** Dec 14 (next preview): today's Quick Check codes, so the copy step is easy to find from the class wrap-up. */
    function wrapCodes() {
      if (!api.ccWrap || (typeof ctx === "function" && ctx().teacher)) return "";
      var seen = {}, items = GL.screens.filter(function (s) { return s.screen === "concept" && s.placement; }).map(function (s) {
        var lid = s.placement.split("@")[0], L = (typeof LCACHE !== "undefined" && LCACHE[lid]) || s.lessonData || {};
        return { lid: lid, title: L.title ? (lng() === "es" ? L.title.es || L.title.en : L.title.en) : lid }; }).filter(function (x) { return /^u1-/.test(x.lid) && (seen[x.lid] ? false : (seen[x.lid] = true)); });
      return items.length ? api.ccWrap(items, lng()) : "";
    }
    /** The heading block: eyebrow, title, subtitle, what this screen is part of, one progress bar. */
    function cmHead(s, i) {
      var X2 = X || {}, date = X2.fmtLong ? X2.fmtLong(GL.day) : GL.day, path = GL.F.path === "col" ? cmx("col") : cmx("hs");
      var lessonScr = s.screen === "goals" || s.screen === "check" || s.screen === "concept";
      var D = root.SL_DATA || {}, u = ((D.units && D.units.units) || []).filter(function (x) { return x.id === GL.pieces.unit; })[0];
      var eyebrow = lessonScr ? Lx("Module ", "Módulo ") + (GL.pieces.unit || "") + (u ? " · " + tlx(u.title) : "") : cmx("today") + " · " + date + " · " + path;
      // A review, a revisit or a short-week fallback keeps its own description (it says the lesson is optional or a review).
      var special = s.screen === "concept" && s.expectKey && s.expectKey !== "concept";
      var title = lessonScr && s.lessonData ? tl(s.lessonData.title) : tl(s.title), sub = s.screen === "concept" && s.lessonData && !special ? tl(s.lessonData.summary) : tl(s.expect); // goals and checks say what the step is (and narrate it)
      var left, right = "", pct;
      if (lessonScr && s.lessonNo) {
        var cards = s.screen === "concept" ? cmCards(s) : (s.place ? cmCards(s) : (s.lessonData ? placementCards(s.lessonData, { kind: "initial" }, GL.F.path) : []));
        var pre = GL.screens.filter(function (x) { return x.lessonNo === s.lessonNo && (x.screen === "goals" || x.screen === "check"); }).length;
        var total = pre + cards.length + 1, at;
        if (s.screen === "concept" && voiceScreen(s)) { at = pre + 1; right = ""; }   // Dec 21 fix 1: the framed seven-step lesson has its own step counter; never the old lesson's "Card 1 of 9"
        else if (s.screen === "concept") { var pk = posKeyFor(s.placement), ci = POS[pk] == null ? 0 : POS[pk]; at = pre + ci + 1; right = ci >= cards.length ? cmx("endPanel") : cmx("cardOf", { n: ci + 1, t: cards.length }); }
        else { at = GL.screens.filter(function (x, n) { return n <= i && x.lessonNo === s.lessonNo; }).length; right = tl(s.title); }
        if (cmLock(s)) { at = 0; right = cmx("unlock80"); sub = s.lessonData ? tl(s.lessonData.summary) : ""; } // Finding 010: a lock panel is not "today's goals"
        var mins = s.lessonData ? placementMinutes(s.lessonData, { kind: "initial" }, GL.F.path) : 0;
        // Dec 14 (next preview): lesson time is named as lesson time, once (on the lesson's goals screen), so it is never
        // read as the length of the class meeting (named on the agenda from the calendar). No estimate is invented.
        if (mins && s.screen === "goals") right += " · " + cmx("aboutLesson", { m: mins });
        left = cmx("lessonOf", { n: s.lessonNo, t: s.lessonCount }); pct = Math.round(100 * at / total);
      } else {
        var ms = GL.screens.filter(function (x) { return x.screen !== "goals" && x.screen !== "check" && x.screen !== "concept"; }), mi = ms.indexOf(s);
        // TA6.2 (Dec 2, 23:23): the phase replaces "Step n of 20" (the bar still shows the whole meeting).
        var ps = cmPhases(); left = cmx("meeting"); right = cmx("phaseOf", { n: ps.indexOf(phaseOf(s)) + 1, t: ps.length, p: cmx("ph_" + phaseOf(s)) }); pct = Math.round(100 * (i + 1) / GL.screens.length); if (mi < 0) mi = 0;
      }
      var ex = (s.screen === "concept" && !special) || cmLock(s) ? "" : narrDay("stage:" + expectId(s.screen === "agenda" && GL.pieces.speech ? "speech" : s.screen === "wrap" ? "reflect" : s.expectKey || s.kind || s.screen) + ":expect", "mini", { subject: gx("expect") });
      if (s.screen === "agenda") return (root.SLToday ? cmPhaseStrip(s) : "") + '<h1 class="cm-eyebrow" id="cm-h" tabindex="-1">' + view.esc(eyebrow) + '</h1>' + (ex ? '<span data-nr-seqonly>' + ex + '</span>' : '');
      var ui = root.SLToday, id = s.lessonData && s.lessonData.id;
      if (ui && lessonScr && ui.roster[id] && !special && !cmLock(s)) {
        var language = lng(), name = voiceTitles[id] ? voiceTitles[id][language] : title;
        if (id === "u1-symbols-and-meaning") name = Lx("My Virtual Locker","Mi casillero virtual");
        var intro = s.screen === "concept" ? sub : tl(s.lessonData.summary);
        var when = GL.day === todayIso() ? cmx("today") : date;
        var hero = ui.banner(id,name,intro,path,language==="es",view.esc,when);
        if(id==="u6-understanding-persuasion" && s.screen==="goals")hero+='<ul class="cm-maplist">'+bitzerIntro(language==="es")+'</ul>';
        var reminder = GL.pieces.important ? '<div class="todayReminder">'+GL.pieces.important+'</div>' : "";
        return cmPhaseStrip(s) + reminder + hero +
          (ex ? '<span data-nr-seqonly>'+ex+'</span>' : '');
      }
      return '<p class="cm-eyebrow">' + view.esc(eyebrow) + '</p>' + cmPhaseStrip(s) + '<h1 class="cm-title" id="cm-h" tabindex="-1">' + view.esc(title) + "</h1>" +
        (sub ? '<p class="cm-sub">' + view.esc(sub) + (ex ? " " + (s.screen !== "check" && s.screen !== "concept" ? '<span data-nr-seqonly>' + ex + "</span>" : ex) : "") + "</p>" : "") +
        '<div class="cm-meta" id="cm-meta"><span>' + view.esc(left) + '</span><span class="cm-pill">' + view.esc(path) + "</span>" + (s.optional ? '<span class="cm-pill is-opt">' + view.esc(gx("optReview")) + "</span>" : "") + '<span class="cm-right">' + view.esc(right) + "</span></div>" +
        '<div class="cm-bar" role="progressbar" aria-label="' + view.esc(left) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>';
    }
    /* Finding 015 (Nov 29): Duke appears inline at the end of a screen (never over content, never on a timer, no sound):
       a welcome on the journal screen, a sharing/reflection line on Stand & Share and the class wrap-up, an optional tip
       (closed) on each lesson's goals, and a confidence line on the Speech Anxiety goals. Nothing when Duke is off. */
    function cmDuke(s) {
      var D = root.SLDuke; if (!D || !D.html) return "";
      var o = { lang: lng(), context: (GL && GL.day) || "" };
      if (s.screen === "journal") return D.html("welcome", o);
      if (s.screen === "share" || s.screen === "wrap") return D.html("journal", Object.assign({}, o, { context: s.screen + o.context }));
      if (s.screen === "goals" && s.lessonData) {
        // TA3 decisions (Dec 1, 21:28, §6): never another lesson's tip on a lesson's goals screen. A lesson without an approved
        // tip (the TA1-33 orientation, whose tip is only proposed in companion.json proposedTips) shows none.
        var tip = D.html("tip", Object.assign({}, o, { lesson: s.lessonData.id }));
        return (s.lessonData.id === "u1-speech-anxiety" ? D.html("confidence", Object.assign({}, o, { compact: true })) : "") + tip;
      }
      return "";
    }
    /** A-3 (Nov 29): where today's lessons are applied (lab, teacher-led discussion or speaking practice). */
    function cmApplications() {
      var ids = [], titles = {}; GL.screens.forEach(function (x) { if (x.screen === "concept" && x.lessonData && !x.optional && !x.fallbackOf && ids.indexOf(x.lessonData.id) < 0) { ids.push(x.lessonData.id); titles[x.lessonData.id] = tl(x.lessonData.title); } });
      return root.SLApply && root.SLApply.applicationsHtml ? root.SLApply.applicationsHtml(ids, lng(), titles) : "";
    }
    // Place each authored direction with the first activity for its lesson key.
    function activityDirections(s) {
      if (s.screen === "agenda") return "";
      var steps = GL.screens, lines = (GL.pieces.directions || []).filter(function(d) {
        var target = steps.find(function(x) {
          return (x.screen === "goals" && x.key === d.key) ||
            (x.screen === "concept" && x.placement.split("@")[1] === d.key && !x.optional);
        }) || steps.find(function(x){return x.screen === "apply";}) || steps[steps.length-1];
        return target === s;
      });
      if (root.SLToday && s.lessonData && root.SLToday.roster[s.lessonData.id] && (s.screen === "concept" || s.screen === "goals")) {
        var items = lines.map(function(d){return "<li>"+view.esc(d.text)+"</li>";}).join("");
        if (!items && s.screen === "concept" && s.expect) items = "<li>"+view.esc(tl(s.expect))+"</li>";
        return items ? '<details class="todayPrep"><summary>'+Lx("Before You Begin","Antes de empezar")+'</summary><ul>'+items+'</ul></details>' : "";
      }
      return lines.length ? '<div class="ag-directions"><b>' + Lx("Teacher directions","Instrucciones del profesor") + '</b><ul>' +
        lines.map(function(d){return "<li>" + view.esc(d.text) + "</li>";}).join("") + "</ul></div>" : "";
    }
    function cmBody(s) { var b = cmBody0(s); return activityDirections(s) + b + (b ? cmDuke(s) : ""); }
    function cmBody0(s) {
      switch (s.screen) {
        case "journal": return cmJournal();
        case "share": return cmShare();
        case "agenda": return cmAgenda();
        case "goals": return cmGoals(s);
        case "check": return cmCheck(s);
        case "concept": return '<div id="lr-root" class="gl-concept cm-concept" data-notr><p class="sl2-small">' + Lx("Loading…", "Cargando…") + "</p></div>";
        // Finding 018 (Nov 29): an Apply activity connected to today's lessons (data/learn/apply.json) comes first.
        case "apply": return '<p class="cm-kick">' + view.esc(cmx("applyKick")) + '</p><h2 class="cm-ch">' + view.esc(tl(TITLES.apply)) + "</h2>" + (root.SLApply ? root.SLApply.cardHtml(GL.F.keys, lng()) + cmApplications() : "") + glBody({ kind: "apply" });
        case "wrap": return cmWrap();
      }
      return "";
    }
    function cmRedrawCard() { if (GL && GL.screens && GL.screens[GL.i] && GL.screens[GL.i].screen === "journal") { var c = $("cm-card"); if (c) c.innerHTML = cmBody(GL.screens[GL.i]); tTick(); } }
    function glRender(focus) {
      var el = $("gl-root"); if (!el || !GL || !GL.F) return;
      var SC = GL.screens, i = Math.max(0, Math.min(GL.i, SC.length - 1)), s = SC[i];
      var lk = cmLock(s); if (lk && cmFirstOf(i) !== i) { i = GL.i = cmFirstOf(i); s = SC[i]; }
      if (!lk && cmTarget(i, 0) !== i) { i = GL.i = cmTarget(i, 0); s = SC[i]; lk = cmLock(s); }
      if ((s.screen !== "concept" || lk) && CUR && CUR.embedded) CUR = null;
      var drafts = notesOn() && GL.F.placements.some(function (p) { return p.lessonData.status !== "approved"; });
      var nav = s.screen === "agenda" ? "" : cmNav(i);
      var resume = GL.resumed && i > 0 && s.screen !== "concept" ? '<p class="cm-resume" role="note">' + cmx("resumed") + ' <button type="button" class="linkbtn" data-cm-go="0">' + cmx("fromStart") + "</button></p>" : "";
      el.innerHTML = '<div class="cm-shell" data-cm-screen="' + view.esc(s.screen) + '">' + cmMap() +
        '<div class="cm-main" data-nr-seq-scope="' + view.esc(s.id) + '"><button type="button" class="btn cm-maptoggle sl2-noprint" data-cm-map="open" aria-controls="cm-map" aria-expanded="false">☰ ' + cmx("map") + "</button>" +
        (drafts ? '<p class="cm-draftnote">' + cmx("draft") + "</p>" : "") + resume + cmClassBanner() + cmHead(s, i) +
        '<section class="cm-card cm-s-' + view.esc(s.screen) + '" id="cm-card" aria-labelledby="cm-h" data-gl-stage="' + view.esc(s.id) + '">' +
        // C10.4: "Listen to this entire step" (hidden until the screen has two or more playable recordings; js/narration.js).
        // Phase 2 (Dec 10, 2026, approved 22:34): it is the step's one prominent Listen (directions once, then the reading); the
        // check step keeps its separate controls (its question and choices are an exercise, never combined with other reading).
        (s.screen !== "concept" && s.screen !== "check" && !lk && root.SLNarration && root.SLNarration.seqHtml ? root.SLNarration.seqHtml(lng(), { primary: true }) : "") + (lk ? cmLockBody(s, lk) : cmNudge(s) + cmBody(s)) + "</section>" +
        nav + '<p class="sr" role="status" aria-live="polite" id="gl-live"></p></div></div>';
      cmMapCount();
      if (s.screen === "agenda") showOpen(el, GL.pieces.unit, GL.day, GL.group, GL.F.path);
      if (s.screen === "concept" && !lk) {
        glConcept(s); cmSyncHead();
        var mounted = GL;
        root.requestAnimationFrame(function(){ if (mounted === GL && GL.i === i) cmSyncHead(); });
      }
      if (s.screen === "journal") tTick();
      if (root.SLNarration && root.SLNarration.sync) root.SLNarration.sync();
      if (focus) {
        var hh = s.screen === "concept" ? $("lr-h") || $("cm-h") : $("cm-h");
        // Bring the screen's heading block into view below the sticky header (never behind it).
        if (hh) { hh.focus({ preventScroll: true }); var mainEl = root.document.querySelector(".cm-main"), hdr = root.document.querySelector("header"), off = (hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0) + 12;
          var top = mainEl ? mainEl.getBoundingClientRect().top : 0; if (mainEl && (top < off || top > root.innerHeight * 0.5)) root.scrollTo(0, Math.max(0, root.scrollY + top - off)); }
        var live = $("gl-live"), hd = $("cm-h"); if (live && hd) live.textContent = hd.textContent + (s.screen === "concept" && $("lr-h") ? ": " + $("lr-h").textContent : "");
      }
    }
    /** One Previous/Continue pair. Finding 010: Continue on an incomplete lesson's wrap-up leads to the next lesson's lock
        panel (never into it); from a lock panel it goes on to the next open screen (Apply or the class wrap-up). */
    function cmNav(i) {
      var SC = GL.screens, s = SC[i], last = i === SC.length - 1, onEnd = false;
      if (s.screen === "concept") { var pk = posKeyFor(s.placement); onEnd = POS[pk] != null && POS[pk] >= cmCards(s).length; }
      var nxt = SC[i + 1], nextLabel = s.screen === "concept" && onEnd && nxt && nxt.screen === "goals" && !cmLock(nxt) ? Lx("Continue to the next lesson", "Continuar con la siguiente lección") : cmx("cont");
      var gate = lockerScreen79(s)?!$("locker55")?.earned79:voiceScreen(s)?!voiceStatus(s.place.lesson).done:s.screen === "check" && goalNeeded(gkey(s));
      if (cmLock(s)) { var t = cmTarget(i + 1, 1); last = cmLock(SC[t]) && t === SC.length - 1; nextLabel = SC[t] && SC[t].screen === "wrap" ? Lx("Continue to the class wrap-up", "Continuar al cierre de la clase") : cmx("cont"); }
      return '<div class="cm-nav sl2-noprint"><button type="button" class="btn cm-prev" data-cm-step="-1"' + (i === 0 && !(s.screen === "concept" && POS[posKeyFor(s.placement)] > 0) ? " disabled" : "") + ">← " + cmx("prev") + "</button>" +
        '<span class="cm-hint" id="cm-hint">' + (gate ? view.esc(cmx("goalNeed")) : cmx("hint")) + "</span>" +
        (last ? '<button type="button" class="btn cm-again" data-cm-go="0">↺ ' + cmx("again") + "</button>" : '<button type="button" class="btn primary cm-next" data-cm-step="1"' + (gate ? ' disabled aria-describedby="cm-hint"' : "") + ">" + view.esc(nextLabel) + " →</button>") + "</div>";
    }
    /** TA6.1 (D1): "Recommended next" on a lesson's goals screen when the previous lesson in module order has not reached
        SkillScore 80 yet. Never blocks; the lesson stays open. Links to that Challenge. */
    function cmNudge(s) {
      if (!s || s.screen !== "goals" || !s.lessonData || s.optional || s.fallbackOf) return "";
      var nd = nudgeOf(s.lessonData.id, GL.F.path); if (!nd) return "";
      var P = LCACHE[nd.prev], es = lng() === "es", t = P ? view.esc(es ? (P.title.es || P.title.en) : P.title.en) : view.esc(nd.prev);
      return '<p class="cm-nudge" role="note" data-cm-nudge="' + view.esc(nd.prev) + '"><b>' + (es ? "Siguiente paso recomendado:" : "Recommended next step:") + "</b> " +   // TA6.1 acceptance (Dec 2, 16:51): his Spanish label, fluent review pending
        (es ? "termina el Desafío SkillScore de «" + t + "» (tu mejor resultado: " + nd.best + "). Esta lección está abierta de todas formas. "
            : "finish the SkillScore Challenge in “" + t + "” (your best so far: " + nd.best + "). This lesson is open either way. ") +
        '<a href="#/concept/' + view.esc(nd.prev) + '/challenge">' + (es ? "Ir al Desafío" : "Go to the Challenge") + "</a></p>";
    }
    function cmLockBody(s, lk) {
      var j = -1; GL.screens.forEach(function (x, n) { if (j < 0 && x.screen === "concept" && x.lessonData && x.lessonData.id === lk.prev && !cmLock(x)) j = n; });
      if (lk.orient) return orientHtml(s.lessonData) + cmClassJoin();   // TA6.2 (D4)
      return api.lockHtml(s.lessonData, lk, GL.F.path, j) + cmClassJoin();
    }
    /** Finding 010: after an answer reaches 80 (or a teacher authorizes advancement), refresh the nav and the map in place. */
    function cmSkillSync() {
      if (!GL || !GL.screens || !GL.F) return; var s = GL.screens[GL.i];
      if (cmLock(s) || (s && s.screen !== "concept")) { glRender(false); return; }
      var nv = root.document.querySelector(".cm-main > .cm-nav");
      if (nv) nv.outerHTML = cmNav(GL.i);
      cmSyncMap();
    }
    function cmSyncMap() { var mp = $("cm-map"); if (mp) { var open = mp.classList.contains("is-open"), tmp = root.document.createElement("div"); tmp.innerHTML = cmMap(); mp.replaceWith(tmp.firstChild); if (open) $("cm-map").classList.add("is-open"); cmMapCount(); } }
    /** TA6.2f §2: fills "Module N · X of Y lessons complete" in the course map from moduleProgress (reads only). */
    function cmMapCount() {
      var el = root.document && root.document.querySelector("[data-cm-mapcount]"); if (!el) return;
      var n = +el.getAttribute("data-cm-mapcount"), path = GL && GL.F && GL.F.path === "col" ? "col" : "hs";
      moduleProgress(n, path).then(function (R) {
        var e2 = root.document.querySelector('[data-cm-mapcount="' + n + '"]'); if (!e2 || !R.total) return;
        e2.textContent = Lx("Module " + n + " · " + R.done + " of " + R.total + " lessons complete", "Módulo " + n + " · " + R.done + " de " + R.total + " lecciones completas");
      }, function () {});
    }
    root.document.addEventListener("sl-supports-ready", function () { if (GL && GL.screens && GL.F && $("gl-root")) glRender(false); });
    root.document.addEventListener("sl-apply-ready", function () { if (GL && GL.screens && GL.F && $("gl-root") && GL.screens[GL.i] && GL.screens[GL.i].screen === "apply") glRender(false); });
    root.document.addEventListener("sl-duke-ready", function () { if (GL && GL.screens && GL.F && $("gl-root")) { var a = root.document.activeElement, id = a && a.id; glRender(false); if (id && $(id)) $(id).focus(); } });
    root.document.addEventListener("sl-skill-change", function () { if (GL && GL.screens) { var a = root.document.activeElement, id = a && a.id; cmSkillSync(); if (id && $(id)) $(id).focus(); } });
    /** Keep the heading's card counter and bar in step when the card renderer redraws by itself (a "Revisit card" link). */
    function cmSyncHead() {
      if (!GL || !GL.screens) return; var s = GL.screens[GL.i]; if (!s || s.screen !== "concept") return;
      var box = root.document.querySelector(".cm-main"); if (!box) return;
      var tmp = root.document.createElement("div"); tmp.innerHTML = cmHead(s, GL.i);
      var m = $("cm-meta"), b = box.querySelector(".cm-bar"); if (m && tmp.querySelector("#cm-meta")) m.innerHTML = tmp.querySelector("#cm-meta").innerHTML;
      if (b && tmp.querySelector(".cm-bar")) b.outerHTML = tmp.querySelector(".cm-bar").outerHTML;
      var nv = box.querySelector(":scope > .cm-nav"); if (nv) nv.outerHTML = cmNav(GL.i);
      cmGateSync();
    }
    /** Dec 13: inside the class meeting the lesson's own Continue is hidden, so the meeting's Continue mirrors its locked state. */
    function cmGateSync() {
      var cmn = root.document.querySelector(".cm-main .cm-next"); if (!cmn) return;
      var lockedNow = !!root.document.querySelector(".cm-main .lr-next.is-locked");
      cmn.classList.toggle("is-locked", lockedNow);
      if (lockedNow) { cmn.setAttribute("aria-disabled", "true"); cmn.setAttribute("aria-describedby", "d1-gatehint"); }
      else if (cmn.getAttribute("aria-describedby") === "d1-gatehint") { cmn.removeAttribute("aria-disabled"); cmn.removeAttribute("aria-describedby"); }
    }
    api.cmGateSync = cmGateSync;
    api.cmSyncHead = cmSyncHead;
    // L6: a checkbox in the task summary redraws the page (js/checklist.js); keep the summary open and the focus on it.
    var GLKEEP = null;
    root.document.addEventListener("change", function (e) {
      var c = e.target && e.target.closest ? e.target.closest("#gl-tasks [data-ck-toggle]") : null;
      if (c && GL) GLKEEP = { day: GL.day, agenda: GL.i === 0, id: c.id, on: c.checked };
      if (e.target && e.target.matches && e.target.matches('select[data-cm-timer="min"]') && GL) { var t = tLoad(); if (!t.startedAt) { t.min = Number(e.target.value) || 10; t.elapsed = 0; tSave(t); cmRedrawCard(); var s2 = root.document.querySelector('select[data-cm-timer="min"]'); if (s2) s2.focus(); } }
    }, true);
    root.document.addEventListener("toggle", function (e) { if (e.target && e.target.id === "gl-tasks" && GL) GL.tasksOpen = e.target.open; }, true);
    function glGo(n, dir) {
      if (!GL || !GL.F) return;
      if (n === 0 && GL.i > 0) GL.agendaReturn = GL.screens[GL.i].screen === "wrap" ? 0 : GL.i;
      GL.i = cmTarget(Math.max(0, Math.min(n, GL.screens.length - 1)), dir || 0); GL.resumed = false; CMSEEN[GL.day] = 1;
      var s = GL.screens[GL.i];
      // Coming back into a lesson from the next screen lands on its wrap-up (closing + SkillScore), not its first card.
      if (s.screen === "concept" && dir < 0) POS[posKeyFor(s.placement)] = cmCards(s).length;
      if (s.screen === "concept" && dir > 0 && POS[posKeyFor(s.placement)] != null && POS[posKeyFor(s.placement)] >= cmCards(s).length) POS[posKeyFor(s.placement)] = 0;
      if (GL.i || !GL.agendaReturn) saveP(onStage(loadP(), GL.day, s.id)); // the place only: nothing is marked done
      if (root.SLNarration && root.SLNarration.stop) root.SLNarration.stop();
      glRender(true);
    }
    /** Continue / Previous: inside a lesson they move card by card (the card renderer's own record of the place), then on. */
    function cmStep(d) {
      if (!GL || !GL.screens) return;
      var s = GL.screens[GL.i];
      if(lockerScreen79(s)){if(d<0||$("locker55")?.earned79)glGo(GL.i+d,d);return}
      if(s.screen==="concept"&&d>0&&root.document.querySelector(".cm-main .final79")&&!root.SL79.read(s.place.lesson).code)return;
      if(voiceScreen(s)){if(d<0||voiceStatus(s.place.lesson).done)glGo(GL.i+d,d);return}
      if (s.screen === "concept") {
        var pk = posKeyFor(s.placement), n = cmCards(s).length, ci = POS[pk] == null ? 0 : POS[pk];
        if (d > 0 && ci < n && root.document.querySelector(".cm-main .lr-next.is-locked")) {   // Dec 13: one attempt first
          var lv = $("lr-live") || $("gl-live"), a1 = root.document.querySelector(".cm-main [data-d1-act] button, .cm-main [data-d1-act] input, .cm-main fieldset.lr-check input");
          if (lv) lv.textContent = d1s("gateHint", { lang: lng() }); if (a1) a1.focus(); return;
        }
        if ((d > 0 && ci < n) || (d < 0 && ci > 0)) { CMSEEN[GL.day] = 1; GL.resumed = false; POS[pk] = ci + d; RESUMED[pk] = false; if (root.SLNarration && root.SLNarration.stop) root.SLNarration.stop(); glRender(true); return; }
      }
      var to = GL.i + d;
      if (d > 0 && s.screen === "check" && goalNeeded(gkey(s))) return; // Finding 011: Continue waits for the goal check
      if (d > 0 && cmLock(s)) while (to < GL.screens.length - 1 && cmLock(GL.screens[to])) to++; // from a lock panel, on past every locked screen
      if (d < 0) while (to > 0 && cmLock(GL.screens[to]) && cmFirstOf(to) !== to) to--;
      glGo(to, d);
    }
    var launchDay = null;
    // A previously opened, unfinished lesson is a link, never a new requirement.
    function showOpen(box, unit, day, group, path) {
      var target = box.querySelector("[data-ag-open]");
      if (!target || !unit) return;
      moduleProgress(unit, path).then(function(result) {
        if (!target.isConnected) return;
        var dates = firstMeetings(group);
        var open = result.lessons.filter(function(x) {
          if (x.complete || !(dates[x.pid] < day)) return false;
          if (x.rec && (x.rec.card || x.rec.viewed)) return true;
          if (path === "col") return false;
          if (voiceNumber(x.lesson)) return Object.keys(voiceStatus(x.lesson)).length > 0;
          if (root.SL79 && root.SL79.catalog[x.lesson]) {
            var record = root.SL79.read(x.lesson);
            return !!(record && (record.atEnd || record.step > 0));
          }
          return false;
        });
        if (open.length) target.innerHTML = '<p><b>' + Lx("Still open", "Pendiente") + '</b> · ' +
          open.map(function(x) { return '<a href="#/concept/' + view.esc(x.lesson) + '">' + view.esc(tl(x.L.title)) + '</a>'; }).join(" · ") + '</p>';
      });
    }
    function fullAgenda(w, box) {
      var day = w.getAttribute("data-gl-day"), group = X.group(), pieces = X.glPieces(day);
      if (!group || !pieces) return;
      api.forMeeting(day, group).then(function (F) {
        if (!F || !box.isConnected) return;
        showOpen(box, pieces.unit, day, group, F.path);
        var goal = box.querySelector("[data-ag-goal]");
        if (goal && (goal.hasAttribute("data-ag-fallback") || !goal.textContent.trim())) goal.textContent = meetingGoal(F, pieces);
        var lessons = F.stages.filter(function (s) { return s.kind === "concept" && !s.optional; });
        var first = F.path !== "col" && lessons.some(function(s){return s.placement.split("@")[0] === DAY1.lesson;});
        var main = box.querySelector("[data-ag-main]");
        if (!main || !lessons.length) return;
        var rows = function (items) {
          return items.map(function(s){ return '<li><span>' + view.esc(tl(s.title)) + '</span>' +
            (s.minutes ? '<small>' + Lx("About ", "Aprox. ") + view.esc(String(s.minutes)) + ' min</small>' : '') + '</li>'; }).join("");
        };
        var visible = first ? lessons.filter(function(s){return s.placement.split("@")[0] === DAY1.lesson;}).map(function(s){return Object.assign({},s,{title:voiceTitles[DAY1.lesson],minutes:null});}) : lessons;
        // A mixed meeting keeps the existing presentation row ahead of the lesson rows.
        if (pieces.speech) main.insertAdjacentHTML("afterend", rows(visible));
        else main.outerHTML = rows(visible);
        var plan = box.querySelector("[data-ag-plan]");
        if (plan) plan.innerHTML = (pieces.journalId ? "<li>" + view.esc(cmx("journalShareT")) + "</li>" : "") +
          (pieces.speech ? "<li>" + Lx("Present and listen","Presenta y escucha") + "</li>" : "") +
          visible.map(function(step) {
            var p = F.placements.find(function(x){return x.id === step.placement;});
            return "<li><b>" + view.esc(tl(step.title)) + "</b> " + view.esc(p && p.lessonData.summary ? tl(p.lessonData.summary) : "") + "</li>";
          }).join("") + "<li>" + view.esc(pieces.exit || cmx("wrapT")) + "</li>";
      });
    }
    function glMount(rootEl) {
      var w = rootEl && rootEl.querySelector ? rootEl.querySelector(".gl-wrap") : null, el = $("gl-root");
      var quick = w && !el && rootEl.querySelector(".ag-full");
      if (quick) fullAgenda(w, quick);
      if (!w || !el) { if (GL && CUR && CUR.embedded) CUR = null; GL = null; if (TT) { root.clearInterval(TT); TT = null; } return; }
      var day = w.getAttribute("data-gl-day"), g = X && X.group ? X.group() : null; if (!g) return;
      var launch = launchDay === day; launchDay = null;
      var token = {}; GL = { token: token, day: day, group: g, i: 0, checks: {} };
      api.forMeeting(day, g).then(function (F) {
        if (!GL || GL.token !== token) return;
        var el2 = $("gl-root"); if (!el2) return;
        if (!F) { el2.innerHTML = "<p>" + gx("none") + "</p>"; return; }
        GL.F = F; GL.pieces = (X.glPieces && X.glPieces(day)) || {};
        // The Full Lesson view always offers the unit's labs and studios; the class meeting offers the same Apply step.
        if (GL.pieces.hasLabs && !F.stages.some(function (s) { return s.kind === "apply"; })) {
          var at = F.stages.length - 1; F.stages = F.stages.slice(0, at).concat([{ id: "apply", kind: "apply", title: TITLES.apply, expect: EXPECT.apply, expectKey: "apply" }], F.stages.slice(at));
        }
        // 007A: each planned day's own Check the Goal questions (at most two per lesson; see objectiveChecksFor).
        var D = root.SL_DATA || {}; F.checksByKey = {};
        F.keys.forEach(function (k) { F.checksByKey[k] = objectiveChecksFor([k], api.objchecks, D.lessons && D.lessons.days, F.path, ctx()); });
        GL.screens = cmScreens(F);
        // The course map names the unit's other lessons: load them (cached; only lessons this viewer may see).
        var u = GL.pieces.unit || 1, ids = (api.manifest.placements || []).filter(function (p) { return p.kind === "initial" && p.lesson.indexOf("u" + u + "-") === 0 && !p.awaiting; }).map(function (p) { return p.lesson; });
        Promise.all(ids.map(function (id) { return api.lesson(id); })).then(function () {
          if (!GL || GL.token !== token) return;
          var saved = (loadP().days[day] || {}).stage, at2 = -1; GL.screens.forEach(function (st, j) { if (st.id === saved) at2 = j; });
          // "Welcome back" until the student moves in this page load (a redraw after moving is not a return).
          GL.i = at2 > 0 ? at2 : 0; GL.resumed = at2 > 0 && !CMSEEN[day];
          var keep = GLKEEP && GLKEEP.day === day ? GLKEEP : null; GLKEEP = null;
          if (keep && keep.agenda) { GL.agendaReturn = GL.i; GL.i = 0; }
          if (keep) { GL.tasksOpen = true; GL.resumed = false; }
          // First arrival opens the scheduled lesson. Preserve all saved stages,
          // speech days, agenda requests, optional reviews and the existing goal gate.
          if (root.SLToday && !keep && !GL.i && !GL.pieces.speech && /^#\/today(?:$|[?\/])/.test(root.location.hash)) {
            var begin = GL.screens.findIndex(function(x){return x.lessonData && !x.optional && !x.fallbackOf &&
              (x.screen==="goals" || x.screen==="concept") && root.SLToday.roster[x.lessonData.id];});
            if (begin>0) GL.i=cmTarget(begin,0);
          }
          if (launch && !keep) {
            if (!GL.i) glGo(1, 1); else glRender(true);
            return;
          }
          glRender(false);
          if (keep) { var again = $(keep.id), live = $("ckLive"); if (again) again.focus(); if (live) live.textContent = keep.on ? Lx("Checked. Saved in this browser.", "Marcado. Guardado en este navegador.") : Lx("Unchecked.", "Desmarcado."); }
        });
      });
    }
    root.document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-gl-go],[data-gl-mode],[data-cm-go],[data-cm-step],[data-cm-map],[data-cm-timer],[data-sk-continue],[data-cm-goend],[data-goal-ovr],[data-cm-classjoin],[data-cm-classoff],[data-gl-objcheck] [data-lr-check-go]") : null; if (!t) return;
      if (t.hasAttribute("data-cm-classjoin")) {
        // D-010-1: today's class code turns on Teacher-Led Classroom Mode for today's class on this device (date only).
        var ci = $("cm-class-code"), cmsg = $("cm-class-msg"), typed = ci ? ci.value : "";
        if (!GL || GL.day !== todayIso() || !classCodeMatch(typed, GL.day, classSalt())) { if (cmsg) cmsg.textContent = cmx("tlBad"); if (ci) ci.focus(); return; }
        api.classModeSet(true, GL.day); glRender(false); cmSyncMap();
        var bn = root.document.querySelector(".cm-teacherled"); if (bn) { bn.setAttribute("tabindex", "-1"); bn.focus(); }
        return;
      }
      if (t.hasAttribute("data-cm-classoff")) { api.classModeSet(false); glRender(true); return; }
      if (t.hasAttribute("data-goal-ovr")) {
        // Finding 011: a teacher's authorization to continue past Check the Goal (the teacher code; only the date is kept).
        var gk = t.getAttribute("data-goal-ovr"), inp = $("cm-goal-code-" + gk), gm = $("cm-goal-msg-" + gk);
        var good = (X.teacherOn && X.teacherOn()) || (inp && X.teacherCodeOk && X.teacherCodeOk(inp.value)); if (inp) inp.value = "";
        if (!good) { if (gm) gm.textContent = cmx("badCode"); if (inp) inp.focus(); return; }
        saveP(onGoal(loadP(), goalId(gk), "teacher", todayIso())); glRender(false);
        var rb = $("cm-ready-box"); if (rb) { rb.setAttribute("tabindex", "-1"); rb.focus(); }
        return;
      }
      if (t.hasAttribute("data-cm-goend")) { var ge = Number(t.getAttribute("data-cm-goend")), gs = GL && GL.screens && GL.screens[ge]; if (gs) { POS[posKeyFor(gs.placement)] = cmCards(gs).length; glGo(ge, -1); } return; }
      if (t.hasAttribute("data-gl-mode")) {
        launchDay = t.getAttribute("data-ag-start");
        var v = t.getAttribute("data-gl-mode"); manualFullToday = v === "full"; saveP(onView(loadP(), v));
        if (root.SLNarration && root.SLNarration.stop) root.SLNarration.stop();
        if (X && X.refresh) X.refresh();
        var b = root.document.querySelector('[data-gl-mode="' + v + '"]'); if (b) b.focus();
        return;
      }
      if (t.hasAttribute("data-cm-map")) {
        var map = $("cm-map"), open = t.getAttribute("data-cm-map") === "open"; if (!map) return;
        map.classList.toggle("is-open", open); var tg = root.document.querySelector(".cm-maptoggle"); if (tg) tg.setAttribute("aria-expanded", String(open));
        if (open) { var f = map.querySelector(".cm-mapclose"); if (f) f.focus(); } else if (tg) tg.focus();
        return;
      }
      if (t.hasAttribute("data-cm-timer") && t.tagName !== "SELECT") {
        var a = t.getAttribute("data-cm-timer"), tm = tLoad();
        if (a === "start") { tm.startedAt = Date.now(); }
        else if (a === "pause") { tm.elapsed += Date.now() - (tm.startedAt || Date.now()); tm.startedAt = null; }
        else if (a === "reset") { tm.startedAt = null; tm.elapsed = 0; }
        else if (a === "hide") { tm.hidden = true; } else if (a === "show") { tm.hidden = false; }
        tSave(tm); cmRedrawCard();
        var again = root.document.querySelector('[data-cm-timer="' + (a === "start" ? "pause" : a === "pause" ? "start" : a === "hide" ? "show" : a === "show" ? "hide" : "start") + '"]') || root.document.querySelector("[data-cm-timer]"); if (again) again.focus();
        var lv = $("cm-tlive"); if (lv) lv.textContent = a === "start" ? Lx("Timer started.", "Temporizador iniciado.") : a === "pause" ? Lx("Timer paused.", "Temporizador en pausa.") : a === "reset" ? Lx("Timer reset.", "Temporizador reiniciado.") : "";
        return;
      }
      if (t.hasAttribute("data-sk-continue")) {
        // Inside the class meeting, "Continue to Next Lesson" moves on to that lesson's goals when it is part of today.
        if (!GL || !GL.screens) return;
        var want = (t.getAttribute("href") || "").replace(/^#\/concept\//, "").split("/")[0], to = -1;
        GL.screens.forEach(function (x, n) { if (to < 0 && n > GL.i && x.lessonData && x.lessonData.id === want) to = n; });
        if (to >= 0) { e.preventDefault(); glGo(to, 1); }
        return;
      }
      if (t.hasAttribute("data-cm-step")) { if (t.disabled) return; cmStep(Number(t.getAttribute("data-cm-step"))); return; }
      if (t.hasAttribute("data-cm-go")) { var mp = $("cm-map"); if (mp) mp.classList.remove("is-open"); glGo(Number(t.getAttribute("data-cm-go")) || 0, t.hasAttribute("data-ag-resume") ? 0 : 1); return; }
      if (t.hasAttribute("data-gl-go")) { if (t.disabled) return; glGo(Number(t.getAttribute("data-gl-go")) || 0, 1); return; }
      // An objective check (Check the Goal): answered on the screen; the answers are never stored. Finding 011 (Nov 29): only
      // the pass of the whole day's check is kept (onGoal: day id and date).
      var wrap = t.closest("[data-gl-objcheck]"), id = wrap.getAttribute("data-gl-objcheck"), k = null, fs = t.closest("fieldset");
      if (wrap.closest("[data-lr-goal]")) { routeGoalCheck(wrap.closest("[data-lr-goal]"), id, fs); return; }
      if (!GL || !GL.F || !fs) return;
      Object.keys(GL.F.checksByKey || {}).forEach(function (kk) { (GL.F.checksByKey[kk] || []).forEach(function (c) { if (c.key + c.id === id) k = Object.assign({}, c, { id: id }); }); });
      if (!k) GL.F.objchecks.forEach(function (c) { if (c.key + c.id === id) k = Object.assign({}, c, { id: id }); });
      if (!k) (GL.screens || []).forEach(function (s0) { (s0.checks || []).forEach(function (c) { if (c.key + c.id === id) k = Object.assign({}, c, { id: id, gid: s0.gid }); }); });
      if (!k) return;
      var sel = Array.prototype.map.call(fs.querySelectorAll("input:checked"), function (x) { return x.value; });
      var res = checkResult(k, sel); GL.checks[id] = { sel: res.selected, result: res };
      var fb = $("lr-fb-" + id); if (fb) fb.innerHTML = view.feedbackHtml(k, Object.assign(glOpts(), { gate: true }), res);
      // Finding 011: every question of this day right (in this visit) → passed, kept, announced; Continue unlocks.
      var gk0 = k.gid || k.key, cs = goalChecks(gk0);
      if (res.right && cs.length && goalNeeded(gk0) && cs.every(function (c) { var r0 = GL.checks[c.key + c.id]; return r0 && r0.result && r0.result.right; })) {
        saveP(onGoal(loadP(), goalId(gk0), "check", todayIso()));
        var rb = $("cm-ready-box"); if (rb) rb.innerHTML = cmGoalReady(gk0, true);
        var ov = root.document.querySelector(".cm-card .sk-ovr"); if (ov) ov.remove();
        var nv = root.document.querySelector(".cm-main > .cm-nav"); if (nv) nv.outerHTML = cmNav(GL.i);
        cmSyncMap();
      }
    });
    root.document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { var mp = $("cm-map"); if (mp && mp.classList.contains("is-open")) { mp.classList.remove("is-open"); var tg = root.document.querySelector(".cm-maptoggle"); if (tg) { tg.setAttribute("aria-expanded", "false"); tg.focus(); } } }
    });
    /** The first screen of a stage (by stage id): "objectives" → the first lesson's goals, "objcheck" → its first Check the
        Goal, a concept or other stage id → that screen. Returns the screen index (or -1). Used by the browser checks. */
    function goStage(id) {
      if (!GL || !GL.screens) return -1; var j = -1;
      GL.screens.forEach(function (s, n) { if (j < 0 && (s.id === id || (id === "objectives" && s.screen === "goals") || (id === "objcheck" && s.screen === "check"))) j = n; });
      if (j >= 0) glGo(j, 1); return j;
    }
    root.SLGuided = { hasPlace: function (day) {
      var place = (loadP().days[day] || {}).stage;
      return !!place && place !== "agenda";
    }, mode: glMode, mount: glMount, go: glGo, goStage: goStage, step: cmStep, state: function () { return GL && GL.F && GL.screens ? { day: GL.day, step: GL.i, stages: GL.F.stages.map(function (s) { return s.id; }), screens: GL.screens.map(function (s) { return s.id; }), screen: GL.screens[GL.i] && GL.screens[GL.i].id } : null; } };
    // learn.js loads after the page's first draw: if a lesson day is already on screen, draw it again with Guided Learning.
    if (root.document.querySelector && root.document.querySelector(".gl-wrap, #tm-concepts") && X && X.refresh) X.refresh();

    /* ---------- L5: the learning checklist, Quick Teach and the Lesson Manager ---------- */
    /** Concept tasks for a meeting's lesson keys (checklist "Learn"): only lessons this viewer may see, already loaded.
        Completion comes from the student's own practice record (reaching the last card); it is never a grade. */
    function conceptTasks(keys, date) {
      var path = typeof level !== "undefined" && level === "col" && X && X.colUnlocked && X.colUnlocked() ? "col" : "hs";
      // L6.1: one task per placement, on the first class that meets it; a later class with the same planned day (the fall
      // "Getting started" class and week 1) never adds a second task for the same record.
      var g = X && X.group ? X.group() : null, first = date && g ? firstMeetings(g) : {};
      return placementsFor(keys || [], api.manifest).filter(function (p) { var L = LCACHE[p.lesson]; return L && placementCards(L, p, path).length && !(first[p.id] && first[p.id] < date); }).map(function (p) {
        var L = LCACHE[p.lesson], mins = placementMinutes(L, p, path), rv = p.kind === "review";
        return { id: "concept-" + p.id.replace("@", "-"), key: p.key, kinds: ["learn"], req: false, min: mins, report: "auto", auto: "concept:" + p.id, href: "#/today",
          title: { en: (rv ? "Review: " : "Learn Today's Concept: ") + (L.title.en || ""), es: (rv ? "Repaso: " : "Aprende el concepto de hoy: ") + (L.title.es || L.title.en || "") },
          how: { en: "Guided note cards in Today's Lesson. Speaking Lab notes when you reach the last card, on this device only. It is a practice record, not a grade.", es: "Tarjetas guiadas en la Lección de hoy. Speaking Lab anota cuando llegas a la última tarjeta, solo en este dispositivo. Es un registro de práctica, no una calificación." } };
      });
    }
    /** The student's own record for a placement (read only), or null. */
    // Finding 010: cards finished (finished) and lesson completion (gate: SkillScore 80 or a teacher's authorization) are kept apart.
    function placementRecord(pid) {
      try { var e = loadP().placements[pid]; if (!e) return null; var path = opts({ kind: "initial" }).path, S = root.SLSkill;
        var g = S && S.gate ? S.gate(String(pid).split("@")[0], path) : null;
        return { viewed: e.viewed, finished: e.finished, gate: g && g.required ? { met: g.met, on: g.on, by: g.by, best: g.best, proficient: g.proficient || null, authorized: g.authorized || null } : null };   // Finding 014: proficiency apart from advancement
      } catch (err) { return null; } }
    /** Quick Teach: one line per concept placed on these keys (teacher view sees drafts, marked as drafts). */
    function quickLine(keys, printing) {
      var rows = placementsFor(keys || [], api.manifest).filter(function (p) { return LCACHE[p.lesson]; }).map(function (p) {
        var L = LCACHE[p.lesson], hs = placementMinutes(L, p, "hs"), col = placementMinutes(L, p, "col");
        var name = (p.kind === "review" ? "Review: " : "") + (L.title.en || p.lesson);
        return "<li><b>" + view.esc(name) + "</b> · " + (L.status === "approved" ? "approved" : "draft, students don't see it yet") + " · about " + hs + " min high school / " + col + " min college (estimates)" +
          (printing ? "" : ' · <a href="#/concept/' + view.esc(p.lesson) + (p.kind === "review" ? "/review" : "") + '">Preview</a>') + "</li>";
      });
      return rows.length ? '<div class="pbq-concept"><p><b>Learn Today’s Concept</b> (guided note cards in Today’s Lesson):</p><ul>' + rows.join("") + "</ul></div>" : "";
    }
    /** Lesson Manager: every placement with its dates for one semester and group, status, cards, estimates and a timing
        flag. rows: [{ date, keys, journal, extendOf }] from the schedule engine (teacher.js). Read only. */
    function conceptManager(el, rows) {
      if (!el) return;
      api.ready.then(function () { return Promise.all((api.manifest.placements || []).map(function (p) { return p.awaiting ? null : api.lesson(p.lesson); })); }).then(function () {
        var D = root.SL_DATA || {}, block = (D.calendar && D.calendar.block && D.calendar.block.minutes) || 90;
        var list = (api.manifest.placements || []).map(function (p) {
          var L = LCACHE[p.lesson], dates = rows.filter(function (m) { return m.keys.indexOf(p.key) >= 0; });
          var cells = L ? [L.status + " · EN " + L.review.en + " / ES " + L.review.es + " · v" + L.version, placementCards(L, p, "hs").length + " / " + placementCards(L, p, "col").length, placementMinutes(L, p, "hs") + " / " + placementMinutes(L, p, "col") + " min"]
            : [p.awaiting ? "awaiting content" : "not available", "—", "—"];
          // L6.1: the first class (in this semester and group) that meets each placement; a later class with the same planned
          // day shows it as an optional review for students who finished it (and adds no second checklist task).
          var firstOf = {}; rows.forEach(function (m) { if (m.extendOf) return; placementsFor(m.keys, api.manifest).forEach(function (q) { if (!firstOf[q.id]) firstOf[q.id] = m.date; }); });
          var when = dates.map(function (m) {
            var pid = p.lesson + "@" + p.key, again = !m.extendOf && firstOf[pid] && firstOf[pid] < m.date;
            var t = ["hs", "col"].map(function (path) {
              var ps = placementsFor(m.keys, api.manifest).filter(function (q) { return LCACHE[q.lesson]; });
              var oc = objectiveChecksFor(m.keys, api.objchecks, D.lessons && D.lessons.days, path, ctx());
              return meetingTiming(stages({ journal: !!m.journal, share: !!m.journal, objchecks: oc, concepts: ps.map(function (q) {
                var rep = !m.extendOf && firstOf[q.id] && firstOf[q.id] < m.date;
                return { id: q.id, kind: q.kind, minutes: placementMinutes(LCACHE[q.lesson], q, path), repeat: rep ? { first: firstOf[q.id], finished: true } : null }; }) }), block);
            });
            var flag = t[0].flag || t[1].flag, NAMES = { share: "Stand & Share", agenda: "agenda", apply: "Apply", reflect: "Reflect" };
            var un = t[0].unspecified.map(function (id) { return id === "agenda" ? (m.agenda || 0) + " agenda item" + (m.agenda === 1 ? "" : "s") : NAMES[id] || id; });
            return '<li>' + view.esc(m.date) + (m.extendOf ? " (extended lesson)" : "") + (again ? " (again, first met " + view.esc(firstOf[pid]) + ": optional review for students who finished it; no second task)" : "") + ": <b>known estimates " + t[0].known + " / " + t[1].known + " of " + block + " min</b>" +
              (t[0].optional ? ' <span class="sl2-small">+ ' + t[0].optional + " / " + t[1].optional + " min optional review</span>" : "") +
              (un.length ? ' <span class="sl2-small">· no estimate yet: ' + view.esc(un.join(", ")) + "</span>" : "") +
              (flag ? ' <b class="tm-flag">⚠ Advisory: the known estimates use more than half the block. Check the agenda; nothing has been shortened or moved.</b>' : "") + "</li>";
          }).join("");
          return "<tr><td><code>" + view.esc(p.lesson) + "</code>" + (L ? "<br>" + view.esc(L.title.en) : "") + "</td><td>" + view.esc(p.key) + " · " + (p.kind === "review" ? "review" : "first lesson") + "</td><td>" + cells.map(view.esc).join("</td><td>") +
            '</td><td><ul class="tm-dates">' + (when || "<li>not in this semester for this group</li>") + "</ul></td><td>" + (L ? '<a href="#/concept/' + view.esc(p.lesson) + (p.kind === "review" ? "/review" : "") + '">Preview</a>' : "") + "</td></tr>";
        }).join("");
        el.innerHTML = '<div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col">Lesson</th><th scope="col">Placement</th><th scope="col">Status</th><th scope="col">Cards (HS / college)</th><th scope="col">Estimate (HS / college)</th><th scope="col">Class meetings and known time estimates (HS / college)</th><th scope="col"></th></tr></thead><tbody>' + list + "</tbody></table></div>" +
          '<p class="sl2-small"><b>Known estimates</b> add only what has a time: the objective checks, the journal (10 min) and the concept lessons. Stand &amp; Share, the agenda\'s own items, Apply and Reflect have no estimates yet and are listed separately. The ⚠ advisory appears when the known estimates use more than half the ' + block + "-minute block: a planning prompt, not a scheduling rule or a judgment that the lesson can't fit. Estimates are never timers; lessons, pacing and activities are never changed automatically.</p>";
      });
    }
    // Preload the placed lessons this viewer may see, so the checklist and Quick Teach can list them; redraw once if any.
    api.ready.then(function () { return Promise.all((api.manifest.placements || []).map(function (p) { return p.awaiting ? null : api.lesson(p.lesson); })); }).then(function (ls) {
      if (ls.some(Boolean) && root.document.querySelector && root.document.querySelector(".ck, .ck-lesson, .pbq") && X && X.refresh) X.refresh();
    });
    api.conceptTasks = conceptTasks; api.placementRecord = placementRecord; api.quickLine = quickLine; api.conceptManager = conceptManager;
    if (X && X.addRoute) X.addRoute("concept", { view: viewConcept, after: afterConcept });

    /* ---------- C8: Extended Learning (optional enrichment; docs/learn/EXTENDED_LEARNING.md) ----------
       #/extended lists the areas and lessons this viewer may see (approved only for students; drafts in teacher view and
       on the development preview). Lessons open at #/concept/<id> with the fixed placement <id>@extended. Independent of
       the calendar: no class period, semester or date is needed, nothing is due, graded or required, and nothing here
       enters Today's Lesson, objective checks, the checklist, the calendar or Quick Teach. No new storage key. */
    var EXT = { cat: null, ls: {} };
    api.extended = function () {
      return api.ready.then(function () {
        var X0 = api.manifest && api.manifest.extended, ids = X0 && Array.isArray(X0.lessons) ? X0.lessons.filter(function (e) { return e && !e.awaiting && EXT_ID_RE.test(e.lesson || ""); }).map(function (e) { return e.lesson; }) : [];
        return Promise.all(ids.map(function (id) { return api.lesson(id); })).then(function (ls) {
          var seen = {}; ls.forEach(function (L, i) { if (L) { seen[ids[i]] = true; EXT.ls[ids[i]] = L; } });
          EXT.cat = extendedCatalog(api.manifest, function (id) { return !!seen[id]; }); return EXT.cat;
        });
      });
    };
    /** "Finished early?" link in Today's Lesson (Reflect step): only when Extended Learning has something to open. */
    function finishedEarly() {
      var cat = api.extendedCat ? api.extendedCat() : EXT.cat;
      if (!cat || !cat.length) return "";
      return '<p class="gl-extended sl2-noprint"><b>' + Lx("Finished early?", "¿Terminaste antes?") + "</b> " + '<a href="#/extended">' + Lx("Explore Extended Learning", "Explora el Aprendizaje ampliado") + "</a> " + Lx("(optional, not graded).", "(opcional, sin calificación).") + "</p>";
    }
    api.finishedEarly = finishedEarly;
    function viewExtended() {
      return '<div class="wrap sl2 app-view lr-ext" id="sl2-main"><div id="lx-root" data-notr><p class="sl2-small">' + Lx("Loading…", "Cargando…") + "</p></div></div>";
    }
    function extendedHtml(cat) {
      var o = { lang: lng() }, P = function (v) { var x = view.pickT(v, o).t; return view.esc(Array.isArray(x) ? x.join(" ") : x || ""); }, teacher = allowed();
      var path = typeof level !== "undefined" && level === "col" && X && X.colUnlocked && X.colUnlocked() ? "col" : "hs";
      var areas = cat.map(function (a) {
        return '<section class="sl2-card lx-area" aria-labelledby="lx-a-' + view.esc(a.id) + '"><h2 class="sl2-h2" id="lx-a-' + view.esc(a.id) + '">' + P(a.title) + "</h2><p>" + P(a.summary) + '</p><ol class="lx-list">' +
          a.lessons.map(function (e) {
            var L = EXT.ls[e.id], mins = L && L.minutes ? L.minutes[path] : null;
            var st = L && L.status !== "approved" && teacher ? ' <span class="lr-chip is-draft">' + Lx("Draft (teacher view and preview only)", "Borrador (solo vista del maestro y vista previa)") + "</span>" : "";
            return '<li class="lx-item"><a class="lx-link" href="#/concept/' + view.esc(e.id) + '"><b>' + P(L.title) + "</b></a>" + st + '<span class="lx-sum">' + P(L.summary) + "</span>" +
              '<span class="sl2-small">' + (mins ? Lx("About ", "Unos ") + mins + Lx(" minutes", " minutos") + " · " : "") + Lx("Optional · not graded", "Opcional · sin calificación") + "</span></li>";
          }).join("") + "</ol></section>";
      }).join("");
      return '<p class="app-eyebrow">' + Lx("Learning Labs", "Laboratorios de aprendizaje") + '</p><h1 class="sl2-h1">' + Lx("Extended Learning", "Aprendizaje ampliado") + "</h1>" +
        '<p class="sl2-lead">' + Lx("Optional speaking practice for real events in school, work and everyday life. Open any lesson, any time: nothing here is due, graded or required, and you don't need a class period or a date.", "Práctica de oratoria opcional para acontecimientos reales en la escuela, el trabajo y la vida diaria. Abre cualquier lección cuando quieras: nada aquí tiene fecha de entrega, calificación ni es obligatorio, y no necesitas un periodo de clase ni una fecha.") + "</p>" +
        (areas || '<div class="sl2-card"><p>' + Lx("Nothing here yet. Extended Learning lessons appear when Mr. Bennett approves them.", "Todavía no hay nada aquí. Las lecciones de Aprendizaje ampliado aparecen cuando el Sr. Bennett las aprueba.") + "</p></div>") +
        '<p class="sl2-small">' + Lx("Your practice is saved only in this browser, like other lessons. During class, follow Mr. Bennett's directions for devices and earbuds.", "Tu práctica se guarda solo en este navegador, como en otras lecciones. Durante la clase, sigue las indicaciones del Sr. Bennett sobre los dispositivos y los audífonos.") + "</p>";
    }
    function afterExtended() {
      api.extended().then(function (cat) { var el = $("lx-root"); if (el) el.innerHTML = extendedHtml(cat); });
    }
    /** The catalog for the Learning Labs card and the "Finished early?" link. Loaded only when one of them is drawn (no
        extra requests on other pages); the first call starts loading and redraws once if there is something to show. */
    api.extendedCat = function () {
      if (EXT.cat === null && !EXT.loading) {
        EXT.loading = true;
        api.extended().then(function (cat) { if (cat.length && X && X.refresh && root.document.querySelector && root.document.querySelector(".app-labs, #gl-root")) X.refresh(); });
      }
      return EXT.cat;
    };
    if (X && X.addRoute) X.addRoute("extended", { view: viewExtended, after: afterExtended });
  }
  root.SLLearn = api;
})(typeof window !== "undefined" ? window : this);
;(function(){
'use strict';
if(typeof window==='undefined'||!window.document||!window.MutationObserver)return;
const d=window.document, catalog={"1.4":{"t":["Transactional Communication","Comunicación transaccional"],"pic":"media/art/m1/why-mateo-960.webp","alt":["Mateo holds his note card as classmates listen.","Mateo sostiene una tarjeta mientras sus compañeros escuchan."],"r":[["I identify a message and the feedback it gets.","I explain how both people send and receive messages at once."],["Identifico un mensaje y la respuesta que recibe.","Explico cómo ambas personas envían y reciben mensajes al mismo tiempo."]],"size":15},"1.5":{"t":["Communication Barriers and Feedback","Barreras de comunicación y retroalimentación"],"pic":"media/learn/u1-communication-barriers/scene-c105-communication-barriers.webp","alt":["Two students sit back to back; one describes a drawing while the other pauses with a pencil.","Dos estudiantes se sientan espalda con espalda; uno describe un dibujo y el otro hace una pausa con el lápiz."],"r":[["I spot what made a direction confusing.","I check what my partner heard and clarify one detail."],["Identifico qué hizo confusa una instrucción.","Compruebo qué entendió mi compañero y aclaro un detalle."]],"size":8},"1.6":{"t":["Speech Anxiety and Confidence","Ansiedad al hablar y confianza"],"pic":"media/learn/u1-speech-anxiety/scene-nervous-student.webp","alt":["A student pauses with note cards before speaking.","Una estudiante hace una pausa con sus tarjetas antes de hablar."],"r":[["I choose two ways to manage my nerves.","I try one technique and say my first sentence aloud."],["Elijo dos maneras de manejar los nervios.","Pruebo una técnica y digo mi primera frase en voz alta."]],"size":8},"1.7":{"t":["Vocal and Nonverbal Delivery","Expresión vocal y no verbal"],"pic":"media/learn/u1-delivery-fundamentals/scene-classroom-presentation.webp","alt":["Classmates listen to a student presenting at a podium.","Los compañeros escuchan a una estudiante que presenta desde un atril."],"r":[["I choose the word my listeners need to notice.","I say the reminder twice and compare the emphasis."],["Elijo la palabra que quiero destacar.","Repito el aviso y comparo el énfasis de las dos versiones."]],"size":8},"1.8":{"t":["The Bulldog Speaking Way · PVLEGS","La manera Bulldog de hablar · PVLEGS"],"pic":"media/art/m1/maya-presents-960.webp","alt":["Maya speaks to a group of classmates.","Maya habla ante sus compañeros."],"r":[["I recognize a PVLEGS skill in a presentation.","I name a strength and suggest one specific change."],["Reconozco una habilidad de PVLEGS en una presentación.","Señalo un acierto y sugiero un cambio concreto."]],"size":8},"1.9":{"t":["Ethics, Attribution and Responsible AI","Ética, atribución y uso responsable de la IA"],"pic":"media/learn/u1-ethical-communication/scene-c105-ethical-communication.webp","alt":["A student writes on a note card beside a printed article and closed laptop in a library.","Una estudiante escribe en una tarjeta junto a un artículo impreso y una computadora cerrada en la biblioteca."],"r":[["I can explain how my choice of words, sources and AI help affects trust.","I can explain an idea in my own words and give credit aloud for a borrowed fact."],["Puedo explicar cómo influyen mis palabras, mis fuentes y el uso de la IA en la confianza del público.","Puedo explicar una idea con mis palabras y citar en voz alta la fuente de un dato ajeno."]],"size":9},"1.10":{"t":["Keyword Rehearsal","Ensayo con palabras clave"],"pic":"media/learn/u1-keyword-rehearsal/scene-c105-keyword-rehearsal.webp","alt":["A student rehearses with one small note card while a friend listens in a classroom.","Un estudiante ensaya con una tarjeta pequeña mientras una compañera lo escucha en el aula."],"r":[["I choose keywords that remind me of my main points.","I explain a point without reading a full sentence."],["Elijo palabras clave que me recuerdan mis ideas principales.","Explico una idea sin leer una oración completa."]],"size":10},"2.1":{"t":["Audience Analysis and Adaptation","Análisis y adaptación al público"],"pic":"media/learn/u2-audience-analysis/u2-audience-analysis-c01-hero.webp","alt":["A student speaks to classmates beside raised garden beds while explaining an idea about a community garden.","Una estudiante habla con sus compañeros junto a bancales elevados mientras explica una idea sobre un huerto comunitario."],"r":[["I choose examples for two different audiences.","I explain how I changed my message for each audience."],["Elijo ejemplos para dos públicos distintos.","Explico cómo adapté mi mensaje a cada público."]],"size":8},"2.2":{"t":["Listening and Useful Peer Feedback","Escucha y retroalimentación útil"],"pic":"media/learn/u2-listening-peer-feedback/u2-listening-peer-feedback-c01-hero.webp","alt":["Two students discuss a written draft at a desk while one points with a pen and the other listens.","Dos estudiantes comentan un borrador escrito en un escritorio mientras uno señala con un bolígrafo y la otra escucha."],"r":[["I identify a specific moment that worked well.","I tell the speaker what worked and suggest a next step."],["Identifico un momento concreto que funcionó bien.","Le digo a quien habló qué funcionó y sugiero un cambio."]],"size":9},"2.7":{"t":["Building APA 7 References","Elaboración de referencias APA 7"],"pic":"media/learn/u2-apa-references/u2-apa-references-c01-hero.webp","alt":["A student reads a printed source and takes notes beside a laptop in a library study space.","Una estudiante lee una fuente impresa y toma notas junto a una computadora portátil en una biblioteca."],"r":[["I check the author, date, title and source.","I explain how I verified a detail in my APA reference."],["Reviso el autor, la fecha, el título y la fuente.","Explico cómo verifiqué un dato de mi referencia APA."]],"size":9},"2.8":{"t":["Citing Sources Out Loud","Citas orales de fuentes"],"pic":"media/learn/u2-oral-citations/u2-oral-citations-c01-hero.webp","alt":["A student speaks to the class while holding a small note card and making an open-hand gesture.","Una estudiante habla ante la clase mientras sostiene una pequeña tarjeta y usa un gesto de mano abierta."],"r":[["I find who published the information and when.","I introduce the source so listeners know why it matters."],["Averiguo quién publicó la información y cuándo.","Presento la fuente para que el público entienda su importancia."]],"size":8},"2.9":{"t":["Thesis and Speech Organization","Tesis y organización del discurso"],"pic":"media/learn/u2-thesis-organization/u2-thesis-organization-c01-hero.webp","alt":["Hands arrange color-coded index cards into one central idea with grouped supporting points on a desk.","Unas manos organizan tarjetas de colores en una idea central con grupos de puntos de apoyo sobre un escritorio."],"r":[["I connect each main point to my thesis.","I explain why I put my points in this order."],["Relaciono cada idea principal con mi tesis.","Explico por qué ordené así mis ideas."]],"size":9},"2.10":{"t":["Preparation and Speaking Outlines","Esquemas de preparación y de exposición"],"pic":"media/learn/u2-speech-outlines/u2-speaking-outline-c01-hero.webp","alt":["A student compares a full outline sheet with a smaller speaking note card.","Una estudiante compara una hoja con un esquema completo y una tarjeta más pequeña para hablar."],"r":[["I turn a full sentence into a short speaking cue.","I use the cue to explain an idea without reading."],["Convierto una oración completa en una pista breve.","Uso la pista para explicar una idea sin leer."]],"size":10},"2.11":{"t":["Supporting Main Points with Evidence","Respaldo de puntos principales con evidencia"],"pic":"media/learn/u2-supporting-evidence/u2-supporting-evidence-c01-hero.webp","alt":["A student reviews highlighted research pages and points to one useful detail while notes sit nearby.","Una estudiante revisa páginas de investigación subrayadas y señala un detalle útil mientras tiene sus notas cerca."],"r":[["I choose evidence that fits my point.","I explain how my example supports the point."],["Elijo pruebas que respaldan mi idea.","Explico cómo mi ejemplo apoya esa idea."]],"size":9},"3.1":{"t":["Informative Speaking","Discurso informativo"],"pic":"media/learn/u3-informative-foundations/u3-informative-foundations-c01-c107r.webp","alt":["A student with short natural curls holds a note card and addresses seated classmates in front of a blank whiteboard.","Una estudiante de cabello rizado corto sostiene una tarjeta de notas y habla ante sus compañeros sentados frente a una pizarra en blanco."],"r":[["I can tell informing apart from persuading.","I state my speech’s purpose in one sentence."],["Distingo entre informar y persuadir.","Explico el propósito de mi discurso en una oración."]],"size":8},"3.2":{"t":["Introductions, Transitions and Conclusions","Introducciones, transiciones y conclusiones"],"pic":"media/learn/u3-speech-openings-closings/u3-speech-openings-closings-c01-c107-hero.webp","alt":["A student addresses classmates with a note card and a landscape projected behind her.","Una estudiante habla ante sus compañeros con una tarjeta de notas y un paisaje proyectado detrás."],"r":[["I can explain what makes an opening grab attention.","I say my opening and closing lines aloud to a partner."],["Explico qué hace que un inicio capte la atención.","Digo mi inicio y mi cierre en voz alta a un compañero."]],"size":8},"3.3":{"t":["Early Life, Roots and Achievements","Primeros años, raíces y logros"],"pic":"media/learn/u3-roots-achievements/u3-roots-achievements-c01-c107-hero.webp","alt":["A student examines a vintage-style photograph beside an album and archival boxes.","Una estudiante examina una fotografía de estilo antiguo junto a un álbum y cajas de archivo."],"r":[["I choose details from childhood that connect to later achievements.","I explain one achievement in my own words."],["Elijo detalles de la niñez que se relacionan con logros posteriores.","Explico un logro con mis propias palabras."]],"size":8},"3.4":{"t":["Challenges, Contributions and Legacy","Desafíos, contribuciones y legado"],"pic":"media/learn/u3-challenges-legacy/u3-challenges-legacy-c01-c107-hero.webp","alt":["Four students examine objects in a glass museum display; one carries a notebook.","Cuatro estudiantes observan objetos en una vitrina de museo; una lleva un cuaderno."],"r":[["I describe a challenge the person faced with respect and care.","I explain why their legacy still matters today."],["Describo con respeto un desafío que enfrentó la persona que elegí.","Explico por qué su legado importa hoy."]],"size":8},"3.5":{"t":["True Stories That Teach","Historias verdaderas que enseñan"],"pic":"media/learn/u3-true-stories/u3-true-stories-c01-c107-hero.webp","alt":["A student gestures as she speaks to a small group of classmates.","Una estudiante hace gestos mientras habla con un pequeño grupo de compañeros."],"r":[["I check a story against reliable sources.","I tell a short true story about the person I chose."],["Verifico una historia con fuentes confiables.","Cuento una historia breve y verdadera sobre la persona que elegí."]],"size":8},"3.6":{"t":["Presentation Aids That Teach","Apoyos visuales que enseñan"],"pic":"media/learn/u3-presentation-aids/u3-presentation-aids-c01-c107r.webp","alt":["A student in glasses and a mustard sweater gestures beside a tabletop globe while three classmates listen.","Un estudiante con gafas y suéter color mostaza hace gestos junto a un globo terráqueo de mesa mientras tres compañeros escuchan."],"r":[["I pick a visual that supports my point.","I say where my image came from while I present."],["Elijo una imagen que apoya mi idea.","Digo de dónde viene mi imagen mientras presento."]],"size":8},"3.7":{"t":["Rehearsal, Feedback and Revision","Ensayo, retroalimentación y revisión"],"pic":"media/learn/u3-rehearse-revise/u3-rehearse-revise-c01-c107-rehearsal-feedback.webp","alt":["Three students review a written speech draft together; one explains a point while another takes notes.","Tres estudiantes revisan un borrador de discurso; una explica un punto mientras otra toma notas."],"r":[["I time my speech and check the time limit.","I rehearse aloud and revise one part using feedback."],["Cronometro mi discurso y reviso el límite de tiempo.","Ensayo en voz alta y uso los comentarios para mejorar una parte."]],"size":8},"4.1":{"t":["Four Methods of Delivery","Cuatro métodos de exposición"],"pic":"media/learn/u4-delivery-methods/u4-delivery-methods-c01-c108r.webp","alt":["A student with long braids and a burgundy sweater speaks to seated classmates using note cards.","Una estudiante con trenzas largas y un suéter burdeos habla ante sus compañeros sentados con tarjetas de notas."],"r":[["I compare reading, memorizing, improvising and speaking from notes.","I practice my demonstration opening using brief notes."],["Comparo leer, memorizar, improvisar y hablar con apuntes.","Practico el inicio de mi demostración con notas breves."]],"size":8},"4.2":{"t":["Clear Language and Signposts","Lenguaje claro e indicadores verbales"],"pic":"media/learn/u4-concrete-directions/scene-measuring-and-mixing.webp","alt":["A student pours liquid from a measuring cup into a mixing bowl while explaining the process.","Una estudiante vierte líquido de una taza medidora en un tazón mientras explica el proceso."],"r":[["I replace vague words with exact amounts and actions.","I say each step clearly enough for a partner to follow."],["Cambio palabras vagas por cantidades y acciones exactas.","Digo cada paso en voz alta para que un compañero lo siga."]],"size":8},"4.3":{"t":["Choose and Plan a Demonstration","Elige y planifica una demostración"],"pic":"media/learn/u4-plan-process/scene-repotting-a-plant.webp","alt":["A student shows a potted plant with tools and supplies arranged on the demonstration table.","Una estudiante muestra una planta en maceta con herramientas y materiales organizados en la mesa de demostración."],"r":[["I list my steps, materials and any safety concerns.","I explain my plan and check whether it’s allowed."],["Enumero mis pasos, materiales y posibles riesgos.","Explico mi plan y pregunto si está permitido."]],"size":8},"4.4":{"t":["Visuals for Step-by-Step Instruction","Imágenes para instrucciones paso a paso"],"pic":"media/learn/u4-step-visuals/scene-process-on-screen.webp","alt":["A student demonstrates a pour-over process with an enlarged image of the equipment on the screen behind her.","Una estudiante demuestra un proceso de vertido con una imagen ampliada del equipo en la pantalla detrás de ella."],"r":[["I make each step visible from the back row.","I point to a visual while I explain that step."],["Hago que cada paso se vea desde la última fila.","Señalo un apoyo visual mientras explico ese paso."]],"size":8},"4.5":{"t":["Speak While Using Props","Habla mientras usas objetos"],"pic":"media/learn/u4-props-and-speaking/u4-props-and-speaking-c01-c108r.webp","alt":["A student holds up a purple paper crane while explaining it to three classmates.","Un estudiante muestra una grulla de papel morada mientras se la explica a tres compañeros."],"r":[["I hold my props and still face my audience.","I explain a step while handling a prop."],["Sostengo mis materiales sin dar la espalda al público.","Explico un paso mientras uso un objeto."]],"size":8},"4.6":{"t":["Timed Rehearsal and Backup Plans","Ensayo cronometrado y planes alternativos"],"pic":"media/learn/u4-demo-rehearsal/u4-demo-rehearsal-c01-c108.webp","alt":["A student holds a blue paper fold while a partner takes notes beside a tabletop timer.","Un estudiante sostiene una figura de papel azul mientras su compañera toma notas junto a un temporizador de mesa."],"r":[["I time my demonstration from start to finish.","I explain what I’ll do if something goes wrong."],["Cronometro mi demostración de principio a fin.","Explico qué haré si algo sale mal."]],"size":8},"5.1":{"t":["Why stories hold attention","Por qué las historias captan la atención"],"pic":"media/learn-studio/scene-5-1.webp?v=157","alt":["Maya speaks to Jordan while classmates behind them look distracted.","Maya habla con Jordan mientras sus compañeros parecen distraídos."],"r":[["I explain why a story grabs a listener’s attention.","I try an opening line that makes someone want to listen."],["Explico por qué una historia capta la atención del público.","Pruebo una frase inicial que despierte curiosidad."]],"size":8},"5.2":{"t":["Choosing a true story","Elegir una historia verdadera"],"pic":"media/learn/u5-choose-story/u5-choose-story-c01-c109.webp","alt":["A student reflects at home beside an open notebook and closed album.","Una estudiante reflexiona en casa junto a un cuaderno abierto y un álbum cerrado."],"r":[["I choose a true story I’m comfortable sharing in class.","I summarize my story aloud in a few sentences."],["Elijo una historia real que puedo compartir con tranquilidad en clase.","Resumo mi historia en voz alta en pocas oraciones."]],"size":8},"5.3":{"t":["Building a narrative arc","Construir el arco narrativo"],"pic":"media/learn/u5-narrative-arc/u5-narrative-arc-c01-c109.webp","alt":["A smiling boy wearing a bicycle helmet holds the handlebars while an older girl wearing a helmet celebrates beside him.","Un chico sonriente con casco de bicicleta sostiene el manubrio mientras una chica mayor, también con casco, celebra a su lado."],"r":[["I map the events leading to my story’s turning point.","I tell my story so listeners hear the tension build."],["Ordeno los sucesos que llevan al momento decisivo de mi historia.","Cuento mi historia de modo que aumente la tensión."]],"size":9},"5.4":{"t":["Bringing stories to life","Dar vida a las historias"],"pic":"media/learn/u5-vivid-details/scene-connecting-with-listeners.webp","alt":["A student in a plaid shirt speaks with open hands while classmates listen.","Un estudiante con camisa a cuadros habla con las manos abiertas mientras sus compañeros escuchan."],"r":[["I add details listeners can see, hear or feel.","I describe one moment aloud using sensory details."],["Agrego detalles que el público pueda ver, oír o sentir.","Describo un momento en voz alta con detalles sensoriales."]],"size":8},"5.5":{"t":["Rehearsing your narrative","Ensayar tu narración"],"pic":"media/learn/u5-narrative-rehearsal/u5-narrative-rehearsal-c01-c109.webp","alt":["A student holds a small stack of index cards and speaks while a classmate listens.","Un estudiante sostiene unas tarjetas y habla mientras una compañera escucha."],"r":[["I put a few keywords on a card.","I tell my story aloud using only my keywords."],["Anoto unas palabras clave en una tarjeta.","Cuento mi historia usando solo mis palabras clave."]],"size":8},"6.3":{"t":["Understanding Persuasion","Entender la persuasión"],"pic":"media/learn/u6-understanding-persuasion/u6-understanding-persuasion-c01-c1010.webp","alt":["A student with long braids speaks with open hands to a group of classmates.","Una estudiante con trenzas largas habla con las manos abiertas ante un grupo de compañeros."],"r":[["I identify the response a persuasive speaker wants.","I quote a phrase that helped me decide."],["Identifico la respuesta que busca quien intenta persuadir.","Cito una frase que me ayudó a decidir."]],"size":8},"6.4":{"t":["Ethos, Pathos and Logos","Ethos, pathos y logos"],"pic":"media/art/m1/maya-presents-960.webp","alt":["Maya speaks to a group of classmates.","Maya habla ante sus compañeros."],"r":[["I identify ethos, pathos and logos in a message.","I explain how one appeal could influence listeners."],["Identifico ethos, pathos y logos en un mensaje.","Explico cómo un recurso persuasivo puede influir en el público."]],"size":10},"6.5":{"t":["From a question to a position","De una pregunta a una postura"],"pic":"media/learn-studio/scene-6-3.webp?v=157","alt":["Imani talks with Jordan beside a poster that reads “Stand Up Against Bullying.”","Imani conversa con Jordan junto a un cartel que dice «Actúa contra el acoso escolar»."],"r":[["I write a question people could reasonably answer differently.","I describe two possible answers aloud."],["Escribo una pregunta que admite distintas respuestas razonables.","Explico dos respuestas posibles en voz alta."]],"size":8},"6.6":{"t":["Building a thesis and arguments","Construir una tesis y argumentos"],"pic":"media/learn/u6-claim-arguments/scene-presenting-a-position.webp","alt":["A student speaks at a lectern with open hands as classmates listen.","Un estudiante habla desde un atril con las manos abiertas mientras sus compañeros escuchan."],"r":[["I connect my claim to supporting reasons.","I say my claim aloud, then each reason in order."],["Relaciono mi postura con las razones que la apoyan.","Digo mi postura en voz alta y luego cada razón en orden."]],"size":8},"6.7":{"t":["Organizing evidence for persuasion","Organizar evidencia para persuadir"],"pic":"media/learn/u6-evidence-map/u6-evidence-map-c01-c1010.webp","alt":["A student writes notes while consulting a printed page and a laptop in a library.","Una estudiante toma notas mientras consulta una hoja impresa y una computadora portátil en la biblioteca."],"r":[["I match each piece of evidence to the reason it supports.","I explain how one fact supports my argument."],["Relaciono cada prueba con la razón que apoya.","Explico cómo un dato apoya mi argumento."]],"size":9},"6.8":{"t":["Sound reasoning and common fallacies","Razonamiento sólido y falacias comunes"],"pic":"media/learn/u6-sound-reasoning/u6-sound-reasoning-c01-c1010.webp","alt":["Two students sit at a library table, reviewing a printed page as one gestures.","Dos estudiantes revisan una hoja impresa en una mesa de la biblioteca mientras uno gesticula."],"r":[["I spot when one example can’t prove a broad claim.","I explain why the evidence supports or weakens a conclusion."],["Reconozco cuándo un solo ejemplo no demuestra una afirmación general.","Explico por qué las pruebas apoyan o debilitan una conclusión."]],"size":8},"6.9":{"t":["Ad Detective: Emotional Appeals & Credibility","Ad Detective: Emoción y credibilidad"],"pic":"media/ad-detective/emotional-hook.webp","alt":["Imani holds a sports bottle as Mateo cheers and a runner crosses the finish line.","Imani sostiene una botella deportiva mientras Mateo anima a una corredora que cruza la meta."],"r":[["I can use a specific moment from each ad as evidence.","I can explain how a sound or a speaker shapes my trust in a claim."],["Puedo usar un momento concreto de cada anuncio como prueba.","Puedo explicar cómo un sonido o la persona que habla influye en mi confianza en una afirmación."]],"size":8},"6.10":{"t":["Ad Detective: Social Pressure & Logical Fallacies","Ad Detective: Presión social y falacias lógicas"],"pic":"media/ad-detective/bandwagon-sneakers.webp","alt":["Mateo shows Imani a white and teal sneaker matching the ones on the court.","Mateo le muestra a Imani un tenis blanco y verde azulado como los que llevan los jugadores en la cancha."],"r":[["I can use a specific moment from each ad as evidence.","I can name a missing choice and make a fairer comparison aloud."],["Puedo usar un momento concreto de cada anuncio como prueba.","Puedo nombrar una opción omitida y hacer una comparación más justa en voz alta."]],"size":8},"6.11":{"t":["Ad Detective: Misleading Evidence & Ethical Persuasion","Ad Detective: Evidencia engañosa y persuasión ética"],"pic":"media/ad-detective/misleading-statistics.webp","alt":["Imani points to the base of two bars of different heights as Maya studies the graph.","Imani señala la base de dos barras de distintas alturas mientras Maya estudia la gráfica."],"r":[["I can use a specific moment from each ad as evidence.","I can deliver an honest pitch and explain one promise I changed."],["Puedo usar un momento concreto de cada anuncio como prueba.","Puedo presentar una propuesta honesta y explicar una promesa que cambié."]],"size":8},"6.12":{"t":["Slides that support an argument","Diapositivas que apoyan un argumento"],"pic":"media/art/m1/maya-presents-960.webp","alt":["Maya speaks to a group of classmates.","Maya habla ante sus compañeros."],"r":[["I design a slide with one idea and few words.","I explain my evidence without reading the slide."],["Diseño una diapositiva con una idea y pocas palabras.","Explico mis pruebas sin leer la diapositiva."]],"size":8},"6.13":{"t":["Counterarguments and respectful rebuttals","Contraargumentos y refutaciones respetuosas"],"pic":"media/learn/u6-counterargument/u6-counterargument-c01-c1010.webp","alt":["A student in a plaid jacket gestures while classmates listen in a small group.","Un estudiante con una chaqueta de cuadros gesticula mientras sus compañeros escuchan en un grupo pequeño."],"r":[["I state the strongest argument against my position fairly.","I respond to that counterargument with evidence."],["Presento con justicia el argumento más fuerte contra mi postura.","Respondo a ese contraargumento con pruebas."]],"size":8},"6.15":{"t":["Rehearsing with evidence and feedback","Ensayar con evidencia y retroalimentación"],"pic":"media/learn/u6-persuasive-rehearsal/u6-persuasive-rehearsal-c01-c1010.webp","alt":["A student holds a note card and speaks to peers around a classroom table.","Un estudiante sostiene una tarjeta de notas y habla con sus compañeros alrededor de una mesa del aula."],"r":[["I rehearse my full persuasive speech within the time limit.","I ask which argument needs work and rehearse it again."],["Ensayo todo mi discurso persuasivo dentro del tiempo indicado.","Pregunto qué argumento debo mejorar y lo vuelvo a ensayar."]],"size":8},"6.14":{"t":["Conclusions and calls to action","Conclusiones y llamados a la acción"],"pic":"media/learn/u6-persuasive-closing/u6-persuasive-closing-c01-c1010.webp","alt":["A student gestures while speaking to peers beside raised garden beds outside.","Una estudiante gesticula mientras habla con sus compañeros junto a bancales de un huerto al aire libre."],"r":[["I write a closing that asks for one specific action.","I deliver my final call to action aloud."],["Escribo un cierre que pide una acción específica.","Digo en voz alta mi llamado a la acción."]],"size":8}}, css="@media screen{\nbody :is(#root,#app,.lr-lesson,.lr-goalgate,article,main):has(>.cover78:not([hidden]))>:not(.cover78){display:none!important}\nbody :is(#root,#app,.lr-lesson,.lr-goalgate,article,main):has(>.cover78:not([hidden])){display:block!important;background:transparent!important;border:0!important;box-shadow:none!important;max-width:100%!important;width:100%!important;min-width:0!important;margin:0 auto!important;padding:4px!important}\nbody:has(.cover78:not([hidden])) :is(#bar,#app>nav[aria-hidden=true],#nav,#head .brand,#app>header>span,#app>header button[onclick*=\"switch30\"]){display:none!important}\nbody:has(.cover78:not([hidden])).m1-voice>header :is(b,small){display:none!important}\nbody:has(.cover78:not([hidden])).m1-voice>header{justify-content:flex-end;min-height:0;margin:0}\nbody.emb78:has(.cover78:not([hidden])):is(.m1-voice)>:is(header,div:has(#homeLink)){display:none!important}\nbody .cover78{--ink78:#1b1933;--line78:#dcdbe7;--paper78:white;--learn78:#f0eefc;--speak78:#e1f3ee;--deep78:#174a43;--sub78:#565269;--accent78:#5135ae;display:block;color:var(--ink78);text-align:left;box-sizing:border-box;width:100%;max-width:902px;margin:10px auto 18px;font:400 17px/1.5 system-ui,sans-serif;overflow-wrap:anywhere;letter-spacing:normal}\n:is([data-theme=dark],body.dark,body.night,.obsidian) .cover78{--ink78:#faf9ff;--line78:#575269;--paper78:#201f32;--learn78:#342e51;--speak78:#1c4241;--deep78:#dffaf5;--sub78:#cec9e1;--accent78:#cabaff}\nbody .cover78[hidden],body .retired78,body .more78[hidden]{display:none!important}\nbody .cover78 *{box-sizing:border-box}\nbody .cover78 .sheet78{padding:clamp(18px,3.2vw,40px);background:var(--paper78);border:1px solid var(--line78);border-radius:24px;margin-top:10px;color:var(--ink78)}\nbody .cover78 .meter78{height:8px;width:100%;border-radius:9px;background:var(--line78);overflow:hidden}\nbody .cover78 .meter78 span{display:block;height:100%;background:#197969;border-radius:8px}\nbody .cover78 .label78{font:800 13px/1.5 system-ui;letter-spacing:.075em;text-transform:uppercase;color:var(--sub78);margin:0}\nbody .cover78 h1{font:800 clamp(28px,3vw,40px)/1.12 system-ui;letter-spacing:-.035em;color:inherit;margin:10px 0 18px;text-wrap:balance}\nbody .cover78 .pic78{display:block!important;width:100%!important;float:none!important;max-width:none!important;min-height:0!important;height:clamp(180px,23vw,248px)!important;max-height:none!important;object-fit:cover!important;object-position:50% 45%;border-radius:16px!important;margin:0!important}\nbody .cover78 .pair78{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;margin:14px 0!important;padding:0!important;background:none!important;border:0!important}\nbody .cover78 .pair78>*{display:block!important;min-width:0!important;border:0!important;border-radius:16px!important;padding:16px 18px!important;margin:0!important;box-shadow:none!important;background:var(--learn78)!important;color:var(--ink78)!important}\nbody .cover78 .pair78>*+*{background:var(--speak78)!important;color:var(--deep78)!important}\nbody .cover78 .pair78 :is(h2,h3,b,strong){font:750 22px/1.22 system-ui!important;letter-spacing:-.025em!important;margin:0 0 10px!important;color:inherit!important;text-transform:none!important}\nbody .cover78 .pair78 p{font:400 17px/1.5 system-ui!important;color:inherit!important;margin:0!important}\nbody .cover78 .exchange77>div>p>strong{color:var(--accent78)!important}\nbody .cover78 .exchange77>div>p{color:var(--ink78)!important}\nbody .cover78 .exchange77>div+div{border-color:var(--line78)!important}\nbody .cover78 details{border:1px solid var(--line78)!important;border-radius:14px!important;padding:0 14px!important;background:var(--paper78)!important;color:var(--ink78)!important;margin:12px 0!important}\nbody .cover78 summary{display:list-item!important;color:inherit!important;font:700 15.36px/1.5 system-ui!important;min-height:46px;padding:12px 0!important;cursor:pointer}\nbody .cover78 details a{color:var(--accent78)!important}\nbody .cover78 details[open]{padding-bottom:14px!important}\nbody .cover78 .ready78 h2{color:inherit;font:750 18px/1.3 system-ui;letter-spacing:normal;margin:18px 0 5px}\nbody .cover78 .ready78 ul{display:block;margin:0;padding:0 0 0 23px;list-style:disc}\nbody .cover78 .ready78 li{display:list-item;color:inherit;list-style:disc;font:400 17px/1.5 system-ui;margin:4px 0;padding:0}\nbody .cover78 .ready78 li::marker{color:var(--accent78)}\nbody .cover78 .foot78{border-top:1px solid var(--line78);padding-top:18px;margin:20px 0 0;display:flex;justify-content:flex-end}\nbody .cover78 button.start78{background:#5737bb!important;color:white!important;border:0!important;border-radius:12px!important;font:750 16px/1.4 system-ui!important;min-height:48px;padding:12px 20px!important;width:auto;cursor:pointer}\nbody .cover78 button.start78:hover{background:#402592!important}\nbody .cover78 :focus-visible,body .return78:focus-visible{outline:3px solid #db9215;outline-offset:3px}\nbody .return78{font:700 15px/1.45 system-ui;background:transparent;border:1px solid currentColor;color:inherit;cursor:pointer;border-radius:12px;padding:10px 14px;margin:10px 0}\nbody .cover78 .notes78{margin:16px 0}\nbody .cover78 .notes78 .lr-eq,body .cover78 .notes78 .practice77{display:none}\n@media(max-width:610px){body .cover78 .sheet78{border-radius:18px;padding:16px}body .cover78 .pair78{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}body .cover78 .pair78>*{padding:14px!important}body .cover78 .pic78{height:auto!important;aspect-ratio:2/1!important}body .cover78 div.pic78{height:auto!important}body .cover78 .label78{font-size:12px}body .cover78 .foot78 .start78{width:100%}}\n}\n@media print{.cover78 .foot78,.return78{display:none}}\n@media screen{\nbody:has(.cover78:not([hidden])) #app>header{display:flex;justify-content:space-between;align-items:center}\nbody:has(.cover78:not([hidden])) main:has(>article>.cover78){max-width:930px;margin:auto}\nbody .cover78 .pair78>* :is(h2,h3){display:block!important}\nbody .cover78 .pair78>* p span{color:inherit}\nbody .cover78 .pair78>* p .introPhrase.reading{color:#171335}\nbody .cover78 .sheet78 .exchange77{margin:16px 0}\nbody .cover78 .notes78 p{font-size:1rem;line-height:1.5}\nbody .cover78 .notes78 .lr-small{color:inherit}\nbody .cover78 .sheet78 .pair78>div.box{width:auto!important}\nbody .cover78 .sheet78>.pic78.scene{background-repeat:no-repeat}\nbody .cover78 .sheet78>details>summary{font-weight:700!important}\nbody .cover78 .sheet78>.ready78{color:inherit}\nbody .cover78 .sheet78>.ready78 li{color:inherit!important}\nbody .cover78 .sheet78>.exchange77 img{max-width:54px}\nbody .cover78 .sheet78 .foot78 .start78{display:block!important}\n}\n@media screen{\n body.m1-voice:has(.cover78:not([hidden])){width:100%!important;max-width:942px!important;padding:12px 16px!important;box-sizing:border-box!important}\n body.m1-voice.emb78:has(.cover78:not([hidden])){padding:0!important}\n body:has(.cover78:not([hidden])) main#app:has(>article>.cover78){width:100%;box-sizing:border-box;max-width:958px!important;padding:12px clamp(4px,2vw,24px)!important}\n body .return78{display:block;max-width:100%}\n body .return78[hidden]{display:none!important}\n}\n";
let active='',last='',running=false;
const make=(tag,cls,txt)=>{let x=d.createElement(tag);x.className=cls;if(txt)x.textContent=txt;return x};
function mount(ex){
 const n=ex.dataset.opening, data=catalog[n];if(!data||ex.closest('.cover78'))return;
 const gate=ex.closest('.lr-goalgate'),lr=ex.closest('.lr-lesson'),stu=ex.closest('.stu-objectives'),app=d.getElementById('app');
 const host=gate||lr||(n==='1.3'?d.getElementById('root'):ex.closest('article')||app);
 if(!host||host.querySelector(':scope > .cover78')||lr&&lr.dataset.lrIndex!=='0')return;
 const pair=ex.nextElementSibling,ks=pair&&pair.nextElementSibling;
 if(!pair||!pair.matches('.goals,.goalpair,.m1-gatepair,.pair,.goals23')||!ks||!ks.matches('details[data-ks65],details.ksConnect'))return;
 const es=/^es/i.test(d.documentElement.lang)||/Objetivo de aprendizaje/.test(pair.textContent),lang=es?1:0;
 const tx=(a,b)=>es?b:a, custom=!lr&&!gate, research=n==='2.5'||n==='2.6', locker=n==='1.3', direct=research||locker||lr&&!stu;
 const original=host.querySelector('h1'),name=data.t[lang], count79=lr&&lr.querySelectorAll('.lr-progress .lr-dot').length,total=count79?count79+(window.SL79&&lr.classList.contains('lesson79')?1+Number(!!stu):0):data.size;
 const cover=make('div','cover78'), sheet=make('div','sheet78'),title=make('h1','title78',name),foot=make('div','foot78'),go=make('button','start78',tx('Let’s get started →','Empecemos →'));
 cover.dataset.notr='';cover.dataset.lesson=n;title.tabIndex=-1;go.type='button';
 const bar=make('div','meter78'),fill=make('span','');fill.style.width=(100/total)+'%';bar.append(fill);bar.setAttribute('aria-hidden','true');
 const label=make('p','label78',n+' · '+tx('Step','Paso')+' 1 / '+total);
 cover.append(bar,sheet);sheet.append(label,title);
 const src=custom?host.querySelector('img:not(.exchange77 img),.scene[role=img]'):null;
 let pic;
 if(src){pic=src.cloneNode(false);pic.removeAttribute('id');src.classList.add('retired78')}
 else{pic=make('img','');pic.src=data.pic;pic.alt=data.alt[lang]}
 if(data.pic.startsWith('media/ad-detective/')){pic.style.setProperty('aspect-ratio','3/1','important');pic.style.setProperty('height','auto','important')}
 pic.classList.add('pic78');pic.loading='eager';sheet.append(pic);
 const criteria=locker&&host.querySelector('.criteria');
 pair.classList.add('pair78');sheet.append(ex);
 // These course covers replace the original introduction, including its question.
 const moduleQuestions={"2.2":{"en":"What feedback helps a speaker improve?","es":"¿Qué retroalimentación ayuda a mejorar a un orador?"},"2.9":{"en":"How can a thesis guide the audience through a speech?","es":"¿Cómo puede una tesis orientar al público durante un discurso?"},"2.10":{"en":"Why do you need different notes for planning and speaking?","es":"¿Por qué necesitas notas distintas para preparar y exponer?"},"2.11":{"en":"What makes evidence useful to a listener?","es":"¿Qué hace útil la evidencia para el público?"}};
 if(moduleQuestions[n]){
   const question=make('section','m2-essential');
   question.style.cssText='background:#48258a;color:#fff;border-radius:16px;padding:1rem 1.25rem;margin:1rem 0;overflow-wrap:anywhere';
   const heading=make('h2','',tx('Essential question','Pregunta esencial'));
   const prompt=make('p','',moduleQuestions[n][es?'es':'en']);
   for(const part of [heading,prompt]){part.style.setProperty('color','#fff','important');part.style.margin='0.25rem 0';question.append(part)}
   sheet.append(question);
 }
 sheet.append(pair,ks);
 const ready=make('div','ready78'),list=make('ul','');
 ready.append(make('h2','',tx('I’m ready when…','Puedo avanzar cuando…')),list);
 const items=criteria?[...criteria.querySelectorAll('li')].map(x=>x.textContent):data.r[lang];
 items.forEach(line=>list.append(make('li','',line)));
 if(moduleQuestions[n]){
  const checks={
   '2.2':[['Name one change the speaker can try','Proponer un cambio que pueda probar quien habla'],['Give the speech a grade','Calificar el discurso'],0,['A useful comment gives the speaker a next step.','Un comentario útil le da a quien habla un próximo paso.']],
   '2.9':[['List every detail in my notes','Enumerar todos los detalles de mis apuntes'],['Connect my main points to one thesis','Relacionar mis puntos principales con una tesis'],1,['A thesis tells listeners how the points fit together.','La tesis muestra al público cómo se relacionan los puntos.']],
   '2.10':[['Turn a planned idea into speaking cues','Convertir una idea en palabras clave para hablar'],['Read my whole outline aloud','Leer todo mi esquema en voz alta'],0,['Short cues help you look up and speak to listeners.','Las palabras clave te ayudan a levantar la vista y hablar al público.']],
   '2.11':[['Collect as many facts as possible','Reunir todos los datos posibles'],['Explain how evidence supports a point','Explicar cómo la evidencia respalda una idea'],1,['Listeners need to hear the connection between a fact and a point.','El público necesita entender cómo se relacionan el dato y la idea.']]
  };
  const check=checks[n], feedback=make('p','');feedback.setAttribute('role','status');
  ready.append(make('h3','',tx('What will you practice?','¿Qué practicarás?')));
  go.disabled=true;
  const choices=check.slice(0,2).map((labels,i)=>{
   const b=make('button','',tx(...labels));b.type='button';
   b.style.cssText='display:block;text-align:left;background:transparent;color:inherit;border:1px solid currentColor;border-radius:12px;padding:.75rem;margin:.5rem 0;width:100%;font:inherit;cursor:pointer';
   b.onclick=()=>{
    choices.forEach(x=>{x.setAttribute('aria-pressed',String(x===b));x.style.fontWeight=x===b?'700':'400'});
    go.disabled=i!==check[2];
    feedback.textContent=(go.disabled?tx('Try again. ','Inténtalo de nuevo. '):tx('Yes. ','Así es. '))+tx(...check[3]);
   };
   ready.append(b);return b;
  });
  ready.append(feedback);
 }
 sheet.append(ready,foot);foot.append(go);
 const addNote=(summary,contents)=>{
  let fold=make('details','notes78');fold.append(make('summary','',summary));contents.forEach(x=>fold.append(x));sheet.append(fold)
 };
 const assigned=host.querySelector('.lr-assigned');
 if(assigned)addNote(tx('Assigned reading','Lectura asignada'),[assigned.cloneNode(true)]);
 if(lr&&!stu){
  const content=lr.querySelector('.lr-content'),notes=[];
  const eq=content&&content.querySelector('.lr-eqtext'),q=eq&&eq.textContent.trim();
  if(content)for(const child of [...content.children]){
    if(child.matches('.lr-eq,.practice77')||q&&child.textContent.trim()===q)continue;
    notes.push(child)
  }
  const prompt=content&&content.querySelector('.practice77');if(prompt)notes.unshift(prompt);
  const caption=lr.querySelector('.lr-stage figcaption');if(caption)notes.push(make('p','',caption.textContent));
  if(notes.length)addNote(tx('Lesson notes and practice','Notas y práctica'),notes);
  const sources=lr.querySelector('.lr-sources');if(sources)sheet.append(sources);
 }
 const next=lr?lr.querySelector('.lr-next'):research?host.querySelector('#next'):locker?host.querySelector('nav button.on,nav button'):null;
 if(direct&&!next){let f=host.querySelector('footer button:not(:disabled),nav button');if(f)go.onclick=()=>f.click()}
 if(direct&&next)go.onclick=()=>next.click();
 if(!direct||!go.onclick){
  const back=make('button','return78',tx('← Lesson overview','← Resumen de la lección'));back.type='button';
  const reveal=focus=>{
   active=n;cover.hidden=true;back.hidden=false;
   if(focus){back.focus();back.scrollIntoView({block:'start'})}
  };
  back.onclick=()=>{active='';cover.hidden=false;back.hidden=true;title.focus();cover.scrollIntoView({block:'start'})};
  go.onclick=()=>reveal(true);back.hidden=true;host.prepend(back);
  if(gate){let photo=gate.querySelector('.m1-goalphoto');if(photo)photo.classList.add('retired78')}
  if(stu)stu.classList.add('retired78');
  if(n==='2.4'){const wrap=host.querySelector('.opening33');if(wrap)wrap.classList.add('retired78')}
  if(n==='2.3'){const grid=host.querySelector('.grid');if(grid)grid.style.gridTemplateColumns='minmax(0,1fr)'}
  if(active===n)reveal(false)
 }
 if(!d.getElementById('style78')){let s=make('style','',css);s.id='style78';d.head.append(s)}
 if(window.self!==window.top)d.body.classList.add('emb78');
 const focused=original&&original===d.activeElement;
 host.prepend(cover);
 if(focused&&!cover.hidden)title.focus({preventScroll:true});
}
function check(){
 if(running)return;running=true;
 try{
 const route=location.hash.split('?')[0];if(route!==last){active='';last=route}
 const ex=d.querySelector('.exchange77[data-opening]');
 if(ex)mount(ex);
 else if(d.querySelector('.lr-lesson:not([data-lr-index="0"])')||!d.querySelector('.lr-goalgate,.lr-lesson'))active='';
 }finally{running=false}
}
function watch(){new MutationObserver(check).observe(d.body,{childList:true,subtree:true});check()}
if(d.body)watch();else d.addEventListener('DOMContentLoaded',watch,{once:true});
})();
