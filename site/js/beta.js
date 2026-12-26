/* Speak Up | The Speaking Lab — Module 1 beta with Today's Learning (preview-u1-m1-beta.3, Dec 10, 2026; Mr. Bennett's
   direction relayed by Scout). beta.3 adds Today's Learning (#/today: the real class meeting, Check the Goal included) for
   the cleared Module 1 days; everything else is as beta.2.
   Loaded last by js/boot.js. On a preview build only, the visible scope is the approved Module 1 lessons:
     - the routes allowed are the entrance (first visit), the beta home (#/m1beta), Today's Learning (#/today and the
       Module 1 class-meeting addresses #/unit/1/today and #/unit/1/day/<date>), the approved Module 1 concept lessons
       (#/concept/<id>…, the approved lessons this site carries in data/learn/index.json) and Theory Library entries they link
       to (#/theory/<id>); every other address goes to the beta home;
     - the header shows only the home link, the language switch and Preferences; the module sidebar keeps its lesson list
       and hides its links to omitted surfaces (Module Review, Lessons and journals, Module guide, Labs and studios);
     - the beta home lists the approved lessons by their own titles under the label "Module 1 beta" / "Módulo 1 · versión
       beta" (the only words this file adds; supplied by Mr. Bennett). No instructional text is added here.
   The beta home's "Start Today’s Learning" button and the header link reuse the site's existing strings. It stores nothing
   and changes no data.

   Phase 1 checkpoints (Dec 10–11, 2026; Mr. Bennett's Module 1 phone walkthrough, relayed by Scout; cleared Dec 11 for the
   public Module 1 beta review, preview-u1-m1-beta.6; Spanish fluent validation still pending):
     - Navigation is intentional and the same on a phone and a laptop: the header shows Module 1 beta, Today’s Learning,
       My Progress and Resources (two rows of two on a phone, so nothing is scrolled out of sight).
     - My Progress (#/progress) is open. "Recently completed" at the top names each Module 1 lesson whose cards were all
       finished (speakup-learn-v1 "finished", read only), newest first; the lesson just finished comes first when the
       address names it (#/progress/lesson/<id>, the finish screen's "View my achievements"). Badges stay below, separate.
       Links on that page to surfaces this beta omits are shown as plain text instead of sending the student elsewhere.
     - Old addresses land where they mean: #/achievements → #/progress, #/modules and #/unit/1 → the beta home.
     - Resources (#/resources) lists approved Module 1 resources only: the approved Communication Theory Library entries
       whose primary module is Module 1 (each opens #/theory/<id>, already allowed). Nothing else is added.
     - Safe start: this file marks <html data-m1beta="on"> when it takes effect; js/boot.js stops the preview (fail
       closed) if that mark is missing, instead of showing the full site's navigation.
     - Approved Dec 10, 2026 (22:15, relayed by Scout): the labels below, and My Progress kept to Module 1 (display only).
   Still stores nothing and changes no data, completion or assessment rule. */
