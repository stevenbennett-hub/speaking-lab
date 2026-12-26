/* The Speaking Expedition (V2) on My Progress: PRIVATE integration build (Dec 15, 2026).
   Approved by Mr. Bennett for the next public development preview after the outstanding fixes and checks; built here on
   preview-phase1.1-rc1 (8c18877). The official student site never loads this file's view (beta builds only: html.sl-m1beta).
   Design baseline: Speaking-Lab-Everest-v2.html (SHA-256 fffe5d5e…8f84). Its sample data, mock lessons, illustrative
   reader, invented tips/labels and handoff controls are NOT carried over. Everything shown comes from existing records:
     - lessons and their titles: SLLearn.moduleProgress(1) / moduleEntry(1) (speakup-learn-v1; completion = each lesson's
       own requirement, with `by` kept: score, alternative, kept, override = teacher authorization, readiness);
     - the saved place: the lesson record's own card (SLLearn.core.resumeCard). "Continue where you left off" appears ONLY
       when that saved position exists; otherwise "Start lesson" opens the lesson, which begins with Check the Goal;
     - badges: data/lesson-badges.json names and claims; earned = this pathway's own badge date (SLSkill.gate().proficient).
       A teacher authorization completes a lesson but never awards its badge. No SkillScore numbers appear here;
     - camps: data/units.json titles and blurbs (the site's own Spanish dictionary through SL2.trText). Module 1 is the only
       tracked camp; Modules 2–6 are previews with their description only: no lesson entry, no links, no padlocks;
     - the journal prompt: the student's class journal (data/journals.json) for today's class meeting or the next one.
   It reads; it never writes storage, sends anything, adds rewards or changes scoring. Keyboard order: the primary action
   comes before the camps on every screen size. */
