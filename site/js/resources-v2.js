/* Resources V2 (PRIVATE overnight sprint, Dec 15–16, 2026; Mr. Bennett's START-HERE brief and the Resources V2 design).
   One Resources page for both environments:
     - the preview's Module 1 review (js/beta.js, "beta"): only addresses that review allows are links; anything it does not
       carry is listed as "Not in this preview" (never a link, never a cross-site jump);
     - the full site (js/app.js, "full"): the site's own routes, each shown only when its route exists (the Theory Library only
       when its data has loaded, so it can no longer fall back to the welcome page).
   Native routes only: no hard-coded build, date or site address. Outside links (the textbook, Gale, MyBib) open in a new tab
   and say so; Gale is labeled "school sign-in". Search is bilingual and accent-insensitive across titles, descriptions, keywords
   and the links inside each card. Four filters (plus All). Top shortcuts: Textbook, Research Hub (Gale), Assignment guides (all
   six modules), Rubrics. One Schedule card (Calendar, Due dates, Pacing guide). Grading & expectations, Course map & instructor
   and the AI policy sit under Course & school. Pickers are native <dialog>s (Esc closes, focus returns to the button).
   The switch is data/pilots-v2.json "resourcesV2": {"on": true}; without it both environments keep their current page.
   Stores nothing. All new wording is a draft for review; Spanish awaits fluent review. */