(function (root) {
  "use strict";
  var B = root.SLBuild || {}, doc = root.document;
  if (!B.preview || !root.SL2) return;
  var LABEL = ["Module 1 beta", "Módulo 1 · versión beta"];   // the build's scope (preview bar); the navigation says My Modules
  // Dec 12, 2026 (Mr. Bennett, approved after reviewing live Beta.7): the home is "My Modules" / "Mis módulos". It shows the
  // course sequence with the course map's own module titles; Module 1 is the only open module, and Modules 2–6 are plain,
  // noninteractive entries marked "Not in this preview" (no links, no reachable routes, no dates). Progress and Today's
  // Learning are unchanged. The Spanish "No está en esta vista previa" is a draft (fluent review pending).
  var NAVL = ["My Modules", "Mis módulos"], NOTIN = ["Not in this preview", "No está en esta vista previa"], OPEN1 = ["Open", "Abierto"];
  /* Dec 13, 2026 (Mr. Bennett, relayed by Scout: "all six modules should be open for review, with every student-facing lesson
     accessible"; "Yes, please import them all"): a preview-only review scope (data/preview-scope.json). Modules 2–6 concept
     lessons open on the development preview as labelled review drafts; their files keep status draft, Module 1 keeps its
     approved-only rule, and official dates, access and the student site are unchanged. Draft strings below await approval. */
  var SCOPE = null, DRAFT = ["Review draft", "Borrador para revisión"],
    DNOTE2 = ["Review draft: this review's questions, wording and Spanish are not final yet.", "Borrador para revisión: las preguntas, el texto y el español de este repaso todavía no son definitivos."],
    DNOTE = ["Review draft: this lesson's wording, pictures and Spanish are not final yet.", "Borrador para revisión: el texto, las imágenes y el español de esta lección todavía no son definitivos."];
  var REV1 = ["Module 1 Review", "Repaso del Módulo 1"], REVN = ["End-of-module rehearsal", "Ensayo de fin de módulo"];
  function modOf(id) { var m = /^u([1-6])-/.exec(id || ""); return m ? Number(m[1]) : 0; }
  var PTX = {   // Dec 14 (next preview): DRAFT wording, not yet approved; fluent Spanish review pending
    lead: ["See which Module 1 lessons you have finished. A Quick Check records your first answer; answering again is practice and never changes it. Canvas remains the official gradebook.", "Mira qué lecciones del Módulo 1 has terminado. Una comprobación rápida registra tu primera respuesta; volver a responder es práctica y nunca la cambia. Canvas sigue siendo el registro oficial de calificaciones."],
    scope: ["Select a camp to see its lessons. A flag marks each camp where you’ve completed a lesson.","Selecciona un campamento para ver sus lecciones. Una bandera indica que completaste una lección allí."],
    kept: ["What each column means", "Qué significa cada columna"]
  };
  var TX = {   // Phase 1 checkpoint strings (approved by Mr. Bennett Dec 10, 22:15; Spanish fluent review signed off, relayed)
    progress: ["My Progress", "Mi progreso"], resources: ["Resources", "Recursos"],
    recent: ["Recently completed", "Completado recientemente"], none: ["No other lessons completed yet.", "Todavía no has completado otras lecciones."],
    finished: ["All cards finished", "Todas las tarjetas terminadas"], just: ["Just finished", "Recién terminada"],
    back: ["Return to this lesson", "Volver a esta lección"],
    resLead: ["Module 1 resources, reference reading and public tools.", "Recursos del Módulo 1, lecturas de referencia y herramientas públicas."], theory: ["Communication Theory Library", "Biblioteca de teorías de la comunicación"],
    resNone: ["The Theory Library didn’t load. Refresh the page to try again.", "La Biblioteca de teorías no se cargó. Vuelve a cargar la página para intentarlo de nuevo."],
    // Dec 10 (22:34; new strings for approval; Spanish machine draft): Today's Learning outside the cleared Module 1 days.
    tlH: ["Today’s Learning", "El aprendizaje de hoy"],
    // Dec 13 (all-six review candidate; draft wording): the preview bar no longer says "Module 1 beta", and every module's lessons open from My Modules.
    tlNote: ["On this review preview, Today’s Learning follows the Module 1 class days. Today isn’t one of them, so no other class day is shown.", "En esta vista previa de revisión, El aprendizaje de hoy sigue los días de clase del Módulo 1. Hoy no es uno de ellos, así que no se muestra otro día de clase."],
    tlFirst: ["Open the first Module 1 class", "Abrir la primera clase del Módulo 1"], tlOr: ["Or choose a lesson from My Modules.", "O elige una lección en Mis módulos."]
  };
  /* Dec 12, 2026 (Mr. Bennett, after reviewing live Beta.7): Resources restores the official site's public student
     resources (stevenbennett-hub/speaking-lab main 11bffe8, js/app.js AREAS and the classic #resources, #videos and
     #references sections), each destination verified on Dec 12. Spanish comes from the official site's own dictionary where
     it has the text (marked "main"); the rest is a draft for fluent review. Gale is listed as school access (Dec 12: Mr. Bennett confirms students use it on school computers). Held (not linked
     here): Britannica ProCon (address didn't load), the Heritage Month Research Hub (#unit-3, a later module's anchor),
     the Persuasive Speech Scorer (a teacher tool), the slide decks (Google sign-in copies; not approved for the preview), Ad
     Detective (the preview sends it to the Ad Detective preview, which doesn't load), one named student's school video, the Voices of Change links that
     didn't load or don't match their label (Sotomayor and Malala videos; the Dream text page), and the course-wide areas this preview omits (rubrics, pacing, due dates, assignment guides, course essentials). */
  var RX = {
    textbook: [
      // Dec 17 (Steven's curriculum direction): Speaking Lab is the primary instruction. High school reference text first.
      // Editions verified Dec 17 at each destination: LibreTexts "Exploring Public Speaking 4e (Barton and Tucker)",
      // CC BY-NC-SA 4.0; GALILEO PDF "Exploring Public Speaking: Edition 4.2" (Summer 2019, Tucker, Barton and others,
      // Dalton State College), CC BY-NC-SA 4.0; OpenALG "Exploring Public Speaking, 4th Edition", version 4.2, CC BY-NC-SA 4.0.
      { href: "https://socialsci.libretexts.org/Bookshelves/Communication/Public_Speaking/Exploring_Public_Speaking_4e_(Barton_and_Tucker)", t: ["Exploring Public Speaking 4e (Barton and Tucker) · read online", "Exploring Public Speaking 4e (Barton y Tucker) · leer en línea"],
        tag: ["High school reference text", "Texto de referencia de preparatoria"],
        d: ["Chapter by chapter on LibreTexts. Works well on a phone. Your Speaking Lab lessons are the main instruction; use the book to read more.", "Capítulo por capítulo en LibreTexts. Funciona bien en el celular. Tus lecciones de Speaking Lab son la instrucción principal; usa el libro para leer más."] },
      { href: "https://oer.galileo.usg.edu/communication-textbooks/1/", t: ["Exploring Public Speaking, Edition 4.2 · free PDF", "Exploring Public Speaking, edición 4.2 · PDF gratis"],
        d: ["The University System of Georgia's PDF of the book (Edition 4.2, 2019; about 30 MB). Download the full book.", "El PDF del libro del Sistema Universitario de Georgia (edición 4.2, 2019; unos 30 MB). Descarga el libro completo."] },
      { href: "https://alg.manifoldapp.org/projects/exploring-public-speaking", en: true, col: true, t: ["Exploring Public Speaking 4.2 · OpenALG", "Exploring Public Speaking 4.2 · OpenALG"],
        tag: ["College pathway text", "Texto del programa universitario"],
        d: ["The college pathway's text: Exploring Public Speaking, 4th edition, version 4.2, on OpenALG (Manifold).", "El texto del programa universitario: Exploring Public Speaking, 4.ª edición, versión 4.2, en OpenALG (Manifold)."] },
      // Dec 17 (Scout for Steven Bennett): optional supplemental reading; Exploring Public Speaking stays the primary text.
      // Title verified Dec 17 at the destination: "Principles of Public Speaking" (Lumen Learning; 17 modules; licenses per page).
      { href: "https://courses.lumenlearning.com/publicspeakingprinciples/", t: ["Principles of Public Speaking (Lumen Learning)", "Principles of Public Speaking (Lumen Learning)"], en: true, supp: true,
        tag: ["Optional · supplemental · in English · no assignment", "Opcional · complementaria · en inglés · no es una tarea"],
        d: ["Try a second explanation or find another example while planning your speech.", "Prueba una segunda explicación o busca otro ejemplo mientras planeas tu discurso."] }
    ],
    videos: [   // main VIDEOS[1]
      ["Sender–Receiver Model of Communication", "https://www.youtube.com/watch?v=Btj94IHVc6I", ["Teacher pick · sender–receiver model", "Recomendado por el maestro · modelo emisor–receptor"]],
      ["The Communication Process", "https://www.youtube.com/watch?v=7F2C5Z49zCo", ["Sender–receiver model", "Modelo emisor–receptor"]],
      ["How Communication Works: The Communication Model Explained with Examples", "https://www.youtube.com/watch?v=RgmwgG2B9G8", ["Sender–receiver model with examples", "Modelo emisor–receptor con ejemplos"]],
      ["Example: Self-Introduction Speech", "https://www.youtube.com/watch?v=Hc3CzrBuF8g", ["Student example", "Ejemplo de estudiante"]],
      ["My Self Introduction Speech (College Course)", "https://www.youtube.com/watch?v=HGV81MfeMpI", ["College student example", "Ejemplo de estudiante universitario"]],
      ["The Secret to Overcoming the Fear of Public Speaking", "https://www.youtube.com/watch?v=h0VesrxpscE", ["Sha Nacino · TEDxYouth", "Sha Nacino · TEDxYouth"]],
      ["How I Overcame My Fear of Public Speaking", "https://www.youtube.com/watch?v=80UVjkcxGmA", ["Danish Dhamani · TEDxKids@SMU", "Danish Dhamani · TEDxKids@SMU"]]
    ],
    cite: [
      { href: "https://www.mybib.com", t: ["MyBib", "MyBib"], d: ["Free APA citation builder. Paste a link, choose APA 7, copy the result.", "Generador gratuito de citas APA. Pega un enlace, elige APA 7 y copia el resultado."] },
      { href: "https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/general_format.html", t: ["Purdue OWL: APA", "Purdue OWL: APA"], d: ["How to format APA 7 references (free, copyrighted guide).", "Cómo dar formato a referencias APA 7 (guía gratuita con derechos de autor)."] }
    ],
    research: [
      ["https://scholar.google.com", "Google Scholar", ["Search scholarly articles; look for free PDF links.", "Busca artículos académicos; fíjate en los enlaces a PDF gratuitos."]],
      ["https://core.ac.uk", "CORE", ["Millions of free, open-access research papers.", "Millones de artículos de investigación gratuitos y de acceso abierto."]],
      ["https://doaj.org", "DOAJ", ["Directory of peer-reviewed open-access journals.", "Directorio de revistas de acceso abierto revisadas por pares."]],
      ["https://pubmed.ncbi.nlm.nih.gov", "PubMed", ["Health and medical research from the U.S. National Library of Medicine.", "Investigación de salud y medicina de la Biblioteca Nacional de Medicina de EE. UU."]],
      ["https://www.loc.gov", "Library of Congress", ["Primary sources: photos, letters, recordings, newspapers.", "Fuentes primarias: fotos, cartas, grabaciones, periódicos."]],
      ["https://www.archives.gov", "National Archives", ["Historical government records and documents.", "Registros y documentos históricos del gobierno."]],
      ["https://data.census.gov", "U.S. Census data", ["Official population and community statistics.", "Estadísticas oficiales de población y comunidades."]],
      ["https://www.pewresearch.org", "Pew Research Center", ["Nonpartisan surveys on social issues and media.", "Encuestas imparciales sobre temas sociales y medios."]]
    ],
    refs: [   // main REFS (references stay in English, as on a References slide), Module 1 entries only
      ["Barton, K., & Tucker, B. G. (2021). ", "Exploring public speaking", " (4th ed.). LibreTexts. ", "https://socialsci.libretexts.org/Bookshelves/Communication/Public_Speaking/Exploring_Public_Speaking_4e_(Barton_and_Tucker)"],
      ["MyBib. (n.d.). ", "MyBib", " [Citation generator]. ", "https://www.mybib.com"],
      ["Tucker, B., Barton, K., Burger, A., Drye, J., Hunsicker, C., Mendes, A., & LeHew, M. (2019). ", "Exploring public speaking", " (4.2 ed.). University System of Georgia. ", "https://oer.galileo.usg.edu/communication-textbooks/1"]
    ],
    voc: [   // main SPEECHES (spring semester version of the Module 3 entry), each link verified Dec 12; held links omitted (see header)
      ["gettysburg", 1, ["The Gettysburg Address", "El Discurso de Gettysburg"], "Abraham Lincoln", "1863", ["The Gettysburg Address, as read by Max McLean", "El Discurso de Gettysburg, leído por Max McLean", "https://www.youtube.com/watch?v=avVwQXIUpYM"], ["No recording of Lincoln exists (1863). This is a modern reading.", "No existe ninguna grabación de Lincoln (1863). Esta es una lectura moderna."], ["Abraham Lincoln Online (Bliss copy)", "Abraham Lincoln Online (copia Bliss)", "https://www.abrahamlincolnonline.org/lincoln/speeches/gettysburg.htm"]],
      ["sotomayor", 2, ["Opening Statement at Her Supreme Court Confirmation Hearing", "Declaración inicial en su audiencia de confirmación a la Corte Suprema"], "Sonia Sotomayor", "2009", null, null, ["Full statement as prepared (hearing transcript, PDF)", "Declaración completa preparada (transcripción de la audiencia, PDF)", "https://epic.org/wp-content/uploads/privacy/sotomayor/sotomoyor_transcript.pdf"]],
      ["infamy", 2, ["“A Date Which Will Live in Infamy”", "“Una fecha que vivirá en la infamia”"], "Franklin D. Roosevelt", "1941", ["President Franklin Roosevelt’s “Day of Infamy” Speech", "Discurso del “Día de la infamia” del presidente Franklin Roosevelt", "https://www.youtube.com/watch?v=cnCkUY7jJ6k"], null, ["National Archives", "Archivos Nacionales", "https://www.archives.gov/milestone-documents/joint-address-to-congress-declaration-of-war-against-japan"]],
      ["menchu", 2, ["Nobel Peace Prize Lecture", "Discurso del Premio Nobel de la Paz"], "Rigoberta Menchú Tum", "1992", ["Rigoberta Menchú Tum: Nobel Lecture (NobelPrize.org)", "Rigoberta Menchú Tum: Discurso Nobel (NobelPrize.org)", "https://www.nobelprize.org/prizes/peace/1992/tum/lecture/"], ["Official Nobel page with the lecture. It was given in Spanish; an English translation is available there.", "Página oficial del Nobel con el discurso. Lo pronunció en español; ahí también hay una traducción al inglés."], null],
      ["heritage", 3, ["“What to the Slave Is the Fourth of July?”", "“¿Qué es para el esclavo el 4 de julio?”"], "Frederick Douglass", "1852", ["“What to the Slave Is the Fourth of July?” Descendants read Frederick Douglass’ speech (NPR)", "“¿Qué es para el esclavo el 4 de julio?” Descendientes leen el discurso de Frederick Douglass (NPR)", "https://www.youtube.com/watch?v=NBe5qbnkqoM"], ["No recording of Douglass exists (1852). This is a modern reading by his descendants.", "No existe ninguna grabación de Douglass (1852). Esta es una lectura moderna hecha por sus descendientes."], ["Full text (Dickinson College, House Divided)", "Texto completo (Dickinson College, House Divided)", "https://housedivided.dickinson.edu/sites/teagle/texts/frederick-douglass-fifth-of-july-speech-1852/"]],
      ["moon", 4, ["“We Choose to Go to the Moon”", "“Elegimos ir a la Luna”"], "John F. Kennedy", "1962", ["Archive Clip: JFK at Rice University, Sept. 12, 1962", "Clip de archivo: JFK en la Universidad Rice, 12 de septiembre de 1962", "https://www.youtube.com/watch?v=iQV9CAJWlVY"], null, ["Full transcript (The American Presidency Project)", "Transcripción completa (The American Presidency Project)", "https://www.presidency.ucsb.edu/documents/address-rice-university-houston-the-nations-space-effort"]],
      ["challenger", 5, ["Address on the Challenger Disaster", "Discurso sobre el desastre del Challenger"], "Ronald Reagan", "1986", ["President Reagan’s Address on the Space Shuttle Challenger Disaster", "Mensaje del presidente Reagan sobre el desastre del transbordador espacial Challenger", "https://www.youtube.com/watch?v=OkJZDxX4w6k"], null, ["Ronald Reagan Presidential Library", "Biblioteca Presidencial Ronald Reagan", "https://www.reaganlibrary.gov/archives/speech/address-nation-explosion-space-shuttle-challenger"]],
      ["oneil", 5, ["Baseball Hall of Fame Induction Speech", "Discurso de ingreso al Salón de la Fama del Béisbol"], "Buck O’Neil", "2006", ["Buck O’Neil Hall of Fame speech, 2006", "Discurso de Buck O’Neil en el Salón de la Fama, 2006", "https://www.youtube.com/watch?v=LtE2I6jsung"], null, ["Full text (Speakola)", "Texto completo (Speakola)", "https://speakola.com/sports/buck-oneil-hall-of-fame-2006"]],
      ["hope", 5, ["“The Hope Speech”", "“El discurso de la esperanza”"], "Harvey Milk", "1978", ["Harvey Milk: Hope Speech, San Francisco, 1978", "Harvey Milk: Discurso de la esperanza, San Francisco, 1978", "https://www.youtube.com/watch?v=P7wpvL9q4fc"], null, ["Full text (University of Maryland, PDF)", "Texto completo (University of Maryland, PDF)", "https://terpconnect.umd.edu/~jklumpp/ARD/MilkSpeech.pdf"]],
      ["huerta", 6, ["“How to End Racism”", "“Cómo acabar con el racismo”"], "Dolores Huerta", "TEDx", ["How to End Racism | Dolores Huerta | TEDxOakland", "How to End Racism | Dolores Huerta | TEDxOakland", "https://www.youtube.com/watch?v=MZpIZUsyHZg"], null, null],
      ["malala", 6, ["Speech to the United Nations Youth Assembly", "Discurso ante la Asamblea Juvenil de las Naciones Unidas"], "Malala Yousafzai", "2013", null, null, ["Full text (Malala Fund)", "Texto completo (Malala Fund)", "https://malala.org/news-and-voices/malala-un-speech"]],
      ["overcome", 6, ["“We Shall Overcome”", "“Venceremos” (“We Shall Overcome”)"], "Lyndon B. Johnson", "1965", ["Mar. 15, 1965 | LBJ Message to Congress", "15 de marzo de 1965 | Mensaje de LBJ al Congreso", "https://www.youtube.com/watch?v=Rd5MoUk-VXM"], null, ["Full transcript (The American Presidency Project)", "Transcripción completa (The American Presidency Project)", "https://www.presidency.ucsb.edu/documents/special-message-the-congress-the-american-promise"]],
      ["hamer", 6, ["Testimony Before the Credentials Committee", "Testimonio ante el Comité de Credenciales"], "Fannie Lou Hamer", "1964", ["Fannie Lou Hamer testimony, Democratic National Convention", "Testimonio de Fannie Lou Hamer, Convención Nacional Demócrata", "https://www.youtube.com/watch?v=1EcrotlsH_8"], ["The video title says 1968, but this testimony was given August 22, 1964.", "El título del video dice 1968, pero este testimonio se dio el 22 de agosto de 1964."], ["Full text (American RadioWorks, “Say It Plain”)", "Texto completo (American RadioWorks, “Say It Plain”)", "https://americanradioworks.publicradio.org/features/sayitplain/flhamer.html"]],
      ["dream", 6, ["“I Have a Dream”", "“Tengo un sueño”"], "Martin Luther King Jr.", "1963", ["Martin Luther King Jr.’s “I Have a Dream” speech in full", "El discurso “Tengo un sueño” de Martin Luther King Jr. completo", "https://www.youtube.com/watch?v=vW8IsNGEDmQ"], null, null],
      ["mountaintop", 6, ["“I’ve Been to the Mountaintop”", "“He estado en la cima de la montaña”"], "Martin Luther King Jr.", "1968", ["“I’ve Been to the Mountaintop”: In Final Speech, MLK Spoke of Reaching “Promised Land” of Equality", "“I’ve Been to the Mountaintop”: en su último discurso, MLK habló de llegar a la “tierra prometida” de la igualdad", "https://www.youtube.com/watch?v=v5YWS_fYREw"], ["Preview before class.", "Revísalo antes de clase."], ["Full text (AFSCME, licensed from the King Estate)", "Texto completo (AFSCME, con licencia del patrimonio de King)", "https://afscme.org/about/history/mlk/mountaintop/"]],
      ["ballot", 6, ["“The Ballot or the Bullet”", "“El voto o la bala”"], "Malcolm X", "1964", ["Malcolm X | The Ballot or the Bullet | Historic Speech (1964)", "Malcolm X | The Ballot or the Bullet | Historic Speech (1964)", "https://www.youtube.com/watch?v=F36JI0fhiE4"], null, ["Full text (Teaching American History)", "Texto completo (Teaching American History)", "https://teachingamericanhistory.org/document/the-ballot-or-the-bullet-2/"]]
    ],
    later: [   // main VIDEOS[2..6]: public videos for later modules, clearly apart from course lessons
      [2, [["How to Speak So That People Want to Listen", "https://www.youtube.com/watch?v=eIho2S0ZahI", ["Julian Treasure · TED", "Julian Treasure · TED"]],
        ["TED’s Secret to Great Public Speaking", "https://www.youtube.com/watch?v=-FOCpMAww28", ["Chris Anderson · TED · building an idea in your listeners’ minds", "Chris Anderson · TED · construir una idea en la mente de tu audiencia"]]]],
      [3, [["Informative Speech Example by College Student", "https://www.youtube.com/watch?v=XX6AFtF4dYg", ["College student example", "Ejemplo de estudiante universitario"]],
        ["Informative Speech Example: Know Your Family History", "https://www.youtube.com/watch?v=VoniHhIIiGs", ["Student example", "Ejemplo de estudiante"]],
        ["Black History Is American History", "https://www.youtube.com/watch?v=9VINtKSpbXw", ["Okalani Dawkins · TEDxYouth@MVHS · student speaker · teacher pick", "Okalani Dawkins · TEDxYouth@MVHS · estudiante orador · recomendado por el maestro"]],
        ["The Magical Science of Storytelling", "https://www.youtube.com/watch?v=Nj-hdQMa3uA", ["David JP Phillips · TEDx · teacher pick", "David JP Phillips · TEDx · recomendado por el maestro"]]]],
      [4, [["Demonstration Speech Example", "https://www.youtube.com/watch?v=4qxl8AdW8GQ", ["Student example", "Ejemplo de estudiante"]],
        ["COMM 110 Demonstration Speech", "https://www.youtube.com/watch?v=NZseFG4p__4", ["College student example", "Ejemplo de estudiante universitario"]],
        ["Sample Student Demonstration Speeches", "https://courses.lumenlearning.com/publicspeakingprinciples/chapter/heather-pedersons-demonstration-speech-how-to-make-kimbap-cc-by-nc-nd/", ["Lumen Learning · how to make kimbap", "Lumen Learning · cómo hacer kimbap"]]]],
      [5, [["The Magical Science of Storytelling", "https://www.youtube.com/watch?v=Nj-hdQMa3uA", ["David JP Phillips · TEDx · teacher pick", "David JP Phillips · TEDx · recomendado por el maestro"]]]],
      [6, [["Monroe’s Motivated Sequence Explained", "https://www.youtube.com/watch?v=NdrJX5b4R-0", ["Communication Studies · best for College", "Communication Studies · ideal para universidad"]],
        ["Sample Persuasive Speech with Commentary", "https://www.youtube.com/watch?v=oCTk6xzO0Ks", ["Monroe’s sequence, annotated", "La secuencia de Monroe, con comentarios"]],
        ["Persuasive Speech Example for College Students", "https://www.youtube.com/watch?v=Juv_T-rtZ4Y", ["Monroe’s sequence · best for College", "La secuencia de Monroe · ideal para universidad"]]]]
    ]
  };
  var RTX = {   // headings and notes: "main" = the official site's own wording; the rest are drafts (fluent review pending)
    // Dec 14 (Checkpoint A, draft wording pending approval; Spanish fluent review pending)
    saH: ["Speech assignments and rubrics", "Discursos asignados y rúbricas"], saD: ["The module guide: each speech's requirements.", "La guía del módulo: los requisitos de cada discurso."],
    draftNote: ["(review draft)", "(borrador de revisión)"], rubH: ["Rubrics", "Rúbricas"], rubD: ["The performance criteria for every speech.", "Los criterios de evaluación de cada discurso."],
    vocAll: ["Voices of Change: all sixteen speeches", "Voces del cambio: los dieciséis discursos"], vocAllD: ["Watch, read and analyze each speech.", "Mira, lee y analiza cada discurso."],
    labBack: ["Back to where you were", "Volver a donde estabas"],
    textbook: ["Textbook and readings", "Libro de texto y lecturas"], guide: ["Classroom Guide", "Guía de la clase"],
    guideD: ["Day 1 routines and procedures: materials, the journal, attendance, leaving the room, deadlines, technology and email.", "Rutinas y procedimientos del primer día: materiales, el diario, la asistencia, salir del salón, fechas de entrega, tecnología y correo."],
    videos: ["Module 1 example videos", "Videos de ejemplo del Módulo 1"],
    videosLead: ["Watch real speeches before you write yours. Videos open on YouTube in a new tab. Notice what works and what you would do differently.", "Mira discursos reales antes de escribir el tuyo. Los videos se abren en YouTube en una pestaña nueva (en inglés). Fíjate en lo que funciona y en lo que harías diferente."],   // main
    cite: ["Citation tools", "Herramientas para citar"], howCite: ["How to cite the textbook in your speech", "Cómo citar el libro de texto en tu discurso"],   // main (howCite)
    inWriting: ["In writing:", "Por escrito:"], outLoud: ["Out loud:", "En voz alta:"], according: ["“According to ", "“Según "], byTucker: [", a textbook by Barbara Tucker and her colleagues, …”", ", un libro de texto de Barbara Tucker y sus colegas, …”"],   // main
    research: ["Research without a district account", "Investigar sin cuenta del distrito"],   // main
    gale: ["Gale In Context: Opposing Viewpoints", "Gale In Context: Opposing Viewpoints"],
    galeD: ["Our research database. Use the Peer-Reviewed filter for scholarly articles and the Cite tool for APA.", "Nuestra base de datos de investigación. Usa el filtro Peer-Reviewed para artículos académicos y la herramienta Cite para APA."],   // main
    galeTag: ["School access", "Acceso escolar"], galeNote: ["Open it on a school computer. It isn’t open to the public without the school’s access.", "Ábrela en una computadora de la escuela. No está abierta al público sin el acceso de la escuela."],
    schoolH: ["School research database", "Base de datos de investigación de la escuela"],
    // Dec 14 (next preview; draft wording, fluent review pending)
    hubH: ["Module 3 Research Hub", "Centro de investigación del Módulo 3"], hub: ["Heritage Month Research Hub", "Centro de investigación del Mes de la Herencia"],
    hubD: ["Choose your person, find credible sources step by step, and use Gale for your Heritage Month speech.", "Elige a tu persona, encuentra fuentes confiables paso a paso y usa Gale para tu discurso del Mes de la Herencia."],
    hubBlack: ["Black History Month speaker list", "Lista de personas del Mes de la Historia Afroamericana"], hubBlackD: ["The approved list of people for the 2nd-semester speech, with search and filters.", "La lista aprobada de personas para el discurso del 2.º semestre, con búsqueda y filtros."],
    researchNote: ["Public websites outside Speaking Lab. Research assignments begin in a later module.", "Sitios web públicos fuera de Speaking Lab. Las tareas de investigación empiezan en un módulo posterior."],
    library: ["Your public library", "Tu biblioteca pública"], libraryD: ["A free library card often unlocks databases from home. Ask your local library.", "Una tarjeta de biblioteca gratuita a menudo da acceso a bases de datos desde casa. Pregunta en tu biblioteca local."],   // main
    refs: ["Reference list", "Lista de referencias"],
    refsLead: ["Sources this page uses, in APA 7 format. Your References slide should look like this.", "Fuentes que usa esta página, en formato APA 7. Tu diapositiva de Referencias debe verse así. (Las referencias se dejan en inglés, como en tu diapositiva.)"],
    later: ["Beyond Module 1: public example videos", "Más allá del Módulo 1: videos públicos de ejemplo"],
    laterNote: ["Public videos for the speeches in later modules. They are outside links, not course lessons. Each module’s lessons are in My Modules.", "Videos públicos para los discursos de módulos posteriores. Son enlaces externos, no lecciones del curso. Las lecciones de cada módulo están en Mis módulos."],   // Dec 13: all six modules open for review
    voc: ["Voices of Change", "Voces del cambio"],   // main
    vocLead: ["Speeches that changed the world, each matched to a module. Outside links: watch the speech, then read it at its source.", "Discursos que cambiaron el mundo, cada uno relacionado con un módulo. Enlaces externos: mira el discurso y luego léelo en su fuente."],   // Dec 13: all six modules open for review
    watch: ["Watch", "Ver"], read: ["Read", "Leer"],   // main
    module: ["Module ", "Módulo "], newTab: [" (opens in a new tab)", " (se abre en una pestaña nueva)"]
  };
  var es = function () { return (doc.documentElement.lang || "").indexOf("es") === 0; };
  var t = function (k) { return TX[k][es() ? 1 : 0]; };
  var LESSONS = [];   // [{ id, title: {en, es} }] in class order
  var ready = false;
  doc.documentElement.classList.add("sl-m1beta");
  doc.documentElement.setAttribute("data-m1beta", "on");
  var css = doc.createElement("style");
  css.textContent = "html.sl-m1beta header nav.links > a:not([href='#/m1beta']):not([data-m1b-today]):not([href='#/calendar']):not([href='#/progress']):not([href='#/resources']):not([href='#/vault']):not([href='#/quotes']):not([data-arena55]):not([data-m1b-games]):not([data-m1b-about]):not([data-climb]):not([data-research68]):not([data-speechtube]):not([data-heritage]),html.sl-m1beta .app-today .sl2-meta,html.sl-m1beta header nav.links .navmore,html.sl-m1beta header .navmore{display:none!important}" +
    "html.sl-m1beta .mw-more-h,html.sl-m1beta .mw-more{display:none!important}" +
    // Dec 14 (next preview): restored module pages keep teacher-only parts and the held AI Coaching Studio out
    "html.sl-m1beta #audience-refresher,html.sl-m1beta #listening-refresher,html.sl-m1beta a[href='#audience-refresher'],html.sl-m1beta a[href='#listening-refresher'],html.sl-m1beta .rf-teacher,html.sl-m1beta #sl2 a[href='#/ai'],html.sl-m1beta #sl2 li:has(> a[href='#/ai']){display:none!important}" +   // the module sidebar's links to omitted surfaces
    // Phone: the four destinations as two rows of two, so none is scrolled out of sight (Mr. Bennett's iPhone walkthrough).
    "@media (max-width:480px),(max-height:500px){html.sl-m1beta header{position:static!important}}" +   // RC: on phones and short (landscape) screens the tall header scrolls away instead of staying pinned
    "@media (max-width:480px){html.sl-m1beta header nav.links{display:grid!important;grid-template-columns:1fr 1fr;overflow:visible;gap:0}html.sl-m1beta header nav.links>a{text-align:center;white-space:normal;padding:10px 4px}html.sl-m1beta header nav.links:has(>a[data-m1b-games]){grid-template-columns:repeat(6,1fr)}html.sl-m1beta header nav.links:has(>a[data-m1b-games])>a{grid-column:span 2;font-size:14px;padding:8px 2px}html.sl-m1beta header nav.links:has(>a[data-m1b-games])>a[data-m1b-games]{grid-column:span 4}html.sl-m1beta header nav.links:has(>a[data-m1b-about]):not(:has(>a[data-m1b-games])){grid-template-columns:repeat(6,1fr)}html.sl-m1beta header nav.links:has(>a[data-m1b-about])>a{grid-column:span 2;font-size:14px;padding:8px 2px}html.sl-m1beta header nav.links:has(>a[data-m1b-about]):not(:has(>a[data-m1b-games]))>a[data-m1b-about]{grid-column:span 4}html.sl-m1beta header nav.links:has(>a[data-m1b-games]):has(>a[data-m1b-about])>a,html.sl-m1beta header nav.links:has(>a[data-m1b-games]):has(>a[data-m1b-about])>a[data-m1b-games]{grid-column:span 2}}" +
    // Dec 14 (next preview): phones in landscape (481–900 px wide) wrapped nothing, so Games and About sat off the right
    // edge of a sideways-scrolling tab row. The row now wraps onto a second line; every tab is on screen without swiping.
    "@media (min-width:481px) and (max-width:900px){html.sl-m1beta header nav.links{flex-wrap:wrap!important;overflow-x:visible!important;row-gap:2px}}" +
    ".m1b-home{max-width:760px;margin:24px auto;padding:0 16px}.m1b-list{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:12px}" +
    ".m1b-list a{display:block;padding:14px 16px;border:1px solid var(--line,#C9CED8);border-radius:12px;background:var(--app-surface,#fff);color:inherit;font-weight:700;text-decoration:none}" +
    ".m1b-list a:hover,.m1b-list a:focus-visible{border-color:var(--accent,#14666C);outline:3px solid var(--accent,#14666C);outline-offset:2px}" +
    ".m1b-recent{margin:16px 0 20px;padding:16px;border:1px solid var(--line,#C9CED8);border-radius:12px;background:var(--app-surface,#fff)}.m1b-recent h2{margin:0 0 8px}" +
    ".m1b-recent ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}.m1b-recent li{display:grid;gap:2px}.m1b-recent .m1b-lt{font-weight:800;font-size:1.05em}" +
    ".m1b-tag{display:inline-block;margin-left:8px;padding:0 8px;border-radius:999px;background:var(--accent,#14666C);color:#fff;font-size:13px;font-weight:700;vertical-align:middle}" +
    ".m1b-off{color:inherit}" +
    // Approved Dec 10, 2026 (22:15): My Progress on the Module 1 beta shows only Module 1. Display only: the heading, Recently
    // completed, the introduction, Back up my progress and My Learning Journey (Module 1's 10 lessons and 3 lesson badges)
    // stay; the course-wide counters, the six-module table, the 14 course badges and the certificate, portfolio, print and
    // growth panels are hidden on this build. Nothing is computed, stored or scored differently.
    "html.sl-m1beta #sl2 .app-ach>:not(.app-eyebrow):not(h1):not(.sl2-meta):not(#badges44):not(#m1b-recent):not(#xpd-exp):not(.sl2-lead):not(.sl2-btns):not(#sk-journey){display:none!important}" +
    "html.sl-m1beta #sl2 .app-ach>.sl2-btns>:not([data-mywork]){display:none!important}" +
    // Dec 10 (22:34): the unit line ("Communication Essentials … Module 1 Review") needs Module Review, which this beta omits.
    "html.sl-m1beta .sk-unitline{display:none!important}" +
    ".art-slot{margin:0 0 16px}.art-slot img{display:block;width:100%;height:auto;border-radius:12px}.art-slot figcaption{margin-top:6px;font-size:14px}.art-label{font-weight:700;margin:4px 0}" +
    ".art-words{margin:6px 0;padding:8px 10px;border:1px solid var(--line,#C9CED8);border-radius:10px}.art-wordsh{margin:0 0 4px;font-weight:700;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.art-lang{min-height:36px;padding:4px 10px}.art-lang[aria-pressed=true]{outline:2px solid var(--accent,#14666C)}.art-wordst{margin:0;white-space:pre-line;user-select:text}" +
    ".art-credit summary{cursor:pointer}.art-credit summary:focus-visible,.art-lang:focus-visible{outline:3px solid var(--accent,#14666C);outline-offset:2px}" +
    ".obj-ico{display:inline-flex;vertical-align:-4px;margin-right:6px;color:var(--accent,#14666C)}.obj-ico svg{flex:none}" +
    ".m1b-kept{margin:8px 0}.m1b-kept summary{cursor:pointer;font-weight:700}" +
    "@media (max-width:560px){html.sl-m1beta table.m1b-stack,html.sl-m1beta table.m1b-stack tbody,html.sl-m1beta table.m1b-stack tr,html.sl-m1beta table.m1b-stack th,html.sl-m1beta table.m1b-stack td{display:block;width:auto;min-width:0!important}html.sl-m1beta table.m1b-stack thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}html.sl-m1beta table.m1b-stack tr{margin:0 0 12px;padding:10px 12px;border:1px solid var(--line,#C9CED8);border-radius:12px}html.sl-m1beta table.m1b-stack th,html.sl-m1beta table.m1b-stack td{border:0;padding:3px 0;text-align:left}html.sl-m1beta table.m1b-stack td:empty{display:none}html.sl-m1beta table.m1b-stack td[data-label]::before{content:attr(data-label) \": \";font-weight:700}}" +
    ".m1b-note{max-width:760px;margin:24px auto;padding:0 16px}.m1b-note .btn{margin-top:8px}" +
    // Dec 12: My Modules (Module 1 open; Modules 2–6 plain entries, no links).
    ".m1b-mods{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:12px}.m1b-mod{padding:14px 16px;border:1px solid var(--line,#C9CED8);border-radius:14px;background:var(--app-surface,#fff)}" +
    ".m1b-mod.is-open{border-left:5px solid var(--accent,#14666C)}.m1b-modh{margin:0;font-size:1.1em;font-weight:800}.m1b-modn{display:block;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--app-muted,inherit)}" +
    ".m1b-drafttag{background:#7A2E0E!important}.m1b-draftnote{margin:6px 0 0;padding:6px 10px;border-left:4px solid #7A2E0E;background:var(--app-surface-2,#F4F6FA);font-size:15px}" +
    ".m1b-mod.is-open .m1b-list{margin-top:12px}.m1b-mod.is-off{background:transparent;border-style:dashed}.m1b-mod.is-off .m1b-modh{font-weight:700;color:var(--app-muted,inherit)}.m1b-not{margin:4px 0 0;font-size:14px;font-weight:700;color:var(--app-muted,inherit)}" +
    // Dec 12: restored Resources (outside links with a short description; one column on a phone).
    ".m1b-res{max-width:880px}.m1b-res section{margin:0 0 28px}.m1b-rl{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}" +
    ".m1b-rl li{padding:12px 16px;border:1px solid var(--line,#C9CED8);border-radius:12px;background:var(--app-surface,#fff);display:grid;gap:4px;min-width:0}" +
    ".m1b-rl a{font-weight:700;overflow-wrap:anywhere}.m1b-rd{font-size:15px;color:var(--app-muted,inherit)}" +
    ".m1b-supp{display:inline-block;margin-left:6px;font-size:13px;font-weight:600;padding:1px 8px;border:1px dashed var(--app-line,currentColor);border-radius:999px;color:var(--app-muted,inherit)}" +   // Dec 17: optional supplemental reading tag
    ".m1b-res .sl2-h3{margin:18px 0 0}.m1b-howcite{margin-top:14px}.m1b-refs p{padding-left:2em;text-indent:-2em;overflow-wrap:anywhere}";
  doc.head.appendChild(css);
  function hasPath() { try { return !!localStorage.getItem("speakup-path"); } catch (e) { return false; } }
  function allowed(h) {
    var p = (h || "").replace(/^#\/?/, "").split("/");
    if (!hasPath()) return !h || h === "#" || h === "#/" || p[0] === "start";   // first visit: the entrance (High school / College) comes first
    if (!/^#\//.test(h || "")) return false;
    if (p[0] === "m1beta" || p[0] === "start" || p[0] === "today") return true;
    if (p[0] === "learning" && root.SLSelfPace && (!p[1] || (p[1] === "sample" && p[2] && !p[4]))) return true;   // Dec 15 PRIVATE prototype: Today's Learning (js/selfpace.js sends students to #/today when its switch is off)
    if(p[0]==="arena")return true;
    if (p[0] === "progress") return true;                                         // Phase 1: My Progress
    if (p[0] === "finish" && root.SLFinish && root.SLFinish.allowed(p)) return true;  // Dec 18 PRIVATE pilot: module finish line and certificates (js/finish.js)
    if (h === "#/quotes") return true;
    if (h === "#/vault") return true;
    if (h === "#/breakers") return true;
    if (h === "#/calendar") return true;
    if (p[0] === "preferences" && !p[1]) return true;
    if (p[0] === "games" && (!p[1] || /^(impromptu|switch-sides|back-to-back|tongue-twisters|connect-dots|news-today|end-lines)$/.test(p[1]) || (p[1] === "debate-me" && SCOPE && SCOPE.draftGames && SCOPE.draftGames.games.indexOf("debate-me") >= 0)) && !p[2]) return true;   // checkpoint 2: Games (js/games.js)                             // Dec 11: Preferences (student settings only; see fixPrefs)
    if (p[0] === "about" && !p[1] && root.SLAbout) return true;                   // checkpoint 3: About Speaking Lab (js/about.js)                             // Dec 11: Preferences (student settings only; see fixPrefs)
    if (p[0] === "resources" && !p[1]) return true;                               // Phase 1: Resources (this file's approved-only view)
    // Dec 14 (preview-to-official plan, Checkpoint A): the official site's own Rubrics and Voices of Change sections, hosted
    // the eleven course labs are accessible from lesson practice.
    if (p[0] === "resources" && /^(rubrics|voices)$/.test(p[1] || "") && !p[2]) return true;
    // Dec 16 (Resources V2, private): the review's full resource list moves to #/resources/library (optionally at a section)
    if (p[0] === "resources" && p[1] === "library" && (!p[2] || /^(tb|cg|th|vid|ci|sa|hh|gl|rs|rf|vc|lt)$/.test(p[2])) && !p[3]) return true;
    if (p[0] === "labs" && OPENLABS.indexOf(p[1] || "") >= 0 && !p[2]) return true;
    if (p[0] === "unit" && p[1] === "1" && (p[2] === "today" || (p[2] === "day" && /^\d{4}-\d{2}-\d{2}$/.test(p[3] || "")))) return true;
    // Dec 14 (next preview, Mr. Bennett): the module pages students reach from Today and the class days, for every module in
    // this review: the module page, Today, Lessons and journals, the Module guide, Labs and studios, and each class day.
    if (p[0] === "unit" && modOpen(Number(p[1])) && (!p[2] || /^(today|lessons|guide|labs)$/.test(p[2]) && !p[3] || (p[2] === "day" && /^\d{4}-\d{2}-\d{2}$/.test(p[3] || "") && !p[4]))) return true;
    if (p[0] === "reflect" && p[1] === "u1" && !p[2]) return true;                 // After the Podium (Module 1's approved reflection)
    if (p[0] === "research-hub" && (!p[1] || /^(black|hisp)$/.test(p[1])) && !p[2]) return true;   // the Module 3 Heritage Month Research Hub
    if (p[0] === "theory" && p[1]) return true;
    if (p[0] === "siop" && p[1] === "u1-settings" && !p[2] && root.SLSiop) return true;   // Dec 14: the one-lesson SIOP pilot (private review)
    if (p[0] === "review" && /^u[1-6]$/.test(p[1] || "") && !p[2] && SCOPE && SCOPE.scoreTools && SCOPE.scoreTools.reviews.indexOf(Number(p[1].slice(1))) >= 0) return true;   // Dec 13: Module Review (1) and the rehearsals (2–6), review drafts   // a Theory Library entry linked from an approved lesson (the library keeps approved entries only)
    if (p[0] === "concept" && p[1]) { var id = decodeURIComponent(p[1]).split("@")[0]; return LESSONS.some(function (l) { return l.id === id; }); }
    return false;
  }
  function home() { return hasPath() ? "#/m1beta" : "#/"; }
  /** A module is open in this review when it is Module 1 or a review-draft module recorded in data/preview-scope.json. */
  function modOpen(n) { return n === 1 || !!(SCOPE && SCOPE.draftModules && SCOPE.draftModules.indexOf(n) >= 0); }
  // Preview lab practice shares the host lesson's objectives, checks and Canvas record.
  // Keys use stable card IDs because the studio combines and reorders visible steps.
  var labPractice = {
    "u1-transactional-communication/c09": ["mlab","Map one exchange. Label the message and the feedback. Say what changed on the next turn.","Traza un intercambio. Identifica el mensaje y la respuesta. Explica qué cambió en el siguiente turno.","When ___ responded by ___, the speaker ___.","Cuando ___ respondió con ___, quien hablaba ___."],
    "u1-communication-barriers/c06": ["nvclab","Choose one cue involving space, movement or tone. Give two possible interpretations and ask a question to check one.","Elige una señal de distancia, movimiento o tono. Propón dos interpretaciones y haz una pregunta para comprobar una.","I noticed ___. Did you mean ___?","Noté ___. ¿Quisiste decir ___?"],
    "u1-delivery-fundamentals/c07": ["nvlab","Try the same line twice. Change only one gesture or your posture. Ask which idea stood out.","Di la misma frase dos veces. Cambia solo un gesto o tu postura. Pregunta qué idea se destacó.","When I changed ___, my listener noticed ___.","Cuando cambié ___, mi oyente notó ___."],
    "u2-audience-analysis/c07": ["audlab","Choose one audience expectation. Model it while a classmate speaks, then describe how it supports the speaker.","Elige una expectativa del público. Demuéstrala mientras habla un compañero y explica cómo le ayuda.","I can show respect by ___ because ___.","Puedo mostrar respeto al ___ porque ___."],
    "u2-listening-peer-feedback/c09": ["listenlab","Try one listening scenario. Paraphrase the main idea before offering feedback. Ask the speaker to confirm it.","Prueba una situación de escucha. Expresa la idea principal con tus propias palabras antes de dar comentarios. Pide confirmación.","I heard ___. Did I get that right?","Entendí que ___. ¿Lo entendí bien?"],
    "u2-speech-outlines/c10": ["obuild","Draft a main point with evidence. Turn it into three to five speaking cues and deliver it without reading the full sentence.","Redacta un punto con evidencia. Redúcelo a entre tres y cinco palabras clave y preséntalo sin leer la oración completa.","My cue ___ reminds me to explain ___.","La palabra ___ me recuerda que debo explicar ___."],
    "u4-delivery-methods/c07": ["implab","Spin once. Give a short answer with a reason and an example. Repeat it with one keyword as a cue.","Gira la rueda. Da una respuesta breve con una razón y un ejemplo. Repítela con una palabra clave de apoyo.","The second time, ___ helped me ___.","La segunda vez, ___ me ayudó a ___."],
    "u5-narrative-arc/c10": ["storylab","Map a true story you feel comfortable sharing. Rehearse the turning point with the timer. What changed?","Organiza una historia real que quieras compartir. Ensaya el momento decisivo con el cronómetro. ¿Qué cambió?","At first ___, but then ___, so ___.","Al principio ___, pero luego ___, así que ___."],
    "u6-understanding-persuasion/c08": ["plab","Choose a persuasive appeal. Use it to invite classmates to volunteer for a school garden. Explain why it fits this audience.","Elige un recurso persuasivo. Úsalo para invitar a tu clase a colaborar en un huerto escolar. Explica por qué funciona para este público.","I used ___ because my audience ___.","Usé ___ porque mi público ___."],
    "u6-evidence-map/c10": ["rlab","Check one source behind your claim. Find the author, date and evidence. State one limit before citing it aloud.","Verifica una fuente de tu argumento. Busca la autoría, la fecha y la evidencia. Menciona una limitación antes de citarla en voz alta.","This source supports ___, but it cannot show ___.","Esta fuente respalda ___, pero no demuestra ___."],
    "u6-counterargument/c07": ["glab","Use a group dilemma from 12 Angry Men or imagine a rushed class vote. Identify pressure to agree. Invite a different view before responding.","Usa un dilema de 12 hombres en pugna o imagina una votación apresurada en clase. Identifica la presión para aceptar. Invita a expresar otra opinión antes de responder.","Before we vote, what evidence might we be missing?","Antes de votar, ¿qué evidencia podría faltarnos?"]
  };
  var OPENLABS = Object.keys(labPractice).map(function(k){return labPractice[k][0]});
  var pendingLabCard = null;
  // [speaker, best option, English and Spanish sets of prompt, choices, explanation and transfer]
  const labScenes = {
    mlab:["Maya",1,
      ["I said “Fold it over.” My partner asked “Which edge?” What should I change?","Repeat the same words more slowly.","Name the edge and point to it.","The question tells you which detail is missing. Slowing down alone leaves the edge unclear.","Give a direction, imagine a question and revise the direction aloud."],
      ["Dije «Dóblalo». Me preguntaron «¿Qué borde?». ¿Qué cambio?","Repetir lo mismo más despacio.","Nombrar el borde y señalarlo.","La pregunta revela qué dato falta. Hablar más despacio no aclara cuál es el borde.","Da una instrucción, imagina una pregunta y mejora la instrucción en voz alta."]],
    nvclab:["Mateo",0,
      ["My partner said “okay” very quietly. How can I check what they meant?","Ask which step we should review, if any.","Explain everything again because they sound confused.","Volume is a clue. A question lets the listener explain what they need.","Say “okay” two ways. Ask a neutral question, then clarify one step."],
      ["Mi compañero dijo «está bien» en voz muy baja. ¿Cómo averiguo qué quiso decir?","Preguntar si quiere repasar algún paso.","Repetir todo porque parece confundido.","El volumen es una pista. Una pregunta deja que la otra persona explique lo que necesita.","Di «está bien» de dos maneras. Haz una pregunta neutral y aclara un paso."]],
    nvlab:["Imani",1,
      ["I want the audience to remember two steps. Which gesture signals the number?","Sweep my hand from left to right.","Show two fingers as I say “two steps.”","A sweep can show movement. Two fingers reinforce the number at the moment listeners hear it.","Try one line twice. Change the gesture, posture or pause. Which version makes the idea clearer?"],
      ["Quiero que recuerden dos pasos. ¿Qué gesto indica la cantidad?","Mover la mano de izquierda a derecha.","Mostrar dos dedos al decir «dos pasos».","Mover la mano puede indicar movimiento. Dos dedos refuerzan la cantidad justo al escucharla.","Di una frase dos veces. Cambia el gesto, la postura o la pausa. ¿Qué versión es más clara?"]],
    audlab:["Jordan",0,
      ["A classmate pauses mid-sentence. How can I give them time to think?","Wait quietly and let them finish.","Suggest the next word to help them.","Offering a word can interrupt the speaker’s thinking. A quiet pause leaves the choice with them.","Model respectful listening. Then adapt one example for a listener who is new to the topic."],
      ["Alguien se detiene a media frase. ¿Cómo le doy tiempo para pensar?","Esperar en silencio hasta que termine.","Sugerir la siguiente palabra para ayudar.","Sugerir una palabra puede interrumpir su razonamiento. Una pausa le permite decidir.","Demuestra cómo escuchar con respeto. Adapta un ejemplo para alguien que no conoce el tema."]],
    listenlab:["Maya",1,
      ["“I know my opening, but I lose my place after it.” What would show you understood?","“You need more time to memorize it.”","“The opening feels clear. Is the transition tricky?”","The second response checks the speaker’s meaning before offering advice.","Paraphrase the concern. Name one strength and suggest a specific next step."],
      ["«Sé cómo empezar, pero luego pierdo el hilo». ¿Qué respuesta demuestra comprensión?","«Necesitas más tiempo para memorizar».","«El inicio está claro. ¿Te cuesta la transición?».","La segunda respuesta comprueba lo que quiso decir antes de ofrecer consejos.","Expresa la preocupación con tus palabras. Menciona una fortaleza y sugiere un paso concreto."]],
    obuild:["Mateo",0,
      ["My point is “Shade keeps our playground cooler.” Which cues will help me explain it?","Playground · shade · cooler · source","Introduction · body · conclusion","The first set preserves the idea and reminds you to cite your evidence. The other describes the whole speech.","Turn one point into three to five keywords. Speak from the cues and name your source."],
      ["Mi idea es «La sombra refresca el patio». ¿Qué pistas me ayudan a explicarla?","Patio · sombra · fresco · fuente","Introducción · desarrollo · conclusión","El primer grupo conserva la idea y recuerda citar la fuente. El otro describe el discurso entero.","Resume un punto en tres a cinco palabras clave. Habla con esas pistas y cita tu fuente."]],
    implab:["Imani",1,
      ["I have ten seconds to prepare a response about school lunches. What should I plan?","A polished opening sentence only.","A position, one reason and an example.","Three short cues give the whole response a direction, even if the wording changes.","Use school lunches or spin for a topic. Speak once, then repeat with one keyword. Compare the two tries."],
      ["Tengo diez segundos para hablar del almuerzo escolar. ¿Qué preparo?","Solo una primera frase bien elaborada.","Una postura, una razón y un ejemplo.","Tres pistas breves orientan toda la respuesta aunque cambien las palabras.","Habla del almuerzo o gira la rueda para elegir un tema. Repite con una palabra clave y compara los intentos."]],
    storylab:["Jordan",0,
      ["I was about to quit the team. Which line shows the turning point?","“I asked for help and decided to stay.”","“The gym was almost empty that afternoon.”","A decision changes the action. The empty gym sets the scene.","Tell a true story you feel safe sharing, or use this team example. Explain what changed and what happened next."],
      ["Estaba por dejar el equipo. ¿Qué frase muestra el momento decisivo?","«Pedí ayuda y decidí quedarme».","«Esa tarde el gimnasio estaba casi vacío».","Una decisión cambia la acción. El gimnasio vacío describe el ambiente.","Cuenta una historia real que quieras compartir o usa el ejemplo del equipo. Explica qué cambió y qué pasó después."]],
    plab:["Maya",1,
      ["My classmates already support the garden. Which closing turns support into action?","“Imagine a greener school.”","“Sign up today for one watering shift.”","The first builds interest. The second names an action and a time.","Invite classmates to volunteer. Include a reason that matters to them and explain your choice."],
      ["Mi clase ya apoya el huerto. ¿Qué cierre convierte ese apoyo en acción?","«Imaginen una escuela más verde».","«Apúntense hoy para un turno de riego».","La primera frase despierta interés. La segunda indica una acción y un momento.","Invita a la clase a participar. Añade una razón que le importe y explica tu elección."]],
    rlab:["Mateo",0,
      ["Eight of ten garden club members want more trees. Which claim fits the evidence?","Most members surveyed want more trees.","Most students at school want more trees.","The survey describes the people asked. The club may have different priorities from the school.","Check who supplied one piece of evidence. Cite it aloud and explain a limit on what it supports."],
      ["Ocho de diez integrantes del club de jardinería quieren más árboles. ¿Qué afirmación tiene respaldo?","La mayoría de los integrantes encuestados quiere más árboles.","La mayoría del alumnado quiere más árboles.","La encuesta describe a quienes respondieron. Las prioridades del club pueden ser distintas de las de la escuela.","Verifica de quién procede una evidencia. Cita la fuente en voz alta y explica una limitación."]],
    glab:["Imani",1,
      ["Everyone wants to vote now. One person worries about cost. How can we test the idea?","Ask who else agrees with the majority.","Ask what cost we may have overlooked.","Counting votes measures agreement. Asking about cost uncovers a reason that could change the decision.","Restate the objection fairly and respond with a reason. Use this vote or a jury discussion from 12 Angry Men."],
      ["Todos quieren votar ya. A una persona le preocupa el costo. ¿Cómo evaluamos la idea?","Preguntar quién más apoya a la mayoría.","Preguntar qué gasto pudimos pasar por alto.","Contar votos mide el acuerdo. Preguntar por el costo revela una razón que podría cambiar la decisión.","Expresa la objeción con respeto y responde con una razón. Usa esta votación o un debate del jurado de 12 hombres en pugna."]]
  };
  const labStyle = doc.createElement("style");
  labStyle.textContent = `
  .guidedLab{padding:clamp(12px,2vw,24px);border:1px solid var(--app-line);border-radius:18px;background:var(--app-surface);overflow-wrap:anywhere}
  .guidedLab .scene{display:flex;align-items:center;gap:14px;margin:10px 0 18px}
  .guidedLab .scene img{width:60px;height:60px;border-radius:50%;object-fit:cover}
  .guidedLab .scene p{margin:0}
  .guidedLab button.btn,.guidedLab a.btn{white-space:normal;max-width:100%;min-height:44px;text-align:start}
  .guidedLab .options{display:grid;gap:10px}
  .guidedLab .options button{justify-content:flex-start;line-height:1.45}
  .guidedLab .options [aria-pressed=true]{outline:2px solid var(--app-teal);outline-offset:1px}
  .guidedLab [role=status]:not(:empty){margin:16px 0;padding-inline-start:14px;border-inline-start:4px solid var(--app-teal)}
  .guidedLab details{margin:14px 0}
  .guidedLab summary{cursor:pointer;font-weight:650}
  .app-labhost.focusLab .app-crumbs,.app-labhost.focusLab .app-eyebrow,.focusLab #labs .pl-top>h3,.focusLab #labs [data-aupres="1"],.focusLab #labs [data-llpres="refresh"],.focusLab #listenlab>.al-lead,.focusLab #listenlab>.ll-expect{display:none}
  .app-labhost.focusLab .sl2-h1{font-size:clamp(1.4rem,3vw,2rem);margin:14px 0}
  .focusLab [data-lab-cue]{border-inline-start:4px solid var(--app-teal);margin-bottom:16px}
  .focusLab [data-lab-cue] p{margin:6px 0}
  `;
  doc.head.append(labStyle);
  root.SLGuidedLab = function(card,lesson,cards,i,lang,s,save,earned) {
    const at=cards.findIndex(c=>labPractice[lesson+"/"+c.id]);
    if(at<0)return false;
    const task=labPractice[lesson+"/"+cards[at].id],id=task[0],es=+(lang==="es");
    const t=(en,sp)=>es?sp:en, label=root.SL_DATA.units.labNames[id][es];
    const attempted=!!s.labAttempt||!!s.code||earned;
    const done=!!s.labSpoken||!!s.code||earned;
    const add=(parent,tag,text,cls)=>{
      const e=doc.createElement(tag);if(cls)e.className=cls;
      if(text)e.textContent=text;parent.append(e);return e;
    };
    if(i===cards.length&&!done){
      add(card,"p",t("Try the practice question and finish the speaking task first. Either answer counts.","Responde la pregunta y completa la práctica oral. Cualquier respuesta cuenta."));
      const go=add(card,"button",label+" →","btn primary");go.type="button";go.dataset.lrGo=at;
      return true;
    }
    if(i!==at)return false;
    const content=card.querySelector(".lr-content");
    if(!content)return false;
    const old=content.querySelector('a[href="#/labs/'+id+'"]');
    if(old){
      const row=old.closest("li"),list=row?.parentElement;
      (row||old).remove();if(list&&!list.children.length)list.remove();
    }
    const heading=card.querySelector("#lr-h");
    if(cards[i].type==="lab"&&heading)heading.textContent=label;
    const box=add(content,"section","","guidedLab");box.dataset.labPractice=id;
    const [name,best,...versions]=labScenes[id], [q,a,b,why,say]=versions[es];
    const scene=add(box,"div","","scene");
    const img=add(scene,"img");img.alt="";img.onerror=()=>img.hidden=true;
    img.src="media/conversations/portraits/"+name.toLowerCase()+".webp";
    const p=add(scene,"p");add(p,"strong",name);add(p,"br");p.append(q);p.id="guided-question-"+id;
    const choices=add(box,"div","","options");choices.setAttribute("role","group");choices.setAttribute("aria-labelledby",p.id);
    const feedback=add(box,"div");feedback.setAttribute("role","status");
    const speak=add(box,"div");speak.hidden=!attempted;
    const next=card.closest(".lr-lesson").querySelector(".lr-next");
    const confirmation=card.querySelector(".practice79 button");
    if(!done&&next){next.disabled=true;next.classList.add("is-locked");}
    if(confirmation)confirmation.disabled=!attempted;
    function record(){
      s.labSpoken=true;save();
      if(next){next.disabled=false;next.classList.remove("is-locked");}
      root.SLLearn.cmGateSync?.();
    }
    [a,b].forEach((text,j)=>{
      const btn=add(choices,"button",text,"btn");btn.type="button";btn.setAttribute("aria-pressed","false");
      btn.onclick=()=>{
        for(const el of choices.children)el.setAttribute("aria-pressed",String(el===btn));
        feedback.textContent=(j===best?t("That fits. ","Así es. "):t("Try another approach. ","Prueba otra opción. "))+why;
        s.labAttempt=true;save();speak.hidden=false;
        if(confirmation)confirmation.disabled=false;

        root.SLLearn.cmGateSync?.();
      };
    });
    if(attempted)feedback.textContent=t("Question attempted. You can try again.","Ya respondiste. Puedes volver a intentarlo.");
    add(speak,"h3",t("Try it aloud","Pruébalo en voz alta"),"lr-h4");
    add(speak,"p",say);
    const help=add(speak,"details");add(help,"summary",t("Need a sentence starter?","¿Necesitas ayuda para empezar?"));
    add(help,"p",task[3+es]);
    const link=add(speak,"a",t("More practice · ","Más práctica · ")+label+" →","btn lr-linkbtn");
    link.href="#/labs/"+id;
    link.onclick=e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)
        pendingLabCard={lab:id,from:location.hash,to:"#/concept/"+lesson+"/card/"+cards[at].id};
    };
    if(confirmation){
      const prompt=confirmation.parentElement;
      prompt.querySelector("strong")?.remove();
      const line=prompt.querySelector("p");
      if(line)line.textContent=t("Practice on your own, with a partner or using your speaking alternative.","Practica a solas, con alguien o con tu alternativa de expresión oral.");
      if(!done){confirmation.textContent=t("I practiced or used my alternative","Practiqué o usé mi alternativa");confirmation.setAttribute("aria-pressed","false");}
      confirmation.addEventListener("click",record);
      speak.append(prompt);
    }else{
      const prompt=add(speak,"section","","practice79");
      add(prompt,"p",t("Practice on your own, with a partner or using your speaking alternative.","Practica a solas, con alguien o con tu alternativa de expresión oral."));
      const complete=t("✓ Practice complete","✓ Práctica completa");
      const check=add(prompt,"button",done?complete:t("I practiced or used my alternative","Practiqué o usé mi alternativa"),"btn");
      check.type="button";check.setAttribute("aria-pressed",String(done));
      check.onclick=()=>{record();check.setAttribute("aria-pressed","true");check.textContent=complete};
    }
    return false;
  };
  var OLDLAB = { "lab-research": "rlab", "outline-builder": "obuild", "lab-persuasion": "plab", "lab-model": "mlab", "lab-body-language": "nvlab", "lab-nonverbal": "nvclab", "lab-group": "glab", "lab-impromptu": "implab", "lab-story": "storylab", "lab-audience": "audlab", "lab-listening": "listenlab" };   // the official site's old lab links
  var LABRET = null; try { LABRET = JSON.parse(root.sessionStorage.getItem("slpreview:labret") || "null"); } catch (er) {}
  var LASTU = 1, PREV = "", NEXT = "", RESGO = "";   // the module a student last opened, and the address before this one (for Today's hand-off)
  root.addEventListener("hashchange", function (e) { PREV = (e.oldURL || "").split("#")[1] ? "#" + e.oldURL.split("#")[1] : ""; NEXT = (e.newURL || "").split("#")[1] ? "#" + e.newURL.split("#")[1] : ""; var m = /^#\/(?:unit\/(\d)|concept\/u(\d)-|review\/u(\d))/.exec(location.hash); if (m) { var n = Number(m[1] || m[2] || m[3]); if (modOpen(n)) LASTU = n; }
    var lm = /^#\/labs\/([a-z]+)$/.exec(NEXT);   // a lab opened from a lesson, a class day or Games remembers where to go back to
    if (lm && /^#\/(concept|unit|games|review|resources)\b/.test(PREV)) { LABRET = { lab: lm[1], to: pendingLabCard && pendingLabCard.from === PREV && pendingLabCard.lab === lm[1] ? pendingLabCard.to : PREV }; try { root.sessionStorage.setItem("slpreview:labret", JSON.stringify(LABRET)); } catch (er) {} } pendingLabCard = null; }, true);
  /** Dec 17 (Scout's UI fix): a link inside the page to a lab this preview doesn't open (for example The Art of Listening in
      the Respectful Audience lab) used to land back on the same labs page. It now reads as plain text marked
      "not available in this preview". Opening the lab stays a separate decision. */
  function markClosedLabs() {
    var es = (doc.documentElement.getAttribute("lang") || "").indexOf("es") === 0;
    [].forEach.call(doc.querySelectorAll('#sl2 a[href^="#lab-"], #sl2 a[href="#outline-builder"]'), function (a) {
      var id = a.getAttribute("href").slice(1), lab = OLDLAB[id]; if (!lab || OPENLABS.indexOf(lab) >= 0) return;
      var sp = doc.createElement("span"); sp.className = "m1b-labna"; sp.setAttribute("data-m1b-labna", lab);
      sp.innerHTML = "<b></b> <small></small>"; sp.firstChild.textContent = a.textContent;
      sp.lastChild.textContent = es ? "(no está disponible en esta vista previa)" : "(not available in this preview)";
      a.parentNode.replaceChild(sp, a);
    });
  }
  /** Phase 1: where an address this beta doesn't carry should land (intentional, never a silent jump to an unrelated page). */
  function landing(h) {
    if (!hasPath()) return home();
    var p = (h || "").replace(/^#\/?/, "").split("/");
    if (OLDLAB[p[0]] && !p[1]) return OPENLABS.indexOf(OLDLAB[p[0]]) >= 0 ? "#/labs/" + OLDLAB[p[0]] : "#/unit/" + LASTU + "/labs";   // old links such as #lab-impromptu keep working
    if (p[0] === "achievements") return "#/progress" + (p.length > 1 ? "/" + p.slice(1).join("/") : "");
    // Checkpoint 3: the existing links to the instructor page keep working on the beta and open About Speaking Lab: the course
    // welcome (#/course: Mr. Bennett's welcome video and introduction) and the classic #about anchor, which the site's router
    // sends to #/course/overview (the page that hosts Meet Mr. Bennett). The other Course Essentials sections (grading,
    // expectations, schedule, AI, progress) stay out of the beta.
    if (root.SLAbout && ((p[0] === "about" && !p[1]) || (p[0] === "course" && (!p[1] || (p[1] === "overview" && !p[2]))))) return "#/about";
    // Dec 14 (next preview): addresses that used to bounce to My Modules now land where the link means.
    if (p[0] === "" && (/^#\/today/.test(PREV) || /^#\/today/.test(NEXT))) return "#/unit/" + LASTU + "/today";   // no open module today (between terms): that module's Today, which asks for class periods and offers the latest lesson
    if (p[0] === "labs" || p[0] === "lab") {   // "All Learning Labs": this module's Labs and studios; a named lab: the Labs page of the module whose lesson linked it
      var fromL = /^#\/(?:concept\/u|review\/u|unit\/)([1-6])/.exec(PREV || "");
      return "#/unit/" + (p[1] && fromL ? fromL[1] : LASTU) + "/labs";
    }
    if (p[0] === "concept" && !p[1]) { var fromR = /^#\/(?:concept\/u|review\/u|unit\/)([1-6])/.exec(PREV || ""); return "#/unit/" + (fromR ? fromR[1] : LASTU) + "/lessons"; }             // "Module lessons" without a lesson: that module's lesson list
    if (p[0] === "resources") { if (root.SLResV2 && root.SLResV2.on()) { var SEC = { speeches: "vc", videos: "vid", textbook: "tb", research: "ci", references: "rf", theory: "th", guide: "cg" }[p[1] || ""]; return "#/resources/library" + (SEC ? "/" + SEC : ""); }   // Dec 16: Resources V2 keeps old section links working
      RESGO = p[1] || ""; return "#/resources"; }              // #/resources/speeches, /videos: the Resources page, at that section
    if (p[0] === "reflect" && /^u[2-6]$/.test(p[1] || "")) return "#/review/" + p[1];    // only Module 1 has an After the Podium reflection
    return home();   // #/modules and everything omitted: the beta home
  }
  root.SLBeta = { catalog47:function(){return LESSONS.slice()}, projectEarned: earned44, allowed: function (h) { return allowed(h); } };   // Dec 16: Resources V2 asks which addresses this review carries
  var voiceTitles={"u2-audience-analysis":{en:"Who’s in the Room?",es:"¿Quién te escucha?"},"u2-apa-references":{en:"Building APA 7 References",es:"Elaboración de referencias APA 7"},"u2-oral-citations":{en:"Citing Sources Out Loud",es:"Citas orales de fuentes"},"u1-communication-barriers":{en:"Did My Message Get Through?",es:"¿Se entendió mi mensaje?"},"u1-transactional-communication":{en:"Are You Listening?",es:"¿Me estás escuchando?"},"u1-classroom-orientation": {"en": "Finding Your Voice", "es": "Encuentra tu voz"}, "u1-respectful-audience": {"en": "Same Words, Different Meanings", "es": "Mismas palabras, distintos significados"}};
  var research60={"u2-gale-search-strategies":{num:"2.5",en:"Can I Trust This Source?",es:"¿Puedo confiar en esta fuente?"},"u2-reading-research-notes":{num:"2.6",en:"Google Is Not Your Source",es:"Google no es tu fuente"}};
  function studio43() {
    var next=research60[location.hash.replace(/^#\/concept\//,"").replace(/\/$/,"")];
    if(next && next.num){
      var u=new URL(next.num==="2.6"?"google26.html":"lesson"+next.num.replace(".","")+".html",location.href);
      u.search=location.search;u.searchParams.set("lang",es()?"es":"en");
      location.replace(u.href);return true;
    }
    var match = /^#\/concept\/u2-(topic-and-purpose|credible-sources)\/?$/.exec(location.hash);
    if(!match) return false;
    var target = new URL("speech-v43.html",location.href);
    target.search = location.search;
    target.searchParams.set("lang",es()?"es":"en");
    target.hash = match[1]==="topic-and-purpose"?"2.3":"2.4";
    location.replace(target.href);
    return true;
  }
  function guard() { if(studio43()) return; if (ready && !allowed(location.hash)) location.replace(landing(location.hash)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function speechesHref(){return climbHref(false).replace("confidence.html","my-speeches.html")+"&dark="+(doc.documentElement.getAttribute("data-theme")==="dark"?"1":"0");}
  function bitzerIntro(es){
  var q=new URLSearchParams(location.search);q.delete("essentials");q.set("lang",es?"es":"en");
  q.set("dark",document.body.classList.contains("dark")||document.documentElement.dataset.theme==="dark"?"1":"0");
  var state={};try{state=JSON.parse(localStorage.getItem("speaking-lab.bitzer.lesson.1")||"{}")||{}}catch(_){}
  var label=es?"¿Por qué hablar ahora?":"Why Speak Now?";
  var mark=state.done?(es?" · Completada":" · Complete"):state.i?(es?" · Continuar":" · Resume"):"";
  var two={};try{two=JSON.parse(localStorage.getItem("speaking-lab.two-voices.62")||"{}")||{}}catch(_){}
  return '<li data-notr><a class="cm-maplink mw-link" href="why-speak-now.html?'+q.toString().replace(/&/g,"&amp;")+'">6.1 · '+label+mark+'</a></li><li data-notr><a class="cm-maplink mw-link" href="two-voices.html?'+q.toString().replace(/&/g,"&amp;")+'">6.2 · '+(es?'Dos voces, un movimiento · King y Malcolm X':'Two Voices, One Movement · King and Malcolm X')+(two.earned?(es?' · Completada':' · Complete'):two.i?(es?' · Continuar':' · Resume'):'')+'</a></li>';
}
  function comicsHref(){
    var q=new URLSearchParams(location.search);q.delete("essentials");q.set("lang",es()?"es":"en");
    try{q.set("dark",root.localStorage.getItem("speakup-theme")==="dark"?"1":"0")}catch(ignore){}
    return "communication-comics.html?"+q.toString();
  }
  function climbHref(lesson){
    var q=new URLSearchParams(location.search);q.delete("essentials");q.set("lang",es()?"es":"en");
    if(lesson)q.set("lesson","1");
    return 'confidence.html?'+q.toString()
  }
  var m1Styles=doc.createElement('link');
  m1Styles.rel='stylesheet';m1Styles.href='css/module-one.css?v='+encodeURIComponent((B.build&&B.build.commit)||'76.2');doc.head.appendChild(m1Styles);
  var ksMap={
    "u1-classroom-orientation":[4,"Choose a message for a specific audience and purpose.","Elige un mensaje para un público y propósito específicos."],
    "u1-respectful-audience":[1,"Ask a question to check what a partner means.","Haz una pregunta para aclarar lo que quiere decir tu pareja."],
    "u1-symbols-and-meaning":[5,"Use a digital image to help listeners understand your story.","Usa una imagen digital para ayudar al público a entender tu historia."],
    "u1-transactional-communication":[8,"Use communication terms to explain an exchange.","Usa términos de comunicación para explicar un intercambio."],
    "u1-communication-barriers":[1,"Use feedback to clarify your story and check the outcome.","Usa la retroalimentación para aclarar tu historia y comprobar el resultado."],
    "u1-delivery-fundamentals":[4,"Use emphasis to make the key detail clear.","Destaca el detalle clave para que quede claro."],
    "u1-speech-anxiety":[4,"Practice a clear opening for your audience. Nerves are never graded.","Practica una introducción clara para tu público. Los nervios no se califican."],
    "u1-speaking-way":[8,"Use precise delivery terms to give a classmate feedback.","Usa términos precisos de expresión oral para dar comentarios a un compañero."],
    "u1-ethical-communication":[4,"Identify the source of the evidence that supports your claim.","Identifica la fuente de la evidencia que apoya tu afirmación."],
    "u1-keyword-rehearsal":[4,"Organize ideas so listeners can follow your reasoning.","Organiza las ideas para que el público siga tu razonamiento."]
  };
  function attachKS(d,id,spanish){
    var item=ksMap[id];if(!item)return;
    var goals=d.querySelector('.m1-gatepair,.stu-goalpair,.goals,.goalpair');
    if(!goals&&id==='u1-symbols-and-meaning')goals=d.querySelector('h1');
    if(!goals||goals.nextElementSibling&&goals.nextElementSibling.hasAttribute('data-ks65')||goals.closest('.sheet78')?.querySelector('details[data-ks65],details.ksConnect'))return;
    var a=d.createElement('details');a.setAttribute('data-ks65','');a.setAttribute('data-notr','');
    a.innerHTML='<summary>'+(spanish?'Conexión con los estándares de Kansas':'How this connects to Kansas standards')+'</summary><p>'+(spanish?'Practicas una parte del estándar. ':'You practice one part of the standard. ')+item[spanish?2:1]+'</p><a style="color:inherit;text-decoration:underline" target="_blank" rel="noopener" href="https://www.ksde.gov/docs/default-source/csas/ela-standards-horizontal-document.pdf">KSDE · SL.9-10.'+item[0]+' · SL.11-12.'+item[0]+' ↗</a>';
    goals.after(a)
  }
  function syncClimb(){
    var match=/^#\/concept\/(u1-[a-z-]+)/.exec(location.hash);if(!match)return;
    var id=match[1],f=doc.querySelector('#voiceLesson,#locker55');
    if(!f){attachKS(doc,id,es());return}
    function wire(){
      var d=f.contentDocument;if(!d||!d.body||d.body.hasAttribute('data-wired65'))return;
      d.body.setAttribute('data-wired65','');
      if(f.id==='locker55'){
        function theme76(){d.body.classList.toggle('dark',doc.documentElement.getAttribute('data-theme')==='dark')}
        theme76();
        var watcher=new MutationObserver(theme76);
        watcher.observe(doc.documentElement,{attributes:true,attributeFilter:['data-theme']});
        d.defaultView.addEventListener('pagehide',function(){watcher.disconnect()},{once:true})
      }
      function update(){
        attachKS(d,id,d.documentElement.lang==='es');
        if(id==='u1-respectful-audience'){
          var link=d.getElementById('nextLink');
          if(link&&link.getAttribute('href')!==climbHref(true))link.setAttribute('href',climbHref(true))
        }
      }
      update();new MutationObserver(update).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})
    }
    if(!f.hasAttribute('data-wired65')){f.setAttribute('data-wired65','');f.addEventListener('load',wire);wire()}
  }
  var pending65=false;
  new MutationObserver(function(){if(!pending65){pending65=true;root.requestAnimationFrame(function(){pending65=false;syncClimb()})}}).observe(doc.documentElement,{subtree:true,childList:true});
function mobileMenu74(nav,spanish){
  var toggle=nav.querySelector('[data-toggle74]');
  if(!toggle){
    toggle=document.createElement('button');toggle.type='button';toggle.setAttribute('data-toggle74','');toggle.setAttribute('data-notr','');
    toggle.setAttribute('aria-expanded','false');nav.prepend(toggle);
    function close(){toggle.setAttribute('aria-expanded','false')}
    toggle.addEventListener('click',function(){toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))});
    nav.addEventListener('keydown',function(e){if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){close();toggle.focus()}});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))close()});
  }
  var label=spanish?'Menú':'Menu';
  if(toggle.textContent!==label)toggle.textContent=label;
}
  function homeLink() {
    var nav = doc.querySelector("header nav.links"), a = nav && nav.querySelector("a[href='#/'], a[href='#/m1beta']");
    if (a) { a.setAttribute("href", "#/m1beta"); a.textContent = NAVL[es() ? 1 : 0]; }
    var brand = doc.querySelector("header .brand"); if (brand) brand.setAttribute("href", "#/m1beta");
    if (nav && a) {
      mobileMenu74(nav,es());
      var climb=nav.querySelector('[data-climb]');
      if(!climb){climb=doc.createElement('a');climb.setAttribute('data-climb','');climb.setAttribute('data-notr','');nav.appendChild(climb)}
      climb.href=climbHref(false);climb.textContent=es()?'Centro de confianza':'Confidence Center';
      var research=nav.querySelector('[data-research68]');
      if(!research){research=doc.createElement('a');research.setAttribute('data-research68','');research.setAttribute('data-notr','');nav.appendChild(research)}
      research.href=climbHref(false).replace('confidence.html','research.html');research.textContent=es()?'Centro de investigación':'Research Center';
      var tube=nav.querySelector('[data-speechtube]');
      if(!tube){tube=doc.createElement('a');tube.setAttribute('data-speechtube','');tube.setAttribute('data-notr','');nav.appendChild(tube)}
      tube.href=climbHref(false).replace('confidence.html','speechtube.html');tube.textContent='SpeechTube';
      var heritage=nav.querySelector('[data-heritage]');
      if(!heritage){heritage=doc.createElement('a');heritage.setAttribute('data-heritage','');heritage.setAttribute('data-notr','');nav.appendChild(heritage)}
      heritage.href=climbHref(false).replace('confidence.html','heritage.html');heritage.textContent=es()?'Discursos de herencia':'Heritage Speeches';
      nav.style.flexWrap='wrap';
      var td = nav.querySelector("a[data-m1b-today]");
      if (!td) { td = doc.createElement("a"); td.setAttribute("href", "#/today"); td.setAttribute("data-m1b-today", ""); td.setAttribute("data-notr", ""); a.parentNode.insertBefore(td, a.nextSibling); }
      td.textContent = es() ? "El aprendizaje de hoy" : "Today’s Learning";
      var cal = nav.querySelector("a[href='#/calendar']");
      if (!cal) {
        cal = doc.createElement("a");
        cal.setAttribute("href", "#/calendar");
        cal.setAttribute("data-notr", "");
      }
      cal.textContent = es() ? "Calendario" : "Calendar";
      if (td.nextSibling !== cal) nav.insertBefore(cal, td.nextSibling);
      if (location.hash === "#/calendar") cal.setAttribute("aria-current", "page");
      else cal.removeAttribute("aria-current");
      var pr = nav.querySelector(":scope > a[href='#/progress']"), rs = nav.querySelector(":scope > a[href='#/resources']");
      if (pr && cal.nextSibling !== pr) nav.insertBefore(pr, cal.nextSibling);
      var ar=nav.querySelector("[data-arena55]");
      if(!ar){ar=doc.createElement("a");ar.href="#/arena";ar.setAttribute("data-arena55","");ar.setAttribute("data-notr","");nav.appendChild(ar)}
      ar.textContent=es()?"Arena SkillScore":"SkillScore Arena";
      if(location.hash.indexOf("#/arena")===0)ar.setAttribute("aria-current","page");else ar.removeAttribute("aria-current");
      if(pr&&pr.nextSibling!==ar)nav.insertBefore(ar,pr.nextSibling);
      var vault=nav.querySelector("a[href='#/vault']");
      if(!vault){vault=doc.createElement("a");vault.href="#/vault";vault.setAttribute("data-notr","");}
      vault.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle"><rect x="7" y="6" width="15" height="15" rx="3"/><path d="M3 17V5q0-3 3-3h12M11 11h7m-7 4h4"/></svg> '+(es()?'Banco de vocabulario':'Vocabulary Vault');
      if(location.hash==='#/vault')vault.setAttribute('aria-current','page');else vault.removeAttribute('aria-current');
      if(ar.nextSibling!==vault)nav.insertBefore(vault,ar.nextSibling);
      var quotes=nav.querySelector("a[href='#/quotes']");
      if(!quotes){quotes=doc.createElement("a");quotes.href="#/quotes";quotes.setAttribute("data-notr","");}
      quotes.textContent=es()?'Banco de citas':'Quote Vault';
      if(location.hash==='#/quotes')quotes.setAttribute('aria-current','page');else quotes.removeAttribute('aria-current');
      if(vault.nextSibling!==quotes)nav.insertBefore(quotes,vault.nextSibling);
      if(rs&&quotes.nextSibling!==rs)nav.insertBefore(rs,quotes.nextSibling);
      if (pr) pr.textContent = t("progress"); if(rs){rs.setAttribute("data-notr","");rs.textContent=es()?'Recursos':'Resources'}
      if(rs&&rs.nextSibling!==climb)nav.insertBefore(climb,rs.nextSibling);
      if(climb.nextSibling!==research)nav.insertBefore(research,climb.nextSibling);
      if(research.nextSibling!==tube)nav.insertBefore(tube,research.nextSibling);
      if(tube.nextSibling!==heritage)nav.insertBefore(heritage,tube.nextSibling);
      // Checkpoint 2 (Dec 11): Games, last in the header (full width on a phone). Only when js/games.js is present.
      var gm = nav.querySelector("a[data-m1b-games]");
      if (root.SLGames && !gm) { gm = doc.createElement("a"); gm.setAttribute("href", "#/games"); gm.setAttribute("data-m1b-games", ""); gm.setAttribute("data-notr", ""); }
      if (gm) { var last = heritage; if (last.nextSibling !== gm) nav.insertBefore(gm, last.nextSibling); gm.textContent = es() ? "Juegos" : "Games"; markGames(); }
      // Checkpoint 3 (Dec 11): About Speaking Lab, last in the header (wide on a phone). Only when js/about.js is present.
      var ab = nav.querySelector("a[data-m1b-about]");
      if (root.SLAbout && !ab) { ab = doc.createElement("a"); ab.setAttribute("href", "#/about"); ab.setAttribute("data-m1b-about", ""); ab.setAttribute("data-notr", ""); }
      if (ab) { var last = gm || heritage; if (last.nextSibling !== ab) nav.insertBefore(ab, last.nextSibling); ab.textContent = es() ? "Acerca de" : "About"; markAbout(); }
    }
  }
var style59=doc.createElement("style");style59.textContent="#open56 .choices59{display:grid;gap:12px;max-width:740px;margin:18px 0}#open56 .choices59 button.btn{display:flex!important;align-items:center;justify-content:flex-start;gap:14px;width:100%;min-height:58px;margin:0!important;background:#5033b4!important;color:#fff!important;border:2px solid #40228e!important;border-radius:14px;padding:12px 16px;text-align:left;font-size:1.05rem;font-weight:700;line-height:1.4;box-shadow:0 3px 0 #311971}#open56 .choices59 button:before{content:attr(data-open56);text-transform:uppercase;display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:white;color:#382183;font-weight:800}#open56 .choices59 button.btn:hover{background:#341b85!important}#open56 .choices59 button.btn:active{transform:translateY(2px)}#open56 .exit59{border-top:1px solid #89849f;margin-top:22px;padding-top:10px}#open56 .exit59 button.btn{border:2px solid #6145ad!important;color:#40258d!important;background:#f5f2ff!important;min-height:44px}#open56 .exit59 button.btn:hover{background:#e5ddff!important}#open56 .prompt59{font-size:clamp(1.2rem,2.5vw,1.5rem)!important;text-transform:none!important;letter-spacing:normal;line-height:1.32;color:inherit!important;margin:12px 0}#open56 button.btn:focus-visible{outline:3px solid #241455!important;outline-offset:5px!important}[data-theme=dark] #open56 .choices59 button.btn{background:#c6b8ff!important;color:#1a103e!important;border-color:#ded6ff!important}[data-theme=dark] #open56 .choices59 button.btn:hover{background:#e9e3ff!important}[data-theme=dark] #open56 .choices59 button:before{background:#32216d;color:#fff}[data-theme=dark] #open56 .exit59 button.btn{background:#241e39!important;color:#f6f4ff!important;border-color:#baacff!important}[data-theme=dark] #open56 button.btn:focus-visible{outline-color:#ffda69!important}";doc.head.appendChild(style59);
function open56(){
 var host=doc.getElementById("open56");if(!host)return;
 var t=function(a,b){return es()?b:a},names=t(["Warm-Up Round","Public Speaking Basics","Confidence Builder"],["Calentamiento","Hablar en público","Gana confianza"]),desc=t(["Answer five quick questions about speaking and listening.","Try three everyday situations and get feedback.","Try three short speaking exercises on your own."],["Responde cinco preguntas sobre cómo hablar y escuchar.","Practica con tres situaciones cotidianas y recibe comentarios.","Practica a solas con tres ejercicios orales breves."]);
 var sets=[
 t([
 ["How can you help the back row hear you?","Speak a little louder.","Say the words faster.",0,"A stronger voice helps your words reach the back row."],
 ["Where could you pause?","In the middle of a name.","After an important idea.",1,"A pause gives listeners time to think."],
 ["You lose your place. What could you do?","Start the entire talk over.","Glance at your next keyword.",1,"One word can remind you of the next idea."],
 ["How can you show that you’re listening?","Ask about a detail you heard.","Plan your own story as they talk.",0,"A question about a detail shows you followed the speaker."],
 ["What helps you check how a speech sounds?","Read it silently twice.","Practice it out loud.",1,"Speaking aloud helps you notice where you stumble."]],
 [["¿Cómo ayudas a quienes están al fondo a oírte?","Hablar un poco más fuerte.","Decir las palabras más rápido.",0,"Con más volumen, tu voz llega hasta el fondo."],
 ["¿Cuándo conviene hacer una pausa?","En medio de un nombre.","Después de una idea importante.",1,"Una pausa da tiempo para pensar."],
 ["Pierdes el hilo. ¿Qué puedes hacer?","Empezar todo desde el principio.","Mirar la siguiente palabra clave.",1,"Una palabra puede recordarte la siguiente idea."],
 ["¿Cómo demuestras que escuchas?","Preguntar sobre un detalle que oíste.","Pensar en tu historia mientras hablan.",0,"Preguntar por un detalle demuestra que prestaste atención."],
 ["¿Cómo compruebas cómo suena tu discurso?","Leerlo en silencio dos veces.","Ensayarlo en voz alta.",1,"Al hablar en voz alta descubres qué partes te cuestan."]]),
 t([
 ["Your club changed its meeting place. Which announcement is clearer?","Meet in the other room after school.","Meet in Room 12 at 3:15 today.",1,"A time and room number tell people exactly where to go and when."],
 ["A partner says your slideshow is busy. What could you ask?","Which part was hard to follow?","Why don’t you like my work?",0,"Ask for a specific example before you decide what they meant."],
 ["You’re introducing a hobby to beginners. What should come first?","Explain it with a familiar example.","List all the advanced techniques.",0,"Start with something your listeners already understand."]],
 [["Tu club cambió de salón. ¿Qué anuncio es más claro?","Nos vemos en el otro salón después de clase.","Nos vemos hoy en el salón 12 a las 3:15.",1,"La hora y el número del salón indican cuándo y adónde ir."],
 ["Alguien dice que tus diapositivas están recargadas. ¿Qué puedes preguntar?","¿Qué parte fue difícil de seguir?","¿Por qué no te gusta mi trabajo?",0,"Pide un ejemplo antes de suponer qué quiso decir."],
 ["Explicas un pasatiempo a principiantes. ¿Cómo empiezas?","Con un ejemplo que ya conocen.","Con una lista de técnicas avanzadas.",0,"Empieza con algo que tu público ya entienda."]]),
 t([["Start small","Choose something you can see. Say its name and describe one detail."],["Add a reason","Say what you use it for. Try “This helps me ___ because ___.”"],["Put it together","Say both ideas again. Pause between them. Which part felt easier the second time?"]],
 [["Empieza con algo sencillo","Elige un objeto que veas. Di su nombre y describe un detalle."],["Añade una razón","Explica para qué lo usas. Prueba con «Esto me ayuda a ___ porque ___»."],["Une las ideas","Repite ambas ideas con una pausa entre ellas. ¿Qué te resultó más fácil la segunda vez?"]])];
 var m=-1,i=0,chosen=-1,right=0;
 function btn(action,label,primary){return '<button type="button" class="btn'+(primary?' primary':'')+'" style="margin:5px 5px 5px 0;white-space:normal;max-width:100%" data-open56="'+action+'">'+esc(label)+'</button>'}
 function paint(focus){
 var h='<h2 tabindex="-1">'+(m<0?t("Always Open","Siempre disponible"):names[m])+'</h2>';
 if(m<0)h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:14px">'+names.map(function(name,j){return '<div class="sl2-card" style="padding:18px;display:flex;flex-direction:column;border-top:4px solid '+['#8667ed','#19978d','#e29733'][j]+'"><h3 style="margin:0">'+name+'</h3><p style="flex:1">'+desc[j]+'</p>'+btn(j,t("Start","Empezar")+" →",true).replace('data-open56','aria-label="'+t("Start ","Empezar ")+name+'" data-open56')+'</div>'}).join('')+'</div>';
 else{
 var a=sets[m],q=a[i];h+='<div class="sl2-card" style="padding:18px">';
 if(!q)h+='<h3>'+t("Practice complete!","¡Práctica terminada!")+'</h3><p>'+(m===2?t("You practiced describing, explaining and pausing.","Practicaste cómo describir, explicar y hacer pausas."):right+' / '+a.length+t(" correct · Practice only"," correctas · Solo práctica"))+'</p>'+btn(m,t("Try again","Repetir"),true);
 else{
 h+='<b>'+t("Step ","Paso ")+(i+1)+' / '+a.length+'</b><h3 class="prompt59">'+esc(q[0])+'</h3>';
 if(m===2)h+='<p>'+esc(q[1])+'</p><p>'+t("Speak privately. Nothing is recorded.","Practica en privado. No se graba nada.")+'</p>';
 else if(chosen<0)h+='<div class="choices59">'+btn("a",q[1])+btn("b",q[2])+'</div>';
 else h+='<p>'+t("You chose “","Elegiste «")+esc(q[chosen+1])+t("”","»")+'</p><p role="status" tabindex="-1"><b>'+(chosen===q[3]?t("Right. ","Correcto. "):t("Not quite. ","No exactamente. "))+ '</b>'+esc(q[4])+'</p>';
 if(m===2||chosen>=0)h+=btn("next",i===a.length-1?t("Finish","Terminar"):t("Next →","Siguiente →"),true)
 }
 h+='<div class="exit59">'+btn("back",t("← All activities","← Todas las actividades"))+'</div></div>'
 }
 host.innerHTML=h;if(focus)(host.querySelector('[role=status]')||host.querySelector('h2')).focus()
 }
 host.onclick=function(e){var b=e.target.closest('[data-open56]');if(!b)return;var k=b.getAttribute('data-open56');
 if(k==="a"||k==="b"){if(chosen>=0)return;chosen=k==="a"?0:1;if(chosen===sets[m][i][3])right++}
 else{chosen=-1;if(k==="next")i++;else{m=k==="back"?-1:Number(k);i=right=0}}paint(true)};
 paint(false)
}
  root.SL2.addRoute("arena",{
    view:function(){return '<div class="wrap sl2 app-view" id="sl2-main"><h1 class="sl2-h1">'+ (es()?"Arena SkillScore":"SkillScore Arena")+'</h1>'+root.SLBanner.html("arena",{es:es()})+'<div id="open56" data-notr></div><div id="arena55" aria-live="polite">…</div></div>'},
    after:function(){
      open56();var box=doc.getElementById("arena55"),api=root.SLLearn,sk=root.SLSkill,lg=es()?"es":"en",t55=function(a,b){return lg==="es"?b:a};
      if(!box)return;
      if(!api||!sk){box.textContent=t55("Reload to open practice.","Vuelve a cargar la página para practicar.");return}
      Promise.resolve(api.ready).then(function(){return api.moduleProgress(1,"hs")}).then(function(m){
        if(!box.isConnected)return;
        var h='<h2>'+t55("Module 1","Módulo 1")+'</h2>',count=0,choices={};
        m.lessons.forEach(function(x,i){
          if(!x.complete)return;
          var locker=x.lesson==="u1-symbols-and-meaning",bank=sk.bankNow(x.lesson);
          if(!locker&&!bank)return;
          count++;choices[x.lesson]=x.L;
          h+='<div class="sl2-card" style="padding:18px;margin-bottom:12px"><h3>1.'+(i+1)+' · '+esc(locker?t55("My virtual locker","Mi casillero virtual"):x.L.title[lg])+'</h3>';
          if(locker)h+='<button type="button" class="btn primary" data-a55="quick">'+t55("Five-question practice","Práctica de cinco preguntas")+'</button> ';
          if(bank)h+='<button type="button" class="btn" data-a55="'+esc(x.lesson)+'">'+t55("SkillScore challenge","Desafío SkillScore")+'</button>';
          h+='</div>'
        });
        if(!count)h+='<p>'+t55("Use the activities above anytime. Lesson challenges appear here as you finish each eligible lesson.","Las actividades de arriba siempre están disponibles. Aquí aparecerán los desafíos de las lecciones que termines.")+'</p>';
        box.innerHTML=h+'<p><a href="#/m1beta">'+t55("My Modules","Mis módulos")+'</a></p>';
        box.onclick=function(e){
          var a=e.target.closest("[data-a55]");if(!a)return;
          var id=a.getAttribute("data-a55"),L=choices[id],quick=id==="quick";
          if(!quick&&!L)return;
          box.innerHTML='<p><button class="btn" id="return55">← '+t55("All challenges","Todos los desafíos")+'</button></p>'+(quick?'<iframe title="1.3" id="locker55" style="border:0;width:100%;height:780px" src="locker55.html?practice=1&amp;lang='+lg+'"></iframe>':sk.ui.end(L,{arena55:true,lang:lg,path:"hs",teacher:false,kind:"initial",cards:L.cards.map(function(c){return c.id}),headings:L.cards.map(function(c){return (c.heading||{})[lg]||c.id})}));
          doc.getElementById("return55").onclick=function(){root.SL2.refresh()};
          if(!quick)sk.ui.after();
          doc.getElementById("return55").focus()
        }
      }).catch(function(){box.textContent=t55("Practice could not load. Reload to try again.","No se pudo cargar la práctica. Vuelve a cargar la página.")})
    }
  });
  root.SL2.addRoute("m1beta", {
    view: function () {
      var e = es() ? 1 : 0;
      var X = root.SL2, mt = function (n) { var u = X && X.unitById ? X.unitById(n) : null; return u ? (e && u.titleEs ? u.titleEs : (X.trText ? X.trText(u.title) : u.title)) : ""; };
      var mod = function (n) { return (e ? "Módulo " : "Module ") + n; };
      var active = X.currentUnitId ? X.currentUnitId() : null;
      var resume;
      try { resume = root.localStorage.getItem("speakup-resume-preview"); } catch(ignore) {}
      if (!resume && root.SLLearn && root.SLLearn.manifest) {
        var lastDate = "";
        (root.SLLearn.manifest.placements || []).forEach(function(p){
          var saved = root.SLLearn.placementRecord(p.lesson + "@" + p.key);
          if (saved && saved.card && saved.viewed && !saved.finished && saved.viewed >= lastDate) { lastDate=saved.viewed; resume=p.lesson; }
        });
      }
      if (!LESSONS.some(function(l){return l.id === resume && modOpen(l.mod);})) resume = "";
      var featured = active && modOpen(active) ? active : (modOpen(LASTU) ? LASTU : 1);
      return '<section class="m1b-home ds-home" data-notr aria-labelledby="m1b-h"><h1 id="m1b-h">' + esc(NAVL[e]) + '</h1><section class="ds-home-hero"><div class="ds-hero-copy"><h2>' + esc(e ? "Cada voz importa." : "Every voice matters.") + '</h2><p>' + esc(e ? "Gana confianza. Encuentra tu voz. Comunícate con propósito." : "Build confidence. Find your voice. Communicate with purpose.") + '</p><div class="ds-hero-actions"><a class="btn primary" href="' + (resume ? "#/concept/"+encodeURIComponent(resume) : "#/today") + '" data-m1b-start>' + esc(resume ? (e ? "Continúa donde te quedaste" : "Continue where you left off") : e ? "Empezar el aprendizaje de hoy" : "Start Today’s Learning") + ' →</a>' + ' <a class="btn" href="'+esc(speechesHref())+'">'+(e?'Mis discursos':'My Speeches')+'</a>' + (root.SLGames ? ' <a class="btn" href="#/games" data-m1b-games-home>' + esc(e ? "Juegos" : "Games") + " →</a>" : "") + '</div></div><img class="ds-home-art" src="media/home-polish/hero-1600.webp" srcset="media/home-polish/hero-960.webp 960w, media/home-polish/hero-1600.webp 1600w" sizes="(max-width:700px) 100vw, 68vw" alt="" decoding="async"></section>' +
        '<ol class="m1b-mods">' +
        [1, 2, 3, 4, 5, 6].map(function (n) {
          var L = LESSONS.filter(function (l) { return l.mod === n; }), dr = L.some(function (l) { return l.draft; });
          if (!L.length) return '<li class="m1b-mod is-off" data-m1b-mod="' + n + '"><p class="m1b-modh"><span class="m1b-modn">' + esc(mod(n)) + '</span> <span data-notr>' + esc(mt(n)) + '</span></p><p class="m1b-not">' + esc(NOTIN[e]) + "</p></li>";
          return '<li class="m1b-mod is-open' + (n === featured ? " ds-featured" : "") + '" data-m1b-mod="' + n + '"><h2 class="m1b-modh" id="m1b-m' + n + '-h"><span class="m1b-modn">' + esc(mod(n)) + '</span> <span data-notr>' + esc(mt(n)) + '</span> <span class="m1b-tag' + (dr ? " m1b-drafttag" : "") + '">' + esc(dr ? DRAFT[e] : OPEN1[e]) + '</span></h2><details class="ds-module-lessons"' + (n === 1 || n === featured ? ' open' : '') + '><summary>' + esc((e ? "Lecciones del módulo" : "Module lessons") + (e ? " · Próximas lecciones" : " · Upcoming lessons")) + '</summary><ul class="m1b-list" aria-labelledby="m1b-m' + n + '-h">' +
            (n===6 ? bitzerIntro(e) : '') + L.map(function (l, j) { if(n===1 && l.id==='u1-keyword-rehearsal') l=Object.assign({},l,{title:{en:'Keyword Rehearsal',es:'Ensayo con palabras clave'}}); if(n===2 && (l.id==="u2-topic-and-purpose" || l.id==="u2-credible-sources")) l=Object.assign({},l,{title:l.id==="u2-topic-and-purpose"?{en:"Discover Your Person",es:"Descubre a tu protagonista"}:{en:"Build Your Speech Plan",es:"Planifica tu discurso"}}); return (n===1 && l.id==='u1-speech-anxiety'?'<li class="m1-practice"><a href="'+esc(comicsHref())+'"><svg width="28" height="26" viewBox="0 0 28 26" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 3h24v16H13l-6 5v-5H2zM7 9h14M7 14h9"/></svg>'+(e?'Cómics de comunicación · 15–20 min':'Communication Comics · 15–20 min')+'</a></li>':'') + (l.id==='u1-symbols-and-meaning'?'<li class="m1-practice"><a href="'+esc(climbHref(true))+'"><svg width="28" height="26" viewBox="0 0 28 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 22 13 4l6 10 3-4 5 12Z M9 11l4 2 3-3"/></svg>'+(e?'Antes de 1.3 · Hablar con nervios':'Before 1.3 · Speaking when you feel nervous')+'</a></li>':'') + (n !== 1 && n === featured && j === 3 ? '<li class="ds-more"><details><summary title="' + esc(e ? "Más lecciones" : "More lessons") + '">' + esc(e ? "Mostrar "+(L.length-3)+" lecciones más" : "Show "+(L.length-3)+" more lessons") + '</summary><ul class="m1b-list">' : "") + '<li><a href="#/concept/' + encodeURIComponent(l.id) + '" lang="' + (e ? "es" : "en") + '">' + (earned44(l.id)?"🏅 ":"")+(n===1?'<span class="m1-num">1.'+(j+1)+'</span><span><span class="sr"> · </span>'+esc((l.title && (e ? l.title.es : l.title.en)) || l.id)+'</span><span class="m1-arrow" aria-hidden="true">›</span>':esc(n+"."+(j+(n===6?3:1))+" · ")+esc((l.title && (e ? l.title.es : l.title.en)) || l.id)) + "</a></li>"; }).join("") + (n !== 1 && n === featured && L.length > 3 ? "</ul></details></li>" : "") +
            (SCOPE && SCOPE.scoreTools && SCOPE.scoreTools.reviews.indexOf(n) >= 0 ? '<li class="m1b-revlink"><a href="#/review/u' + n + '" data-m1b-review="' + n + '">' + esc((n === 1 ? REV1 : REVN)[e]) + " →</a>" + (n === 1 ? "" : " <span class=\"m1b-tag m1b-drafttag\">" + esc(DRAFT[e]) + "</span>") + "</li>" : "") + '</ul></details>' + (n===6 ? '<a class="ag-guide" href="'+esc(climbHref(false).replace("confidence.html","media-detective.html"))+'">'+(e?'Detective de medios · 6 casos junto a Ad Detective':'Media Detective · 6 cases alongside Ad Detective')+' →</a>' : '') + '<a class="ag-guide" href="#/unit/' + n + '/guide">' + esc((e ? "Guía del módulo" : "Module guide") + " · " + (root.SLLearn && root.SLLearn.projectLabels ? root.SLLearn.projectLabels().link : (e ? "Requisitos y rúbrica" : "Requirements and rubric"))) + ' →</a></li>';
        }).join("") +
        "</ol></section>";
    },
    after: function () { homeLink(); var h = doc.getElementById("m1b-h"); if (h) { h.setAttribute("tabindex", "-1"); } }
  });

  /* ---------- Phase 1: Resources (approved Module 1 resources only) ---------- */
  function theoryEntries() {
    var T = root.SLTheory && root.SLTheory.data ? root.SLTheory.data() : null;
    return T && Array.isArray(T.entries) ? T.entries.filter(function (x) { return x && x.status === "approved" && x.primaryModule === 1 && x.pathway !== "college"; }) : null;
  }
  root.SL2.addRoute("resources", {   // replaces the full Resources page on this build only (js/app.js keeps it for the student site)
    view: function (r) {
      var e = es() ? 1 : 0, list = theoryEntries(), sub = r && r.args && r.args[0];
      if (!sub && root.SLResV2 && root.SLResV2.on()) return root.SLResV2.view();   // Dec 16: Resources V2 (private switch); the full list stays at #/resources/library
      var libSec = sub === "library" ? (r.args[1] || "") : "";
      if (sub === "rubrics" || sub === "voices")   // Dec 14: the official site's own section, hosted unchanged (no copy)
        return '<div class="wrap sl2 app-view app-reshost m1b-res" id="sl2-main"><nav class="sl2-back app-crumbs" data-notr><a href="#/resources">← ' + esc(t("resources")) + "</a></nav>" +
          '<div id="m1b-slot-res" class="app-slot" data-m1b-host="' + (sub === "rubrics" ? "rubrics" : "speeches") + '"></div><p class="sl2-back sl2-noprint" data-notr><a href="#/resources">← ' + esc(t("resources")) + "</a></p></div>";
      return '<div class="wrap sl2 app-view app-res m1b-res" id="sl2-main" data-notr' + (libSec ? ' data-m1b-libsec="' + esc(libSec) + '"' : "") + ">" + (sub === "library" ? '<nav class="sl2-back app-crumbs" data-notr><a href="#/resources">← ' + esc(t("resources")) + "</a></nav>" : "") + '<h1 class="sl2-h1">' + esc(t("resources")) + '</h1><p class="sl2-lead">' + esc(t("resLead")) + "</p>" +
        resTop(e) +
        '<section aria-labelledby="m1b-th-h"><h2 class="sl2-h2" id="m1b-th-h">' + esc(t("theory")) + "</h2>" + (root.SLTheory && root.SLTheory.rhetoricDoor ? root.SLTheory.rhetoricDoor() : "") +
        (list ? root.SLTheory.tiles(list, "h3")
          : '<p class="sl2-small">' + esc(t("resNone")) + "</p>") + "</section>" + resRest(e) + "</div>";
    },
    after: function () {
      var ls = doc.querySelector("[data-m1b-libsec]"); if (ls) { var hh = doc.getElementById("m1b-" + ls.getAttribute("data-m1b-libsec") + "-h"); if (hh) { hh.setAttribute("tabindex", "-1"); setTimeout(function () { hh.scrollIntoView({ block: "start" }); hh.focus({ preventScroll: true }); }, 60); } }   // after the router's own focus on the page heading
      var slot = doc.getElementById("m1b-slot-res"); if (!slot || !root.SL2.host) return;
      var id = slot.getAttribute("data-m1b-host"); if (!slot.querySelector("#" + id)) root.SL2.host(id, slot);   // the section is already drawn by the official page
    }
  });

  function ext(href, label, e, en) {   // an outside link: new tab, said in words for screen readers
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener"' + (en && e ? ' lang="en"' : "") + ">" + esc(label) + ' <span aria-hidden="true">↗</span><span class="sr">' + esc(RTX.newTab[e]) + "</span></a>";
  }
  function sec(id, title, inner, lead) { return '<section class="m1b-rsec" aria-labelledby="m1b-' + id + '-h"><h2 class="sl2-h2" id="m1b-' + id + '-h">' + esc(title) + "</h2>" + (lead ? '<p class="sl2-small">' + esc(lead) + "</p>" : "") + inner + "</section>"; }
  function card(a, d, attr) { return "<li" + (attr || "") + ">" + a + (d ? '<span class="m1b-rd">' + esc(d) + "</span>" : "") + "</li>"; }
  function vidList(L, e, attr) { return '<ul class="m1b-rl">' + L.map(function (v) { return card(ext(v[1], v[0], e, true), v[2][e], attr); }).join("") + "</ul>"; }
  function resTop(e) {
    var colOn = (function () { try { return typeof level !== "undefined" && level === "col" && typeof colUnlocked === "function" && colUnlocked(); } catch (er) { return false; } })();   // college text only on an unlocked college pathway (the preview keeps college closed)
    return sec("tb", RTX.textbook[e], '<p class="m1b-rd m1b-primary">' + esc(e ? "Speaking Lab es tu instrucción principal. Estos libros son lecturas de referencia; ninguno es una tarea nueva." : "Speaking Lab is your main instruction. These books are reference reading; none of them is a new assignment.") + '</p><ul class="m1b-rl">' + RX.textbook.filter(function (x) { return !x.col || colOn; }).map(function (x) { return card(ext(x.href, x.t[e], e, x.en) + (x.tag ? ' <span class="m1b-supp">' + esc(x.tag[e]) + "</span>" : ""), x.d[e], x.supp ? ' data-m1b-res="supplemental"' : x.col ? ' data-m1b-res="college"' : ' data-m1b-res="textbook"'); }).join("") + "</ul>" +
      '<p class="m1b-rd m1b-attr" data-m1b-attr>' + esc(e ? "Atribución: Exploring Public Speaking, de Kris Barton y Barbara G. Tucker (4.ª ed.; edición 4.2 de Barbara Tucker y colegas, Dalton State College), Sistema Universitario de Georgia, GALILEO Open Learning Materials, licencia CC BY-NC-SA 4.0. Principles of Public Speaking, Lumen Learning: cada página indica sus propias licencias y atribuciones." : "Attribution: Exploring Public Speaking by Kris Barton and Barbara G. Tucker (4th ed.; Edition 4.2 by Barbara Tucker and colleagues, Dalton State College), University System of Georgia, GALILEO Open Learning Materials, licensed CC BY-NC-SA 4.0. Principles of Public Speaking, Lumen Learning: each page lists its own licenses and attributions.") + "</p>") +
      sec("cg", RTX.guide[e], '<ul class="m1b-rl"><li><a href="?essentials=1#/concept/u1-classroom-orientation">' + (e?'Preparación para la clase':'Classroom readiness') + '</a></li><li><a href="#/concept/u1-classroom-orientation/guide" data-m1b-guide>' + esc(RTX.guide[e]) + ' →</a><span class="m1b-rd">' + esc(RTX.guideD[e]) + "</span></li></ul>");
  }
  function resRest(e) {
    var X = root.SL2, title = function (n) { var u = X && X.unitById ? X.unitById(n) : null; return u ? (e && u.titleEs ? u.titleEs : (X.trText ? X.trText(u.title) : u.title)) : ""; };
    return sec("vid", RTX.videos[e], vidList(RX.videos, e, ' data-m1b-res="video1"'), RTX.videosLead[e]) +
      sec("ci", RTX.cite[e], '<ul class="m1b-rl">' + RX.cite.map(function (x) { return card(ext(x.href, x.t[e], e), x.d[e], ' data-m1b-res="cite"'); }).join("") + "</ul>" +
        '<div class="m1b-howcite"><h3 class="sl2-h3">' + esc(RTX.howCite[e]) + "</h3><p><b>" + esc(RTX.inWriting[e]) + "</b> (Tucker et al., 2019)</p><p><b>" + esc(RTX.outLoud[e]) + "</b> " + esc(RTX.according[e]) + '<i lang="en">Exploring Public Speaking</i>' + esc(RTX.byTucker[e]) + "</p></div>") +
      // Dec 12 (Mr. Bennett): students use Gale routinely on school computers; labeled as school access, never as public access.
      // Dec 14 (next preview): the Module 3 Heritage Month Research Hub (its person lists, sources and Gale), restored.
      // Dec 14 (Checkpoint A): speech assignment guides (each module's guide), the official rubrics and the full Voices of Change.
      sec("sa", RTX.saH[e], '<ul class="m1b-rl">' + [1, 2, 3, 4, 5, 6].filter(modOpen).map(function (n) { return '<li data-m1b-res="guide' + n + '"><a href="#/unit/' + n + '/guide">' + esc(RTX.module[e] + n + (title(n) ? ": " + title(n) : "")) + ' →</a><span class="m1b-rd">' + esc(RTX.saD[e]) + (n > 1 ? " " + esc(RTX.draftNote[e]) : "") + "</span></li>"; }).join("") +
        '<li data-m1b-res="rubrics"><a href="#/resources/rubrics">' + esc(RTX.rubH[e]) + ' →</a><span class="m1b-rd">' + esc(RTX.rubD[e]) + '</span></li><li data-m1b-res="voices"><a href="#/resources/voices">' + esc(RTX.vocAll[e]) + ' →</a><span class="m1b-rd">' + esc(RTX.vocAllD[e]) + "</span></li></ul>") +
      sec("hh", RTX.hubH[e], '<ul class="m1b-rl"><li data-m1b-res="hub"><a href="#/research-hub" data-m1b-hub>' + esc(RTX.hub[e]) + ' →</a><span class="m1b-rd">' + esc(RTX.hubD[e]) + '</span></li><li data-m1b-res="hub-black"><a href="#/research-hub/black" data-m1b-hub-black>' + esc(RTX.hubBlack[e]) + ' →</a><span class="m1b-rd">' + esc(RTX.hubBlackD[e]) + "</span></li></ul>") +
      sec("gl", RTX.schoolH[e], '<ul class="m1b-rl"><li data-m1b-res="gale">' + ext("https://go.gale.com/ps/start.do?p=OVIC&u=kans93560", RTX.gale[e], e, true) + ' <span class="m1b-tag">' + esc(RTX.galeTag[e]) + '</span><span class="m1b-rd">' + esc(RTX.galeD[e]) + '</span><span class="m1b-rd"><b>' + esc(RTX.galeNote[e]) + "</b></span></li></ul>") +
      sec("rs", RTX.research[e], '<ul class="m1b-rl">' + RX.research.map(function (x) { return card(ext(x[0], x[1], e, true), x[2][e], ' data-m1b-res="research"'); }).join("") +
        "<li><b>" + esc(RTX.library[e]) + '</b><span class="m1b-rd">' + esc(RTX.libraryD[e]) + "</span></li></ul>", RTX.researchNote[e]) +
      sec("rf", RTX.refs[e], '<div class="m1b-refs" lang="en">' + RX.refs.map(function (r) { return '<p data-m1b-res="ref">' + esc(r[0]) + "<i>" + esc(r[1]) + "</i>" + esc(r[2]) + ext(r[3], r[3], 0) + "</p>"; }).join("") + "</div>", RTX.refsLead[e]) +
      sec("vc", RTX.voc[e], [1, 2, 3, 4, 5, 6].map(function (n) {
        var L = RX.voc.filter(function (v) { return v[1] === n; }); if (!L.length) return "";
        return '<h3 class="sl2-h3">' + esc(RTX.module[e] + n + (title(n) ? ": " + title(n) : "")) + '</h3><ul class="m1b-rl">' + L.map(function (v) {
          return '<li data-m1b-res="voc" data-voc="' + esc(v[0]) + '"><b>' + esc(v[2][e]) + '</b><span class="m1b-rd">' + esc(v[3] + " · " + v[4]) + "</span>" +
            (v[5] ? '<span>' + esc(RTX.watch[e]) + ": " + ext(v[5][2], v[5][e], e, v[5][0] === v[5][1]) + "</span>" : "") + (v[6] ? '<span class="m1b-rd">' + esc(v[6][e]) + "</span>" : "") +
            (v[7] ? '<span>' + esc(RTX.read[e]) + ": " + ext(v[7][2], v[7][e], e, v[7][0] === v[7][1]) + "</span>" : "") + "</li>";
        }).join("") + "</ul>";
      }).join(""), RTX.vocLead[e]) +
      sec("lt", RTX.later[e], RX.later.map(function (g) { return '<h3 class="sl2-h3">' + esc(RTX.module[e] + g[0] + (title(g[0]) ? ": " + title(g[0]) : "")) + "</h3>" + vidList(g[1], e, ' data-m1b-res="later"'); }).join(""), RTX.laterNote[e]);
  }

  /* ---------- Dec 10 (22:34): Today's Learning only on the cleared Module 1 class days ----------
     The beta's cleared class days are w01d1–w02d5 (beta.3). On any other date (before the term starts, after Module 1, a
     later module) the site's Today view would show another module's day, with draft text omitted. Instead: a short note and
     a button that opens the first Module 1 class for the student's periods as today (the preview's ?date=). Uses the site's
     own lesson model and schedule; nothing is stored. */
  var CLEARED = /^w0(1|2)d[1-5]$/;
  function inScope() {
    var X = root.SL2, g = X.group && X.group(); if (!g) return true;   // the class-period question comes first
    var m = null; try { m = X.lessonModel(X.today(), g); } catch (e) {}
    // Dec 14 (next preview): Today's Learning and the journals are restored for every module in this review.
    return !!(m && modOpen(m.unit) && (m.keys || []).length);
  }
  /** The first Module 1 class for the student's periods: the first class meeting of the semester whose course starts on
      the calendar's spring start (data/calendar-2026-27.json), from the site's own schedule (js/schedule.js). The site's
      lesson model only sees the current semester, so before January it can't look ahead. */
  function firstClass() {
    var X = root.SL2, g = X.group && X.group(), D = root.SL_DATA || {}, C = D.calendar || {}, S = root.SLSchedule, start = C.semesterStart && C.semesterStart.spring;
    if (!S || !S.meetings || !start || !g) return null;
    try {
      var ms = S.meetings({ start: start, group: g, cal: C, units: D.units.units, journals: D.journals.journals, overrides: D.overrides });
      var m = ms.filter(function (x) { return x.date >= start && x.unit === 1; })[0];
      return m ? m.date : null;
    } catch (e) { return null; }
  }
  function fixToday() {
    var r = root.SL2.route && root.SL2.route(); if (!r || r.name !== "today") return;
    // Guided Learning owns its agenda hero. Full Lesson opens above the checklist.
    if (inScope()) {
      var title = doc.querySelector("#sl2 .app-today h1");
      if (!title || title.closest(".cm-shell") || doc.querySelector("#sl2 .cm-shell, #sl2 .ds-agenda-hero")) return;
      var old = title.parentNode.querySelector(".pb-today");
      var language = es() ? "es" : "en";
      if (old && old.lang === language) return;
      if (old) old.remove();
      title.insertAdjacentHTML("afterend", root.SLBanner.html("today", { es: es(), support: es() ? "Este es el plan de hoy." : "Here's the plan for today." }));
      title.nextElementSibling.lang = language;
      return;
    }
    var host2 = doc.getElementById("sl2"); if (!host2 || doc.getElementById("m1b-tl")) return;
    var f = firstClass(), when = f && root.SL2.fmtLong ? root.SL2.fmtLong(f) : f;
    host2.innerHTML = '<section class="m1b-note" id="sl2-main" aria-labelledby="m1b-tl"><h1 id="m1b-tl" tabindex="-1">' + esc(t("tlH")) + "</h1>" + root.SLBanner.html("today", { es: es() }) + "<p>" + esc(t("tlNote")) + "</p>" +
      // The preview shows that class day as today (?date=, the preview's own "View date"; the bar says which day it shows).
      (f ? '<p><a class="btn primary" href="' + esc(location.pathname) + "?date=" + f + '#/today" data-m1b-first>' + esc(t("tlFirst")) + " (" + esc(when) + ") →</a></p>" : "") +
      '<p><a href="#/m1beta">' + esc(t("tlOr")) + "</a></p></section>";
  }

  /* ---------- Phase 1: My Progress — "Recently completed" and no links to omitted surfaces ---------- */
  function justId() { var m = /^#\/progress\/lesson\/([a-z0-9-]+)/.exec(location.hash || ""); return m ? m[1] : null; }
  function finishedList() {
    var api = root.SLLearn; if (!api || !api.manifest || !api.placementRecord) return null;
    var order = LESSONS.map(function (l) { return l.id; }), out = {};
    (api.manifest.placements || []).forEach(function (p) {
      if (order.indexOf(p.lesson) < 0) return;
      var r = api.placementRecord(p.lesson + "@" + p.key); if (!r || !r.finished) return;
      if (!out[p.lesson] || r.finished > out[p.lesson]) out[p.lesson] = r.finished;
    });
    var j = justId();
    Object.keys(research60).forEach(function(id){delete out[id]});delete out["u2-topic-and-purpose"];delete out["u2-credible-sources"];
    return Object.keys(out).map(function (id) { return { id: id, on: out[id], k: order.indexOf(id) }; }).sort(function (a, b) {
      if (a.id === j) return -1; if (b.id === j) return 1;
      return a.on < b.on ? 1 : a.on > b.on ? -1 : b.k - a.k;   // newest first; the same day: later in class order first
    });
  }
  function recentHtml() {
    var L = finishedList(), X = root.SL2, e = es() ? 1 : 0, j = justId();
    var title = function (id) { var l = LESSONS.filter(function (x) { return x.id === id; })[0]; return (l && l.title && (e ? l.title.es : l.title.en)) || id; };
    var when = function (iso) { try { return X.fmtLong ? X.fmtLong(iso) : iso; } catch (er) { return iso; } };
    return '<h2 class="sl2-h2" id="m1b-recent-h">' + esc(t("recent")) + "</h2>" + (L === null ? "" : !L.length ? (earned44("u2-topic-and-purpose")||earned44("u2-credible-sources") ? '<p>'+ (e?"Tus insignias del proyecto están arriba.":"Find your project badges above.")+'</p>' : '<p class="sl2-small">' + esc(t("none")) + "</p>") :
      '<ul>' + L.map(function (x) {
        return '<li data-m1b-done="' + esc(x.id) + '"><span class="m1b-lt" lang="' + (e ? "es" : "en") + '">' + esc(title(x.id)) + (x.id === j ? ' <span class="m1b-tag">' + esc(t("just")) + "</span>" : "") + "</span>" +
          '<span class="sl2-small">' + (modOf(x.id)>1?(e?"🏅 Insignia obtenida · ":"🏅 Badge earned · "):"")+esc(t("finished")) + " · " + esc(when(x.on)) + "</span>" +
          '<a href="#/concept/' + encodeURIComponent(x.id) + '/challenge">' + esc(t("back")) + '<span class="sr"> ' + esc(title(x.id)) + "</span></a></li>";
      }).join("") + "</ul>");
  }
  /* Dec 11, 2026 (Mr. Bennett, relayed by Scout): the header's Preferences link showed the page for a moment, then the route
     guard sent it to the beta home (#/preferences wasn't in allowed()). Now it opens, with the student settings only: course
     pathway (High School, or with language supports), class period, language and language support, Light/Dark, sound and
     motion, Duke, the student's own learning supports, and progress backup. Removed from the page (not just hidden): the
     Teacher access card (teacher tools, Learning Support Manager) and the College pathway option, whose choice starts the
     instructor-authorization flow; this beta carries no college content. No new wording. */
  function markGames() {   // the site's header marks its own routes; Games is the beta's, so mark it here
    var gm = doc.querySelector("header nav.links a[data-m1b-games]"); if (!gm) return;
    if (/^#\/games(\/|$)/.test(location.hash)) gm.setAttribute("aria-current", "page"); else gm.removeAttribute("aria-current");
  }
  function markAbout() {   // the site's header marks its own routes; About is the beta's, so mark it here
    var ab = doc.querySelector("header nav.links a[data-m1b-about]"); if (!ab) return;
    if (/^#\/about$/.test(location.hash)) ab.setAttribute("aria-current", "page"); else ab.removeAttribute("aria-current");
  }
  function fixPrefs() {
    var main = doc.querySelector("#sl2 .app-prefs"); if (!main) return;
    var tc = main.querySelector("section[aria-labelledby='pf-teach']"); if (tc) tc.parentNode.removeChild(tc);
    var col = main.querySelector("input[data-app-path][value='col']"), lab = col && col.closest("label");
    if (lab) { var fs = lab.closest("fieldset"), note = fs && fs.nextElementSibling; lab.parentNode.removeChild(lab);
      if (note && note.tagName === "P" && !note.querySelector("input,button,a")) note.parentNode.removeChild(note); }   // the college-credit note under it
  }
  /* Dec 11: each Theory Library entry starts with a "Theory Library" link to #/theory, the course-wide library this beta
     doesn't carry, so it landed on the beta home. On the beta it opens Resources, whose list is the Module 1 Theory Library.
     Same words; only the destination changes. */
  function fixTheory() {
    Array.prototype.forEach.call(doc.querySelectorAll("#sl2 a[href='#/theory']"), function (a) { a.setAttribute("href", "#/resources"); a.setAttribute("data-m1b-lib", ""); });
  }
  function earned44(id){if((id==='u2-audience-analysis'||id==='u2-apa-references'||id==='u2-oral-citations')&&root.SL79?.earned(id))return true;if((id==='u1-transactional-communication'||id==='u1-communication-barriers')&&root.SL79?.earned(id))return true;
    if(voiceTitles[id])try{return JSON.parse(root.localStorage.getItem('voice-v2:'+id)||'{}').done===true}catch(e){return false}
    if(research60[id]){
      if(research60[id].num==="2.6")try{if(JSON.parse(localStorage.getItem("slpreview:google26:v4")||"{}").earned)return true}catch(ignore){}
      try{var r60=JSON.parse(localStorage.getItem("sl:"+research60[id].num+":split:v1")||sessionStorage.getItem("slpreview:sl:"+research60[id].num+":split:v1")||"null");
        return !!(r60 && r60.finished && r60.answers && r60.answers[3]!=null && r60.answers[4]!=null && r60.notes && String(r60.notes.reflection||"").trim());
      }catch(e){return false;}
    }
    var number=id==="u2-topic-and-purpose"?"2.3":id==="u2-credible-sources"?"2.4":null;
    if(!number)return false;
    for(var i=0;i<2;i++)try{
      var r=JSON.parse(root[i?"sessionStorage":"localStorage"].getItem((i?"slpreview:":"")+"sl30:"+number));
      if(!r)continue;
      var q=JSON.parse(r.memory||"{}").l;
      q=q&&q[number==="2.3"?id:"u2-plan"];
      return !!(r.num===number && r.complete===true && q && q.qc1 && q.qc2);
    }catch(ignore){}
    return false;
  }
  function fixProgress() {
    var main = doc.querySelector("#sl2 .app-ach"); if (!main) return;
    var box = doc.getElementById("m1b-recent"), lg = es() ? "es" : "en", key = lg + "|" + (location.hash || "");
    if (!box) {
      box = doc.createElement("section"); box.id = "m1b-recent"; box.className = "m1b-recent"; box.setAttribute("aria-labelledby", "m1b-recent-h");
      var after = main.querySelector(".sl2-meta") || main.querySelector("h1"); if (after && after.nextSibling) main.insertBefore(box, after.nextSibling); else main.insertBefore(box, main.firstChild);
    }
    if (box.getAttribute("data-k") !== key || !box.innerHTML) { box.innerHTML = recentHtml(); box.setAttribute("data-k", key); }
    if (root.SLLearn && root.SLLearn.ready && !box.getAttribute("data-filled")) root.SLLearn.ready.then(function () { box.setAttribute("data-filled", "1"); box.innerHTML = recentHtml(); });
    // Links to surfaces this beta omits stay readable as text instead of sending the student to the beta home.
    Array.prototype.forEach.call(main.querySelectorAll("a[href^='#']"), function (a) {
      if (allowed(a.getAttribute("href"))) return;
      if (/\bbtn\b/.test(a.className)) { a.hidden = true; a.style.setProperty("display", "none", "important"); a.setAttribute("data-m1b-off", ""); return; }
      var s = doc.createElement("span"); s.className = "m1b-off"; s.setAttribute("data-m1b-off", ""); s.innerHTML = a.innerHTML; a.parentNode.replaceChild(s, a);
    });
    /* Dec 14 (next preview, DRAFT wording pending Mr. Bennett's approval): the page's lead said "Retry any check as often as
       you like; your best score counts", which contradicts the approved Quick Check rule (the first try is recorded). The
       lead now says what this page shows; the long "Different things, kept apart" list is folded under a short summary; a
       scope note says that only Module 1 is tracked while Modules 2–6 are review drafts; on phones the journey table reads
       as one card per lesson. Display only: nothing is computed, stored or scored differently. */
    var e2 = es() ? 1 : 0, lead = main.querySelector(":scope > .sl2-lead");
    if (lead && lead.getAttribute("data-m1b-lead") !== String(e2)) { lead.textContent = PTX.lead[e2]; lead.setAttribute("data-m1b-lead", String(e2)); }
    if (!box.querySelector("[data-m1b-scope]")) { var sc = doc.createElement("p"); sc.className = "sl2-small"; sc.setAttribute("data-m1b-scope", ""); sc.textContent = PTX.scope[e2]; box.appendChild(sc); }
    var jr = doc.getElementById("sk-journey"), jp = jr && Array.prototype.filter.call(jr.querySelectorAll(":scope > p.sl2-small"), function (p) { return /kept apart|por separado/.test(p.textContent); })[0];   // Dec 17: a Quick Check line now comes first
    if (jp && !jr.querySelector("[data-m1b-kept]") && /kept apart|por separado/.test(jp.textContent)) {
      var dd = doc.createElement("details"); dd.className = "m1b-kept"; dd.setAttribute("data-m1b-kept", "");
      dd.innerHTML = "<summary>" + esc(PTX.kept[e2]) + "</summary>"; jp.parentNode.insertBefore(dd, jp); dd.appendChild(jp);
    }
    Array.prototype.forEach.call(main.querySelectorAll("#sk-journey table"), function (tb) {
      var hd = Array.prototype.map.call(tb.querySelectorAll("thead th"), function (x) { return x.textContent.trim(); });
      Array.prototype.forEach.call(tb.querySelectorAll("tbody tr"), function (r) { Array.prototype.forEach.call(r.children, function (c, i) { if (hd[i] && c.getAttribute("data-label") !== hd[i]) c.setAttribute("data-label", hd[i]); }); });
      tb.classList.add("m1b-stack");
    });
  }
  /** Dec 13: a review-draft lesson says so under its title (Modules 2–6 on this preview only). */
  function markDraft() {
    var ur = doc.getElementById("ur-root");
    if (ur && !/^#\/review\/u1(?:$|[/?])/.test(root.location.hash) && SCOPE && SCOPE.scoreTools && !ur.querySelector("[data-m1b-draft]") && ur.querySelector("h1, h2")) {
      var q = doc.createElement("p"); q.className = "m1b-draftnote"; q.setAttribute("role", "note"); q.setAttribute("data-m1b-draft", ""); q.textContent = DNOTE2[es() ? 1 : 0];
      var hh = ur.querySelector("h1, h2"); hh.parentNode.insertBefore(q, hh.nextSibling);
    }
    var box = doc.querySelector("#lr-root [data-lr-lesson]"); if (!box || box.querySelector("[data-m1b-draft]")) return;
    var id = box.getAttribute("data-lr-lesson"), l = LESSONS.filter(function (x) { return x.id === id; })[0]; if (!l || !l.draft) return;
    var h = box.querySelector(".lr-head .lr-title"); if (!h) return;
    var p = doc.createElement("p"); p.className = "m1b-draftnote"; p.setAttribute("role", "note"); p.setAttribute("data-m1b-draft", ""); p.textContent = DNOTE[es() ? 1 : 0];
    h.parentNode.insertBefore(p, h.nextSibling);
  }
  /* Dec 14 (next preview): Module 1 art slots (data/art-slots.json). A slot is drawn only when its manifest entry says the
     received original is present; until then nothing changes on the page. Each picture is a responsive <picture> (WebP at
     480/960/1600 px), alt text in the reader's language, the words in the picture as selectable EN/ES text for art that
     contains English, an optional label (the sample map), and the credit folded in a keyboard-operable <details>.
     Wording is draft, pending Mr. Bennett's approval; Spanish fluent review pending. */
  var ART = null, ARTP = null, ARTLANG = {};
  function artLoad() {
    if (ART || ARTP) return; ARTP = (root.fetch ? root.fetch("data/art-slots.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }) : Promise.resolve(null))
      .catch(function () { return null; }).then(function (m) { ART = m && Array.isArray(m.slots) ? m : { slots: [] }; fixArt(); });
  }
  var ATX = { words: ["Words in this picture", "Palabras en esta imagen"], credit: ["Image credit", "Crédito de la imagen"], print: ["Open the full English version (printable)", "Abrir la versión completa en inglés (para imprimir)"] };
  function artHtml(sl, e) {
    var f = sl.file, ws = sl.widths || [480, 960, 1600], set = ws.map(function (w) { return f + "-" + w + ".webp " + w + "w"; }).join(", ");
    var mid = f + "-" + (ws[1] || ws[0]) + ".webp", lg = e ? "es" : "en", cr = (ART.credits || {})[sl.credit] || null;
    var t = sl.text && sl.text.en ? sl.text : null, tl = ARTLANG[sl.id] || lg;
    return '<figure class="art-slot" data-art="' + esc(sl.id) + '"><picture><source type="image/webp" srcset="' + esc(set) + '" sizes="(max-width: 760px) 100vw, 720px">' +
      '<img class="art-img" src="' + esc(mid) + '" alt="' + esc((sl.alt || {})[lg] || "") + '"' + (sl.width ? ' width="' + sl.width + '" height="' + sl.height + '"' : "") + ' loading="lazy" decoding="async"></picture>' +
      ((sl.label || sl.text || sl.printable || cr) ? "<figcaption>" : "") +
      (sl.label ? '<p class="art-label" lang="' + lg + '">' + esc(sl.label[lg]) + "</p>" : "") +
      (t ? '<div class="art-words"><p class="art-wordsh">' + esc(ATX.words[e ? 1 : 0]) + ' <span class="art-langs" role="group" aria-label="' + esc(ATX.words[e ? 1 : 0]) + '">' +
        ["en", "es"].map(function (l) { return '<button type="button" class="btn art-lang" data-art-lang="' + l + '" data-art-for="' + esc(sl.id) + '" aria-pressed="' + (tl === l) + '" lang="' + l + '">' + (l === "en" ? "English" : "Español") + "</button>"; }).join(" ") +
        '</span></p><p class="art-wordst" lang="' + tl + '">' + esc(t[tl] || t.en) + "</p></div>" : "") +
      (sl.printable ? '<p class="art-print"><a href="' + esc(f) + '-print.png" target="_blank" rel="noopener">' + esc(ATX.print[e ? 1 : 0]) + "</a></p>" : "") +
      (cr ? '<details class="art-credit"><summary>' + esc(ATX.credit[e ? 1 : 0]) + '</summary><p lang="' + lg + '">' + esc(cr[lg] || cr.en) + "</p></details>" : "") +
      ((sl.label || sl.text || sl.printable || cr) ? "</figcaption>" : "") + "</figure>";
  }
  function fixArt() {
    if (!ART) { artLoad(); return; }
    var e = es() ? 1 : 0;
    ART.slots.forEach(function (sl) {
      if (!sl.present || !sl.placement) return;
      var at; try { at = doc.querySelector(sl.placement.sel); } catch (er) { return; }
      if (!at) return;
      var key = sl.id + "|" + e, done = at.getAttribute("data-art-at");
      if (done === key) return;
      if (done) { var old = doc.querySelector('[data-art="' + sl.id + '"]'); if (old) old.parentNode.removeChild(old); }   // language changed
      var wrap = doc.createElement("div"); wrap.innerHTML = artHtml(sl, e); var fig = wrap.firstChild, pos = sl.placement.pos;
      if (pos === "before" || pos === "replace") at.parentNode.insertBefore(fig, at);
      else if (pos === "after") at.parentNode.insertBefore(fig, at.nextSibling);
      else if (pos === "prepend") at.insertBefore(fig, at.firstChild);
      if (pos === "replace") { at.hidden = true; at.style.setProperty("display", "none", "important"); }
      at.setAttribute("data-art-at", key);
    });
  }
  doc.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest("[data-art-lang]"); if (!b) return;
    var id = b.getAttribute("data-art-for"), l = b.getAttribute("data-art-lang"), sl = ART && ART.slots.filter(function (x) { return x.id === id; })[0]; if (!sl || !sl.text) return;
    ARTLANG[id] = l; var fig = b.closest("[data-art]"), p = fig && fig.querySelector(".art-wordst"); if (!p) return;
    p.textContent = sl.text[l] || sl.text.en; p.setAttribute("lang", l);
    Array.prototype.forEach.call(fig.querySelectorAll("[data-art-lang]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
  });
  /* Dec 14 (next preview): objective icons on every module's lessons, class days and class meetings, both languages. The
     label text stays live; the icon is decorative (aria-hidden): a bullseye for the learning objective (Today's goal), two
     overlapping speech bubbles for the language objective, a checklist for success criteria. */
  var OBJSVG = {
    learn: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    lang: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5h11v7H8l-3 3v-3H3z"/><path d="M10 15h6l3 3v-3h2V9h-4"/></svg>',
    success: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l1.5 1.5L8 5"/><path d="M4 12l1.5 1.5L8 11"/><path d="M4 18l1.5 1.5L8 17"/><path d="M11 6h9M11 12h9M11 18h9"/></svg>'
  };
  var OBJRE = [[/^(Learning objectives?|Today's goal|Today’s goal|Objetivos? de aprendizaje|Meta de hoy)\b/i, "learn"], [/^(Language objective|Language goal|Objetivo de lenguaje|Meta de lenguaje)/i, "lang"], [/^(Success criteria|Criterios de éxito)/i, "success"]];
  function markObj() {
    Array.prototype.forEach.call(doc.querySelectorAll("#sl2 .cm-objk, #sl2 .lr-goals li > b, #sl2 .sl2-obj > h3, #sl2 h2, #sl2 h3, #sl2 .app-eyebrow"), function (el) {
      if (el.querySelector(":scope > .obj-ico") || el.closest(".spv")) return;   // the SIOP pilot's cards carry their own icons
      var tx = (el.textContent || "").trim().replace(/^\d+\s*·\s*/, ""), k = null;
      for (var i = 0; i < OBJRE.length; i++) if (OBJRE[i][0].test(tx)) { k = OBJRE[i][1]; break; }
      if (!k) return;
      var sp = doc.createElement("span"); sp.className = "obj-ico obj-ico--" + k; sp.setAttribute("aria-hidden", "true"); sp.innerHTML = OBJSVG[k]; el.insertBefore(sp, el.firstChild);
    });
  }
  var host = doc.getElementById("sl2");
  if (host) new MutationObserver(function () { if (ready) { fixGames(); fixProgress(); fixToday(); fixPrefs(); fixTheory(); markGames(); markAbout(); markDraft(); fixRestored(); fixArt(); markObj(); markClosedLabs(); } }).observe(host, { childList: true, subtree: true });

  /* ---------- Dec 14 (next preview): restored module pages ----------
     - The Heritage Month Research Hub (Module 3) as its own page, #/research-hub[/black|/hisp], drawn by the site's own hub
       (window.HHub from the classic page: person lists, credible sources, Gale, the approval request). Its "Next steps"
       lab buttons open Module 3's Labs and studios here instead of the hidden classic page.
     - In-page jump links on the module pages (Goals, Assignment, Research hub…) scroll on the page instead of bouncing.
     - Teacher-only parts of those pages stay out (the 60-second refreshers, the reflection's teacher record), and so does
       the held AI Coaching Studio. */
  var HUBT = { h: ["Heritage Month Research Hub", "Centro de investigación del Mes de la Herencia"], back: ["Resources", "Recursos"], guide: ["Module 3 guide", "Guía del Módulo 3"] };
  if (root.SL2 && root.SL2.addRoute) root.SL2.addRoute("research-hub", {
    view: function () { var e = es() ? 1 : 0; return '<div class="wrap sl2 app-view m1b-hubpage" id="sl2-main" data-notr><p class="sl2-back sl2-noprint"><a href="#/resources">← ' + esc(HUBT.back[e]) + '</a> · <a href="#/unit/3/guide">' + esc(HUBT.guide[e]) + '</a></p><h1 class="sl2-h1 sr" id="m1b-hub-h" tabindex="-1">' + esc(HUBT.h[e]) + '</h1><div class="hhub" id="m1b-hhub"></div></div>'; },
    after: function (r) {
      var el = doc.getElementById("m1b-hhub"); if (!el || !root.HHub) return;
      try { root.HHub.mount(el); var k = r && r.args && r.args[0]; var b = k && el.querySelector('[data-hh="' + k + '"]'); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); } catch (x) {}
    }
  });
  doc.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var hl = t.closest("#m1b-hhub [data-hhlab]"); if (hl) { e.preventDefault(); e.stopPropagation(); location.hash = "#/unit/3/labs"; return; }
    var a = t.closest("#sl2 a[href^='#']"); if (!a) return;
    var h = a.getAttribute("href"); if (/^#\//.test(h) || h === "#") return;
    var id = h.slice(1), tgt = doc.getElementById(id);
    e.preventDefault(); e.stopPropagation();
    if (tgt && doc.getElementById("sl2").contains(tgt)) { tgt.scrollIntoView({ block: "start" }); if (!tgt.hasAttribute("tabindex")) tgt.setAttribute("tabindex", "-1"); try { tgt.focus({ preventScroll: true }); } catch (x) {} return; }
    if (/^lab-/.test(id)) location.hash = "#/unit/" + LASTU + "/labs";   // a lab on another tab: this module's Labs and studios
  }, true);
  /* Dec 14 (next preview): links inside lessons and rehearsals to surfaces this preview holds (Duke's Speaking Way pages,
     the Research Studio) read as plain text instead of sending the student to My Modules. Same words, nothing added. */
  function heldLink(h) { return hasPath() && !/^#\/(resources|labs?|today|concept|reflect|achievements|about|course)\b/.test(h) && !allowed(h) && landing(h) === home() && !/^#\/(modules|m1beta)?\/?$/.test(h); }
  function fixHeld() {
    Array.prototype.forEach.call(doc.querySelectorAll("#sl2 a[href^='#/']"), function (a) {
      if (!heldLink(a.getAttribute("href"))) return;
      var s = doc.createElement("span"); s.className = "m1b-off"; s.setAttribute("data-m1b-off", a.getAttribute("href")); s.innerHTML = a.innerHTML;
      a.parentNode.replaceChild(s, a);
    });
  }
  /* Dec 14 (Checkpoint A): a lab opened from a lesson (or a class day, or Games) shows one link back to that place.
     The lesson reopens on the card the student was on (its own saved place); language and theme are site settings, untouched. */
  function fixLabBack() {
    var m = /^#\/labs\/([a-z]+)$/.exec(location.hash), main = doc.querySelector("#sl2 #sl2-main");
    if (!m || !main || !LABRET || LABRET.lab !== m[1]) return;
    var bar = main.querySelector("[data-m1b-labback]"), e = es() ? 1 : 0;
    if (bar && bar.getAttribute("href") === LABRET.to && bar.getAttribute("data-l") === String(e)) return;
    if (bar) bar.parentNode.removeChild(bar);
    var a = doc.createElement("a"); a.className = "btn m1b-labback"; a.setAttribute("data-m1b-labback", ""); a.setAttribute("data-l", String(e)); a.setAttribute("href", LABRET.to); a.textContent = "← " + RTX.labBack[e];
    main.insertBefore(a, main.firstChild);
    var cue = main.querySelector("[data-lab-cue]");
    if (cue) cue.remove();
    var match = /^#\/concept\/([a-z0-9-]+)(?:@[^/]+)?\/card\/(c[0-9]+)$/.exec(LABRET.to);
    var task = match && labPractice[match[1]+"/"+match[2]];
    if (task && task[0] === m[1]) {
      var note = doc.createElement("aside");
      note.className = "sl2-card sl2-noprint";
      note.dataset.labCue = task[0];
      note.setAttribute("data-notr","");
      note.style.padding = "1rem";
      note.innerHTML = "<strong>"+(e?"Tu práctica":"Your practice")+"</strong><p>"+esc(task[1+e])+"</p>";
      main.classList.add("focusLab");
      const title=main.querySelector(".sl2-h1");
      if(title)title.after(note);else a.after(note);
      const selector={nvclab:'[data-al-act="voice"]',nvlab:'[data-al-act="gestures"]',listenlab:'[data-lltab="main"]',obuild:'[data-ob-go="body"]',storylab:'[data-sbgo="map"]',rlab:'[data-al-act="evidence"]',glab:'[data-al-act="groupthink"]'}[task[0]];
      const target=selector&&main.querySelector("#"+task[0]+" "+selector);
      if(target&&target.getAttribute("aria-selected")!=="true"&&!target.disabled)target.click();
      const end=a.cloneNode(true);end.removeAttribute("data-m1b-labback");
      end.textContent=a.textContent;
      main.querySelector("[data-return-lab]")?.remove();
      end.dataset.returnLab="";main.append(end);
    }
  }
  root.addEventListener("hashchange", function () { if (/^#\/(labs|games)\b/.test(location.hash)) [0, 300, 1200].forEach(function (ms) { setTimeout(function () { fixLabBack(); fixGames(); }, ms); }); });   // the Spanish page can redraw after the last pass
  function fixGames() {   // the original Impromptu Speaking Challenge (wheel, bilingual prompts, timer, reflection) on Games
    if (!/^#\/games\/?$/.test(location.hash)) return;
    var ul = doc.querySelector("#sl2 .gm-cards"); if (!ul || ul.querySelector("[data-m1b-wheel]")) return;
    var e = es() ? 1 : 0, li = doc.createElement("li"); li.className = "app-card gm-card"; li.setAttribute("data-m1b-wheel", "");
    li.innerHTML = '<img class="story-art" width="1236" height="412" alt="" src="media/arcade/wheel.webp"><h2 class="sl2-h2">' + esc(GTX.wheelH[e]) + "</h2><p>" + esc(GTX.wheelD[e]) + '</p><p><a class="btn primary" href="#/labs/implab">' + esc(GTX.wheelGo[e]) + "</a></p>";
    ul.appendChild(li);
  }
  var GTX = { wheelH: ["Impromptu Speaking Challenge: the wheel", "Reto de discurso improvisado: la ruleta"], wheelD: ["The original wheel: spin for a topic, plan with the timer, speak, then reflect.", "La ruleta original: gira para obtener un tema, planea con el temporizador, habla y luego reflexiona."], wheelGo: ["Spin the wheel", "Girar la ruleta"] };   // draft wording
  /* Dec 14 (SIOP pilot, private review): on the learning-English path, the regular Same Person, Different Settings card
     (Day 1, c21) offers the language-support version of the lesson. The regular card is unchanged. */
  function fixSiop() {
    if (!root.SLSiop || !root.SL2 || !root.SL2.path || root.SL2.path() !== "eld") return;
    var art = doc.querySelector("[data-lr-lesson='u1-classroom-orientation'] article[data-lr-card='c21'] .lr-content");
    if (!art || art.querySelector("[data-m1b-siop]")) return;
    var e = es() ? 1 : 0, p = doc.createElement("p"); p.className = "sl2-btns"; p.setAttribute("data-m1b-siop", "");
    p.innerHTML = '<a class="btn" href="#/siop/u1-settings">' + esc(["Try this lesson with language support", "Haz esta lección con apoyo de idioma"][e]) + " →</a>";
    art.insertBefore(p, art.firstChild);
  }
  function fixRestored() {
    fixHeld(); fixLabBack(); fixGames(); fixSiop();
    if (RESGO && /^#\/resources\/?$/.test(location.hash)) { var g = doc.getElementById(RESGO === "speeches" ? "m1b-vc-h" : RESGO === "videos" ? "m1b-vid-h" : ""); if (g) { RESGO = ""; g.scrollIntoView({ block: "start" }); } }
  }
  homeLink();   // Phase 1: the header is the beta header from the first paint, not only after the lesson list loads
  fetch("data/preview-scope.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (S) {
    SCOPE = S && S.schema === 1 && Array.isArray(S.draftModules) && S.approval && S.approval.date ? S : null;
    return fetch("data/learn/index.json", { cache: "no-cache" }); }).then(function (r) { return r.json(); }).then(function (I) {
    var keys = {}, seen = {}, ids = (I.placements || []).filter(function (p) { var n = modOf(p.lesson); return n && p.kind !== "review" && (n === 1 || (SCOPE && SCOPE.draftModules.indexOf(n) >= 0)); })
      .sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : (a.order || 0) - (b.order || 0); })
      .map(function (p) { if(!keys[p.lesson]) keys[p.lesson]=p.key; return p.lesson; }).filter(function (id) { return seen[id] ? false : (seen[id] = true); });
    return Promise.all(ids.map(function (id) { return fetch("data/learn/" + id + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }))
      .then(function (Ls) { LESSONS = Ls.filter(function (L) { if (!L) return false; var n = modOf(L.id); return L.status === "approved" || (n > 1 && SCOPE && SCOPE.draftModules.indexOf(n) >= 0 && L.status === "draft"); })
        .map(function (L) { return { id: L.id, planKey:keys[L.id], title: ({"u1-keyword-rehearsal":{en:"Keyword Rehearsal",es:"Ensayo con palabras clave"},"u2-topic-and-purpose":{en:"Discover Your Person",es:"Descubre a tu protagonista"},"u2-credible-sources":{en:"Build Your Speech Plan",es:"Planifica tu discurso"}})[L.id] || voiceTitles[L.id] || research60[L.id] || (L.id==="u1-symbols-and-meaning"?{en:"My virtual locker",es:"Mi casillero virtual"}:L.title), mod: modOf(L.id), draft: !research60[L.id] && L.status !== "approved" }; }); });
  }).catch(function () { LESSONS = []; }).then(function () {
    ready = true; homeLink(); fixGames(); if(root.SLExpedition && root.SLExpedition.place) root.SLExpedition.place();
    root.addEventListener("hashchange", guard); if(studio43()) return;
    // Choosing High school or College on the entrance re-draws without a hash change: check the address again afterwards.
    doc.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-sl2-path]")) setTimeout(guard, 0); });
    if (!allowed(location.hash)) location.replace(landing(location.hash)); else if (/^#\/(m1beta|progress|resources|calendar)/.test(location.hash)) root.SL2.refresh && root.SL2.refresh();
    fixProgress(); fixToday(); fixPrefs(); fixTheory(); fixArt(); markObj();
    // Dec 12: Resources and My Modules are drawn in the reader's language, so a language switch draws them again.
    // Dec 13 fix: only an actual language change redraws. Re-setting the same lang value (the page dictionary does this while
    // drawing) used to start a redraw loop that froze the tab in Spanish (found on #/modules → #/m1beta).
    var LANG0 = doc.documentElement.getAttribute("lang");
    new MutationObserver(function () { var l = doc.documentElement.getAttribute("lang"); if (l === LANG0) return; LANG0 = l;
      homeLink(); if (/^#\/(resources|m1beta)\/?$/.test(location.hash) && root.SL2.refresh) root.SL2.refresh(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
  });
})(window);
