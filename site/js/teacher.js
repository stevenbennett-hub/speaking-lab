/* Speak Up | The Speaking Lab — Teacher Lesson Manager, presentation mode, substitute and weekly plans (Slice 5).
   Opens only in teacher view (a classroom pacing control, NOT secure sign-in: the site is public).
   Drafts are saved in THIS browser (speakup-teacher-drafts-v1). Saving never reaches student devices: you
   export the changed files (lessons.json, journals.json, overrides.json) and commit them to GitHub.
   Edits use the existing files and the existing schedule engine; the district calendar and pacing guide are
   never changed. No GitHub credentials, passwords or tokens are stored here. */
(function () {
  "use strict";
  const S = window.SLSchedule, M = window.SLManage, X = window.SL2, D = window.SL_DATA;
  if (!X || !M) return;
  const PUB = window.SL_PUBLISHED || D;
  const { h, L, pick, ICON } = X;
  const DKEY = "speakup-teacher-drafts-v1", PREV = "speakup-teacher-preview", SIZE = "speakup-present-size";
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const clone = x => JSON.parse(JSON.stringify(x));
  const es = () => lang === "es";
  const teacher = () => window.SLAccess && SLAccess.teacherOn();

  /* ---------- drafts (this browser only) ---------- */
  function loadDrafts() { try { const d = JSON.parse(get(DKEY) || "null"); if (d && d.drafts) return d.drafts; } catch (e) {} return null; }
  let W = (() => { const d = loadDrafts() || {}; const o = {}; M.EDITABLE.forEach(k => { o[k] = d[k] ? d[k] : clone(PUB[k]); }); o.playbook = d.playbook || {}; return o; })();
  const fullData = () => ({ ...PUB, ...W });
  function saveDrafts() { put(DKEY, JSON.stringify({ kind: "speakup-teacher-drafts", saved: X.today(), drafts: W })); }
  // Instructor Playbook drafts (js/playbook.js) are exported here too, as site/data/playbook/unit-N.json.
  const changedFiles = () => M.changed(PUB, W).concat(window.SLPlaybook && SLPlaybook.changed ? SLPlaybook.changed(W.playbook) : []).concat(window.SLChecklist && SLChecklist.changed ? SLChecklist.changed() : []);

  /* ---------- semester and group context (the manager's own, not the student's) ---------- */
  let sem = (S.semesterOf(D.calendar, X.today()) || "fall"), grp = (classGroup === "odd" || classGroup === "even") ? classGroup : "odd";
  const startOf = s => D.calendar.semesterStart[s];
  /** Run page functions as if the course started on this semester's start date. */
  function withStart(fn) { const s0 = startDate; startDate = startOf(sem); try { return fn(); } finally { startDate = s0; } }
  const weeksFor = () => S.courseWeeks(startOf(sem), D.calendar, W.overrides);
  const classDays = g => { const v = weeksFor(); return S.lessonDates(v, g, D.calendar); };
  const dateRange = w => { const v = weeksFor(), d = v.weeks[w - 1]; return d && d.length ? `${X.fmtShort(d[0])} – ${X.fmtShort(d[d.length - 1])}` : L("no class days", "sin días de clase"); };
  function plannedDates(key) { // dates this planned day is taught, per group, this semester
    const w = Number(key.slice(1, 3)), k = Number(key.slice(4)) - 1, out = {};
    withStart(() => ["odd", "even"].forEach(g => { const it = weekPlan(w, g).find(x => x.k === k); out[g] = it && it.date ? isoD(it.date) : null; }));
    return out;
  }

  /* ---------- small UI helpers ---------- */
  const badge = (st, langName) => `<span class="tm-st is-${st}">${langName}: ${st === "approved" ? L("approved", "aprobado") : L("draft", "borrador")}</span>`;
  const statusBadges = o => badge((o || {}).en || "draft", "EN") + " " + badge((o || {}).es || "draft", "ES");
  const missingEs = o => o && String(o.en || "").trim() && !String(o.es || "").trim() ? ` <span class="tm-miss">${L("Spanish missing", "Falta español")}</span>` : "";
  const fieldPair = (id, label, o, rows) => `<fieldset class="tm-pair"><legend>${label}${missingEs(o)}</legend>
      <label>English<textarea id="${id}-en" rows="${rows || 2}">${h((o && o.en) || "")}</textarea></label>
      <label lang="es">Español<textarea id="${id}-es" rows="${rows || 2}">${h((o && o.es) || "")}</textarea></label></fieldset>`;
  const listPair = (id, label, o, help) => `<fieldset class="tm-pair"><legend>${label}${o && o.en && o.en.length && (!o.es || o.es.length !== o.en.length || o.es.some(x => !x)) ? ` <span class="tm-miss">${L("Spanish missing", "Falta español")}</span>` : ""}</legend>${help ? `<p class="sl2-small">${help}</p>` : ""}
      <label>English <span class="sl2-small">${L("(one per line)", "(uno por línea)")}</span><textarea id="${id}-en" rows="4">${h(((o && o.en) || []).join("\n"))}</textarea></label>
      <label lang="es">Español <span class="sl2-small">${L("(one per line)", "(uno por línea)")}</span><textarea id="${id}-es" rows="4">${h(((o && o.es) || []).join("\n"))}</textarea></label></fieldset>`;
  const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
  const pairVal = id => ({ en: val(id + "-en"), es: val(id + "-es") });
  const listVal = id => ({ en: val(id + "-en").split("\n").map(x => x.trim()).filter(Boolean), es: val(id + "-es").split("\n").map(x => x.trim()).filter(Boolean) });
  const opt = (v, t, sel) => `<option value="${h(v)}"${sel ? " selected" : ""}>${h(t)}</option>`;
  function download(name, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  let flash = "";
  const say = msg => { flash = msg; };

  /* ---------- manager shell ---------- */
  const TABS = [["workspace", L("Workspace", "Espacio de trabajo")], ["calendar", L("Calendar", "Calendario")], ["week", L("Week planner", "Plan semanal")], ["schedule", L("Schedule and releases", "Horario y aperturas")], ["journals", L("Journal library", "Biblioteca de diarios")], ["review", L("Review", "Revisión")], ["publish", L("Publish", "Publicar")], ["year", L("New semester or year", "Nuevo semestre o año")], ["guide", L("Teaching guide", "Guía para enseñar")], ["playbook", L("Playbook", "Guía docente")], ["concepts", L("Concept lessons", "Lecciones de concepto")], ["health", L("Schedule health", "Salud del horario")]];
  function shell(tab, body) {
    const ch = changedFiles();
    return `<div class="wrap sl2 tm" id="sl2-main" data-notr>
      <p class="sl2-back"><a href="#/">← ${L("Today", "Hoy")}</a></p>
      <h1 class="sl2-h1">${tab === "workspace" ? L("Teacher Workspace", "Espacio de trabajo del profesor") : L("Teacher Lesson Manager", "Administrador de lecciones")}</h1>
      <p class="tm-note" role="note">${L("Teacher view is a convenience and classroom pacing control, not secure sign-in. Your edits are saved as drafts in this browser only. Students see nothing until you export the changed files and commit them to GitHub (Publish tab).", "La vista del maestro es una comodidad y un control del ritmo de la clase, no un inicio de sesión seguro. Tus cambios se guardan como borradores solo en este navegador. Los estudiantes no ven nada hasta que exportes los archivos cambiados y los subas a GitHub (pestaña Publicar).")}
        ${ch.length ? ` <b>${L(`Unpublished changes: ${ch.map(c => c.path.split("/").pop()).join(", ")}.`, `Cambios sin publicar: ${ch.map(c => c.path.split("/").pop()).join(", ")}.`)}</b>` : ""}</p>
      <div class="tm-ctx">
        <label>${L("Semester", "Semestre")} <select data-tm-sem>${opt("fall", L("Fall 2026", "Otoño 2026"), sem === "fall")}${opt("spring", L("Spring 2027", "Primavera 2027"), sem === "spring")}</select></label>
        <label>${L("Class group", "Grupo")} <select data-tm-grp>${opt("odd", groupLabel("odd", es()) + " · " + GROUPS.odd.d[es() ? 1 : 0], grp === "odd")}${opt("even", groupLabel("even", es()) + " · " + GROUPS.even.d[es() ? 1 : 0], grp === "even")}</select></label>
        <a class="btn" href="#/present/${grp}">${L("Present today's lesson", "Presentar la lección de hoy")}</a>
      </div>
      <nav class="sl2-tabs" aria-label="${L("Lesson Manager sections", "Secciones del administrador")}">${TABS.map(([k, t]) => `<a href="#/teacher/${k}"${tab === k ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
      ${flash ? `<p class="tm-flash" role="status">${h(flash)}</p>` : ""}
      ${body}</div>`;
  }
  function viewTeacher(r) {
    if (!teacher()) return `<div class="wrap sl2" id="sl2-main" data-notr><h1 class="sl2-h1">${L("Teacher Lesson Manager", "Administrador de lecciones")}</h1>
      <p>${L("Open teacher view first: on My course, choose Teacher and enter the teacher view code.", "Primero abre la vista del maestro: en Mi curso, elige Maestro y escribe el código.")}</p><p><button type="button" class="btn" data-sl2-teacher="1">${L("Teacher", "Maestro")}</button></p></div>`;
    const [tab, a1, a2] = r.args.length ? r.args : ["workspace"];   // TA6.2: the Teacher Workspace landing opens first
    let body = "";
    try {
      body = tab === "workspace" ? tabWorkspace() : tab === "week" ? tabWeek(Number(a1) || currentWeek()) : tab === "day" ? tabLesson(a1) : tab === "date" ? tabDate(a1) : tab === "schedule" ? tabSchedule()
        : tab === "journals" ? tabJournals(a1) : tab === "review" ? tabReview(a1) : tab === "publish" ? tabPublish() : tab === "year" ? tabYear() : tab === "concepts" ? tabConcepts() : tab === "health" ? tabHealth() : tab === "playbook" ? (window.SLPlaybook ? SLPlaybook.tab(a1, a2, pbCtx(), r.args[3], r.args[4]) : "") : tab === "guide" ? (window.SLTeachGuide ? SLTeachGuide.tab(a1, pbCtx()) : "") : tab === "print" ? null : tabCalendar();
    } catch (e) { console.error(e); body = `<p class="tm-err">${h(String(e.message || e))}</p>`; }
    if (tab === "print") return ["plan", "quick", "sub", "playbook"].includes(a1) && window.SLPlaybook ? SLPlaybook.print(a1, a2, pbCtx()) : printWeek(Number(a2) || currentWeek());
    const out = shell(tab === "day" ? "week" : tab === "date" ? "calendar" : tab, body); flash = ""; return out;
  }
  /* TA6.2 Teacher Workspace (TA6 plan §4, prototype teacher-landing.html; authorized Dec 2, 16:51): a landing page in front of
     the existing Lesson Manager tabs. Every card links to what already exists; nothing is duplicated and nothing here
     changes students' devices. Browser-local settings are never presented as classroom-wide controls. Neutral theme. */
  function fillCode(n) { const el = document.getElementById("tw-code"); if (!el || el.textContent !== "…") return; const LN = window.SLLearn; if (LN && LN.classCode) { el.textContent = LN.classCode(X.today()); return; } if ((n || 0) < 50) setTimeout(() => fillCode((n || 0) + 1), 200); }
  function tabWorkspace() {
    setTimeout(fillCode, 0);
    const t = X.today(), cur = X.currentUnitId ? X.currentUnitId() : 1, LN = window.SLLearn;
    const code = LN && LN.classCode ? LN.classCode(t) : null, ch = changedFiles();
    const draft = ch.length ? `<p class="tw-state is-draft">${L("Draft on this computer", "Borrador en esta computadora")}: ${h(ch.map(c => c.path.split("/").pop()).join(", "))}</p>` : `<p class="tw-state">${L("No unpublished drafts on this computer", "No hay borradores sin publicar en esta computadora")}</p>`;
    // What students in this group see (teacher view itself opens everything): the release date from the calendar and releases.
    const mods = D.units.units.map(u => { let at = null; try { at = S.unitReleaseAt(u.id, X.opts(grp)); } catch (e) {} const open = at && S.isOpen(at, X.now());
      return `<li><b>${L("Module", "Módulo")} ${u.id}</b> · ${!at ? L("Not scheduled", "Sin fecha") : open ? L(`Open for students since ${X.fmtAt(at)}`, `Abierto para los estudiantes desde el ${X.fmtAt(at)}`) : L(`Opens ${X.fmtAt(at)}`, `Se abre el ${X.fmtAt(at)}`)}</li>`; }).join("");
    const card = (ic, title, body, links) => `<li class="tw-card"><div class="tw-ic" aria-hidden="true">${ic}</div><h2 class="sl2-h3">${title}</h2>${body}${links ? `<p class="tw-links">${links}</p>` : ""}</li>`;
    return `<p class="sl2-lead">${L(`${X.fmtLong(t)} · ${grp === "odd" ? "odd" : "even"} group · Module ${cur}`, `${X.fmtLong(t)} · grupo ${grp === "odd" ? "impar" : "par"} · Módulo ${cur}`)}</p>
      <ul class="tw-grid">
        ${card("▶", L("Today’s instructional agenda", "Agenda de hoy"), `<p>${L("Quick Teach: the plan for today's class from the Instructor Playbook.", "Quick Teach: el plan de la clase de hoy del Manual del instructor.")}</p>`, `<a class="btn primary" href="#/teacher/playbook/${cur}/${t}">${L("Open Quick Teach", "Abrir Quick Teach")}</a> `)}
        ${card("#", L("Today’s class code", "Código de la clase de hoy"), `<p class="tw-code" id="tw-code">${code ? h(code) : "…"}</p><p class="sl2-small">${L("Teacher-led Classroom Mode. Derived from the date: a convenience, not security. It does not sync devices.", "Modo de clase dirigido por el profesor. Se deriva de la fecha: una comodidad, no seguridad. No sincroniza dispositivos.")}</p>`, "")}
        ${card("▦", L("Module opening dates", "Fechas de apertura de los módulos"), `<ul class="tw-mods">${mods}</ul><p class="sl2-small">${L("Defaults come from the calendar. Open Module Early is the same release field: a draft until you publish it with a release.", "Los valores predeterminados vienen del calendario. Abrir un módulo antes es el mismo campo de apertura: un borrador hasta que lo publiques con una versión.")}</p>${draft}`, `<a class="btn" href="#/teacher/schedule">${L("Schedule and releases", "Horario y aperturas")}</a> <a class="btn" href="#/teacher/publish">${L("Publish", "Publicar")}</a>`)}
        ${card("✎", L("Teacher guides", "Guías del profesor"), `<p>${L("The Teaching Guide, the Instructor Playbook and the late-enrollment essentials.", "La Guía de enseñanza, el Manual del instructor y lo esencial para inscripciones tardías.")}</p>
          <details class="tw-d7"><summary>${L("Late enrollment: essentials (D7)", "Inscripción tardía: lo esencial (D7)")}</summary>
          <p class="sl2-small">${L("Recommendations only: nothing is assigned automatically, no missing grade is created, and earlier lessons are never required before current instruction.", "Solo recomendaciones: nada se asigna automáticamente, no se crea ninguna calificación faltante y las lecciones anteriores nunca son requisito antes de la instrucción actual.")}</p>
          <ol><li><a href="#/concept/u1-classroom-orientation">${L("We Are Here to Learn (orientation)", "Estamos aquí para aprender (orientación)")}</a></li><li><a href="#/concept/u1-respectful-audience">${L("Respectful Classroom Communication", "Comunicación respetuosa en el aula")}</a></li><li><a href="#/speaking-way">${L("The Bulldog Speaking Way and PVLEGS", "The Bulldog Speaking Way y PVLEGS")}</a></li><li>${L("Essential communication foundations: your selection", "Fundamentos esenciales de la comunicación: tu selección")}</li><li>${L("The current module's objectives", "Los objetivos del módulo actual")}</li></ol></details>`, `<a class="btn" href="#/teacher/guide">${L("Teaching guide", "Guía de enseñanza")}</a> <a class="btn" href="#/teacher/playbook">${L("Instructor Playbook", "Manual del instructor")}</a>`)}
        ${card("◎", L("Student Preview", "Vista del estudiante"), `<p>${L("See Speaking Lab as a student: Master Tester Mode on the development preview keeps its own test records, and the teacher view previews any date.", "Ve Speaking Lab como un estudiante: el Modo de prueba en la vista previa de desarrollo guarda sus propios registros de prueba, y la vista del profesor muestra cualquier fecha.")}</p>`, `<a class="btn" href="#/">${L("Student dashboard", "Panel del estudiante")}</a> <a class="btn" href="#/teacher/calendar">${L("Preview a date", "Ver una fecha")}</a>`)}
        ${card("★", L("Learning progress and grading", "Progreso y calificación"), `<p>${L("The Module Learning Score and Show My Teacher arrive in a later checkpoint (TA6.3). Canvas remains the official gradebook.", "El Puntaje de aprendizaje del módulo y Mostrar a mi profesor llegarán en un punto de control posterior (TA6.3). Canvas sigue siendo el registro oficial de calificaciones.")}</p>`, `<a class="btn" href="#/teacher/review">${L("Review", "Revisión")}</a>`)}
      </ul>`;
  }
  /** What the Instructor Playbook (js/playbook.js) needs from the Lesson Manager: the chosen semester and group. */
  function pbCtx() {
    return { grp, sem, groupLabel: groupLabel(grp, false), semLabel: sem === "fall" ? "Fall 2026" : "Spring 2027",
      drafts: W.playbook, save: saveDrafts,
      meetings: () => withStart(() => S.meetings({ ...X.opts(grp), start: startOf(sem), overrides: W.overrides, journals: W.journals.journals })),
      model: d => withStart(() => X.lessonModel(d, grp)) };
  }
  function currentWeek() { const v = weeksFor(), w = S.courseWeekOf(X.today(), v); if (w) return w; const next = [].concat(...v.weeks).find(d => d > X.today()); return next ? S.courseWeekOf(next, v) : 1; }

  /* ---------- L5: concept lessons (read only): placements, dates for this semester and group, status, estimates ---------- */
  function tabConcepts() {
    const rows = withStart(() => S.meetings({ ...X.opts(grp), start: startOf(sem), overrides: W.overrides, journals: W.journals.journals })
      .map(m => { const dp = X.dayParts(null, m.extendOf || m.date, grp) || { keys: [], items: [] }; return { date: m.date, journal: !!m.journal, extendOf: m.extendOf || null, keys: dp.keys, agenda: dp.keys.reduce((n, k) => n + M.agendaCount(W.lessons.days[k]), 0) }; }));
    setTimeout(() => { if (window.SLLearn && SLLearn.conceptManager) SLLearn.conceptManager(document.getElementById("tm-concepts"), rows); }, 0);
    return `<section class="sl2-card"><h2 class="sl2-h2">${L("Concept lessons", "Lecciones de concepto")}</h2>
      <p>${L("Guided note-card lessons placed on planned days (data/learn/index.json). Read only: lessons arrive as files from the curriculum team, and only approved lessons reach students. Dates follow the schedule for the semester and group chosen above.", "Lecciones guiadas en tarjetas asignadas a días planeados (data/learn/index.json). Solo lectura: las lecciones llegan como archivos del equipo de currículo y solo las aprobadas llegan a los estudiantes. Las fechas siguen el horario del semestre y grupo elegidos arriba.")}</p>
      <div id="tm-concepts"><p class="sl2-small">${L("Loading…", "Cargando…")}</p></div>
      <p class="sl2-btns"><a class="btn" href="#/concept">${L("All concept lessons (preview)", "Todas las lecciones de concepto (vista previa)")}</a></p></section>`;
  }
  /* ---------- C8: Instructional Schedule Health report (read only; js/health.js) ---------- */
  function tabHealth() {
    setTimeout(() => { if (window.SLHealth && SLHealth.render) SLHealth.render(document.getElementById("tm-health")); }, 0);
    return `<section class="sl2-card"><h2 class="sl2-h2">${L("Schedule health", "Salud del horario")}</h2>
      <p>${L("Short weeks, checkpoints, speech time and heavy classes for both semesters, both period groups and both pathways, from the same planner as Today's Lesson. It recommends; it never changes the pacing guide, assignments or due dates.", "Semanas cortas, puntos de control, tiempo de discursos y clases cargadas para ambos semestres, grupos y trayectorias, con el mismo planificador que la Lección de hoy. Recomienda; nunca cambia la guía de ritmo, las tareas ni las fechas de entrega.")}</p>
      <p class="sl2-btns sl2-noprint"><button type="button" class="btn" data-sl2-print>${L("Print", "Imprimir")}</button></p>
      <div id="tm-health"><p class="sl2-small">${L("Loading…", "Cargando…")}</p></div></section>`;
  }
  /* ---------- calendar: every class day, preview, archive ---------- */
  function tabCalendar() {
    const t = X.today(), list = withStart(() => S.meetings({ ...X.opts(grp), start: startOf(sem), overrides: W.overrides, journals: W.journals.journals }));
    const rows = list.map(m => { const st = m.date < t ? L("Released", "Publicada") : m.date === t ? L("Today", "Hoy") : L("Upcoming", "Próxima");
      return `<tr class="${m.date === t ? "is-today" : ""}"><td><a href="#/teacher/date/${m.date}">${h(X.fmtLong(m.date))}</a></td><td>${m.week === 0 ? L("Start", "Inicio") : m.week}</td><td>${m.unit || "—"}</td><td>${m.journal ? `#${m.number} ${h(pick(m.journal.title || m.journal.focus))}` : L("No journal", "Sin diario")}</td><td>${[m.extendOf ? L("Extended lesson", "Lección extendida") : "", m.note ? h(m.note) : ""].filter(Boolean).join(" · ")}</td><td>${st}</td></tr>`; }).join("");
    return `<h2 class="sl2-h2">${L("Class days", "Días de clase")} · ${h(groupLabel(grp, es()))}</h2>
      <p class="sl2-small">${L("Every class meeting this semester for this group, with its journal. Open a day to preview it, present it, print a substitute plan or edit its lessons. Past days are the released-lesson archive.", "Cada clase de este semestre para este grupo, con su diario. Abre un día para verlo, presentarlo, imprimir un plan para suplente o editar sus lecciones. Los días pasados son el archivo de lecciones publicadas.")}</p>
      <div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col">${L("Date", "Fecha")}</th><th scope="col">${L("Week", "Semana")}</th><th scope="col">${L("Unit", "Unidad")}</th><th scope="col">${L("Journal", "Diario")}</th><th scope="col">${L("Notes", "Notas")}</th><th scope="col">${L("Status", "Estado")}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function tabDate(day) {
    if (!M.realDate(day)) return `<p>${L("Choose a date.", "Elige una fecha.")}</p>`;
    const mod = withStart(() => X.lessonModel(day, grp));
    if (!mod || !mod.meeting) return `<p><a href="#/teacher/calendar">← ${L("Calendar", "Calendario")}</a></p><p>${L("This group has no class on this day.", "Este grupo no tiene clase este día.")}</p>`;
    const m = mod.meeting, j = mod.journal;
    return `<p><a href="#/teacher/calendar">← ${L("Calendar", "Calendario")}</a></p>
      <h2 class="sl2-h2">${h(X.fmtLong(day))} · ${h(groupLabel(grp, es()))}</h2>
      <p>${L("Unit", "Unidad")} ${mod.unit} · ${mod.week === 0 ? L("Getting started", "Primeros días") : `${L("Week", "Semana")} ${mod.week}`} · ${L("Lesson:", "Lección:")} <b>${h(mod.title)}</b>${mod.extendOf ? ` · ${L("Extended from", "Extendida desde")} ${h(X.fmtShort(mod.extendOf))}` : ""}</p>
      <p>${j ? `${L("Journal", "Diario")} #${m.number} (${L("set", "grupo")} ${m.set}): ${h(pick(j.title || j.focus))}` : L("No journal for this class.", "Sin diario para esta clase.")}</p>
      <p class="sl2-btns"><a class="btn primary" href="#/present/${grp}/${day}">${L("Present", "Presentar")}</a> <a class="btn" href="#/sub/${grp}/${day}">${L("Substitute plan", "Plan para suplente")}</a> <a class="btn" href="?date=${day}#/unit/${mod.unit}/day/${day}">${L("Preview as a student", "Ver como estudiante")}</a>
        ${mod.keys.map(k => `<a class="btn" href="#/teacher/day/${k}">${L("Edit reusable lesson", "Editar lección reutilizable")} ${k}</a>`).join(" ")} <a class="btn" href="#/teacher/playbook/${mod.unit}/${day}">${L("Quick Teach plan", "Plan rápido")}</a></p>
      <p class="sl2-small">${day < X.today() ? L("This class is in the archive. Its date, journal and journal number are fixed. Editing the reusable lesson changes the wording shown for every class that uses it, including this one.", "Esta clase está en el archivo. Su fecha, diario y número de diario son fijos. Editar la lección reutilizable cambia el texto de todas las clases que la usan, incluida esta.") : L("To change only this class, use Schedule and releases.", "Para cambiar solo esta clase, usa Horario y aperturas.")}</p>
      <h3 class="sl2-h3">${L("Objectives", "Objetivos")}</h3><ul>${mod.objectives.map(o => `<li>${h(pick(o.learn))}<br><span class="sl2-small">${h(pick(o.lang))}</span></li>`).join("")}</ul>
      <h3 class="sl2-h3">${L("Agenda", "Agenda")}</h3><ol>${mod.agenda.map(a => `<li>${h(a.t)}</li>`).join("")}</ol>
      <p class="sl2-small">${L("To change this day's schedule (snow day, assembly, extended lesson, a different journal), use Schedule and releases.", "Para cambiar el horario de este día (nieve, asamblea, lección extendida, otro diario), usa Horario y aperturas.")}</p>`;
  }

  /* ---------- week planner ---------- */
  function tabWeek(w) {
    const L5 = [1, 2, 3, 4, 5].map(d => `w${String(w).padStart(2, "0")}d${d}`);
    const pace = D.pacing.weeks[w] || [];
    const keys = M.dayKeys();
    const rows = L5.map((k, i) => { const ls = W.lessons.days[k] || {}, pd = plannedDates(k), p = pace[i], pt = Array.isArray(p) ? `${p[0]} / ${L("College:", "Universidad:")} ${p[1]}` : p || "";
      return `<tr><th scope="row">${k}</th><td>${h(ls.title ? pick(ls.title) : "")}<div class="sl2-small">${h(trText(pt))}</div></td><td>${h(pick(ls.learn))}</td>
        <td>${pd.odd ? h(X.fmtShort(pd.odd)) : "—"}</td><td>${pd.even ? h(X.fmtShort(pd.even)) : "—"}</td><td>${statusBadges(M.statusOf(W.lessons, k))}</td>
        <td><a class="btn" href="#/teacher/day/${k}">${L("Edit", "Editar")}</a>
          <label class="sr" for="dup-${k}">${L("Copy this lesson to", "Copiar esta lección a")}</label><select id="dup-${k}" data-tm-dupto="${k}"><option value="">${L("Copy to…", "Copiar a…")}</option>${keys.filter(x => x !== k).map(x => opt(x, x)).join("")}</select></td></tr>`; }).join("");
    return `<div class="tm-weeknav"><label>${L("Course week", "Semana del curso")} <select data-tm-week>${Array.from({ length: 16 }, (_, i) => opt(i + 1, `${L("Week", "Semana")} ${i + 1} · ${dateRange(i + 1)}`, i + 1 === w)).join("")}</select></label>
        <a class="btn" href="#/teacher/print/week/${w}">${L("Printable weekly plan", "Plan semanal para imprimir")}</a></div>
      <p class="sl2-small">${L(`Unit ${(S.unitOfWeek(D.units.units, w) || {}).id} · ${dateRange(w)}. Lessons follow the pacing guide's five planned days and are reused every semester; the dates show when each group has them this semester (90-minute blocks hold 2–3 planned days).`, `Unidad ${(S.unitOfWeek(D.units.units, w) || {}).id} · ${dateRange(w)}. Las lecciones siguen los cinco días del calendario y se reutilizan cada semestre; las fechas muestran cuándo las tiene cada grupo este semestre.`)}</p>
      <div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col">${L("Day", "Día")}</th><th scope="col">${L("Lesson and pacing", "Lección y calendario")}</th><th scope="col">${L("Learning objective", "Objetivo de aprendizaje")}</th><th scope="col">${L("Odd", "Impar")}</th><th scope="col">${L("Even", "Par")}</th><th scope="col">${L("Review", "Revisión")}</th><th scope="col"><span class="sr">${L("Actions", "Acciones")}</span></th></tr></thead><tbody>${rows}</tbody></table></div>
      ${window.SLChecklist && SLChecklist.teacherWeek ? SLChecklist.teacherWeek(w, { sem, start: startOf(sem), overrides: W.overrides, journals: W.journals.journals, withStart }) : ""}`;
  }

  /* ---------- daily lesson editor ---------- */
  function tabLesson(k) {
    const ls = W.lessons.days[k];
    if (!ls) return `<p>${L("Choose a lesson in the week planner.", "Elige una lección en el plan semanal.")}</p>`;
    const w = Number(k.slice(1, 3)), d = Number(k.slice(4)), p = (D.pacing.weeks[w] || [])[d - 1], pd = plannedDates(k), t = X.today();
    const taught = ["odd", "even"].filter(g => pd[g] && pd[g] <= t).map(g => `${groupLabel(g, es())} (${X.fmtShort(pd[g])})`);
    const st = M.statusOf(W.lessons, k), labs = Object.keys(D.units.labNames), studios = D.studios.experiences.filter(x => x.status === "available");
    const v = M.validate(fullData()), mine = [...v.errors, ...v.warnings].filter(e => e.file === "lessons" && e.where === k);
    return `<p><a href="#/teacher/week/${w}">← ${L(`Week ${w}`, `Semana ${w}`)}</a></p>
      <h2 class="sl2-h2">${L("Reusable lesson", "Lección reutilizable")} ${k} · ${L("Week", "Semana")} ${w}, ${L("day", "día")} ${d}</h2>
      <p class="tm-note">${L("You are editing reusable teaching content: this lesson is used every semester, for both class groups. It is not a record of one class. To change one class only (a different journal, an extended lesson, no journal, no class), use Schedule and releases.", "Estás editando contenido reutilizable: esta lección se usa cada semestre, para ambos grupos. No es el registro de una clase. Para cambiar solo una clase (otro diario, lección extendida, sin diario, sin clase), usa Horario y aperturas.")}</p>
      <p><b>${L("Pacing guide (not changed here):", "Calendario (no se cambia aquí):")}</b> ${h(Array.isArray(p) ? `${p[0]} — ${L("College:", "Universidad:")} ${p[1]}` : p)}</p>
      <p class="sl2-small">${L(`This semester: ${groupLabel("odd", false)} ${pd.odd ? X.fmtShort(pd.odd) : "—"} · ${groupLabel("even", false)} ${pd.even ? X.fmtShort(pd.even) : "—"}.`, `Este semestre: ${groupLabel("odd", true)} ${pd.odd ? X.fmtShort(pd.odd) : "—"} · ${groupLabel("even", true)} ${pd.even ? X.fmtShort(pd.even) : "—"}.`)}
        ${taught.length ? `<b>${L(`Already taught this semester: ${taught.join(", ")}. The archive shows the current wording of a lesson, so these edits will also appear when students look back at those days. Dates, journal numbers and which journal each class wrote do not change.`, `Ya se enseñó este semestre: ${taught.join(", ")}. El archivo muestra el texto actual de la lección, así que estos cambios también aparecerán cuando los estudiantes revisen esos días. Las fechas, los números de diario y el diario de cada clase no cambian.`)}</b>` : ""}</p>
      ${mine.length ? `<ul class="tm-issues">${mine.map(e => `<li>${h(e.msg)}</li>`).join("")}</ul>` : ""}
      ${proposalBox(k, ls)}
      <form class="tm-form" data-tm-lesson="${k}" novalidate>
        ${fieldPair("f-title", L("Lesson title (optional; otherwise the week's topic)", "Título de la lección (opcional; si no, el tema de la semana)"), ls.title)}
        ${fieldPair("f-learn", L("Learning objective", "Objetivo de aprendizaje"), ls.learn)}
        ${fieldPair("f-col", L("College learning objective (optional)", "Objetivo de aprendizaje universitario (opcional)"), ls.col)}
        ${fieldPair("f-lang", L("Language objective", "Objetivo de lenguaje"), ls.lang)}
        ${listPair("f-success", L("Success criteria", "Criterios de éxito"), ls.success)}
        ${listPair("f-agenda", L("Daily agenda (leave empty to use the pacing guide)", "Agenda del día (déjala vacía para usar el calendario)"), ls.agenda, L("The journal and exit check are added automatically.", "El diario y la revisión final se agregan solos."))}
        ${agendaTypeFields(ls, p)}
        ${workKindFields(k, ls)}
        ${fieldPair("f-exit", L("Exit reflection (optional)", "Reflexión final (opcional)"), ls.exit)}
        <fieldset class="tm-checks"><legend>${L("Instructional activities and featured labs for this day", "Actividades y laboratorios destacados de este día")}</legend>
          ${labs.map(id => `<label><input type="checkbox" name="act" value="${id}"${(ls.activities || []).includes(id) ? " checked" : ""}> ${h(es() ? D.units.labNames[id][1] : D.units.labNames[id][0])}</label>`).join("")}
          ${studios.map(x => `<label><input type="checkbox" name="feat" value="${x.id}"${(ls.featured || []).includes(x.id) ? " checked" : ""}> ${h(pick(x.title))}</label>`).join("")}</fieldset>
        <fieldset class="tm-pair"><legend>${L("Canvas assignment link (optional)", "Enlace a la tarea de Canvas (opcional)")}</legend>
          <label>URL<input id="f-canvas-url" type="url" placeholder="https://…" value="${h((ls.canvas && ls.canvas.url) || "")}"></label>
          <label>${L("Label (English)", "Etiqueta (inglés)")}<input id="f-canvas-en" value="${h((ls.canvas && ls.canvas.label && ls.canvas.label.en) || "")}"></label>
          <label lang="es">${L("Label (Spanish)", "Etiqueta (español)")}<input id="f-canvas-es" value="${h((ls.canvas && ls.canvas.label && ls.canvas.label.es) || "")}"></label></fieldset>
        <fieldset class="tm-pair"><legend>${L("AI permission for this lesson's work", "Permiso de IA para el trabajo de esta lección")}</legend>
          <label>${L("Level", "Nivel")} <select id="f-ai">${opt("", L(`Class default (${pick(X.aiLevel(D.aiperm.default).name)})`, `Regla general (${pick(X.aiLevel(D.aiperm.default).name)})`), !(ls.ai && ls.ai.level))}${D.aiperm.levels.map(l => opt(l.id, pick(l.name), ls.ai && ls.ai.level === l.id)).join("")}</select></label>
          <label class="tm-inline"><input type="checkbox" id="f-aield"${ls.ai && ls.ai.eld ? " checked" : ""}> ${L("Also allow English language development prompts (explain a word, practice sentence frames) for multilingual learners", "Permitir también los prompts de desarrollo del inglés (explicar una palabra, practicar marcos de oración) para estudiantes multilingües")}</label>
          <label>${L("Note to students (English; required for expanded)", "Nota para estudiantes (inglés; obligatoria para uso ampliado)")}<input id="f-ainote-en" value="${h((ls.ai && ls.ai.note && ls.ai.note.en) || "")}"></label>
          <label lang="es">${L("Note to students (Spanish)", "Nota para estudiantes (español)")}<input id="f-ainote-es" value="${h((ls.ai && ls.ai.note && ls.ai.note.es) || "")}"></label>
          <p class="sl2-small">${L("Students see this on the Daily Learning Dashboard, in presentation mode and in the AI Coaching Studio. Showing a prompt in the studio never authorizes it.", "Los estudiantes lo ven en el panel diario, en el modo de presentación y en el Estudio de coaching con IA. Mostrar un prompt en el estudio nunca lo autoriza.")}</p></fieldset>
        ${researchFields(ls.research)}
        <fieldset class="tm-checks"><legend>${L("Review status (you decide; nothing is approved automatically)", "Estado de revisión (tú decides; nada se aprueba solo)")}</legend>
          <label>English <select id="f-st-en">${opt("draft", L("Draft", "Borrador"), st.en !== "approved")}${opt("approved", L("Approved", "Aprobado"), st.en === "approved")}</select></label>
          <label>Español <select id="f-st-es">${opt("draft", L("Draft", "Borrador"), st.es !== "approved")}${opt("approved", L("Approved", "Aprobado"), st.es === "approved")}</select></label></fieldset>
        <p class="sl2-btns"><button type="submit" class="btn primary">${L("Save draft", "Guardar borrador")}</button> <button type="button" class="btn" data-tm-revert="${k}">${L("Undo my changes to this lesson", "Deshacer mis cambios en esta lección")}</button></p>
        <p class="sl2-small">${L("Saving keeps the draft in this browser only. Use Publish to export it.", "Guardar mantiene el borrador solo en este navegador. Usa Publicar para exportarlo.")}</p>
      </form>`;
  }
  /* L6.1: proposed revisions to a lesson (data/lesson-proposals.json, teacher view only, never applied automatically).
     The box shows the proposal beside the current text; "Copy into this form" only fills the form, and the teacher still
     saves the draft and exports the file. Students never load the file; production deploys leave it out. */
  let PROPOSALS = null;
  function proposalsFor(k) {
    if (PROPOSALS === null) { PROPOSALS = { proposals: [] }; fetch("data/lesson-proposals.json").then(r => r.ok ? r.json() : null).then(j => { if (j && Array.isArray(j.proposals)) { PROPOSALS = j; rerender(); } }).catch(() => {}); }
    return PROPOSALS.proposals.filter(p => p.key === k && p.status === "proposed");
  }
  function proposalBox(k, ls) {
    return proposalsFor(k).map(p => {
      const row = f => `<tr><th scope="row">${f === "learn" ? L("Learning objective", "Objetivo de aprendizaje") : L("Language objective", "Objetivo de lenguaje")}</th><td>${h((ls[f] && ls[f].en) || "")}<br><span lang="es" class="sl2-small">${h((ls[f] && ls[f].es) || "")}</span></td><td><b>${h(p.fields[f].en)}</b><br><span lang="es" class="sl2-small">${h(p.fields[f].es)}</span></td></tr>`;
      const sg = p.successSuggestion;
      return `<section class="tm-proposal" aria-labelledby="tmp-${h(p.id)}"><h3 class="sl2-h3" id="tmp-${h(p.id)}">${L("Proposed revision for your review (not applied)", "Revisión propuesta para tu revisión (no aplicada)")}</h3>
        <p class="sl2-small">${h(pick(p.why))} ${L("Spanish is a draft translation.", "El español es una traducción en borrador.")}</p>
        <div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col"></th><th scope="col">${L("Now", "Ahora")}</th><th scope="col">${L("Proposed", "Propuesta")}</th></tr></thead><tbody>${Object.keys(p.fields).map(row).join("")}</tbody></table></div>
        ${sg ? `<p class="sl2-small"><b>${L("Success criteria:", "Criterios de éxito:")}</b> ${h(sg.note)}</p><ul class="sl2-small">${sg.en.map((x, i) => `<li>${h(x)} <span lang="es">/ ${h(sg.es[i] || "")}</span></li>`).join("")}</ul>` : ""}
        <p class="sl2-small"><b>${L("What it affects:", "Qué afecta:")}</b> ${L(`objective revision ${p.affects.objectivesRev.current} → ${p.affects.objectivesRev.proposed}`, `revisión de objetivos ${p.affects.objectivesRev.current} → ${p.affects.objectivesRev.proposed}`)} (${h(p.affects.objectivesRev.note)}) ${h(p.affects.narration.note)} ${h(p.affects.review)} ${h(p.affects.meetings)}</p>
        <p class="sl2-btns"><button type="button" class="btn" data-tm-proposal="${h(p.id)}">${L("Copy the proposed objectives into this form", "Copiar los objetivos propuestos en este formulario")}</button>${sg ? ` <button type="button" class="btn" data-tm-proposal="${h(p.id)}" data-tm-proposal-success="1">${L("Also add the suggested success criteria", "Agregar también los criterios sugeridos")}</button>` : ""}</p>
        <p class="sl2-small">${L("Copying only fills the form below. Nothing changes until you save the draft, and students see nothing until you export and commit lessons.json.", "Copiar solo llena el formulario de abajo. Nada cambia hasta que guardes el borrador, y los estudiantes no ven nada hasta que exportes y subas lessons.json.")}</p><p class="sl2-small" role="status" id="tmp-msg"></p></section>`;
    }).join("");
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-tm-proposal]"); if (!b || !PROPOSALS) return;
    const p = PROPOSALS.proposals.find(x => x.id === b.dataset.tmProposal); if (!p) return;
    if (b.dataset.tmProposalSuccess) {
      const add = (lg, list) => { const ta = document.getElementById(`f-success-${lg}`); if (ta) { const have = ta.value.split("\n").map(x => x.trim()).filter(Boolean); ta.value = have.concat(list.filter(x => !have.includes(x))).join("\n"); } };
      add("en", p.successSuggestion.en); add("es", p.successSuggestion.es);
    } else for (const [f, v] of Object.entries(p.fields)) for (const lg of ["en", "es"]) { const ta = document.getElementById(`f-${f}-${lg}`); if (ta) ta.value = v[lg]; }
    const m = document.getElementById("tmp-msg"); if (m) m.textContent = L("Copied into the form below. Review it, then Save draft (this browser only).", "Copiado en el formulario de abajo. Revísalo y luego Guardar borrador (solo en este navegador).");
  });
  /* L6: optional activity type for each agenda item (shown to students in Guided Learning). Never inferred. */
  function agendaTypeFields(ls, p) {
    const items = ls.agenda && ls.agenda.en && ls.agenda.en.length ? ls.agenda.en : [Array.isArray(p) ? p[0] : String(p || "")];
    const cur = Array.isArray(ls.agendaTypes) ? ls.agendaTypes : [];
    return `<fieldset class="tm-pair tm-agtypes"><legend>${L("Activity type for each agenda item (optional)", "Tipo de actividad de cada punto de la agenda (opcional)")}</legend>
      <p class="sl2-small">${L("Students see the type and a short description in Guided Learning. Leave \"Not specified\" when you'd rather not say; nothing is classified automatically. If you add or remove agenda items, save first, then set their types.", "Los estudiantes ven el tipo y una breve descripción en el Aprendizaje guiado. Deja \"Sin especificar\" si prefieres no indicarlo; nada se clasifica automáticamente. Si agregas o quitas puntos de la agenda, guarda primero y luego elige sus tipos.")}</p>
      ${items.map((t, i) => `<label>${i + 1}. ${h(t)} <select name="agtype" data-i="${i}">${opt("", L("Not specified", "Sin especificar"), !cur[i])}${M.AGENDA_TYPES.map(x => opt(x.id, pick(x.label), cur[i] === x.id)).join("")}</select></label>`).join("")}</fieldset>`;
  }
  /* C8 (authorized short-week protection): the kind of planned work and, for an essential activity or checkpoint, the
     planned day of a recovery class per semester and group when this day folds. Set only here, by Mr. Bennett; the Schedule
     Health report suggests kinds and dates but never applies them. Lesson keys, never dates; pacing never changes. */
  function workKindFields(k, ls) {
    const rec = ls.ifFolded || {};
    return `<fieldset class="tm-pair tm-kind"><legend>${L("Short weeks: kind of planned work and recovery (optional)", "Semanas cortas: tipo de trabajo planeado y recuperación (opcional)")}</legend>
      <label>${L("Kind", "Tipo")} <select id="f-kind">${opt("", L("Not specified", "Sin especificar"), !ls.kind)}${M.WORK_KINDS.map(x => opt(x.id, pick(x.label), ls.kind === x.id)).join("")}</select></label>
      <p class="sl2-small">${L("If this day folds in a short week, show it as \"Also today (short week)\" in the class below, for that group only. Requirements and due dates stay the same. Leave blank for none.", "Si este día se pliega en una semana corta, muéstralo como \"También hoy (semana corta)\" en la clase indicada, solo para ese grupo. Los requisitos y las fechas de entrega no cambian. Déjalo en blanco si no aplica.")}</p>
      ${M.GROUP_KEYS.map(g => `<label>${h(g)} → ${L("planned day", "día planeado")} <input class="tm-key" data-tm-rec="${h(g)}" placeholder="w05d4" pattern="w(0[1-9]|1[0-6])d[1-5]" value="${h(rec[g] || "")}"></label>`).join("")}
      <p class="sl2-small"><a href="#/teacher/health">${L("Schedule health: which days fold, and suggested recovery classes", "Salud del horario: qué días se pliegan y clases sugeridas para recuperar")}</a></p></fieldset>`;
  }
  /* Research assignment settings (only for speeches that need outside sources; Research Portfolio reads them). */
  function researchFields(r) {
    const on = !!r, ids = ["informative", "persuasive", "demonstration"];
    return `<fieldset class="tm-pair tm-research"><legend>${L("Research assignment (optional)", "Tarea de investigación (opcional)")}</legend>
      <label class="tm-inline"><input type="checkbox" id="f-rs-on"${on ? " checked" : ""}> ${L("This lesson assigns a speech that needs outside sources", "Esta lección asigna un discurso que necesita fuentes externas")}</label>
      <label>${L("Assignment id (same id = same assignment in the portfolio)", "Id de la tarea (mismo id = misma tarea en el portafolio)")}<input id="f-rs-id" list="f-rs-ids" value="${h((r && r.id) || "")}" placeholder="persuasive"><datalist id="f-rs-ids">${ids.map(i => `<option value="${i}">`).join("")}</datalist></label>
      <label>${L("Required sources", "Fuentes requeridas")}<input id="f-rs-n" type="number" min="0" max="20" step="1" value="${r && Number.isInteger(r.sources) ? r.sources : 3}"></label>
      <p class="sl2-small">${L("Default 3 credible sources. Leave the box unchecked for speeches without outside sources.", "Por defecto, 3 fuentes confiables. Deja la casilla sin marcar para discursos sin fuentes externas.")}</p></fieldset>
      ${fieldPair("f-rs-name", L("Research assignment name", "Nombre de la tarea de investigación"), r && r.name)}
      ${fieldPair("f-rs-expect", L("Research expectations (kinds of sources, local source, dates…)", "Expectativas de investigación (tipos de fuentes, fuente local, fechas…)"), r && r.expect)}
      ${fieldPair("f-rs-written", L("Written citation expectations (blank = class default: APA-style author–date for high school, APA 7 for college)", "Expectativas de cita escrita (en blanco = regla de la clase: autor y fecha estilo APA en preparatoria, APA 7 en universidad)"), r && r.written)}
      ${fieldPair("f-rs-oral", L("Oral citation requirements (blank = class default)", "Requisitos de cita oral (en blanco = regla de la clase)"), r && r.oral)}
      ${fieldPair("f-rs-portfolio", L("Research Portfolio instructions for students", "Instrucciones del portafolio para los estudiantes"), r && r.portfolio)}`;
  }
  function readResearch() {
    if (!(document.getElementById("f-rs-on") || {}).checked) return null;
    const n = parseInt(val("f-rs-n"), 10), r = { id: val("f-rs-id").toLowerCase(), sources: Number.isInteger(n) ? n : 3 };
    for (const [f, id] of [["name", "f-rs-name"], ["expect", "f-rs-expect"], ["written", "f-rs-written"], ["oral", "f-rs-oral"], ["portfolio", "f-rs-portfolio"]]) { const v = pairVal(id); if (v.en || v.es) r[f] = v; }
    return r;
  }
  function saveLesson(k) {
    const old = W.lessons.days[k], ls = { ...old };
    const setPair = (f, id) => { const v = pairVal(id); if (v.en || v.es) ls[f] = v; else delete ls[f]; };
    setPair("title", "f-title"); setPair("learn", "f-learn"); setPair("col", "f-col"); setPair("lang", "f-lang"); setPair("exit", "f-exit");
    const sc = listVal("f-success"); ls.success = sc;
    const ag = listVal("f-agenda"); if (ag.en.length) ls.agenda = ag; else delete ls.agenda;
    const types = [...document.querySelectorAll('.tm-form select[name="agtype"]')].map(x => x.value || null).slice(0, M.agendaCount(ls));
    while (types.length && types[types.length - 1] === null) types.pop();
    if (types.length) ls.agendaTypes = types; else delete ls.agendaTypes;
    const kind = val("f-kind"); if (kind) ls.kind = kind; else delete ls.kind;
    const rec = {}; document.querySelectorAll(".tm-form [data-tm-rec]").forEach(x => { const v = x.value.trim().toLowerCase(); if (v) rec[x.dataset.tmRec] = v; });
    if (Object.keys(rec).length) ls.ifFolded = rec; else delete ls.ifFolded;
    const acts = [...document.querySelectorAll('.tm-form input[name="act"]:checked')].map(x => x.value), feat = [...document.querySelectorAll('.tm-form input[name="feat"]:checked')].map(x => x.value);
    if (acts.length) ls.activities = acts; else delete ls.activities;
    if (feat.length) ls.featured = feat; else delete ls.featured;
    const research = readResearch(); if (research) ls.research = research; else delete ls.research;
    const aiv = val("f-ai"), an = { en: val("f-ainote-en"), es: val("f-ainote-es") };
    const eld = !!(document.getElementById("f-aield") || {}).checked;
    if (aiv || eld) { ls.ai = { level: aiv || D.aiperm.default }; if (eld) ls.ai.eld = true; if (an.en || an.es) ls.ai.note = an; } else delete ls.ai;
    const url = val("f-canvas-url"); if (url) ls.canvas = { url, label: { en: val("f-canvas-en"), es: val("f-canvas-es") } }; else delete ls.canvas;
    ls.status = M.reviewAfterEdit({ ...old, status: M.statusOf(W.lessons, k) }, ls, { en: val("f-st-en") || "draft", es: val("f-st-es") || "draft" }, M.LESSON_TEXT);
    const reset = ["en", "es"].filter(l => val(`f-st-${l}`) === "approved" && ls.status[l] === "draft");
    W.lessons.days[k] = ls; saveDrafts();
    const v = M.validate(fullData()), mine = v.errors.filter(e => e.file === "lessons" && e.where === k);
    const rs = reset.length ? L(` Because the ${reset.map(l => l === "en" ? "English" : "Spanish").join(" and ")} text changed, it is back to draft for review.`, ` Como cambió el texto en ${reset.map(l => l === "en" ? "inglés" : "español").join(" y ")}, volvió a borrador para revisión.`) : "";
    say((mine.length ? L(`Saved as a draft, but fix: ${mine.map(e => e.msg).join("; ")}.`, `Guardado como borrador, pero corrige: ${mine.map(e => e.msg).join("; ")}.`) : L(`Lesson ${k} saved as a draft in this browser.`, `Lección ${k} guardada como borrador en este navegador.`)) + rs);
  }

  /* ---------- journal library ---------- */
  function tabJournals(id) {
    const J = W.journals.journals, j = J.find(x => x.id === id);
    const list = `<ul class="tm-jlist">${J.map(x => `<li><a href="#/teacher/journals/${x.id}"${x.id === id ? ' aria-current="true"' : ""}>${x.n ? `#${x.n}` : L("Flex", "Flexible")} · ${L("Unit", "Unidad")} ${x.unit} · ${h(pick(x.title || x.focus))}</a> ${statusBadges(x.status)}</li>`).join("")}</ul>`;
    if (!j) return `<p class="sl2-small">${L("The journals students write by hand, one per 90-minute block. Edit wording here; to use a different journal on a particular day, add a “Assign a specific journal” change in Schedule and releases.", "Los diarios que los estudiantes escriben a mano, uno por bloque de 90 minutos. Edita el texto aquí; para usar otro diario un día específico, agrega “Asignar un diario específico” en Horario y aperturas.")}</p>${list}`;
    return `<p><a href="#/teacher/journals">← ${L("All journals", "Todos los diarios")}</a></p>
      <h2 class="sl2-h2">${j.n ? `${L("Journal", "Diario")} #${j.n}` : L("Flex journal", "Diario flexible")} · ${L("Unit", "Unidad")} ${j.unit}</h2>
      <form class="tm-form" data-tm-journal="${j.id}" novalidate>
        ${fieldPair("j-title", L("Title (optional)", "Título (opcional)"), j.title)}
        ${fieldPair("j-focus", L("Class focus", "Enfoque de la clase"), j.focus)}
        ${fieldPair("j-prompt", L("Prompt", "Pregunta"), j.prompt, 4)}
        ${fieldPair("j-expect", L("Response expectations (optional; default: 10 minutes, write by hand)", "Expectativas de respuesta (opcional; por defecto: 10 minutos, a mano)"), j.expect)}
        ${fieldPair("j-alt", L("No-disclosure option (optional)", "Opción sin datos personales (opcional)"), j.alt)}
        ${fieldPair("j-share", L("Stand and share", "Ponte de pie y comparte"), j.share)}
        ${listPair("j-frames", L("Sentence starters", "Inicios de oración"), j.frames)}
        ${listPair("j-vocab", L("Academic vocabulary", "Vocabulario académico"), j.vocab)}
        <fieldset class="tm-checks"><legend>${L("Review status", "Estado de revisión")}</legend>
          <label>English <select id="j-st-en">${opt("draft", L("Draft", "Borrador"), j.status.en !== "approved")}${opt("approved", L("Approved", "Aprobado"), j.status.en === "approved")}</select></label>
          <label>Español <select id="j-st-es">${opt("draft", L("Draft", "Borrador"), j.status.es !== "approved")}${opt("approved", L("Approved", "Aprobado"), j.status.es === "approved")}</select></label></fieldset>
        <p class="sl2-btns"><button type="submit" class="btn primary">${L("Save draft", "Guardar borrador")}</button></p>
        <p class="sl2-small">${L("The handwritten routine stays the same: about 10 minutes of writing, then stand and share with someone new. Journal numbers come from the calendar and never change for past classes.", "La rutina a mano no cambia: unos 10 minutos de escritura y luego ponerse de pie y compartir con alguien nuevo. Los números de diario vienen del calendario y nunca cambian para clases pasadas.")}</p>
      </form>`;
  }
  function saveJournal(id) {
    const J = W.journals.journals, i = J.findIndex(x => x.id === id), j = { ...J[i] };
    const setPair = (f, el, req) => { const v = pairVal(el); if (v.en || v.es || req) j[f] = v; else delete j[f]; };
    setPair("title", "j-title"); setPair("focus", "j-focus", true); setPair("prompt", "j-prompt", true); setPair("expect", "j-expect"); setPair("share", "j-share", true);
    const alt = pairVal("j-alt"); j.alt = alt.en || alt.es ? alt : null;
    j.frames = listVal("j-frames"); j.vocab = listVal("j-vocab");
    j.status = M.reviewAfterEdit(J[i], j, { en: val("j-st-en") || "draft", es: val("j-st-es") || "draft" }, M.JOURNAL_TEXT);
    const reset = ["en", "es"].filter(l => val(`j-st-${l}`) === "approved" && j.status[l] === "draft");
    J[i] = j; saveDrafts();
    const errs = M.validate(fullData()).errors.filter(e => e.file === "journals" && e.where === id);
    say((errs.length ? L(`Saved, but fix: ${errs.map(e => e.msg).join("; ")}.`, `Guardado, pero corrige: ${errs.map(e => e.msg).join("; ")}.`) : L("Journal saved as a draft in this browser.", "Diario guardado como borrador en este navegador.")) + (reset.length ? L(" The changed language is back to draft for review.", " El idioma cambiado volvió a borrador para revisión.") : ""));
  }

  /* ---------- schedule and releases ---------- */
  function tabSchedule() {
    const t = X.today(), O = W.overrides.overrides || [], J = W.journals.journals;
    const kindOf = o => { const k = Object.entries(M.KINDS).find(([n, x]) => x.type === o.type && (n !== "snow" || o.groups === "all") && (n !== "closureGroup" || o.groups !== "all")); return k ? pick(k[1]) : o.type; };
    const rows = O.map((o, i) => { const past = M.isPast(o, t) || o.date < t;
      return `<tr><td>${h(X.fmtShort(o.date))}${o.until ? ` – ${h(X.fmtShort(o.until))}` : ""}</td><td>${h(kindOf(o))}${o.journal ? ` (${h(o.journal)})` : ""}</td><td>${o.groups === "all" || !o.groups ? L("All", "Todos") : o.groups.map(g => groupLabel(g, es())).join(", ")}</td><td>${h(o.note || "")}</td><td>${h(o.added || "")}</td>
        <td>${past ? `${ICON.lock} ${L("Past: kept for history", "Pasado: se conserva")}` : `<button type="button" class="btn" data-tm-rmov="${i}">${L("Remove", "Quitar")}</button>`}</td></tr>`; }).join("");
    const rel = W.overrides.releases || {};
    const relRows = D.units.units.map(u => { const def = S.unitReleaseAt(u.id, { start: startOf(sem), cal: D.calendar, units: D.units.units, overrides: { ...W.overrides, releases: {} } }), cur = rel[String(u.id)] || "";
      return `<tr><th scope="row">${L("Unit", "Unidad")} ${u.id}</th><td>${h(X.fmtAt(def))}</td><td><label class="sr" for="rel-${u.id}">${L(`Opening time for Unit ${u.id}`, `Apertura de la Unidad ${u.id}`)}</label><input type="datetime-local" id="rel-${u.id}" value="${h(cur)}"> <button type="button" class="btn" data-tm-rel="${u.id}">${L("Set", "Fijar")}</button>${cur ? ` <button type="button" class="btn" data-tm-relclear="${u.id}">${L("Use calendar", "Usar calendario")}</button>` : ""}</td></tr>`; }).join("");
    const cf = M.conflicts({ ...fullData(), overrides: W.overrides }, S, startOf(sem));
    return `<h2 class="sl2-h2">${L("Changes to the schedule", "Cambios al horario")}</h2>
      <p class="sl2-small">${L("These are kept separate from the district calendar and pacing guide, which are never edited. A snow day shifts the pacing for everyone, like a district closure. Changes for past days are locked so earlier lessons and journal numbers stay as they were. Times are Central Time.", "Se guardan aparte del calendario del distrito y del calendario de ritmo, que nunca se editan. Un día de nieve mueve el ritmo para todos, como un cierre del distrito. Los cambios de días pasados están bloqueados para que las lecciones y los números de diario anteriores no cambien. Las horas son del centro.")}</p>
      <form class="tm-form tm-add" data-tm-addov novalidate>
        <label>${L("What happened", "Qué pasa")} <select id="ov-kind">${Object.entries(M.KINDS).map(([k, x]) => opt(k, pick(x))).join("")}</select></label>
        <label>${L("Date", "Fecha")} <input type="date" id="ov-date" min="${t}" required></label>
        <label>${L("Through (optional)", "Hasta (opcional)")} <input type="date" id="ov-until" min="${t}"></label>
        <label>${L("Class group", "Grupo")} <select id="ov-groups">${opt("all", L("All classes", "Todas las clases"))}${opt("odd", groupLabel("odd", es()))}${opt("even", groupLabel("even", es()))}</select></label>
        <label>${L("Journal (for “Assign a specific journal”)", "Diario (para “Asignar un diario específico”)")} <select id="ov-journal">${opt("", "—")}${J.map(j => opt(j.id, `${j.n ? "#" + j.n : "Flex"} · U${j.unit} · ${pick(j.title || j.focus)}`)).join("")}</select></label>
        <label>${L("Note students see (optional)", "Nota que ven los estudiantes (opcional)")} <input id="ov-note" maxlength="80"></label>
        <p><button type="submit" class="btn primary">${L("Add as draft", "Agregar como borrador")}</button></p></form>
      <div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col">${L("Date", "Fecha")}</th><th scope="col">${L("Change", "Cambio")}</th><th scope="col">${L("Classes", "Clases")}</th><th scope="col">${L("Note", "Nota")}</th><th scope="col">${L("Entered", "Registrado")}</th><th scope="col"><span class="sr">${L("Actions", "Acciones")}</span></th></tr></thead><tbody>${rows || `<tr><td colspan="6">${L("No changes yet.", "Todavía no hay cambios.")}</td></tr>`}</tbody></table></div>
      <h2 class="sl2-h2">${L("Conflicts to check", "Conflictos para revisar")}</h2>
      ${cf.length ? `<ul class="tm-issues">${cf.map(c => `<li>${h(X.fmtShort(c.date))}: ${h(c.msg)}</li>`).join("")}</ul>` : `<p>${ICON.check} ${L("No conflicts found for this semester.", "No hay conflictos en este semestre.")}</p>`}
      <h2 class="sl2-h2">${L("Unit release dates and times", "Fechas y horas de apertura de unidades")}</h2>
      <p class="sl2-small">${L(`By default a unit opens at ${D.calendar.releaseTime} Central Time on its first class day. Set a different time only when you want it. Released units stay open for review.`, `Por defecto una unidad se abre a las ${D.calendar.releaseTime} (hora del centro) en su primer día de clase. Fija otra hora solo si lo necesitas. Las unidades abiertas siguen disponibles.`)}</p>
      <div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col">${L("Unit", "Unidad")}</th><th scope="col">${L("From the calendar", "Según el calendario")} (${sem === "fall" ? L("fall", "otoño") : L("spring", "primavera")})</th><th scope="col">${L("Your time (optional)", "Tu hora (opcional)")}</th></tr></thead><tbody>${relRows}</tbody></table></div>`;
  }

  /* ---------- review ---------- */
  function tabReview(filter) {
    const only = filter === "todo";
    const rows = M.dayKeys().map(k => { const st = M.statusOf(W.lessons, k), ls = W.lessons.days[k]; if (only && st.en === "approved" && st.es === "approved") return "";
      return `<tr><th scope="row"><a href="#/teacher/day/${k}">${k}</a></th><td>${h(pick(ls.learn))}${missingEs(ls.learn)}${missingEs(ls.lang)}</td><td>${["en", "es"].map(l => `<label class="sr" for="rv-${k}-${l}">${k} ${l}</label><select id="rv-${k}-${l}" data-tm-rv="lesson:${k}:${l}">${opt("draft", `${l.toUpperCase()}: ${L("draft", "borrador")}`, st[l] !== "approved")}${opt("approved", `${l.toUpperCase()}: ${L("approved", "aprobado")}`, st[l] === "approved")}</select>`).join(" ")}</td></tr>`; }).join("");
    const jrows = W.journals.journals.map(j => { if (only && j.status.en === "approved" && j.status.es === "approved") return "";
      return `<tr><th scope="row"><a href="#/teacher/journals/${j.id}">${j.n ? "#" + j.n : "Flex"} · U${j.unit}</a></th><td>${h(pick(j.title || j.focus))}${missingEs(j.prompt)}</td><td>${["en", "es"].map(l => `<label class="sr" for="rv-${j.id}-${l}">${j.id} ${l}</label><select id="rv-${j.id}-${l}" data-tm-rv="journal:${j.id}:${l}">${opt("draft", `${l.toUpperCase()}: ${L("draft", "borrador")}`, j.status[l] !== "approved")}${opt("approved", `${l.toUpperCase()}: ${L("approved", "aprobado")}`, j.status[l] === "approved")}</select>`).join(" ")}</td></tr>`; }).join("");
    const cnt = (arr, l) => arr.filter(s => s[l] === "approved").length;
    const ls = M.dayKeys().map(k => M.statusOf(W.lessons, k)), js = W.journals.journals.map(j => j.status);
    return `<p class="sl2-small">${L("Mark each lesson and journal as you review it, separately for English and Spanish. Nothing is approved automatically. Changes are drafts until published. The Word review document is still available (CLAUDE.md explains how to regenerate it).", "Marca cada lección y diario al revisarlos, por separado en inglés y español. Nada se aprueba solo. Los cambios son borradores hasta publicarlos.")}</p>
      <p><b>${L("Lessons approved:", "Lecciones aprobadas:")}</b> EN ${cnt(ls, "en")}/80 · ES ${cnt(ls, "es")}/80 · <b>${L("Journals approved:", "Diarios aprobados:")}</b> EN ${cnt(js, "en")}/${js.length} · ES ${cnt(js, "es")}/${js.length}
        · <a href="#/teacher/review${only ? "" : "/todo"}">${only ? L("Show all", "Mostrar todo") : L("Show only items that still need review", "Mostrar solo lo que falta revisar")}</a></p>
      <h2 class="sl2-h2">${L("Daily lessons", "Lecciones diarias")}</h2><div class="sl2-tablewrap"><table class="sl2-table"><tbody>${rows}</tbody></table></div>
      <h2 class="sl2-h2">${L("Journals", "Diarios")}</h2><div class="sl2-tablewrap"><table class="sl2-table"><tbody>${jrows}</tbody></table></div>`;
  }

  /* ---------- publish: validate, export, import, backup ---------- */
  function tabPublish() {
    const v = M.validate(fullData(), { today: X.today() }), ch = changedFiles(), cf = M.conflicts({ ...fullData() }, S, startOf(sem)), prev = get(PREV) === "1";
    return `<h2 class="sl2-h2">${L("1. Check", "1. Revisar")}</h2>
      ${v.errors.length ? `<p class="tm-err">${L(`${v.errors.length} problem(s) must be fixed before export:`, `${v.errors.length} problema(s) por corregir antes de exportar:`)}</p><ul class="tm-issues">${v.errors.map(e => `<li><b>${h(e.file)}</b> ${h(e.where)}: ${h(e.msg)}</li>`).join("")}</ul>` : `<p>${ICON.check} ${L("No errors.", "Sin errores.")}</p>`}
      ${v.warnings.length ? `<details><summary>${L(`${v.warnings.length} note(s) to review (for example, missing Spanish)`, `${v.warnings.length} nota(s) para revisar (por ejemplo, falta español)`)}</summary><ul class="tm-issues">${v.warnings.slice(0, 200).map(e => `<li><b>${h(e.file)}</b> ${h(e.where)}: ${h(e.msg)}</li>`).join("")}</ul></details>` : ""}
      ${cf.length ? `<p><b>${L("Schedule conflicts:", "Conflictos del horario:")}</b></p><ul class="tm-issues">${cf.map(c => `<li>${h(c.date)}: ${h(c.msg)}</li>`).join("")}</ul>` : ""}
      <h2 class="sl2-h2">${L("2. Preview", "2. Vista previa")}</h2>
      <label class="sl2-support"><input type="checkbox" data-tm-preview ${prev ? "checked" : ""}> ${L("Show my drafts in the student view on this browser only", "Mostrar mis borradores en la vista de estudiante solo en este navegador")}</label>
      <h2 class="sl2-h2">${L("3. Export changed files", "3. Exportar archivos cambiados")}</h2>
      ${ch.length ? `<ul>${ch.map(c => `<li><code>${h(c.path)}</code> <button type="button" class="btn" data-tm-dl="${c.key}"${v.errors.length || (c.errors && c.errors.length) ? " disabled" : ""}>${L("Download", "Descargar")}</button>${c.errors && c.errors.length ? `<ul class="tm-issues">${c.errors.map(e => `<li>${h(e.where)}: ${h(e.msg)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ul>` : `<p>${L("No changes from the published site.", "No hay cambios respecto al sitio publicado.")}</p>`}
      <ol class="tm-steps">
        <li>${L("Download the changed files above.", "Descarga los archivos cambiados.")}</li>
        <li>${L("On GitHub, open the speaking-lab repository, switch to the dev branch, open site/data, choose Add file → Upload files, and drop in the downloaded files (same names, replacing the old ones).", "En GitHub, abre el repositorio speaking-lab, cambia a la rama dev, abre site/data, elige Add file → Upload files y suelta los archivos descargados (mismos nombres, reemplazando los anteriores).")}</li>
        <li>${L("Commit. GitHub runs the tests automatically; a red X means something needs fixing and nothing is published.", "Haz commit. GitHub ejecuta las pruebas; una X roja significa que algo falta corregir y no se publica nada.")}</li>
        <li>${L("When you are ready for students, merge dev into main. Only main publishes the site.", "Cuando esté listo para los estudiantes, combina dev con main. Solo main publica el sitio.")}</li>
        <li>${L("After the site updates, choose “Clear drafts” here so this browser shows the published version again.", "Cuando el sitio se actualice, elige “Borrar borradores” para que este navegador muestre la versión publicada.")}</li></ol>
      <p class="sl2-small">${L("No GitHub password or token is ever stored in this website. You sign in to GitHub yourself.", "Este sitio nunca guarda contraseñas ni tokens de GitHub. Tú inicias sesión en GitHub.")}</p>
      <h2 class="sl2-h2">${L("4. Back up, restore or import", "4. Copia, restauración o importación")}</h2>
      <p class="sl2-btns"><button type="button" class="btn" data-tm-backup>${L("Download a backup of my drafts", "Descargar copia de mis borradores")}</button>
        <label class="btn" for="tm-import">${L("Import a file (backup, lessons.json, journals.json or overrides.json)", "Importar un archivo (copia, lessons.json, journals.json u overrides.json)")}</label><input type="file" id="tm-import" accept=".json,application/json" class="sr">
        <button type="button" class="btn" data-tm-discard>${L("Clear drafts (back to the published site)", "Borrar borradores (volver al sitio publicado)")}</button></p>
      <p class="sl2-small">${L("Drafts live only in this browser. Back them up before clearing browser data or switching computers; import the backup on the new computer. Imported files are checked before they replace your drafts.", "Los borradores viven solo en este navegador. Haz una copia antes de borrar los datos del navegador o cambiar de computadora; importa la copia en la nueva. Los archivos importados se revisan antes de reemplazar tus borradores.")}</p>`;
  }

  /* ---------- semester and year reuse ---------- */
  function tabYear() {
    return `<h2 class="sl2-h2">${L("Reusing the course", "Reutilizar el curso")}</h2>
      <p>${L("Teaching materials (pacing guide, lessons, journals, achievements) do not depend on dates and are reused every semester. Dates come from the academic-year calendar file named in data/config.json:", "Los materiales (calendario de ritmo, lecciones, diarios, logros) no dependen de fechas y se reutilizan cada semestre. Las fechas vienen del archivo de calendario del año escolar indicado en data/config.json:")} <code>${h(D.calendar ? "calendar-2026-27.json" : "")}</code>.</p>
      <ol class="tm-steps"><li>${L("Spring: nothing to do; choose Spring 2027 at the top to plan it.", "Primavera: no hay que hacer nada; elige Primavera 2027 arriba para planearla.")}</li>
        <li>${L("New school year: download the calendar template below, enter the district's no-school days, semester start and end dates and the Wednesday rotation anchor, and save it as data/calendar-YYYY-YY.json. Then change the calendar path in data/config.json and commit both on the dev branch. The tests check the dates.", "Nuevo año escolar: descarga la plantilla, escribe los días sin clase del distrito, las fechas de inicio y fin de semestre y el miércoles de referencia, y guárdala como data/calendar-AAAA-AA.json. Cambia la ruta en data/config.json y sube ambos a la rama dev. Las pruebas revisan las fechas.")}</li>
        <li>${L("Clear last year's schedule changes in overrides.json for the new year (keep a copy). Student progress is stored on each student's computer and is never touched.", "Quita los cambios de horario del año anterior en overrides.json para el nuevo año (guarda una copia). El progreso de los estudiantes está en sus computadoras y nunca se toca.")}</li></ol>
      <p><button type="button" class="btn" data-tm-caltpl>${L("Download a calendar template", "Descargar plantilla de calendario")}</button></p>`;
  }

  /* ---------- presentation mode ---------- */
  let timer = { left: 600, run: false, id: null };
  function viewPresent(r) {
    const g = r.args[0] === "odd" || r.args[0] === "even" ? r.args[0] : grp;
    const day = teacher() && M.realDate(r.args[1]) ? r.args[1] : X.today();
    const mod = withStart(() => X.lessonModel(day, g)), size = Number(get(SIZE)) || 28;
    const j = mod && mod.journal, m = mod && mod.meeting;
    const body = !mod || !m ? `<p class="pr-empty">${L(`No class for ${groupLabel(g, false)} on ${X.fmtLong(day)}.`, `No hay clase para ${groupLabel(g, true)} el ${X.fmtLong(day)}.`)}</p>`
      : `<p class="pr-date">${h(X.fmtLong(day))} · ${h(groupLabel(g, es()))} · ${L("Unit", "Unidad")} ${mod.unit}</p>
        <h1 class="pr-title">${h(mod.title)}</h1>
        <div class="pr-grid">
          <section><h2>${L("Learning objective", "Objetivo de aprendizaje")}</h2>${mod.objectives.map(o => `<p>${h(pick(o.learn))}</p>`).join("")}
            <h2>${L("Language objective", "Objetivo de lenguaje")}</h2>${mod.objectives.map(o => `<p>${h(pick(o.lang))}</p>`).join("")}</section>
          <section class="pr-journal">${j ? `<h2>${L("Journal", "Diario")} #${m.number}</h2><p class="pr-prompt">${h(pick(j.prompt))}</p>
            <p class="pr-small">${h(pick(j.expect || X.DEFAULT_EXPECT))} · ${L("Then stand and share with someone new:", "Luego ponte de pie y comparte con alguien nuevo:")} ${h(pick(j.share))}</p>` : `<h2>${L("No journal today", "Hoy no hay diario")}</h2>`}</section>
          ${j ? `<section><h2>${L("Vocabulary", "Vocabulario")}</h2><p>${j.vocab.en.map((w, i) => h(es() ? j.vocab.es[i] : w)).join(" · ")}</p>
            <h2>${L("Sentence starters", "Inicios de oración")}</h2><ul>${j.frames.en.map((f, i) => `<li>${h(es() ? j.frames.es[i] : f)}</li>`).join("")}</ul></section>` : ""}
          ${(() => { const lv = X.aiLevel(mod.ai.level); return lv ? `<section class="pr-ai"><h2>${L("AI on today's work", "IA en el trabajo de hoy")}</h2><p><b>${h(pick(lv.name))}</b>${mod.ai.eld ? ` · ${h(pick(D.aiperm.eld.name))}` : ""}${mod.ai.note ? ` · ${h(pick(mod.ai.note))}` : ""}</p></section>` : ""; })()}
          <section><h2>${L("Agenda", "Agenda")}</h2><ol><li>${L("Journal: 10 minutes, then stand and share", "Diario: 10 minutos y luego compartir")}</li>${mod.agenda.map(a => `<li>${h(a.t)}</li>`).join("")}${mod.exit ? `<li>${h(pick(mod.exit))}</li>` : ""}</ol></section>
        </div>`;
    return `<div class="pr" id="sl2-main" data-notr style="--pfs: ${size}px">
      <div class="pr-bar" role="toolbar" aria-label="${L("Presentation controls", "Controles de presentación")}">
        <a class="btn" href="${teacher() ? "#/teacher/calendar" : "#/"}">← ${L("Exit", "Salir")}</a>
        <button type="button" class="btn" data-pr-size="-2" aria-label="${L("Smaller text", "Texto más pequeño")}">A−</button>
        <button type="button" class="btn" data-pr-size="2" aria-label="${L("Larger text", "Texto más grande")}">A+</button>
        <button type="button" class="btn" data-pr-full>${L("Full screen", "Pantalla completa")}</button>
        <span class="pr-timer"><span id="pr-clock" role="timer" aria-live="off">${fmtTimer(timer.left)}</span>
          <button type="button" class="btn" data-pr-timer>${timer.run ? L("Pause", "Pausar") : L("Start 10-minute journal timer", "Iniciar 10 minutos de diario")}</button>
          <button type="button" class="btn" data-pr-reset>${L("Reset", "Reiniciar")}</button></span>
        ${teacher() ? `<label>${L("Group", "Grupo")} <select data-pr-grp>${opt("odd", groupLabel("odd", es()), g === "odd")}${opt("even", groupLabel("even", es()), g === "even")}</select></label>` : ""}
      </div>${body}</div>`;
  }
  const fmtTimer = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  function tick() { if (!timer.run) return; timer.left = Math.max(0, timer.left - 1); const c = document.getElementById("pr-clock"); if (c) c.textContent = fmtTimer(timer.left); if (!timer.left) { timer.run = false; clearInterval(timer.id); const b = document.querySelector("[data-pr-timer]"); if (b) b.textContent = L("Start 10-minute journal timer", "Iniciar 10 minutos de diario"); if (c) { c.textContent = L("Time — stand and share", "Tiempo: compartan"); c.setAttribute("aria-live", "polite"); } } }

  /* ---------- substitute plan and weekly plan (printable) ---------- */
  function planBlock(mod, g) {
    const j = mod.journal, m = mod.meeting, base = X.siteBase(); // never a localhost address on a printed plan
    return `<section class="sp-block"><h2>${h(X.fmtLong(mod.day))} · ${h(groupLabel(g, false))} (${h(GROUPS[g].d[0])}, ${L("90-minute block", "bloque de 90 minutos")})</h2>
      <p><b>${L("Unit", "Unidad")} ${mod.unit}, ${mod.week === 0 ? L("getting started", "primeros días") : `${L("week", "semana")} ${mod.week}`}:</b> ${h(mod.title)}${mod.extendOf ? ` (${L("continues", "continúa")} ${h(X.fmtShort(mod.extendOf))})` : ""}</p>
      <h3>${L("Objectives", "Objetivos")}</h3><ul>${mod.objectives.map(o => `<li>${h(pick(o.learn))}<br><i>${L("Language:", "Lenguaje:")}</i> ${h(pick(o.lang))}</li>`).join("")}</ul>
      ${(() => { const lv = X.aiLevel(mod.ai.level); return lv ? `<p><b>${L("AI permission for today's work:", "Permiso de IA para el trabajo de hoy:")}</b> ${h(pick(lv.name))}${mod.ai.eld ? `; ${h(pick(D.aiperm.eld.name))}` : ""}${mod.ai.note ? ` (${h(pick(mod.ai.note))})` : ""}</p>` : ""; })()}
      <h3>${L("Journal (start of class)", "Diario (inicio de clase)")}</h3>
      ${j ? `<p>${L(`Display Journal #${m.number}. Students write by hand in their journals for about 10 minutes (no devices needed). Then they stand and share with someone new.`, `Muestre el Diario #${m.number}. Los estudiantes escriben a mano unos 10 minutos. Luego se ponen de pie y comparten con alguien nuevo.`)}</p>
        <p class="sp-quote">${h(pick(j.prompt))}</p><p><i>${L("Stand and share:", "Compartir:")}</i> ${h(pick(j.share))}</p>${j.alt ? `<p><i>${L("Students who prefer not to share something personal:", "Si prefieren no compartir algo personal:")}</i> ${h(pick(j.alt))}</p>` : ""}`
        : `<p>${L("No journal for this class.", "No hay diario para esta clase.")}</p>`}
      <h3>${L("Activities", "Actividades")}</h3><ol>${mod.agenda.map(a => `<li>${h(a.t)}</li>`).join("")}${mod.exit ? `<li>${L("Exit reflection:", "Reflexión final:")} ${h(pick(mod.exit))}</li>` : ""}</ol>
      <h3>${L("Website links", "Enlaces")}</h3><ul><li>${L("Today's lesson:", "Lección de hoy:")} ${h(base)}#/unit/${mod.unit}</li><li>${L("Projector view:", "Vista para proyector:")} ${h(base)}#/present/${g}</li>${mod.activities.map(a => `<li>${h(D.units.labNames[a] ? D.units.labNames[a][0] : a)}: ${h(base)}#/unit/${mod.unit}/labs</li>`).join("")}${mod.canvas.map(c => `<li>Canvas: ${h(c.url)}</li>`).join("")}</ul>
      <h3>${L("Success criteria", "Criterios de éxito")}</h3><ul>${mod.success.map(s => `<li>${h(s)}</li>`).join("")}</ul>${window.SLPlaybook ? SLPlaybook.sub(mod) : ""}</section>`;
  }
  function viewSub(r) {
    if (!teacher()) return `<div class="wrap sl2" id="sl2-main" data-notr><p>${L("The substitute plan is available in teacher view.", "El plan para suplente está disponible en la vista del maestro.")}</p></div>`;
    const day = M.realDate(r.args[1]) ? r.args[1] : X.today(), gs = r.args[0] === "both" ? ["odd", "even"] : [r.args[0] === "even" ? "even" : "odd"];
    const blocks = gs.map(g => { const mod = withStart(() => X.lessonModel(day, g)); return mod && mod.meeting ? planBlock(mod, g) : `<section class="sp-block"><h2>${h(X.fmtLong(day))} · ${h(groupLabel(g, false))}</h2><p>${L("No class for this group today.", "No hay clase para este grupo hoy.")}</p></section>`; }).join("");
    return `<div class="wrap sl2 sp" id="sl2-main" data-notr>
      <p class="sl2-noprint sl2-btns"><a class="btn" href="#/teacher/date/${day}">← ${L("Back", "Volver")}</a> <button type="button" class="btn primary" data-sl2-print>${L("Print", "Imprimir")}</button>
        <a class="btn" href="#/sub/odd/${day}">${groupLabel("odd", es())}</a> <a class="btn" href="#/sub/even/${day}">${groupLabel("even", es())}</a> <a class="btn" href="#/sub/both/${day}">${L("Both groups", "Ambos grupos")}</a></p>
      <h1 class="sl2-h1">${L("Substitute plan · Speech", "Plan para suplente · Oratoria")}</h1>
      <p>${L("Teacher: Mr. Bennett, Wyandotte High School. This plan contains no student information.", "Maestro: Sr. Bennett, Wyandotte High School. Este plan no contiene información de estudiantes.")}</p>
      ${blocks}
      <section class="sp-block"><h2>${L("Notes from the teacher", "Notas del maestro")}</h2><div class="sp-lines" aria-label="${L("Space for handwritten notes", "Espacio para notas a mano")}"></div>
        <h2>${L("Notes for the teacher (substitute)", "Notas para el maestro (suplente)")}</h2><div class="sp-lines"></div></section></div>`;
  }
  function printWeek(w) {
    const v = weeksFor(), days = (v.weeks[w - 1] || []).filter(d => S.groupOfDay(d, D.calendar) === grp);
    const blocks = days.map(d => { const mod = withStart(() => X.lessonModel(d, grp)); return mod && mod.meeting ? planBlock(mod, grp) : ""; }).join("");
    return `<div class="wrap sl2 sp" id="sl2-main" data-notr>
      <p class="sl2-noprint sl2-btns"><a class="btn" href="#/teacher/week/${w}">← ${L("Week planner", "Plan semanal")}</a> <button type="button" class="btn primary" data-sl2-print>${L("Print", "Imprimir")}</button></p>
      <h1 class="sl2-h1">${L(`Weekly plan · Week ${w}`, `Plan semanal · Semana ${w}`)} · ${h(groupLabel(grp, es()))}</h1><p>${h(dateRange(w))}</p>${blocks || `<p>${L("No classes this week for this group.", "No hay clases esta semana para este grupo.")}</p>`}</div>`;
  }

  /* ---------- events ---------- */
  // Redraw, then move focus to the status message so keyboard and screen-reader users hear the result.
  const rerender = () => { if (window.SL2) SL2.refresh(); const f = document.querySelector(".tm-flash"); if (f) { f.tabIndex = -1; f.focus({ preventScroll: false }); } };
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.matches("[data-tm-sem]")) { sem = t.value; rerender(); }
    else if (t.matches("[data-tm-grp]")) { grp = t.value; rerender(); }
    else if (t.matches("[data-tm-week]")) location.hash = `#/teacher/week/${t.value}`;
    else if (t.matches("[data-tm-dupto]") && t.value) { const from = t.dataset.tmDupto, to = t.value; if (confirm(L(`Replace lesson ${to} with a copy of ${from}? It will be marked as a draft.`, `¿Reemplazar la lección ${to} con una copia de ${from}? Quedará como borrador.`))) { W.lessons = M.duplicateLesson(W.lessons, from, to); saveDrafts(); say(L(`Copied ${from} to ${to} (draft).`, `Se copió ${from} a ${to} (borrador).`)); } rerender(); }
    else if (t.matches("[data-tm-rv]")) { const [kind, id, l] = t.dataset.tmRv.split(":"); if (kind === "lesson") { const d = W.lessons.days[id]; d.status = { ...M.statusOf(W.lessons, id), [l]: t.value }; } else { const j = W.journals.journals.find(x => x.id === id); j.status = { ...j.status, [l]: t.value }; } saveDrafts(); }
    else if (t.matches("[data-tm-preview]")) { put(PREV, t.checked ? "1" : null); location.reload(); }
    else if (t.matches("[data-pr-grp]")) location.hash = `#/present/${t.value}`;
    else if (t.id === "tm-import" && t.files && t.files[0]) {
      const f = t.files[0], rd = new FileReader();
      rd.onload = () => { const pbf = window.SLPlaybook && SLPlaybook.importText && SLPlaybook.importText(String(rd.result));
        if (pbf) { if (pbf.ok) { W.playbook[pbf.unit] = pbf.data; saveDrafts(); say(L(`Imported the Unit ${pbf.unit} playbook as a draft.`, `Se importó la guía de la Unidad ${pbf.unit} como borrador.`)); } else say(pbf.msg); rerender(); return; }
        const r = M.importFile(f.name, String(rd.result), W);
        if (!r.ok) { say(r.msg || L("Not imported: the file has problems.", "No se importó: el archivo tiene problemas.")); rerender(); return; }
        if (r.key === "backup") { M.EDITABLE.forEach(k => { if (r.drafts[k]) W[k] = r.drafts[k]; }); if (r.drafts.playbook) W.playbook = r.drafts.playbook; } else W[r.key] = r.data;
        saveDrafts(); say(L(`Imported ${r.key === "backup" ? "your backup" : f.name} as drafts.`, `Se importó ${r.key === "backup" ? "tu copia" : f.name} como borrador.`)); rerender(); };
      rd.readAsText(f);
    }
  });
  document.addEventListener("submit", e => {
    const f = e.target;
    if (f.matches("[data-tm-lesson]")) { e.preventDefault(); saveLesson(f.dataset.tmLesson); rerender(); }
    else if (f.matches("[data-tm-journal]")) { e.preventDefault(); saveJournal(f.dataset.tmJournal); rerender(); }
    else if (f.matches("[data-tm-addov]")) { e.preventDefault();
      try { const g = val("ov-groups"), kind = val("ov-kind");
        if (kind === "journal" && !val("ov-journal")) throw new Error(L("Choose a journal.", "Elige un diario."));
        W.overrides = M.addOverride(W.overrides, { kind, date: val("ov-date"), until: val("ov-until") || undefined, groups: kind === "snow" ? "all" : g === "all" ? "all" : [g], note: val("ov-note"), journal: val("ov-journal") || undefined }, X.today());
        saveDrafts(); say(L("Added as a draft.", "Agregado como borrador."));
      } catch (er) { say(String(er.message || er)); } rerender(); }
  });
  document.addEventListener("click", e => {
    const t = e.target;
    const rm = t.closest("[data-tm-rmov]"); if (rm) { try { W.overrides = M.removeOverride(W.overrides, Number(rm.dataset.tmRmov), X.today()); saveDrafts(); say(L("Removed (draft).", "Quitado (borrador).")); } catch (er) { say(er.message); } rerender(); return; }
    const rl = t.closest("[data-tm-rel]"); if (rl) { const u = rl.dataset.tmRel, v = val(`rel-${u}`); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) { say(L("Enter a date and time.", "Escribe fecha y hora.")); rerender(); return; } W.overrides = clone(W.overrides); W.overrides.releases = { ...(W.overrides.releases || {}), [u]: v }; saveDrafts(); say(L(`Unit ${u} opens ${v.replace("T", " ")} (draft).`, `La Unidad ${u} se abre ${v.replace("T", " ")} (borrador).`)); rerender(); return; }
    const rc = t.closest("[data-tm-relclear]"); if (rc) { W.overrides = clone(W.overrides); delete W.overrides.releases[rc.dataset.tmRelclear]; saveDrafts(); rerender(); return; }
    const rv = t.closest("[data-tm-revert]"); if (rv) { W.lessons.days[rv.dataset.tmRevert] = clone(PUB.lessons.days[rv.dataset.tmRevert]); saveDrafts(); say(L("Lesson restored to the published version.", "Lección restaurada a la versión publicada.")); rerender(); return; }
    const dl = t.closest("[data-tm-dl]"); if (dl) { const c = changedFiles().find(x => x.key === dl.dataset.tmDl); if (c) download(c.path.split("/").pop(), c.text); return; }
    if (t.closest("[data-tm-backup]")) { download(`speaking-lab-drafts-${X.today()}.json`, M.backup(W, X.today())); return; }
    if (t.closest("[data-tm-discard]")) { if (confirm(L("Clear all drafts on this browser? Download a backup first if you need them.", "¿Borrar todos los borradores en este navegador? Descarga una copia primero si los necesitas."))) { put(DKEY, null); put(PREV, null); location.reload(); } return; }
    if (t.closest("[data-tm-caltpl]")) { const c = clone(D.calendar); c.$comment = "TEMPLATE for a new academic year: replace every date (noSchool, semesterStart, semesterEnd, block.wednesdayAnchor) from the district calendar, then save as data/calendar-YYYY-YY.json and point data/config.json at it. " + (c.$comment || ""); download("calendar-template.json", JSON.stringify(c, null, 2) + "\n"); return; }
    const sz = t.closest("[data-pr-size]"); if (sz) { const n = Math.min(56, Math.max(18, (Number(get(SIZE)) || 28) + Number(sz.dataset.prSize))); put(SIZE, String(n)); const pr = document.querySelector(".pr"); if (pr) pr.style.setProperty("--pfs", n + "px"); return; }
    if (t.closest("[data-pr-full]")) { const el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); return; }
    if (t.closest("[data-pr-timer]")) { timer.run = !timer.run; clearInterval(timer.id); if (timer.run) { if (!timer.left) timer.left = 600; timer.id = setInterval(tick, 1000); } t.closest("[data-pr-timer]").textContent = timer.run ? L("Pause", "Pausar") : L("Start 10-minute journal timer", "Iniciar 10 minutos de diario"); return; }
    if (t.closest("[data-pr-reset]")) { timer.run = false; clearInterval(timer.id); timer.left = 600; const c = document.getElementById("pr-clock"); if (c) c.textContent = fmtTimer(600); const b = document.querySelector("[data-pr-timer]"); if (b) b.textContent = L("Start 10-minute journal timer", "Iniciar 10 minutos de diario"); return; }
  });

  X.addRoute("teacher", { view: viewTeacher });
  X.addRoute("present", { view: viewPresent, after: () => document.body.classList.add("sl2-present") });
  X.addRoute("sub", { view: viewSub });
  window.addEventListener("hashchange", () => { if (!/^#\/present/.test(location.hash)) { document.body.classList.remove("sl2-present"); timer.run = false; clearInterval(timer.id); } });
  window.SLTeacher = { drafts: () => W };
})();