(function (root) {
  "use strict";
  var doc = root.document; if (!doc) return;
  var Q = "", G = 0, LAST = null;
  function es() { return /^es/.test(doc.documentElement.lang || ""); }
  function L(en, sp) { return es() ? sp : en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function on() { return !!(root.SLPilots && root.SLPilots.on && root.SLPilots.on("resourcesV2")); }
  function env() { return doc.documentElement.getAttribute("data-m1beta") === "on" && root.SLBeta ? "beta" : "full"; }
  var X = function () { return root.SL2 || {}; };
  /** Is this in-site address reachable here? beta: the review's own allow-list; full: a registered route (or a built-in view). */
  function reach(href) {
    if (!/^#\//.test(href)) return true;
    if (env() === "beta") return !!root.SLBeta.allowed(href);
    var n = href.replace(/^#\/?/, "").split("/")[0];
    if (/^(unit|today|start)$/.test(n)) return true;
    return !!(X().hasRoute && X().hasRoute(n));
  }
  function unitTitle(n) { var u = X().unitById ? X().unitById(n) : null; return u ? (es() && u.titleEs ? u.titleEs : (X().trText ? X().trText(u.title) : u.title)) : ""; }
  var EXT = {
    online: "https://socialsci.libretexts.org/Bookshelves/Communication/Public_Speaking/Exploring_Public_Speaking_4e_(Barton_and_Tucker)",
    pdf: "https://oer.galileo.usg.edu/communication-textbooks/1/",
    gale: "https://go.gale.com/ps/start.do?p=OVIC&u=kans93560",
    mybib: "https://www.mybib.com"
  };
  var ICON = { book: "M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15", lib: "M4 3h16v18H4zM8 8h8M8 12h8M8 16h5", play: "M3 6h18v13H3zM10 9l5 3-5 3z", cal: "M3 4h18v16H3zM8 2v5M16 2v5M3 10h18M7 15h3",
    pen: "M4 20l4-1L21 6l-3-3L5 16zM14 7l3 3", check: "M3 6l2 2 4-5M12 6h9M3 14l2 2 4-5M12 14h9M12 20h9", search: "M11 3a8 8 0 1 0 .01 16A8 8 0 0 0 11 3M17 17l5 5", shield: "M12 2L3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6",
    quote: "M4 4h16v13H9l-5 4zM8 9h8M8 13h4", school: "M3 10l9-8 9 8v11H3zM9 21v-8h6v8", cap: "M2 8l10-5 10 5-10 5zM6 10v7q6 5 12 0v-7M22 8v8", lab: "M9 2h6M10 2v7L3 21h18L14 9V2M7 15h10",
    info: "M12 2a10 10 0 1 0 .01 20A10 10 0 0 0 12 2M12 11v6M12 7v.01", home: "M3 11l9-8 9 8M5 10v10h14V10" };
  function icon(n) { return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICON[n] + '"/></svg>'; }
  /** Every card: id, group (1 Read & research, 2 Watch & listen, 3 Prepare & plan, 4 Course & school), icon, title, text,
      keywords, and where it goes in each environment (go = one address; pick = a list for a picker; extras = small links). */
  function items() {
    var B = env() === "beta", lib = function (sec) { return "#/resources/library" + (sec ? "/" + sec : ""); };
    var guides = [1, 2, 3, 4, 5, 6].map(function (n) { var h = "#/unit/" + n + "/guide"; return { t: L("Module ", "Módulo ") + n + (unitTitle(n) ? " · " + unitTitle(n) : ""), href: h }; });
    var T = root.SLTheory && root.SLTheory.data && root.SLTheory.data();
    return [
      // Dec 17 (Steven's curriculum direction, relayed by Scout): Speaking Lab is the primary instruction; Exploring Public
      // Speaking 4e (Barton and Tucker, LibreTexts) is the high school reference; Lumen is optional; the college text is
      // Exploring Public Speaking 4.2 on OpenALG (college pathway only). Fixed here: the Lumen search note had cut off "go".
      { id: "textbook", g: 1, ic: "book", t: ["Textbook and readings", "Libro de texto y lecturas"], d: ["Reference reading beside your Speaking Lab lessons: Exploring Public Speaking online or as a PDF.", "Lecturas de referencia junto a tus lecciones de Speaking Lab: Exploring Public Speaking en línea o en PDF."],
        k: "book reference pdf chapters capitulos leer read referencia exploring public speaking barton tucker libretexts galileo 4e 4.2 lumen principles of public speaking optional supplemental reading second explanation another example opcional lectura complementaria segunda explicación otro ejemplo openalg manifold college universitario",
        go: B ? lib("tb") : "#/resources/textbook",
        extras: [{ t: L("Online", "En línea"), href: EXT.online, ext: true }, { t: "PDF", href: EXT.pdf, ext: true }] },
      { id: "research", g: 1, ic: "search", t: ["Research Hub", "Centro de investigación"], d: ["Find evidence with Gale, cite a source or check an APA reference.", "Busca evidencia en Gale, cita una fuente o revisa una referencia APA."],
        k: "gale apa mybib sources fuentes citations citas references referencias evidence evidencia heritage herencia", pick: [
          { t: L("Gale · school sign-in", "Gale · acceso escolar"), href: EXT.gale, ext: true, note: L("Opens Gale; use your school account (school computers sign in automatically).", "Abre Gale; usa tu cuenta escolar (las computadoras de la escuela entran solas).") },
          { t: L("References & citation", "Referencias y citas"), href: B ? lib("ci") : "#/resources/research" },
          { t: "MyBib", href: EXT.mybib, ext: true },
          { t: L("Research & Academic Integrity Studio", "Estudio de investigación e integridad académica"), href: "#/research" },
          { t: L("Heritage Month Research Hub", "Centro de investigación del Mes de la Herencia"), href: "#/research-hub" },
          { t: L("Free research databases", "Bases de datos gratuitas"), href: B ? lib("rs") : null }] },
      ...(B ? [{ id: "vault", g: 1, ic: "lib", t: ["Vocabulary Vault","Banco de vocabulario"], d: ["Study illustrated cards from all six modules.","Repasa las tarjetas ilustradas de los seis módulos."], k:"vocabulary vocabulario flashcards tarjetas", go:"#/vault" }] : []),
      { id: "theory", g: 1, ic: "lib", t: ["Communication Theory Library", "Biblioteca de teorías de la comunicación"], d: ["The theories and models behind the skills. Optional; nothing is scored.", "Las teorías y modelos detrás de las habilidades. Opcional; nada se califica."],
        k: "theory teoria models modelos frameworks rhetoric retorica devices recursos anaphora anafora metaphor metafora", go: B ? lib("th") : (T ? "#/theory" : null),
        extras: B && root.SLRhetoric ? [{ t: L("Rhetoric in Action", "Retórica en acción"), href: root.SLRhetoric.base }] : [] },
      { id: "ad-detective", g: 2, ic: "play", only: function () { return B; },
        t: ["Ad Detective: The Art of Persuasion", "Ad Detective: El arte de la persuasión"],
        d: ["Watch six ads, tag evidence and decide whether each claim is fair.", "Mira seis anuncios, marca las pruebas y decide si cada afirmación es justa."],
        k: "advertising ads commercials persuasion analysis publicidad anuncios comerciales análisis ethos logos pathos fallacies falacias", go: "ad-detective.html?from=resources&lang=" + (es() ? "es" : "en") },
      { id: "videos", g: 2, ic: "play", t: ["Model speeches and videos", "Discursos modelo y videos"], d: ["Watch student examples and lessons for each module.", "Mira ejemplos de estudiantes y lecciones de cada módulo."],
        k: "model delivery examples ejemplos youtube videos watch ver", go: B ? lib("vid") : "#/resources/videos" },
      { id: "voices", g: 2, ic: "quote", t: ["Voices of Change", "Voces del cambio"], d: ["Explore historic speeches with questions to guide your listening.", "Explora discursos históricos con preguntas para guiar tu escucha."],
        k: "history historia speeches discursos analysis analisis", go: B ? "#/resources/voices" : "#/resources/speeches" },
      { id: "assignments", g: 3, ic: "pen", t: ["Assignment guides", "Guías de tareas"], d: ["Choose a module to see its speech requirements.", "Elige un módulo para ver los requisitos del discurso."],
        k: "requirements requisitos instructions instrucciones modules modulos guide guia 1 2 3 4 5 6", pick: guides },
      { id: "rubrics", g: 3, ic: "check", t: ["Rubrics", "Rúbricas"], d: ["Check how your speech will be evaluated before you rehearse.", "Revisa cómo se evaluará tu discurso antes de ensayar."],
        k: "grade grading scores notas criteria criterios evaluation evaluacion", go: "#/resources/rubrics" },
      { id: "schedule", g: 3, ic: "cal", t: ["Schedule", "Horario"], d: ["Class days, upcoming deadlines and the weekly plan.", "Días de clase, fechas de entrega y el plan semanal."],
        k: "calendar calendario deadline due dates fechas entrega pacing guide guia ritmo weeks semanas plan", pick: [
          { t: L("Calendar · Class days", "Calendario · Días de clase"), href: "#/calendar" },
          { t: L("Due dates · What’s due", "Fechas de entrega · Tareas"), href: "#/resources/dates" },
          { t: L("Pacing guide · Weekly plan", "Guía de ritmo · Plan semanal"), href: "#/resources/pacing" }] },
      { id: "labs", g: 3, ic: "lab", t: ["Learning Labs", "Laboratorios"], d: ["Find activities to practice a speaking skill.", "Busca actividades para practicar una habilidad oral."],
        k: "labs laboratorios studios estudios practice practica activities actividades", go: B ? "#/unit/" + ((X().currentUnitId && X().currentUnitId()) || 1) + "/labs" : "#/labs" },
      { id: "guide", g: 3, ic: "info", t: ["Classroom Guide", "Guía de la clase"], d: ["How our class works: routines, journals and expectations for speaking.", "Cómo funciona la clase: rutinas, diarios y expectativas al hablar."],
        k: "classroom guide guia clase routines rutinas orientation orientacion", go: "#/concept/u1-classroom-orientation/guide" },
      { id: "grading", g: 4, ic: "check", t: ["Grading & expectations", "Calificaciones y expectativas"], d: ["How work is graded, Canvas, and what is expected in class.", "Cómo se califica, Canvas y lo que se espera en clase."],
        k: "grades grading calificaciones canvas expectations expectativas", go: "#/course" , hideIn: B ? "beta-course" : null },
      { id: "policy", g: 4, ic: "shield", t: ["Academic integrity and AI policy", "Integridad académica y política de IA"], d: ["The four AI permission levels, the class default, and why your own thinking matters.", "Los cuatro niveles de permiso de IA, el nivel de la clase y por qué importa tu propio pensamiento."],
        k: "ai ia plagiarism plagio integrity integridad policy politica", go: "#/resources/policy",
        extras: [{ t: L("AI Coaching", "Apoyo de IA"), href: "#/ai" }, { t: L("Check your sources", "Revisa tus fuentes"), href: "#/research/integrity" }] },
      { id: "course", g: 4, ic: "cap", t: ["Course map & instructor", "Mapa del curso y profesor"], d: ["The six modules, Mr. Bennett, and about Speaking Lab.", "Los seis módulos, el Sr. Bennett y acerca de Speaking Lab."],
        k: "teacher profesor bennett map mapa about acerca modules modulos", go: B ? "#/about" : "#/resources/course" },
      { id: "wyandotte", g: 4, ic: "school", t: ["The History & Voices of Wyandotte", "La historia y las voces de Wyandotte"], d: ["Our School. Our Stories. Our Voices.", "Nuestra escuela. Nuestras historias. Nuestras voces."],
        k: "school escuela historia history wyandotte", go: "#/wyandotte" },
      { id: "families", g: 4, ic: "home", t: ["For Families", "Para las familias"], d: ["What students do, Canvas, practice at home.", "Qué hacen, Canvas, práctica en casa."],
        k: "families familias parents padres home casa", go: "#/families", only: function () { return !!(root.SLFamilies && root.SLFamilies.on && root.SLFamilies.on()); } }
    ];
  }
  /** Resolve a card for this environment: its link (or null), its picker links (reachable ones only, plus the ones that are not). */
  function resolve(it) {
    if(env()==='beta' && ['textbook','research','policy'].indexOf(it.id)>=0){
      var q=new URLSearchParams(location.search);q.set('lang',es()?'es':'en');q.delete('lesson');
      var url='research.html?'+q.toString();
      it=Object.assign({},it,{pick:null,extras:[],go:url+({research:'',textbook:'#books',policy:'#ai'})[it.id]});
      if(it.id==='research'){
       it.t=['Research Center','Centro de investigación'];it.d=['Find sources, check bias and cite evidence.','Busca fuentes, analiza sesgos y cita evidencia.'];
       it.k+=' allsides all sides procon npr keywords palabras clave bias sesgo wikipedia';it.extras=[{t:'Gale',href:url+'#library'},{t:'AllSides',href:'https://www.allsides.com/media-bias',ext:true},{t:'APA 7',href:url+'#apa'},{t:L('Heritage Month','Mes de la Herencia'),href:'#/research-hub'}];
      }
      if(it.id==='policy'){it.d=['Review AI expectations and practice giving credit.','Revisa las reglas de IA y practica cómo citar.'];it.extras=[{t:L('Avoid plagiarism','Evita el plagio'),href:url+'#credit'}]}
    }
    var r = { it: it };
    // grading & expectations: in the preview review only #/course's welcome is carried (it opens About); grading is not.
    if (it.hideIn === "beta-course") { r.go = null; r.off = true; return r; }
    if (it.only && !it.only()) { r.skip = true; return r; }
    if (it.pick) { r.pick = it.pick.filter(function (x) { return x.href; }).map(function (x) { return Object.assign({}, x, { ok: x.ext || reach(x.href) }); }); r.off = !r.pick.some(function (x) { return x.ok; }); return r; }
    r.go = it.go && reach(it.go) ? it.go : null; r.off = !r.go;
    r.extras = (it.extras || []).map(function (x) { return Object.assign({}, x, { ok: x.ext || reach(x.href) }); });
    return r;
  }
  function a(href, text, ext, cls) {
    return '<a href="' + esc(href) + '"' + (cls ? ' class="' + cls + '"' : "") + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + text + (ext ? ' <span aria-hidden="true">↗</span><span class="sr">' + esc(L("(opens in a new tab)", "(se abre en otra pestaña)")) + "</span>" : "") + "</a>";
  }
  var FILTERS = [["All", "Todo"], ["Read & research", "Lectura e investigación"], ["Watch & listen", "Videos y discursos"], ["Prepare & plan", "Preparación y plan"], ["Course & school", "Curso y escuela"]];
  function T2(v) { return v[es() ? 1 : 0]; }
  function hay(r) { var it = r.it; return norm([it.t[0], it.t[1], it.d[0], it.d[1], it.k, (r.pick || []).map(function (x) { return x.t; }).join(" "), (r.extras || []).map(function (x) { return x.t; }).join(" ")].join(" ")); }
  function cardHtml(r) {
    var it = r.it, title = esc(T2(it.t)), head;
    if (r.pick && !r.off) head = '<button type="button" class="rv2-cardbtn" data-rv2-pick="' + it.id + '" aria-haspopup="dialog">' + title + "</button>";
    else if (r.go) head = a(r.go, title, it.id === "ad-detective", "rv2-cardlink");
    else head = '<span class="rv2-off">' + title + "</span>";
    var extra = (r.extras || []).filter(function (x) { return x.ok; });
    return '<li class="rv2-item' + (r.off ? " is-off" : "") + '" data-g="' + it.g + '" data-rv2="' + it.id + '"><div class="rv2-ic">' + icon(it.ic) + "</div><h3>" + head + "</h3><p>" + esc(T2(it.d)) + "</p>" +
      (r.off ? '<p class="rv2-not">' + esc(notHere()) + "</p>" : "") +
      (extra.length && !r.off ? '<p class="rv2-extra">' + extra.map(function (x) { return a(x.href, esc(x.t), x.ext); }).join("") + "</p>" : "") + "</li>";
  }
  function view() {
    var all = items().map(resolve).filter(function (r) { return !r.skip; });
    var terms = norm(Q.trim()).split(/\s+/).filter(Boolean);
    var shown = all.filter(function (r) { return (!G || r.it.g === G) && terms.every(function (t) { return hay(r).indexOf(t) >= 0; }); });
    var short = ["textbook", "research", "assignments", "rubrics"].map(function (id) { return all.filter(function (r) { return r.it.id === id; })[0]; }).filter(Boolean);
    var shortHtml = short.map(function (r) {
      var inner = icon(r.it.ic) + "<b>" + esc(id2short(r.it.id)) + '</b><span aria-hidden="true">→</span>';
      return "<li>" + (r.pick && !r.off ? '<button type="button" class="rv2-short" data-rv2-pick="' + r.it.id + '" aria-haspopup="dialog">' + inner + "</button>" : r.go ? '<a class="rv2-short" href="' + esc(r.go) + '">' + inner + "</a>" : "") + "</li>";
    }).join("");
    return '<div class="wrap sl2 app-view rv2" id="sl2-main" data-notr data-rv2-env="' + env() + '">' +
      '<h1 class="sl2-h1" tabindex="-1">' + esc(L("Resource Library", "Biblioteca de recursos")) + "</h1>" + root.SLBanner.html("resources", { es: L(0, 1), extra:
      '<label class="rv2-find"><span class="sr">' + esc(L("Search resources", "Buscar recursos")) + "</span>" + icon("search") + '<input type="search" id="rv2-q" autocomplete="off" value="' + esc(Q) + '" placeholder="' + esc(L("Search for APA, videos, rubrics…", "Busca APA, videos, rúbricas…")) + '"></label>' }) +
      '<nav aria-label="' + esc(L("Shortcuts", "Accesos directos")) + '"><ul class="rv2-shortlist">' + shortHtml + "</ul></nav>" +
      '<div class="rv2-bar"><h2 class="sl2-h2" id="rv2-h">' + esc(L("Browse resources", "Explorar recursos")) + '</h2><p class="rv2-count" role="status" aria-live="polite">' + shown.length + L(" of ", " de ") + all.length + "</p></div>" +
      '<div class="rv2-filters" role="group" aria-label="' + esc(L("Filter resources", "Filtrar recursos")) + '">' + FILTERS.map(function (f, i) { return '<button type="button" data-rv2-g="' + i + '" aria-pressed="' + (G === i) + '">' + esc(T2(f)) + "</button>"; }).join("") + "</div>" +
      (shown.length ? '<ul class="rv2-list" aria-labelledby="rv2-h">' + shown.map(cardHtml).join("") + "</ul>" :
        '<div class="rv2-none"><p>' + esc(L("No matches. Try another term or clear the filters.", "Sin resultados. Prueba otra palabra o borra los filtros.")) + '</p><button type="button" class="btn" data-rv2-clear>' + esc(L("Clear filters", "Borrar filtros")) + "</button></div>") +
      (env() === "beta" ? '<p class="sl2-foot"><a href="#/resources/library">' + esc(L("Every resource in this preview, on one page", "Todos los recursos de esta vista previa en una página")) + " →</a></p>" : "") +
      '<dialog class="rv2-dlg" id="rv2-dlg" aria-labelledby="rv2-dlg-h"><div class="rv2-dlghead"><h2 class="sl2-h2" id="rv2-dlg-h"></h2><button type="button" class="btn" data-rv2-close>' + esc(L("Close", "Cerrar")) + '</button></div><ul class="rv2-opts" id="rv2-opts"></ul></dialog></div>';
  }
  function notHere() { return env() === "beta" ? L("Not in this preview", "No está en esta vista previa") : L("Not available on this site yet", "Aún no está disponible en este sitio"); }
  function id2short(id) { return { textbook: L("Textbook", "Libro de texto"), research: L("Research Center", "Investigación"), assignments: L("Assignment guides", "Guías de tareas"), rubrics: L("Rubrics", "Rúbricas") }[id]; }
  function openPick(id, btn) {
    var r = items().map(resolve).filter(function (x) { return x.it.id === id; })[0], dlg = doc.getElementById("rv2-dlg"); if (!r || !dlg) return;
    LAST = btn;
    doc.getElementById("rv2-dlg-h").textContent = T2(r.it.t);
    doc.getElementById("rv2-opts").innerHTML = r.pick.map(function (x) {
      return "<li>" + (x.ok ? a(x.href, esc(x.t), x.ext, "rv2-opt") + (x.note ? '<span class="rv2-optnote">' + esc(x.note) + "</span>" : "") : '<span class="rv2-opt is-off">' + esc(x.t) + ' <small>· ' + esc(notHere()) + "</small></span>") + "</li>";
    }).join("");
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    var f = dlg.querySelector(".rv2-opt[href]"); if (f) f.focus();
  }
  function redraw(focusSel) {
    var host = doc.querySelector(".rv2"); if (!host) return;
    var tmp = doc.createElement("div"); tmp.innerHTML = view(); host.replaceWith(tmp.firstChild);
    var f = focusSel && doc.querySelector(focusSel); if (f) { f.focus(); if (f.setSelectionRange && f.value != null) { var n = f.value.length; try { f.setSelectionRange(n, n); } catch (e) {} } }
  }
  doc.addEventListener("input", function (e) { if (e.target && e.target.id === "rv2-q") { Q = e.target.value; var host = doc.querySelector(".rv2"); if (!host) return;
    // redraw only the results (the search box keeps focus and caret)
    var tmp = doc.createElement("div"); tmp.innerHTML = view(); ["rv2-list", "rv2-none"].forEach(function () {});
    var nl = tmp.querySelector(".rv2-list") || tmp.querySelector(".rv2-none"), ol = host.querySelector(".rv2-list") || host.querySelector(".rv2-none");
    if (ol && nl) ol.replaceWith(nl); var c = host.querySelector(".rv2-count"), nc = tmp.querySelector(".rv2-count"); if (c && nc) c.textContent = nc.textContent; } });
  doc.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-rv2-g],[data-rv2-pick],[data-rv2-close],[data-rv2-clear]") : null; if (!t) return;
    if (t.hasAttribute("data-rv2-g")) { G = Number(t.getAttribute("data-rv2-g")); redraw('[data-rv2-g="' + G + '"]'); return; }
    if (t.hasAttribute("data-rv2-clear")) { Q = ""; G = 0; redraw("#rv2-q"); return; }
    if (t.hasAttribute("data-rv2-pick")) { openPick(t.getAttribute("data-rv2-pick"), t); return; }
    if (t.hasAttribute("data-rv2-close")) { var d = doc.getElementById("rv2-dlg"); if (d && d.close) d.close(); }
  });
  doc.addEventListener("close", function (e) { if (e.target && e.target.id === "rv2-dlg" && LAST && LAST.isConnected) LAST.focus(); }, true);
  // a link inside the picker: close the dialog first so the page underneath is usable after the route changes
  doc.addEventListener("click", function (e) { var l = e.target && e.target.closest ? e.target.closest("#rv2-dlg a[href^='#/']") : null; if (l) { var d = doc.getElementById("rv2-dlg"); if (d && d.close) { LAST = null; d.close(); } } }, true);
  root.SLResV2 = { on: on, view: view, env: env, items: function () { return items().map(resolve); }, norm: norm };
})(typeof window !== "undefined" ? window : this);

