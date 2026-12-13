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
  var TX = {   // Phase 1 checkpoint strings (approved by Mr. Bennett Dec 10, 22:15; Spanish fluent review signed off, relayed)
    progress: ["My Progress", "Mi progreso"], resources: ["Resources", "Recursos"],
    recent: ["Recently completed", "Completado recientemente"], none: ["No Module 1 lesson finished yet.", "Todavía no has terminado ninguna lección del Módulo 1."],
    finished: ["All cards finished", "Todas las tarjetas terminadas"], just: ["Just finished", "Recién terminada"],
    back: ["Return to this lesson", "Volver a esta lección"],
    resLead: ["Module 1 resources, the course textbook and public tools.", "Recursos del Módulo 1, el libro de texto del curso y herramientas públicas."], theory: ["Communication Theory Library", "Biblioteca de teorías de la comunicación"],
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
      { href: "https://oer.galileo.usg.edu/communication-textbooks/1/", t: ["Textbook (free PDF)", "Libro de texto (PDF gratis)"], d: ["Exploring Public Speaking, Edition 4.2, by Tucker, Barton, and others. Download the full book.", "Exploring Public Speaking, edición 4.2, de Tucker, Barton y otros. Descarga el libro completo."] },
      { href: "https://socialsci.libretexts.org/Bookshelves/Communication/Public_Speaking/Exploring_Public_Speaking_4e_(Barton_and_Tucker)", t: ["Textbook (read online)", "Libro de texto (leer en línea)"], d: ["The same book, chapter by chapter, on LibreTexts. Works well on a phone.", "El mismo libro, capítulo por capítulo, en LibreTexts. Funciona bien en el celular."] }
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
    textbook: ["Textbook", "Libro de texto"], guide: ["Classroom Guide", "Guía de la clase"],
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
  css.textContent = "html.sl-m1beta header nav.links > a:not([href='#/m1beta']):not([data-m1b-today]):not([href='#/progress']):not([href='#/resources']):not([data-m1b-games]):not([data-m1b-about]),html.sl-m1beta .app-today .sl2-meta,html.sl-m1beta header nav.links .navmore,html.sl-m1beta header .navmore{display:none!important}" +
    "html.sl-m1beta .mw-more-h,html.sl-m1beta .mw-more{display:none!important}" +   // the module sidebar's links to omitted surfaces
    // Phone: the four destinations as two rows of two, so none is scrolled out of sight (Mr. Bennett's iPhone walkthrough).
    "@media (max-width:480px),(max-height:500px){html.sl-m1beta header{position:static!important}}" +   // RC: on phones and short (landscape) screens the tall header scrolls away instead of staying pinned
    "@media (max-width:480px){html.sl-m1beta header nav.links{display:grid!important;grid-template-columns:1fr 1fr;overflow:visible;gap:0}html.sl-m1beta header nav.links>a{text-align:center;white-space:normal;padding:10px 4px}html.sl-m1beta header nav.links:has(>a[data-m1b-games]){grid-template-columns:repeat(6,1fr)}html.sl-m1beta header nav.links:has(>a[data-m1b-games])>a{grid-column:span 2;font-size:14px;padding:8px 2px}html.sl-m1beta header nav.links:has(>a[data-m1b-games])>a[data-m1b-games]{grid-column:span 4}html.sl-m1beta header nav.links:has(>a[data-m1b-about]):not(:has(>a[data-m1b-games])){grid-template-columns:repeat(6,1fr)}html.sl-m1beta header nav.links:has(>a[data-m1b-about])>a{grid-column:span 2;font-size:14px;padding:8px 2px}html.sl-m1beta header nav.links:has(>a[data-m1b-about]):not(:has(>a[data-m1b-games]))>a[data-m1b-about]{grid-column:span 4}html.sl-m1beta header nav.links:has(>a[data-m1b-games]):has(>a[data-m1b-about])>a,html.sl-m1beta header nav.links:has(>a[data-m1b-games]):has(>a[data-m1b-about])>a[data-m1b-games]{grid-column:span 2}}" +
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
    "html.sl-m1beta #sl2 .app-ach>:not(.app-eyebrow):not(h1):not(.sl2-meta):not(#m1b-recent):not(.sl2-lead):not(.sl2-btns):not(#sk-journey){display:none!important}" +
    "html.sl-m1beta #sl2 .app-ach>.sl2-btns>:not([data-mywork]){display:none!important}" +
    // Dec 10 (22:34): the unit line ("Communication Essentials … Module 1 Review") needs Module Review, which this beta omits.
    "html.sl-m1beta .sk-unitline{display:none!important}" +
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
    ".m1b-res .sl2-h3{margin:18px 0 0}.m1b-howcite{margin-top:14px}.m1b-refs p{padding-left:2em;text-indent:-2em;overflow-wrap:anywhere}";
  doc.head.appendChild(css);
  function hasPath() { try { return !!localStorage.getItem("speakup-path"); } catch (e) { return false; } }
  function allowed(h) {
    var p = (h || "").replace(/^#\/?/, "").split("/");
    if (!hasPath()) return !h || h === "#" || h === "#/" || p[0] === "start";   // first visit: the entrance (High school / College) comes first
    if (!/^#\//.test(h || "")) return false;
    if (p[0] === "m1beta" || p[0] === "start" || p[0] === "today") return true;
    if (p[0] === "progress") return true;                                         // Phase 1: My Progress
    if (p[0] === "preferences" && !p[1]) return true;
    if (p[0] === "games" && (!p[1] || /^(impromptu|switch-sides|back-to-back|tongue-twisters)$/.test(p[1]) || (p[1] === "debate-me" && SCOPE && SCOPE.draftGames && SCOPE.draftGames.games.indexOf("debate-me") >= 0)) && !p[2]) return true;   // checkpoint 2: Speech Games (js/games.js)                             // Dec 11: Preferences (student settings only; see fixPrefs)
    if (p[0] === "about" && !p[1] && root.SLAbout) return true;                   // checkpoint 3: About Speaking Lab (js/about.js)                             // Dec 11: Preferences (student settings only; see fixPrefs)
    if (p[0] === "resources" && !p[1]) return true;                               // Phase 1: Resources (this file's approved-only view)
    if (p[0] === "unit" && p[1] === "1" && (p[2] === "today" || (p[2] === "day" && /^\d{4}-\d{2}-\d{2}$/.test(p[3] || "")))) return true;
    if (p[0] === "theory" && p[1]) return true;
    if (p[0] === "review" && /^u[1-6]$/.test(p[1] || "") && !p[2] && SCOPE && SCOPE.scoreTools && SCOPE.scoreTools.reviews.indexOf(Number(p[1].slice(1))) >= 0) return true;   // Dec 13: Module Review (1) and the rehearsals (2–6), review drafts   // a Theory Library entry linked from an approved lesson (the library keeps approved entries only)
    if (p[0] === "concept" && p[1]) { var id = decodeURIComponent(p[1]).split("@")[0]; return LESSONS.some(function (l) { return l.id === id; }); }
    return false;
  }
  function home() { return hasPath() ? "#/m1beta" : "#/"; }
  /** Phase 1: where an address this beta doesn't carry should land (intentional, never a silent jump to an unrelated page). */
  function landing(h) {
    if (!hasPath()) return home();
    var p = (h || "").replace(/^#\/?/, "").split("/");
    if (p[0] === "achievements") return "#/progress" + (p.length > 1 ? "/" + p.slice(1).join("/") : "");
    // Checkpoint 3: the existing links to the instructor page keep working on the beta and open About Speaking Lab: the course
    // welcome (#/course: Mr. Bennett's welcome video and introduction) and the classic #about anchor, which the site's router
    // sends to #/course/overview (the page that hosts Meet Mr. Bennett). The other Course Essentials sections (grading,
    // expectations, schedule, AI, progress) stay out of the beta.
    if (root.SLAbout && ((p[0] === "about" && !p[1]) || (p[0] === "course" && (!p[1] || (p[1] === "overview" && !p[2]))))) return "#/about";
    return home();   // #/modules, #/unit/1 (the module page) and everything omitted: the beta home, which is Module 1
  }
  function guard() { if (ready && !allowed(location.hash)) location.replace(landing(location.hash)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function homeLink() {
    var nav = doc.querySelector("header nav.links"), a = nav && nav.querySelector("a[href='#/'], a[href='#/m1beta']");
    if (a) { a.setAttribute("href", "#/m1beta"); a.textContent = NAVL[es() ? 1 : 0]; }
    var brand = doc.querySelector("header .brand"); if (brand) brand.setAttribute("href", "#/m1beta");
    if (nav && a) {
      var td = nav.querySelector("a[data-m1b-today]");
      if (!td) { td = doc.createElement("a"); td.setAttribute("href", "#/today"); td.setAttribute("data-m1b-today", ""); td.setAttribute("data-notr", ""); a.parentNode.insertBefore(td, a.nextSibling); }
      td.textContent = es() ? "El aprendizaje de hoy" : "Today’s Learning";
      // Phase 1: My Progress and Resources follow Today's Learning, in that order (the site's own links and labels).
      var pr = nav.querySelector(":scope > a[href='#/progress']"), rs = nav.querySelector(":scope > a[href='#/resources']");
      if (pr && td.nextSibling !== pr) nav.insertBefore(pr, td.nextSibling);
      if (pr && rs && pr.nextSibling !== rs) nav.insertBefore(rs, pr.nextSibling);
      if (pr) pr.textContent = t("progress"); if (rs) rs.textContent = t("resources");
      // Checkpoint 2 (Dec 11): Speech Games, last in the header (full width on a phone). Only when js/games.js is present.
      var gm = nav.querySelector("a[data-m1b-games]");
      if (root.SLGames && !gm) { gm = doc.createElement("a"); gm.setAttribute("href", "#/games"); gm.setAttribute("data-m1b-games", ""); gm.setAttribute("data-notr", ""); }
      if (gm) { var last = rs || pr || td; if (last.nextSibling !== gm) nav.insertBefore(gm, last.nextSibling); gm.textContent = es() ? "Juegos de expresión oral" : "Speech Games"; markGames(); }
      // Checkpoint 3 (Dec 11): About Speaking Lab, last in the header (wide on a phone). Only when js/about.js is present.
      var ab = nav.querySelector("a[data-m1b-about]");
      if (root.SLAbout && !ab) { ab = doc.createElement("a"); ab.setAttribute("href", "#/about"); ab.setAttribute("data-m1b-about", ""); ab.setAttribute("data-notr", ""); }
      if (ab) { var last = gm || rs || pr || td; if (last.nextSibling !== ab) nav.insertBefore(ab, last.nextSibling); ab.textContent = es() ? "Acerca de Speaking Lab" : "About Speaking Lab"; markAbout(); }
    }
  }
  root.SL2.addRoute("m1beta", {
    view: function () {
      var e = es() ? 1 : 0;
      var X = root.SL2, mt = function (n) { var u = X && X.unitById ? X.unitById(n) : null; return u ? (e && u.titleEs ? u.titleEs : (X.trText ? X.trText(u.title) : u.title)) : ""; };
      var mod = function (n) { return (e ? "Módulo " : "Module ") + n; };
      return '<section class="m1b-home" aria-labelledby="m1b-h"><h1 id="m1b-h">' + esc(NAVL[e]) + '</h1><p><a class="btn primary" href="#/today" data-m1b-start>' + esc(e ? "Empezar el aprendizaje de hoy" : "Start Today’s Learning") + ' →</a>' + (root.SLGames ? ' <a class="btn" href="#/games" data-m1b-games-home>' + esc(e ? "Juegos de expresión oral" : "Speech Games") + " →</a>" : "") + "</p>" +
        '<ol class="m1b-mods">' +
        [1, 2, 3, 4, 5, 6].map(function (n) {
          var L = LESSONS.filter(function (l) { return l.mod === n; }), dr = L.some(function (l) { return l.draft; });
          if (!L.length) return '<li class="m1b-mod is-off" data-m1b-mod="' + n + '"><p class="m1b-modh"><span class="m1b-modn">' + esc(mod(n)) + '</span> <span data-notr>' + esc(mt(n)) + '</span></p><p class="m1b-not">' + esc(NOTIN[e]) + "</p></li>";
          return '<li class="m1b-mod is-open" data-m1b-mod="' + n + '"><h2 class="m1b-modh" id="m1b-m' + n + '-h"><span class="m1b-modn">' + esc(mod(n)) + '</span> <span data-notr>' + esc(mt(n)) + '</span> <span class="m1b-tag' + (dr ? " m1b-drafttag" : "") + '">' + esc(dr ? DRAFT[e] : OPEN1[e]) + '</span></h2><ul class="m1b-list" aria-labelledby="m1b-m' + n + '-h">' +
            L.map(function (l) { return '<li><a href="#/concept/' + encodeURIComponent(l.id) + '" lang="' + (e ? "es" : "en") + '">' + esc((l.title && (e ? l.title.es : l.title.en)) || l.id) + "</a></li>"; }).join("") +
            (SCOPE && SCOPE.scoreTools && SCOPE.scoreTools.reviews.indexOf(n) >= 0 ? '<li class="m1b-revlink"><a href="#/review/u' + n + '" data-m1b-review="' + n + '">' + esc((n === 1 ? REV1 : REVN)[e]) + " →</a> <span class=\"m1b-tag m1b-drafttag\">" + esc(DRAFT[e]) + "</span></li>" : "") + "</ul></li>";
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
    view: function () {
      var e = es() ? 1 : 0, list = theoryEntries();
      return '<div class="wrap sl2 app-view app-res m1b-res" id="sl2-main" data-notr><h1 class="sl2-h1">' + esc(t("resources")) + '</h1><p class="sl2-lead">' + esc(t("resLead")) + "</p>" +
        resTop(e) +
        '<section aria-labelledby="m1b-th-h"><h2 class="sl2-h2" id="m1b-th-h">' + esc(t("theory")) + "</h2>" +
        (list ? '<ul class="m1b-list">' + list.map(function (x) { return '<li><a href="#/theory/' + encodeURIComponent(x.id) + '" lang="' + (e ? "es" : "en") + '">' + esc((x.title && (e ? x.title.es : x.title.en)) || x.id) + "</a></li>"; }).join("") + "</ul>"
          : '<p class="sl2-small">' + esc(t("resNone")) + "</p>") + "</section>" + resRest(e) + "</div>";
    }
  });

  function ext(href, label, e, en) {   // an outside link: new tab, said in words for screen readers
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener"' + (en && e ? ' lang="en"' : "") + ">" + esc(label) + ' <span aria-hidden="true">↗</span><span class="sr">' + esc(RTX.newTab[e]) + "</span></a>";
  }
  function sec(id, title, inner, lead) { return '<section class="m1b-rsec" aria-labelledby="m1b-' + id + '-h"><h2 class="sl2-h2" id="m1b-' + id + '-h">' + esc(title) + "</h2>" + (lead ? '<p class="sl2-small">' + esc(lead) + "</p>" : "") + inner + "</section>"; }
  function card(a, d, attr) { return "<li" + (attr || "") + ">" + a + (d ? '<span class="m1b-rd">' + esc(d) + "</span>" : "") + "</li>"; }
  function vidList(L, e, attr) { return '<ul class="m1b-rl">' + L.map(function (v) { return card(ext(v[1], v[0], e, true), v[2][e], attr); }).join("") + "</ul>"; }
  function resTop(e) {
    return sec("tb", RTX.textbook[e], '<ul class="m1b-rl">' + RX.textbook.map(function (x) { return card(ext(x.href, x.t[e], e) , x.d[e], ' data-m1b-res="textbook"'); }).join("") + "</ul>") +
      sec("cg", RTX.guide[e], '<ul class="m1b-rl"><li><a href="#/concept/u1-classroom-orientation/guide" data-m1b-guide>' + esc(RTX.guide[e]) + ' →</a><span class="m1b-rd">' + esc(RTX.guideD[e]) + "</span></li></ul>");
  }
  function resRest(e) {
    var X = root.SL2, title = function (n) { var u = X && X.unitById ? X.unitById(n) : null; return u ? (e && u.titleEs ? u.titleEs : (X.trText ? X.trText(u.title) : u.title)) : ""; };
    return sec("vid", RTX.videos[e], vidList(RX.videos, e, ' data-m1b-res="video1"'), RTX.videosLead[e]) +
      sec("ci", RTX.cite[e], '<ul class="m1b-rl">' + RX.cite.map(function (x) { return card(ext(x.href, x.t[e], e), x.d[e], ' data-m1b-res="cite"'); }).join("") + "</ul>" +
        '<div class="m1b-howcite"><h3 class="sl2-h3">' + esc(RTX.howCite[e]) + "</h3><p><b>" + esc(RTX.inWriting[e]) + "</b> (Tucker et al., 2019)</p><p><b>" + esc(RTX.outLoud[e]) + "</b> " + esc(RTX.according[e]) + '<i lang="en">Exploring Public Speaking</i>' + esc(RTX.byTucker[e]) + "</p></div>") +
      // Dec 12 (Mr. Bennett): students use Gale routinely on school computers; labeled as school access, never as public access.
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
    return !!(m && m.unit === 1 && (m.keys || []).length && (m.keys || []).every(function (k) { return CLEARED.test(k); }));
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
    var r = root.SL2.route && root.SL2.route(); if (!r || r.name !== "today" || inScope()) return;
    var host2 = doc.getElementById("sl2"); if (!host2 || doc.getElementById("m1b-tl")) return;
    var f = firstClass(), when = f && root.SL2.fmtLong ? root.SL2.fmtLong(f) : f;
    host2.innerHTML = '<section class="m1b-note" id="sl2-main" aria-labelledby="m1b-tl"><h1 id="m1b-tl" tabindex="-1">' + esc(t("tlH")) + "</h1><p>" + esc(t("tlNote")) + "</p>" +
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
    return Object.keys(out).map(function (id) { return { id: id, on: out[id], k: order.indexOf(id) }; }).sort(function (a, b) {
      if (a.id === j) return -1; if (b.id === j) return 1;
      return a.on < b.on ? 1 : a.on > b.on ? -1 : b.k - a.k;   // newest first; the same day: later in class order first
    });
  }
  function recentHtml() {
    var L = finishedList(), X = root.SL2, e = es() ? 1 : 0, j = justId();
    var title = function (id) { var l = LESSONS.filter(function (x) { return x.id === id; })[0]; return (l && l.title && (e ? l.title.es : l.title.en)) || id; };
    var when = function (iso) { try { return X.fmtLong ? X.fmtLong(iso) : iso; } catch (er) { return iso; } };
    return '<h2 class="sl2-h2" id="m1b-recent-h">' + esc(t("recent")) + "</h2>" + (L === null ? "" : !L.length ? '<p class="sl2-small">' + esc(t("none")) + "</p>" :
      '<ul>' + L.map(function (x) {
        return '<li data-m1b-done="' + esc(x.id) + '"><span class="m1b-lt" lang="' + (e ? "es" : "en") + '">' + esc(title(x.id)) + (x.id === j ? ' <span class="m1b-tag">' + esc(t("just")) + "</span>" : "") + "</span>" +
          '<span class="sl2-small">' + esc(t("finished")) + " · " + esc(when(x.on)) + "</span>" +
          '<a href="#/concept/' + encodeURIComponent(x.id) + '/challenge">' + esc(t("back")) + '<span class="sr"> ' + esc(title(x.id)) + "</span></a></li>";
      }).join("") + "</ul>");
  }
  /* Dec 11, 2026 (Mr. Bennett, relayed by Scout): the header's Preferences link showed the page for a moment, then the route
     guard sent it to the beta home (#/preferences wasn't in allowed()). Now it opens, with the student settings only: course
     pathway (High School, or with language supports), class period, language and language support, Light/Dark, sound and
     motion, Duke, the student's own learning supports, and progress backup. Removed from the page (not just hidden): the
     Teacher access card (teacher tools, Learning Support Manager) and the College pathway option, whose choice starts the
     instructor-authorization flow; this beta carries no college content. No new wording. */
  function markGames() {   // the site's header marks its own routes; Speech Games is the beta's, so mark it here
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
  }
  /** Dec 13: a review-draft lesson says so under its title (Modules 2–6 on this preview only). */
  function markDraft() {
    var ur = doc.getElementById("ur-root");
    if (ur && SCOPE && SCOPE.scoreTools && !ur.querySelector("[data-m1b-draft]") && ur.querySelector("h1, h2")) {
      var q = doc.createElement("p"); q.className = "m1b-draftnote"; q.setAttribute("role", "note"); q.setAttribute("data-m1b-draft", ""); q.textContent = DNOTE2[es() ? 1 : 0];
      var hh = ur.querySelector("h1, h2"); hh.parentNode.insertBefore(q, hh.nextSibling);
    }
    var box = doc.querySelector("#lr-root [data-lr-lesson]"); if (!box || box.querySelector("[data-m1b-draft]")) return;
    var id = box.getAttribute("data-lr-lesson"), l = LESSONS.filter(function (x) { return x.id === id; })[0]; if (!l || !l.draft) return;
    var h = box.querySelector(".lr-head .lr-title"); if (!h) return;
    var p = doc.createElement("p"); p.className = "m1b-draftnote"; p.setAttribute("role", "note"); p.setAttribute("data-m1b-draft", ""); p.textContent = DNOTE[es() ? 1 : 0];
    h.parentNode.insertBefore(p, h.nextSibling);
  }
  var host = doc.getElementById("sl2");
  if (host) new MutationObserver(function () { if (ready) { fixProgress(); fixToday(); fixPrefs(); fixTheory(); markGames(); markAbout(); markDraft(); } }).observe(host, { childList: true, subtree: true });

  homeLink();   // Phase 1: the header is the beta header from the first paint, not only after the lesson list loads
  fetch("data/preview-scope.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (S) {
    SCOPE = S && S.schema === 1 && Array.isArray(S.draftModules) && S.approval && S.approval.date ? S : null;
    return fetch("data/learn/index.json", { cache: "no-cache" }); }).then(function (r) { return r.json(); }).then(function (I) {
    var seen = {}, ids = (I.placements || []).filter(function (p) { var n = modOf(p.lesson); return n && p.kind !== "review" && (n === 1 || (SCOPE && SCOPE.draftModules.indexOf(n) >= 0)); })
      .sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : (a.order || 0) - (b.order || 0); })
      .map(function (p) { return p.lesson; }).filter(function (id) { return seen[id] ? false : (seen[id] = true); });
    return Promise.all(ids.map(function (id) { return fetch("data/learn/" + id + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }))
      .then(function (Ls) { LESSONS = Ls.filter(function (L) { if (!L) return false; var n = modOf(L.id); return L.status === "approved" || (n > 1 && SCOPE && SCOPE.draftModules.indexOf(n) >= 0 && L.status === "draft"); })
        .map(function (L) { return { id: L.id, title: L.title, mod: modOf(L.id), draft: L.status !== "approved" }; }); });
  }).catch(function () { LESSONS = []; }).then(function () {
    ready = true; homeLink();
    root.addEventListener("hashchange", guard);
    // Choosing High school or College on the entrance re-draws without a hash change: check the address again afterwards.
    doc.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-sl2-path]")) setTimeout(guard, 0); });
    if (!allowed(location.hash)) location.replace(landing(location.hash)); else if (/^#\/(m1beta|progress|resources)/.test(location.hash)) root.SL2.refresh && root.SL2.refresh();
    fixProgress(); fixToday(); fixPrefs(); fixTheory();
    // Dec 12: Resources and My Modules are drawn in the reader's language, so a language switch draws them again.
    // Dec 13 fix: only an actual language change redraws. Re-setting the same lang value (the page dictionary does this while
    // drawing) used to start a redraw loop that froze the tab in Spanish (found on #/modules → #/m1beta).
    var LANG0 = doc.documentElement.getAttribute("lang");
    new MutationObserver(function () { var l = doc.documentElement.getAttribute("lang"); if (l === LANG0) return; LANG0 = l;
      homeLink(); if (/^#\/(resources|m1beta)\/?$/.test(location.hash) && root.SL2.refresh) root.SL2.refresh(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
  });
})(window);