(function (root) {
  "use strict";
  var doc = root.document; if (!doc) return;
  var X = function () { return root.SL2 || {}; };
  function es() { return /^es/.test(doc.documentElement.lang || ""); }
  function dark() { return doc.documentElement.getAttribute("data-theme") === "dark"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(v) { if (!v) return ""; if (typeof v === "string") return v; return es() ? (v.es || v.en) : v.en; }
  function tr(s) { try { return X().trText ? X().trText(s) : s; } catch (e) { return s; } }

  /* New student-facing wording (DRAFT; English from the approved V2 design where it exists; Spanish pending fluent review). */
  var T = {
    kick: ["My Progress · Mount Everest", "Mi progreso · Monte Everest"],
    h: ["The Speaking Expedition", "La expedición de oratoria"],
    lead: ["Public speaking can feel like a mountain. Take it one step at a time.", "Hablar en público puede parecer una montaña. Avanza paso a paso."],
    base: ["Module 1 · Base Camp", "Módulo 1 · Campamento base"],
    start: ["Start lesson", "Empezar la lección"],
    cont: ["Continue where you left off", "Continuar donde lo dejé"],
    startNote: ["Opens with Check the Goal.", "Empieza con «Revisa la meta»."],
    card: ["Card {k} of {n}", "Tarjeta {k} de {n}"],
    allDone: ["Module 1 complete", "Módulo 1 completo"],
    allDoneNote: ["Every Module 1 lesson is complete. Your teacher will guide the move to Module 2.", "Todas las lecciones del Módulo 1 están completas. Tu docente guiará el paso al Módulo 2."],
    review: ["Review Module 1", "Repasar el Módulo 1"],
    details: ["View lesson details", "Ver lecciones"],
    lessons: ["Module 1 lessons complete", "Lecciones completas del módulo 1"],
    badges: ["Badges earned", "Insignias obtenidas"],
    route: ["Expedition route", "Ruta de la expedición"],
    module: ["Module", "Módulo"],
    current: ["Current", "Actual"], reached: ["Reached", "Alcanzado"], preview: ["Preview", "Vista previa"],
    previewNote: ["Route preview only. Your teacher sets the next module.", "Vista previa. Tu docente decide cuándo empezar el próximo módulo."],
    m1Progress: ["{d} of {n} lessons complete", "{d} de {n} lecciones completas"],
    journal: ["Class journal", "Diario de clase"],
    journalN: ["Journal {n}", "Diario {n}"],
    journalToday: ["Today's prompt", "Tema de hoy"], journalNext: ["Next class", "Próxima clase"],
    journalWrite: ["Write it by hand in your journal notebook.", "Escríbelo a mano en tu cuaderno de diario."],
    journalNone: ["Choose your class periods on Today's Learning to see your journal prompt.", "Elige tus periodos de clase en El aprendizaje de hoy para ver el tema de tu diario."],
    shelf: ["My badges", "Mis insignias"],
    shelfLead: ["Select a badge for details.", "Selecciona una insignia."],
    earned: ["Earned", "Obtenida"], notYet: ["Not yet earned", "Aún no obtenida"],
    badgeEarned: ["Badge earned", "Insignia obtenida"], badgeNot: ["Badge not yet earned", "Insignia aún no obtenida"],
    lessonDone: ["Lesson complete", "Lección completada"], lessonGoing: ["In progress", "En curso"], lessonNew: ["Not started", "Sin empezar"],
    close: ["Close", "Cerrar"],
    scene: ["Duke at Everest Base Camp", "Duke en el campamento base del Everest"], sceneDark: [" with his headlamp on", " con la linterna encendida"],
    camps: [["Base Camp", "Charting the Course", "Exploration Ridge", "The Ascent", "Discovery Point", "The Summit"],
      ["Campamento base", "Trazando el rumbo", "Cresta de exploración", "El ascenso", "Punto de descubrimiento", "La cumbre"]]
  };
  /* Approved wording reused from the site (skillscore.js, G-1 Dec 7): a teacher authorization, kept apart from the badge. */
  var OVR = ["Teacher-authorized", "Autorizado por el profesor"], OVR2 = ["Complete; badge still to earn.", "Completada; insignia por ganar."];
  function t(k, vars) { var v = T[k]; var s = Array.isArray(v[0]) ? v[es() ? 1 : 0] : v[es() ? 1 : 0]; if (vars) Object.keys(vars).forEach(function (q) { s = s.split("{" + q + "}").join(vars[q]); }); return s; }

  var POINTS = [[39,85],[46,71],[55,59],[47,46],[52,33],[56,20]];
  var PATH = "M33 94 Q40 92 39 85 C38 76 47 78 46 71 S56 66 55 59 S46 54 47 46 S53 40 52 33 S57 26 56 20";
  var ICONS = ["M4 4h24v17H14l-7 6v-6H4z M10 11h12m-12 5h7", "M4 26L15 5h3l10 21m-18-9h13", "M4 8h17l-5-5m5 5-5 5m12 11H11l5-5m-5 5 5 5", "M3 16h6l4-10 6 20 4-10h6", "M16 28S-2 15 6 7q5-4 10 2 5-6 10-2 8 8-10 21z", "M10 6a6 6 0 0 1 12 0v9a6 6 0 0 1-12 0zM5 14a11 11 0 0 0 22 0M16 25v5M10 30h12", "M16 3l11 4v9q0 8-11 13Q5 24 5 16V7zM10 15l4 4 8-8", "M4 6q5-2 12 3 7-5 12-3v21q-5-2-12 2-7-4-12-2zM16 9v20"];

  var BADGES = null;
  function badgesP() { return BADGES || (BADGES = (root.fetch ? root.fetch("data/lesson-badges.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : { badges: [] }; }) : Promise.resolve({ badges: [] })).catch(function () { return { badges: [] }; })); }
  function path() { try { return X().path && X().path() === "col" ? "col" : "hs"; } catch (e) { return "hs"; } }

  /* ---------- read the records (nothing is written) ---------- */
  function lockerEarned49(){try{return root.localStorage.getItem('speakup-locker49')==='earned'}catch(ignore){return false}}
  function projectWins() {
    return ["u2-topic-and-purpose","u2-credible-sources","u2-gale-search-strategies","u2-reading-research-notes"].map(function(id){return !!(root.SLBeta && root.SLBeta.projectEarned && root.SLBeta.projectEarned(id));});
  }
  function model() {
    var API = root.SLLearn; if (!API || !API.ready) return Promise.resolve(null);
    var pth = path();
    return API.ready.then(function () {
      return Promise.all([API.moduleProgress(1, pth), API.moduleEntry(1), badgesP(), root.SLSkill && root.SLSkill.ready ? root.SLSkill.ready.then(null, function () {}) : null]);
    }).then(function (v) {
      var P = v[0] || { lessons: [] }, E = v[1] || {}, G = v[2] || { badges: [] };
      var lessons = (P.lessons || []).map(function (x) {
        var rec = x.rec || {}, cards = [], k = -1, at = null;
        try { cards = API.core.cardsFor(x.L, pth); at = rec.card ? API.core.resumeCard(x.L, rec.card, cards) : null; } catch (e) { cards = []; }
        cards.forEach(function (c, i) { if (c.id === at) k = i; });
        var g = null; try { g = root.SLSkill && root.SLSkill.gate ? root.SLSkill.gate(x.lesson, pth) : null; } catch (e) { g = null; }
        return { id: x.lesson, title: pick(x.L.title), complete: !!x.complete, by: x.by || null, viewed: !!rec.viewed, finished: !!rec.finished,
          saved: k >= 0 ? k + 1 : null, total: cards.length, badgeOn: g && g.proficient ? g.proficient : null, authorized: !!(g && g.by === "override") };
      });
      var byId = {}; lessons.forEach(function (l) { byId[l.id] = l; });
      var badges = (G.badges || []).filter(function (b) { return b.unit === 1; }).map(function (b, i) {
        var l = byId[b.lesson] || null; return { id: b.id, lesson: b.lesson, name: pick(b.name), claim: pick(b.claim), icon: ICONS[i % ICONS.length], earned: !!(l && l.badgeOn), on: l && l.badgeOn, L: l };
      });
      if(root.SLBeta && root.SLBeta.projectEarned) projectWins().forEach(function(won,i){
        var id=["u2-topic-and-purpose","u2-credible-sources","u2-gale-search-strategies","u2-reading-research-notes"][i], name=i===2?tx47("Source Checker","Verificación de fuentes"):i===3?tx47("Evidence Checker","Verificación de evidencia"):i?(es()?"Planificación del discurso":"Speech Planner"):(es()?"Exploración del tema":"Topic Explorer");
        badges.push({id:"speech-project-"+i,lesson:id,name:name,earned:won,on:null,
          L:{id:id,title:("2."+(3+i)+" · ")+name,complete:won,finished:won},
          claim:i>=2?tx47("Answer both questions, reflect and get your Canvas code.","Responde ambas preguntas, reflexiona y obtén tu código de Canvas."):es()?"Responde ambas preguntas, reflexiona y obtén tu código de Canvas.":"Answer both questions, reflect and get your Canvas code.",
          icon:i?"M7 4H25V28H7Z M11 10H21 M11 16H21 M11 22H18":"M23 13a10 10 0 1 1-20 0 10 10 0 1 1 20 0M20 20L29 29"});
      });
      if(root.SLBeta && root.SLBeta.catalog47)badges.push({id:"locker49",lesson:"u1-symbols-and-meaning",name:tx47("Identity Unlocked","Identidad desbloqueada"),claim:tx47("In 1.3, open an item in Maya’s locker and answer the basketball question. This badge is for practice only.","En 1.3, abre un objeto del casillero de Maya y responde la pregunta sobre el balón. Esta insignia es solo de práctica."),icon:"M7 4H25V28H7Z M11 9H21 M11 13H21 M11 20V23",earned:lockerEarned49(),L:byId["u1-symbols-and-meaning"]||null});
      var nextL = E.lesson ? byId[E.lesson] : null;
      if (!nextL) nextL = lessons.filter(function (l) { return !l.complete; })[0] || null;
      var done = lessons.filter(function (l) { return l.complete; }).length;
      return { lessons: lessons, total: P.total || lessons.length, done: done, badges: badges, earned: badges.filter(function (b) { return b.earned; }).length, next: nextL, allDone: lessons.length > 0 && done === lessons.length };
    });
  }
  function journal() {
    var D = root.SL_DATA || {}, S = root.SLSchedule, g = X().group ? X().group() : null, C = D.calendar || {};
    if (!g || !S || !S.meetings || !C.semesterStart) return null;
    var today = X().today ? X().today() : null, sem = today && today >= C.semesterStart.spring ? "spring" : "fall";
    var ms = []; try { ms = S.meetings({ start: C.semesterStart[sem], group: g, cal: C, units: D.units.units, journals: D.journals.journals, overrides: D.overrides }); } catch (e) { ms = []; }
    var m = ms.filter(function (x) { return x.date === today && x.journal; })[0], when = "journalToday";
    if (!m) { m = ms.filter(function (x) { return x.date > today && x.journal; })[0]; when = "journalNext"; }
    return m ? { j: m.journal, when: when } : null;
  }

  /* ---------- draw ---------- */
  function units() { return ((root.SL_DATA || {}).units || {}).units || []; }
  function primaryHtml(M) {
    var l = M.next, h, note, btn, href;
    if (M.allDone || !l) { h = t("allDone"); note = t("allDoneNote"); btn = t("review"); href = "#/m1beta"; }
    else if (l.saved) { h = l.title; note = t("card", { k: l.saved, n: l.total }); btn = t("cont"); href = "#/concept/" + encodeURIComponent(l.id); }
    else { h = l.title; note = t("startNote"); btn = t("start"); href = "#/concept/" + encodeURIComponent(l.id); }
    return '<div class="xpd-card xpd-next" data-xpd-next><span class="xpd-micro">' + esc(t("base")) + '</span><h3 class="xpd-nh">' + esc(h) + "</h3><p>" + esc(note) + "</p>" +
      '<a class="btn primary xpd-primary" href="' + href + '" data-xpd-primary data-xpd-kind="' + (M.allDone || !l ? "done" : l.saved ? "continue" : "start") + '">' + esc(btn) + ' <span aria-hidden="true">→</span></a>' +
      '<button type="button" class="xpd-quiet" data-xpd-details>' + esc(t("details")) + ' <span aria-hidden="true">→</span></button></div>';
  }
  function statsHtml(M) {
    return '<div class="xpd-card xpd-stats"><div><strong>' + M.done + " / " + M.total + "</strong><small>" + esc(t("lessons")) + "</small></div><div><strong>" + M.earned + " / " + M.badges.length + "</strong><small>" + esc(t("badges")) + "</small></div></div>";
  }
  function mapHtml(M) {
    return '<div class="xpd-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="' + PATH + '" class="xpd-trail-under" vector-effect="non-scaling-stroke" fill="none"/><path d="' + PATH + '" class="xpd-trail" vector-effect="non-scaling-stroke" fill="none"/></svg>' + POINTS.map(function (p, i) {
      var state = M.g47?(M.i47===i?'current':M.count47[i]?'reached':'preview'):i ? 'preview' : (M.allDone ? 'reached' : 'current');
      return '<button type="button" aria-label="'+esc(t("module")+" "+(i+1)+" · "+T.camps[es()?1:0][i]+(M.g47?" · "+M.count47[i]+tx47(" of "," de ")+M.g47[i].length:""))+'" '+(state==="current"?'aria-current="step" ':'')+'data-xpd-camp="'+(i+1)+'" class="xpd-pin is-' + state + '" style="left:' + p[0] + '%;top:' + p[1] + '%">' + (i+1) + (i===5?'<i class="flag47"></i>':'')+'</button>';
    }).join('') + '</div>';
  }
  function campsHtml(M) {
    var U = units(), names = T.camps[es() ? 1 : 0];
    return '<ol class="xpd-camps" aria-label="' + esc(t("route")) + '">' + POINTS.map(function (p, i) {
      var u = U[i] || { id: i + 1, title: "" }, st = M.g47?(i===M.i47?'current':M.count47[i]?'reached':'preview'):i === 0 ? (M.allDone ? "reached" : "current") : "preview";
      return '<li style="--x:' + (p[0] + 2) + "%;--y:" + p[1] + '%"><button type="button" class="xpd-camp is-' + st + '" data-xpd-camp="' + (i + 1) + '"' + ((M.g47 ? M.i47===i : i === 0 && !M.allDone) ? ' aria-current="step"' : "") + '>' +
        '<span class="xpd-num" aria-hidden="true">' + (st === "reached" ? "✓" : i + 1) + '</span><span class="xpd-cl"><span class="xpd-cn">' + esc(names[i]) + "</span><small>" + esc(t("module")) + " " + u.id + '<span class="xpd-ut"> · ' + esc(tr(u.title)) + "</span> · " + (M.g47?(M.count47[i]?'⚑ ':'')+M.count47[i]+' / '+M.g47[i].length:esc(t(st))) + "</small></span></button></li>";
    }).join("") + "</ol>";
  }
  function journalHtml() {
    var J = journal();
    if (!J) return '<div class="xpd-card xpd-duke"><b>' + esc(t("journal")) + "</b><p>" + esc(t("journalNone")) + ' <a href="#/today">→</a></p></div>';
    return '<div class="xpd-card xpd-duke"><b>' + esc(t("journal")) + '</b> <span class="xpd-small">' + esc(t(J.when)) + " · " + esc(t("journalN", { n: J.j.n })) + "</span><p>" + esc(pick(J.j.prompt)) + '</p><small class="xpd-small">' + esc(t("journalWrite")) + "</small></div>";
  }
  function shelfHtml(M) {
    return '<div class="xpd-card xpd-shelf"><div class="xpd-shelfh"><h3>' + esc(t("shelf")) + '</h3><p class="xpd-small">' + esc(t("shelfLead")) + '</p></div><ul class="xpd-badges">' + M.badges.map(function (b, j) {
      return '<li><button type="button" class="xpd-badge' + (b.earned ? " is-won" : "") + '" data-xpd-badge="' + esc(b.id) + '"><span class="xpd-medal" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="' + b.icon + '"/></svg></span>' +
        '<span class="xpd-bn">' + (b.earned ? '<span aria-hidden="true">✓ </span>' : "") + esc(b.name) + '</span><span class="sr"> · ' + esc(b.earned ? t("earned") : t("notYet")) + "</span></button></li>";
    }).join("") + "</ul></div>";
  }
  function tx47(en,sp){return es()?sp:en}
  function list47(){return root.SLBeta && root.SLBeta.catalog47 ? root.SLBeta.catalog47():[]}
  function snapshot47(M){
    var C=list47(), api=root.SLLearn, latest="", records={}, native={}, latestProject="",wins=projectWins()
    if(!C.length)return
    try{latest=root.localStorage.getItem("speakup-resume-preview")||""}catch(ignore){}
    M.lessons.forEach(function(l){native[l.id]=l})
    ;((api.manifest||{}).placements||[]).forEach(function(p){
      if(p.kind==="review")return
      var r=api.placementRecord && api.placementRecord(p.lesson+"@"+p.key)
      if(r && (r.finished||r.viewed) && !(records[p.lesson]||{}).finished) records[p.lesson]=r
    })
    var groups=POINTS.map(function(){return []})
    if(C.some(function(x){return x.mod===6})){
      var draft61={};try{draft61=JSON.parse(localStorage.getItem("speaking-lab.bitzer.lesson.1")||"{}")||{}}catch(_){}
      groups[5].push({id:"u6-why-speak-now",title:tx47("Why Speak Now?","¿Por qué hablar ahora?"),number:"6.1",done:!!draft61.done,started:!!draft61.i,badge:""});
      var draft62={};try{draft62=JSON.parse(localStorage.getItem("speaking-lab.two-voices.62")||"{}")||{}}catch(_){}
      groups[5].push({id:"u6-two-voices",title:tx47("Two Voices, One Movement","Dos voces, un movimiento"),number:"6.2",done:!!draft62.earned,started:!!draft62.i,badge:""})
    }
    C.forEach(function(x){
      var i=x.mod-1, a=groups[i], rec=records[x.id]||{}, orig=native[x.id], started=!!rec.viewed, done=root.SL79?.catalog[x.id]?root.SL79.earned(x.id):orig?orig.complete:!!rec.finished
      var j=["u2-topic-and-purpose","u2-credible-sources","u2-gale-search-strategies","u2-reading-research-notes"].indexOf(x.id), name=pick(x.title)
      if(j>=0){
        var number="2."+(3+j), save=null
        for(var k=0;k<2&&!save;k++)try{save=JSON.parse(root[k?"sessionStorage":"localStorage"].getItem(j>=2?((k?"slpreview:":"")+"sl:"+number+":split:v1"):(k?"slpreview:":"")+"sl30:"+number))}catch(ignore){}
        if(j===3)try{save=JSON.parse(root.localStorage.getItem('slpreview:google26:v4')||'null')||save;if(save.i)save={...save,k:save.i}}catch(ignore){}
        done=wins[j];started=!!(save&&(save.k||save.n||save.resume29||save.complete||Object.keys(save.answers||{}).length))
        if(started)latestProject=x.id
        name=j===3?tx47("Google Is Not Your Source","Google no es tu fuente"):j>=2?name:j?tx47("Build Your Speech Plan","Planifica tu discurso"):tx47("Discover Your Person","Descubre a tu protagonista")
      }
      var badge=M.badges.filter(function(b){return b.lesson===x.id&&b.earned}).map(function(b){return b.name}).join(" · ")
      a.push({id:x.id,title:name,number:x.mod+"."+(a.length+(x.mod===6?2:1)),done:!!done,started:started||!!(orig&&orig.viewed),badge:badge})
    })
    var all=[].concat.apply([],groups)
    if(latestProject && !latest.startsWith("u2-") && !(records[latest]||{}).viewed && !(native[latest]||{}).viewed)latest=latestProject
    if(!latest || !C.some(function(l){return l.id===latest}))latest=latestProject
    var last=all.find(function(l){return l.id===latest})||all.slice().reverse().find(function(l){return l.started||l.done})
    M.g47=groups;M.last47=last&&last.id;M.i47=last?Number(last.number[0])-1:0
    M.count47=groups.map(function(a){return a.filter(function(l){return l.done}).length})
    M.course47=all.filter(function(l){return l.done}).length+" / "+all.length
  }
  function progress47(M){
    var i=M.i47,a=M.g47[i],d=M.count47[i],last=a.find(function(l){return l.id===M.last47})
    var next=last||a.find(function(l){return l.started&&!l.done})||a.find(function(l){return !l.done})||a[0]
    var title=esc(T.camps[es()?1:0][i]),name=esc(t("module"))+" "+(i+1)
    var count=d+" / "+a.length
    function link(l){if(l.id==="u6-two-voices")return "two-voices.html?lang="+tx47("en","es");if(l.id==="u6-why-speak-now")return "why-speak-now.html?lang="+tx47("en","es");return "#/concept/"+encodeURIComponent(l.id)}
    var summary='<div class="xpd-card xpd-next" data-xpd-next><span class="xpd-micro">'+name+' · '+title+'</span><h3 class="xpd-nh">'+(next?next.number+" · "+esc(next.title):tx47("No lessons yet","Aún no hay lecciones"))+'</h3><p>'+count+' '+tx47('lessons complete','lecciones completadas')+'</p>'+
      (next?'<a class="btn primary xpd-primary" data-xpd-primary href="'+link(next)+'">'+(next.done?tx47("Review lesson","Repasar lección"):next.started?tx47("Continue learning","Continuar"):tx47("Start lesson","Empezar"))+' →</a>':'')+
      '<button class="xpd-quiet" type="button" data-xpd-details>'+tx47("See lessons","Ver lecciones")+' ↓</button></div>'
    var stats='<div class="xpd-card xpd-stats"><div><strong>'+count+'</strong><small>'+name+'</small></div><div><strong>'+M.earned+' / '+M.badges.length+'</strong><small>'+esc(t("badges"))+'</small></div></div>'
    var panel='<section class="xpd-card track47" aria-labelledby="heading47"><div class="bar47"><button type="button" data-move="-1" aria-label="'+tx47("Previous module","Módulo anterior")+'">←</button><div aria-live="polite"><h3 tabindex="-1" id="heading47">'+name+' · '+title+'</h3>'+count+' '+tx47("lessons complete","lecciones completadas")+'</div><button type="button" data-move="1" aria-label="'+tx47("Next module","Módulo siguiente")+'">→</button></div>'+
      '<progress value="'+d+'" max="'+(a.length||1)+'" aria-label="'+name+'"></progress><div class="list47" tabindex="0" role="region" aria-labelledby="heading47">'+a.map(function(l){
        return '<a '+(l===next?'data-focus47 ':'')+'href="'+link(l)+'"><span>'+l.number+' · '+esc(l.title)+'</span><small class="'+(l.done?'done47':'')+'">'+(l.badge?'🏅 '+esc(l.badge)+' · ':'')+(l.done?tx47("✓ Completed","✓ Completada"):l.started?tx47("Continue →","Continuar →"):tx47("Not started","Sin empezar"))+'</small></a>'
      }).join("")+'</div><div class="bottom47"><b>'+tx47("Course lessons completed","Lecciones completadas del curso")+' · '+M.course47+'</b><span>'+tx47("Badges earned","Insignias obtenidas")+' · '+M.earned+' / '+M.badges.length+'</span></div></section>'
    return {summary:summary,panel:panel}
  }
  function align47(){
    var item=doc.querySelector("#xpd-exp [data-focus47]")
    if(item){var list=item.parentNode;list.scrollTop+=item.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/3}
  }
  function select47(index,move){
    LAST.i47=(index+6)%6
    var b=doc.getElementById("xpd-exp")
    b.innerHTML=html(LAST);align47()
    var h=move?b.querySelector('[data-move="'+move+'"]'):doc.getElementById("heading47")
    h.focus({preventScroll:true})
    if(!move)doc.querySelector(".track47").scrollIntoView({block:"start"})
  }
  function totals118(M){
    var of=tx47(" of "," de "), wins=projectWins(), groups=M.g47||[M.lessons];
    var completed=groups.filter(function(g,i){return g.length && g.length===(M.g47?M.count47[i]:M.done)}).length;
    var rows=[
      [tx47("Modules","Módulos"),completed+of+groups.length,"M2 19L10 4l5 9 2-4 5 10H2M7 10l3 2 3-2"],
      [tx47("Lessons","Lecciones"),(M.course47||M.done+" / "+M.total).replace(" / ",of),"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
      [tx47("Badges","Insignias"),M.earned+of+M.badges.length,"M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-2 7 6-3 6 3-2-7M10 9l2 2 3-4"],
      [tx47("Speech prep","Preparación"),wins.filter(Boolean).length+of+wins.length,"M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"]
    ];
    return '<div class="xpTotals">'+rows.map(function(r){return '<div class="xpd-card"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+r[2]+'"/></svg><div>'+r[0]+'<strong>'+r[1]+'</strong></div></div>'}).join("")+'</div>';
  }
  function tip118(M){
    var i=M.i47||0, n=M.g47?M.count47[i]:M.done, total=M.g47?M.g47[i].length:M.total;
    if(n===total&&total)return tx47("Module complete! Tell a friend one skill you can use in your next speech.","¡Módulo terminado! Cuéntale a alguien qué habilidad usarás en tu próximo discurso.");
    if(i===5)return tx47("You’ve reached the final module! Take it one lesson at a time.","¡Llegaste al último módulo! Avanza una lección a la vez.");
    if(n===0)return tx47("Pick one skill to practice today. Try it out loud.","Elige una habilidad para practicar hoy. Pruébala en voz alta.");
    return tx47("Before your next lesson, explain one idea from the last one in your own words.","Antes de continuar, explica con tus propias palabras una idea de la lección anterior.");
  }
  function html(M) {
    var panel=M.g47?progress47(M):null;
    return '<div class="xpBoard" data-notr>'+totals118(M)+'<div class="xpStage">'+
      (panel?panel.summary:primaryHtml(M))+
      '<div class="xpPeak"><div class="xpTitle"><h2 class="xpd-h" id="xpd-h">'+esc(t("h"))+'</h2><b>'+tx47("Every step counts.","Cada paso cuenta.")+'</b></div>'+
      '<div role="group" aria-label="'+esc(t("route"))+'">'+mapHtml(M)+'</div></div></div>'+
      '<div class="xpd-card xpTip"><b><svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor"><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/><path d="M6 24Q16 4 26 24Q28 32 16 27Q4 32 6 24"/></svg>'+tx47("Duke’s Trail Tip","Consejo de Duke")+'</b> '+tip118(M)+'</div></div>'+
      (panel?panel.panel:"")+journalHtml()+shelfHtml(M)+
      '<dialog class="xpd-dlg" id="xpd-dlg" aria-labelledby="xpd-dlg-h"><div class="xpd-dlgrow"><h3 id="xpd-dlg-h"></h3><button type="button" class="btn xpd-close" data-xpd-close></button></div><div id="xpd-dlg-b"></div></dialog>';
  }

  /* ---------- dialogs: camps and badges ---------- */
  var LAST = null, OPENER = null;
  function show(title, body, opener) {
    var d = doc.getElementById("xpd-dlg"); if (!d) return;
    OPENER = opener || doc.activeElement;
    doc.getElementById("xpd-dlg-h").textContent = title; doc.getElementById("xpd-dlg-b").innerHTML = body;
    var c = d.querySelector("[data-xpd-close]"); c.textContent = t("close");
    if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", "");
    c.focus();
  }
  function lessonState(l) {
    if (!l) return "";
    if (l.complete) return l.by === "override" ? t("lessonDone") + " · " + OVR[es() ? 1 : 0] : t("lessonDone");
    return l.viewed ? t("lessonGoing") + (l.saved ? " · " + t("card", { k: l.saved, n: l.total }) : "") : t("lessonNew");
  }
  function campBody(i, M) {
    var u = units()[i - 1] || {};
    var b = '<p class="xpd-micro">' + esc(t("module")) + " " + i + "</p><h4>" + esc(tr(u.title)) + "</h4><p>" + esc(tr(u.blurb)) + "</p>";
    if (i === 1) b += "<p><b>" + esc(t("m1Progress", { d: M.done, n: M.total })) + '</b></p><p><button type="button" class="btn primary" data-xpd-details>' + esc(t("details")) + "</button></p>";
    else b += '<p class="xpd-small">' + esc(t("previewNote")) + "</p>";
    return b;
  }
  function badgeBody(b) {
    var lines = "<p>" + esc(b.claim) + "</p><ul class=\"xpd-facts\">" +
      "<li>" + esc(b.earned ? t("badgeEarned") + (b.on && X().fmtLong ? " · " + X().fmtLong(b.on) : "") : t("badgeNot")) + "</li>" +
      "<li>" + esc((b.L ? b.L.title + ": " : "") + lessonState(b.L)) + "</li>" +
      (b.L && b.L.complete && b.L.by === "override" && !b.earned ? "<li>" + esc(OVR2[es() ? 1 : 0]) + "</li>" : "") + "</ul>" +
      (b.L ? '<p><a class="btn" href="#/concept/' + encodeURIComponent(b.L.id) + '">' + esc(b.L.title) + " →</a></p>" : "");
    return lines;
  }
  function toDetails() {
    var d = doc.getElementById("xpd-dlg"); if (d && d.open) d.close();
    var h = doc.getElementById("sk-journey-h") || doc.getElementById("sk-journey");
    if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true }); }
  }
  doc.addEventListener("click", function (e) {
    var move=e.target.closest&&e.target.closest("#xpd-exp [data-move]");
    if(move&&LAST&&LAST.g47){var inc=Number(move.getAttribute("data-move"));select47(LAST.i47+inc,inc);return}
    var el = e.target.closest ? e.target.closest("[data-xpd-camp],[data-xpd-badge],[data-xpd-close],[data-xpd-details]") : null; if (!el || !LAST) return;
    if (el.hasAttribute("data-xpd-details")) { e.preventDefault(); if(LAST.g47){select47(LAST.i47);return} toDetails(); return; }
    if (el.hasAttribute("data-xpd-close")) { var d = doc.getElementById("xpd-dlg"); if (d) d.close(); return; }
    if (el.hasAttribute("data-xpd-camp")) { var i = Number(el.getAttribute("data-xpd-camp")); if(LAST.g47){select47(i-1);return} show(T.camps[es() ? 1 : 0][i - 1], campBody(i, LAST), el); return; }
    var b = LAST.badges.filter(function (x) { return x.id === el.getAttribute("data-xpd-badge"); })[0]; if (b) show(b.name, badgeBody(b), el);
  });
  doc.addEventListener("close", function (e) { if (e.target && e.target.id === "xpd-dlg" && OPENER && OPENER.focus && doc.contains(OPENER)) OPENER.focus(); }, true);

  /* ---------- placement on My Progress ---------- */
  var BUSY = false;
  function expeditionNav(){
    var nav=doc.querySelector("header nav.links");
    if(!nav||!nav.querySelector("[data-heritage]"))return;
    var previous=nav.querySelector(".xpMenus");
    if(!/^#\/progress(\/|$)/.test(location.hash)){if(previous)previous.remove();return}
    var menus=doc.createElement("div");
    menus.className="xpMenus";menus.setAttribute("data-notr","");
    [[tx47("Resources","Recursos"),"a[href='#/resources'],[data-climb],[data-research68],[data-speechtube],[data-heritage]"],
     [tx47("More","Más"),"a[href='#/calendar'],[data-arena55],[data-m1b-games],[data-m1b-about]"]].forEach(function(pair){
      var d=doc.createElement("details"),s=doc.createElement("summary"),list=doc.createElement("div");
      s.textContent=pair[0];d.appendChild(s);d.appendChild(list);menus.appendChild(d);
      Array.from(nav.children).filter(function(el){return el.matches(pair[1])}).forEach(function(el){
        var a=doc.createElement("a");a.href=el.getAttribute("href");a.textContent=el.textContent;
        list.appendChild(a)
      });
      d.addEventListener("toggle",function(){if(d.open)menus.querySelectorAll("details").forEach(function(x){if(x!==d)x.open=false})});
    });
    if(previous&&previous.textContent===menus.textContent&&previous.lang===doc.documentElement.lang)return;
    menus.lang=doc.documentElement.lang;
    if(previous)previous.replaceWith(menus);else nav.appendChild(menus);
  }
  function closeMenus(e){
    doc.querySelectorAll(".xpMenus details[open]").forEach(function(d){
      if(e.key==="Escape"||!d.contains(e.target)||e.target.closest("a")){
        d.open=false;if(e.key==="Escape")d.querySelector("summary").focus()
      }
    })
  }
  doc.addEventListener("click",closeMenus);
  doc.addEventListener("keydown",function(e){if(e.key==="Escape")closeMenus(e)});
  function place() {
    if(doc.documentElement.classList.contains("sl-m1beta"))expeditionNav();
    if (!doc.documentElement.classList.contains("sl-m1beta")) return;            // beta/preview builds only
    if (!/^#\/progress(\/|$)/.test(location.hash || "")) return;
    var main = doc.querySelector("#sl2 .app-ach"); if (!main || BUSY) return;
    var box = doc.getElementById("xpd-exp"), k = (es() ? "es" : "en") + "|" + (dark() ? "d" : "l") + "|" + (location.hash || "");
    k += "|" + list47().length + "|" + projectWins().join("-")+"|"+lockerEarned49();
    var rc = doc.getElementById("m1b-recent");   // the Expedition leads the page: before "Recently completed" (js/beta.js)
    if (box && rc && rc.parentNode === main && (box.compareDocumentPosition(rc) & 2)) main.insertBefore(box, rc);
    if (box && box.getAttribute("data-k") === k) return;
    if (!box) {
      box = doc.createElement("section"); box.id = "xpd-exp"; box.className = "ex"; box.setAttribute("aria-labelledby", "xpd-h");
      var h1 = main.querySelector(":scope > h1"), at = main.querySelector(":scope > .sl2-meta") || h1;
      if (rc && rc.parentNode === main) main.insertBefore(box, rc); else if (at && at.nextSibling) main.insertBefore(box, at.nextSibling); else main.insertBefore(box, main.firstChild);
    }
    box.setAttribute("data-k", k); BUSY = true;
    model().then(function (M) {
      BUSY = false; if (!M) return;
      var b = doc.getElementById("xpd-exp"); if (!b) return;
      snapshot47(M);LAST = M; b.innerHTML = html(M);align47(); b.setAttribute("data-xpd-ready", "1");
    }, function (er) { BUSY = false; try { console.warn("expedition", er); } catch (x) {} });
  }
  if (root.MutationObserver) {
    new root.MutationObserver(function () { place(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang", "data-theme"] });
    // A reload or bookmark on #/progress draws My Progress after this file loads, anywhere under <body>: watch the whole
    // body, at most once per animation frame (place() returns at once when nothing changed).
    var queued = false, mo = new root.MutationObserver(function () { if (queued) return; queued = true; (root.requestAnimationFrame || setTimeout)(function () { queued = false; place(); }); });
    var watch = function () { if (doc.body) mo.observe(doc.body, { childList: true, subtree: true }); };
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", watch); else watch();
  }
  root.addEventListener("hashchange", function () { setTimeout(place, 0); });
  setTimeout(place, 0);
  root.addEventListener("pageshow",place); root.addEventListener("storage",function(e){if(!e.key||e.key.indexOf("slpreview:sl30:")===0)place();});
  root.SLExpedition = { model: model, place: place };
})(typeof window !== "undefined" ? window : globalThis);
