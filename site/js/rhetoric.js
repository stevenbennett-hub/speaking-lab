/* Speak Up | The Speaking Lab — Rhetoric in Action (Dec 22, 2026; development preview).
   Twelve devices inside the Theory Library: #/theory/rhetoric-in-action and #/theory/rhetoric-in-action/<device>.
   js/theory.js hands this address over. Definitions, examples and questions are original [English, Español].
   Each page points to a place in a real speech and links its text; speeches are not copied here and no timecodes are claimed.
   where: "text" = look in the written speech; "tape" = listen in the recording.
   The question is practice only: nothing is stored, scored or sent. Spanish awaits a fluent review. */
(function (root) {
  "use strict";
  var doc = root.document, BASE = "#/theory/rhetoric-in-action", BANNER = "media/phase1/rhetoric-banner-v1.webp";   // decorative; the words stay real text
 
  var RICE = "https://www.presidency.ucsb.edu/documents/address-rice-university-houston-the-nations-space-effort";
  var GETT = "https://www.abrahamlincolnonline.org/lincoln/speeches/gettysburg.htm";
  var JFK = "https://www.archives.gov/milestone-documents/president-john-f-kennedys-inaugural-address";
  var DEVICES = [
    { id: "anaphora", who: "Jordan", name: ["Anaphora", "Anáfora"],
      def: ["Repeating a word or phrase at the beginning of consecutive clauses or sentences.", "Repetir una palabra o frase al principio de varias cláusulas u oraciones consecutivas."],
      ex: ["We learn to grow. We learn to lead. We learn to change.", "Aprendemos para crecer. Aprendemos para liderar. Aprendemos para cambiar."],
      tape: "moon", where: "text", src: RICE,
      find: ["Find where Kennedy opens two sentences in a row with the same words about going to the moon.", "Busca dónde Kennedy empieza dos oraciones seguidas con las mismas palabras sobre ir a la Luna."],
      notice: ["How does the repeated opening focus the audience?", "¿Cómo centra la atención del público la repetición inicial?"],
      best: 1, opts: [["We practice today. Tomorrow, we present.", "Practicamos hoy. Mañana presentamos."], ["Every voice adds an idea. Every voice deserves time.", "Cada voz aporta una idea. Cada voz merece su tiempo."], ["Our club needs leaders. We want leaders who listen.", "Nuestro club necesita líderes. Queremos líderes que escuchen."]],
      why: ["“Every voice” opens both sentences. “Leaders” also repeats, but not at the beginning.", "«Cada voz» abre las dos oraciones. «Líderes» también se repite, pero no al principio."] },
    { id: "antithesis", who: "Maya", name: ["Antithesis", "Antítesis"],
      def: ["Placing contrasting ideas together to highlight a difference.", "Colocar ideas opuestas juntas para destacar su contraste."],
      ex: ["We need fewer excuses and more solutions.", "Necesitamos menos excusas y más soluciones."],
      tape: "gettysburg", where: "text", src: GETT,
      find: ["Find the sentence that sets what the speakers say against what the soldiers did.", "Busca la oración que contrapone lo que dicen los oradores y lo que hicieron los soldados."],
      notice: ["Which ideas does Lincoln set against each other? What does the contrast honor?", "¿Qué ideas contrapone Lincoln? ¿A quiénes honra ese contraste?"],
      best: 0, opts: [["Talk less and listen more.", "Habla menos y escucha más."], ["Talk, listen and take notes.", "Habla, escucha y toma apuntes."], ["Listening is like opening a window.", "Escuchar es como abrir una ventana."]],
      why: ["“Less” and “more” pull in opposite directions. The second choice is a list, and the third is a simile.", "«Menos» y «más» se oponen. La segunda opción es una lista y la tercera es un símil."] },
    { id: "metaphor", who: "Imani", name: ["Metaphor", "Metáfora"],
      def: ["Describing one thing as another to suggest a shared quality. The two are not literally the same.", "Presentar una cosa como otra para sugerir una cualidad compartida, sin que sean literalmente iguales."],
      ex: ["Curiosity is a compass.", "La curiosidad es una brújula."],
      tape: "water", where: "tape", src: "https://www.kenyon.edu/news/archive/this-is-water/",
      find: ["Listen to the fish story in this excerpt. The story is a short narrative; the water in it stands for something else.", "Escucha la historia de los peces en este fragmento. La historia es un relato breve; el agua representa otra cosa."],
      notice: ["What does the water help us understand about everyday life?", "¿Qué nos ayuda a entender el agua sobre la vida diaria?"],
      best: 2, opts: [["This library is open until four.", "Esta biblioteca abre hasta las cuatro."], ["This library is as quiet as snow.", "Esta biblioteca es tan silenciosa como la nieve."], ["This library is a launchpad.", "Esta biblioteca es una plataforma de lanzamiento."]],
      why: ["The library is described as a launchpad, a place where things take off. “As quiet as” makes the second choice a simile.", "La biblioteca se presenta como una plataforma, un lugar desde donde algo despega. «Tan… como» convierte la segunda opción en un símil."] },
    { id: "simile", who: "Mateo", name: ["Simile", "Símil"],
      def: ["Explicitly comparing unlike things using words such as “like” or “as.”", "Comparar explícitamente cosas diferentes con palabras como «como» o «parece»."],
      ex: ["A strong outline is like a map.", "Un buen esquema es como un mapa."],
      tape: "dream", where: "text", src: "https://kinginstitute.stanford.edu/king-resources/freedoms-ring-i-have-dream-speech",
      find: ["Open the full text and find the sentence that compares justice to moving water. King draws on the Book of Amos.", "Abre el texto completo y busca la oración que compara la justicia con el agua en movimiento. King se basa en el Libro de Amós."],
      notice: ["Which word signals the comparison? What does moving water suggest about justice?", "¿Qué palabra indica la comparación? ¿Qué sugiere el agua en movimiento sobre la justicia?"],
      best: 1, opts: [["My nerves are a drumroll.", "Mis nervios son un redoble de tambores."], ["My nerves buzz like a phone on a desk.", "Mis nervios vibran como un teléfono sobre la mesa."], ["I felt nerves, like most of my class.", "Sentí nervios, como casi toda la clase."]],
      why: ["It compares nerves to a very different thing, a buzzing phone. The third choice uses “like,” but only to say others felt the same.", "Compara los nervios con algo muy distinto, un teléfono que vibra. La tercera opción usa «como», pero solo para decir que otros sintieron lo mismo."] },
    { id: "alliteration", who: "Jordan", name: ["Alliteration", "Aliteración"],
      def: ["Repeating initial consonant sounds in nearby words.", "Repetir sonidos consonánticos al inicio de palabras cercanas."],
      ex: ["Practice builds patient performers.", "Practicar prepara para presentar."],
      tape: "gettysburg", where: "text", src: GETT,
      find: ["Find the phrase “poor power.” Say it aloud in English to hear the sound.", "Busca la frase «poor power». Dila en voz alta en inglés para oír el sonido."],
      notice: ["Which sound repeats? How does it make you slow down?", "¿Qué sonido se repite? ¿Cómo te hace ir más despacio?"],
      best: 2, opts: [["Cecilia cooks chili.", "Cecilia cocina chiles."], ["The bell rang, and the class went quiet.", "Sonó el timbre y la clase guardó silencio."], ["Big, bold banners brighten the bleachers.", "Muchos maestros muestran murales."]],
      why: ["The same first sound repeats. In the first choice the letter C repeats, but it makes three different sounds.", "Se repite el mismo sonido inicial. En la primera opción se repite la letra C, pero suena de tres maneras distintas."] },
    { id: "hyperbole", who: "Maya", name: ["Hyperbole", "Hipérbole"],
      def: ["Deliberate exaggeration that is not meant literally.", "Exageración deliberada que no debe interpretarse literalmente."],
      ex: ["I have a million things to do before lunch.", "Tengo un millón de cosas que hacer antes del almuerzo."],
      tape: "moon", where: "text", src: RICE,
      find: ["Kennedy spoke outdoors in Houston. Near the end, find where he jokes about the heat of the sun.", "Kennedy habló al aire libre en Houston. Cerca del final, busca dónde bromea sobre el calor del Sol."],
      notice: ["Which part is a joke, not a fact? What does the exaggeration add?", "¿Qué parte es una broma y no un dato? ¿Qué aporta la exageración?"],
      best: 0, opts: [["My backpack weighs a thousand pounds.", "Mi mochila pesa una tonelada."], ["My backpack weighs twelve pounds.", "Mi mochila pesa cinco kilos."], ["My backpack is like a small suitcase.", "Mi mochila es como una maleta pequeña."]],
      why: ["No one means that number literally. Use hyperbole for effect, never as evidence.", "Nadie lo dice en sentido literal. Usa la hipérbole para crear un efecto, nunca como evidencia."] },
    { id: "parallelism", who: "Imani", name: ["Parallelism", "Paralelismo"],
      def: ["Using similar grammatical structures in related phrases or clauses.", "Usar estructuras gramaticales semejantes en frases o cláusulas relacionadas."],
      ex: ["Listen with care, speak with courage, disagree with respect.", "Escucha con atención, habla con valentía, discrepa con respeto."],
      tape: "jfk-inaugural", where: "text", src: JFK,
      find: ["Near the start, find the sentence that promises five actions to protect liberty.", "Cerca del inicio, busca la oración que promete cinco acciones para proteger la libertad."],
      notice: ["What pattern repeats in each phrase? The first words change, so how is this different from anaphora?", "¿Qué estructura se repite en cada frase? Las primeras palabras cambian; ¿en qué se diferencia de la anáfora?"],
      best: 1, opts: [["We like planning, to practice and feedback.", "Nos gusta planear, la práctica y que nos comenten."], ["We plan with care, practice with patience and speak with purpose.", "Planeamos con cuidado, practicamos con paciencia y hablamos con propósito."], ["Our team practiced for two weeks.", "Nuestro equipo practicó durante dos semanas."]],
      why: ["Each part follows the same pattern: an action, then “with” and a noun. The first choice mixes three different forms.", "Cada parte sigue la misma estructura: una acción, «con» y un sustantivo. La primera opción mezcla tres formas distintas."] },
    { id: "rhetorical-question", who: "Mateo", name: ["Rhetorical question", "Pregunta retórica"],
      def: ["A question asked for effect, not to get an immediate answer.", "Pregunta que busca provocar reflexión o producir un efecto, no obtener una respuesta inmediata."],
      ex: ["Who doesn’t want to feel heard?", "¿Quién no quiere sentirse escuchado?"],
      tape: "douglass", where: "text", src: "https://housedivided.dickinson.edu/sites/teagle/texts/frederick-douglass-fifth-of-july-speech-1852/",
      find: ["Find where Douglass asks whether he must argue for a person’s right to liberty. Then read what comes next.", "Busca dónde Douglass pregunta si debe defender el derecho de una persona a la libertad. Luego lee lo que sigue."],
      notice: ["What does Douglass suggest his listeners already believe?", "¿Qué da a entender Douglass que su público ya cree?"],
      best: 2, opts: [["What time does practice start?", "¿A qué hora empieza la práctica?"], ["Could you repeat the last question?", "¿Podría repetir la última pregunta?"], ["If we don’t speak up, who will?", "Si no alzamos la voz, ¿quién lo hará?"]],
      why: ["It makes listeners think about their own part. The other two ask for information or help.", "Hace que el público piense en su propio papel. Las otras dos piden información o ayuda."] },
    { id: "analogy", who: "Jordan", name: ["Analogy", "Analogía"],
      def: ["A comparison that explains how two things are alike in a meaningful way.", "Comparación que explica cómo se parecen dos cosas en un aspecto significativo."],
      ex: ["Preparing a speech is like training for a race: steady practice helps you improve before the big day.", "Preparar un discurso es como entrenar para una carrera: practicar con constancia ayuda a mejorar antes del gran día."],
      tape: "moon", where: "text", src: RICE,
      find: ["Find where Kennedy squeezes 50,000 years of history into 50 years. Read the timeline that follows.", "Busca dónde Kennedy resume 50 000 años de historia en 50 años. Lee la cronología que sigue."],
      notice: ["What does the shorter timeline make clear? Where does the comparison stop working?", "¿Qué aclara la cronología más corta? ¿Hasta dónde funciona la comparación?"],
      best: 0, opts: [["Editing a speech is like cropping a photo: you cut the extra so people see what matters.", "Editar un discurso es como recortar una foto: quitas lo que sobra para que se vea lo importante."], ["Editing a speech takes time.", "Editar un discurso lleva tiempo."], ["An edited speech is short, clear and ready.", "Un discurso editado es breve, claro y está listo."]],
      why: ["It compares two tasks and explains what they share. The other choices only describe the speech.", "Compara dos tareas y explica qué tienen en común. Las otras opciones solo describen el discurso."] },
    { id: "tricolon", who: "Maya", name: ["Tricolon", "Tricolon (serie de tres)"],
      def: ["Three parallel words, phrases or clauses arranged together for rhythm or emphasis.", "Organizar tres palabras, frases o cláusulas paralelas para dar ritmo o énfasis."],
      ex: ["Plan your message, practice your delivery, present with purpose.", "Planifica tu mensaje, practica tu presentación, presenta con un propósito."],
      tape: "gettysburg", where: "text", src: GETT,
      find: ["Read the last sentence. Find the three-part phrase about the people.", "Lee la última oración. Busca la frase de tres partes sobre el pueblo."],
      notice: ["Why might three parts be easier to remember than one long idea?", "¿Por qué podrían recordarse mejor tres partes que una sola idea larga?"],
      best: 2, opts: [["Bring your notes and your questions.", "Trae tus apuntes y tus preguntas."], ["Bring your notes because we will need them Thursday.", "Trae tus apuntes porque los necesitaremos el jueves."], ["Bring your notes, your questions and your courage.", "Trae tus apuntes, tus preguntas y tu valentía."]],
      why: ["Three matching parts build to the last one. The first choice has only two.", "Tres partes semejantes conducen a la última. La primera opción solo tiene dos."] },
    { id: "personification", who: "Imani", name: ["Personification", "Personificación"],
      def: ["Giving human traits or actions to a nonhuman thing or idea.", "Atribuir cualidades o acciones humanas a un objeto, ser no humano o idea."],
      ex: ["The clock warned us to hurry.", "El reloj nos avisó que nos diéramos prisa."],
      tape: "jfk-inaugural", where: "text", src: JFK,
      find: ["Find the sentence where a trumpet calls people to act.", "Busca la oración en la que una trompeta llama a la gente a actuar."],
      notice: ["What human action does the trumpet take? What does it call people to do?", "¿Qué acción humana realiza la trompeta? ¿A qué convoca a la gente?"],
      best: 0, opts: [["The empty page dared me to begin.", "La página en blanco me retó a empezar."], ["The empty page was white.", "La página vacía era blanca."], ["My partner dared me to begin.", "Mi compañera me retó a empezar."]],
      why: ["A page can’t dare anyone, so this gives it a human action. A partner is already a person.", "Una página no puede retar a nadie; aquí recibe una acción humana. Una compañera ya es una persona."] },
    { id: "antimetabole", who: "Mateo", name: ["Antimetabole", "Antimetábole"],
      def: ["Repeating key words in reversed order to create a contrast or memorable turn.", "Repetir palabras clave en orden inverso para crear contraste o un giro memorable."],
      ex: ["We shape our habits, and our habits shape us.", "Formamos nuestros hábitos y nuestros hábitos nos forman."],
      tape: "jfk-inaugural", where: "text", src: JFK,
      find: ["Near the end, find the sentence that switches the roles of the country and its citizens.", "Cerca del final, busca la oración que intercambia los papeles del país y de su ciudadanía."],
      notice: ["Which words trade places? What does Kennedy ask citizens to do?", "¿Qué palabras cambian de lugar? ¿Qué pide Kennedy a la ciudadanía?"],
      best: 1, opts: [["Ask good questions and give good answers.", "Haz buenas preguntas y da buenas respuestas."], ["We lead by learning, and we learn by leading.", "Lideramos al aprender y aprendemos al liderar."], ["We lead, we learn, we listen.", "Lideramos, aprendemos, escuchamos."]],
      why: ["“Lead” and “learn” return in reverse order. The third choice is a list of three, with nothing reversed.", "«Liderar» y «aprender» vuelven en orden inverso. La tercera opción es una serie de tres, sin inversión."] }
  ];
  var SPEECH = { moon: ["John F. Kennedy, Rice University, 1962", "John F. Kennedy, Universidad Rice, 1962"], gettysburg: ["Abraham Lincoln, Gettysburg Address, 1863", "Abraham Lincoln, Discurso de Gettysburg, 1863"], water: ["David Foster Wallace, Kenyon College, 2005", "David Foster Wallace, Kenyon College, 2005"],
    dream: ["Martin Luther King Jr., “I Have a Dream,” 1963", "Martin Luther King Jr., «Tengo un sueño», 1963"], "jfk-inaugural": ["John F. Kennedy, inaugural address, 1961", "John F. Kennedy, discurso inaugural, 1961"], douglass: ["Frederick Douglass, Rochester, 1852", "Frederick Douglass, Rochester, 1852"] };
  var WHERE = { text: ["Look in the written speech", "Búscalo en el discurso escrito"], tape: ["Listen in the tape", "Escúchalo en la cinta"] };
  /* What the tape is, so nobody hunts in a recording for a line it may not have. */
  var WNOTE = { moon: ["The tape is a short clip, so use the full text for this example.", "La cinta es un clip corto; usa el texto completo para este ejemplo."],
    dream: ["The tape is an incomplete clip without the dream passage. Use the full text for this example.", "La cinta es un clip incompleto, sin el pasaje del sueño. Usa el texto completo para este ejemplo."],
    gettysburg: ["Five copies of the speech exist, so wording can vary. The tape is a modern reading by Colin Powell.", "Existen cinco copias del discurso y la redacción puede variar. La cinta es una lectura moderna de Colin Powell."],
    douglass: ["This is the 1852 text. The tape is a modern reading of excerpts by Douglass’s descendants.", "Este es el texto de 1852. En la cinta, descendientes de Douglass leen fragmentos en una lectura moderna."] };

  function byId(id) { for (var i = 0; i < DEVICES.length; i++) if (DEVICES[i].id === id) return DEVICES[i]; return null; }
  root.SLRhetoric = { devices: DEVICES, byId: byId, base: BASE, banner: BANNER, view: view, on: on };
  if (!doc) return;

  var PICK = {};   // page memory only: the last choice on each question
  function on() { return doc.documentElement.getAttribute("data-m1beta") === "on" || !!(root.SLBuild && root.SLBuild.preview); }
  function es() { try { var S = typeof SL !== "undefined" ? SL : root.SL; if (S && S.isEs) return !!S.isEs(); } catch (e) {} return /^es/.test(doc.documentElement.lang || ""); }
  function T(en, sp) { return es() ? sp : en; }
  function two(v) { return v[es() ? 1 : 0]; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function art(d, cls) { return root.SLRhetoricArt ? root.SLRhetoricArt.html(d.id, cls) : ""; }   // js/rhetoric-art.js; the page works without it
  function ext(u, l) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(l) + ' <span aria-hidden="true">↗</span><span class="sr">' + esc(T("(opens in a new tab)", "(se abre en otra pestaña)")) + "</span></a>"; }
  /** The matching tape, keeping the previewed date and language; ?device= gives SpeechTube its way back. */
  function tapeUrl(d) {
    var u = new URL("speechtube.html", root.location.href), q = new URLSearchParams(root.location.search); u.search = ""; u.hash = d.tape;
    ["date", "v"].forEach(function (k) { if (q.has(k)) u.searchParams.set(k, q.get(k)); });
    u.searchParams.set("lang", es() ? "es" : "en"); u.searchParams.set("device", d.id); return u.href;
  }
  function crumbs(d) {
    var lib = doc.documentElement.getAttribute("data-m1beta") === "on" ? "#/resources/library/th" : "#/theory";
    return '<nav class="sl2-back app-crumbs sl2-noprint" aria-label="' + T("Breadcrumb", "Ruta") + '"><a href="' + lib + '">' + (d ? "" : "← ") + T("Theory Library", "Biblioteca de teorías") + "</a>" + (d ? ' <span aria-hidden="true">/</span> <a href="' + BASE + '">' + T("Rhetoric in Action", "Retórica en acción") + "</a>" : "") + "</nav>";
  }
  function hub() {
    return '<div class="wrap sl2 app-view tl rh" id="sl2-main" data-notr>' + crumbs() + '<header class="rh-hero"><div class="rh-hero-copy"><h1 class="sl2-h1">' + T("Rhetoric in Action", "Retórica en acción") + '</h1><p class="sl2-lead">' +
      T("Pick a device, find it in a real speech and try one question.", "Elige un recurso, búscalo en un discurso real y responde una pregunta.") + '</p></div><img src="' + BANNER + '" alt="" width="1200" height="800" decoding="async"></header><ul class="rh-grid">' +
      DEVICES.map(function (d) { return '<li><a class="rh-tile" href="' + BASE + "/" + d.id + '">' + art(d, "rh-art") + '<span class="rh-body"><b>' + esc(two(d.name)) + "</b><span>" + esc(two(d.ex)) + '</span></span><svg class="rh-go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>'; }).join("") + "</ul>" +
      '<section class="rh-more"><h2 class="sl2-h2">' + T("Find more speeches", "Encuentra más discursos") + "</h2><p>" + ext("https://www.americanrhetoric.com/", "American Rhetoric") + " " + T("is an outside archive for finding speeches. Check with your teacher before you use one in class.", "es un archivo externo, en inglés, para buscar discursos. Consulta con tu docente antes de usar uno en clase.") + '</p></section><p class="sl2-small">' +
      T("Optional practice. Nothing here is saved or scored.", "Práctica opcional. Aquí nada se guarda ni se califica.") + "</p></div>";
  }
  function check(d) {
    var a = PICK[d.id], did = a != null;
    return '<section class="rh-check" id="rh-check" aria-labelledby="rh-q"><h2 class="sl2-h2" id="rh-q">' + T("Which one is an example of ", "¿Cuál es un ejemplo de ") + "<em>" + esc(two(d.name).toLowerCase()) + "</em>?</h2>" + '<div role="group" aria-labelledby="rh-q">' +
      d.opts.map(function (o, i) { var st = did && a === i ? (i === d.best ? " is-yes" : " is-no") : ""; return '<button type="button" class="rh-opt' + st + '" data-rh-opt="' + i + '" data-rh-id="' + d.id + '" aria-pressed="' + (a === i) + '"><b aria-hidden="true">' + "ABC"[i] + "</b><span>" + esc(two(o)) + "</span></button>"; }).join("") +
      '</div><div class="rh-say" id="rh-say" role="status">' + (did ? feedback(d, a) : "") + "</div></section>";
  }
  function feedback(d, a) {
    return a === d.best ? '<p class="rh-yes"><b>' + T("Yes.", "Sí.") + "</b> " + esc(two(d.why)) + "</p>"
      : '<p class="rh-no"><b>' + T("Not this one.", "Esta no.") + "</b> " + T("Check the definition above, then try again.", "Revisa la definición de arriba e inténtalo de nuevo.") + "</p>";
  }
  function page(d) {
    var i = DEVICES.indexOf(d), next = DEVICES[(i + 1) % DEVICES.length], prev = DEVICES[(i + DEVICES.length - 1) % DEVICES.length], sp = es(), note = WNOTE[d.tape];
    return '<div class="wrap sl2 app-view tl rh" id="sl2-main" data-notr>' + crumbs(d) + '<div class="rh-top">' + art(d, "rh-mark") + '<div><h1 class="sl2-h1">' + esc(two(d.name)) + '</h1><p class="sl2-lead">' + esc(two(d.def)) + "</p></div></div>" +
      '<div class="rh-say-ex"><img src="media/conversations/portraits/' + d.who.toLowerCase() + '.webp" alt="" width="64" height="64"><div><b>' + d.who + "</b><p>" + esc(two(d.ex)) + "</p></div></div>" +
      '<section class="rh-speech" aria-labelledby="rh-s"><h2 class="sl2-h2" id="rh-s">' + T("Find it in a speech", "Búscalo en un discurso") + '</h2><p class="rh-meta"><b>' + esc(two(SPEECH[d.tape])) + '</b> <span class="tl-chip">' + esc(two(WHERE[d.where])) + "</span></p><p>" + esc(two(d.find)) + "</p>" +
      '<p class="rh-notice">' + esc(two(d.notice)) + "</p>" + (note ? '<p class="sl2-small">' + esc(two(note)) + "</p>" : "") +
      '<p class="sl2-btns sl2-noprint"><a class="btn primary" href="' + esc(tapeUrl(d)) + '" data-rh-tape="' + d.tape + '">' + T("Open the tape", "Abrir la cinta") + "</a> " + '<span class="rh-src">' + ext(d.src, T("Read the speech", "Leer el discurso") + (sp ? " (en inglés)" : "")) + "</span></p></section>" +
      check(d) + '<nav class="rh-nav sl2-noprint" aria-label="' + T("Devices", "Recursos") + '"><a href="' + BASE + "/" + prev.id + '">← ' + esc(two(prev.name)) + '</a><a href="' + BASE + '">' + T("All 12 devices", "Los 12 recursos") + '</a><a href="' + BASE + "/" + next.id + '">' + esc(two(next.name)) + " →</a></nav></div>";
  }
  function view(id) { var d = id ? byId(id) : null; return d ? page(d) : hub(); }

  doc.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-rh-opt]") : null; if (!b) return;
    var d = byId(b.getAttribute("data-rh-id")), i = Number(b.getAttribute("data-rh-opt")); if (!d) return; PICK[d.id] = i;
    [].forEach.call(doc.querySelectorAll("[data-rh-opt]"), function (x, k) { x.setAttribute("aria-pressed", String(k === i)); x.classList.toggle("is-yes", k === i && i === d.best); x.classList.toggle("is-no", k === i && i !== d.best); });
    doc.getElementById("rh-say").innerHTML = feedback(d, i);
  });
  root.addEventListener("hashchange", function () { PICK = {}; });
})(typeof window !== "undefined" ? window : this);
