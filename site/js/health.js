/* The Speaking Lab — Instructional Schedule Health report (C8, authorized by Mr. Bennett, Nov 25, 2026).
   docs/learn/review/SCHEDULING_PROTECTION_PROPOSAL.md, part 5. Teacher view only (Lesson Manager → Schedule health).

   READ-ONLY. It never writes pacing, lessons.json, overrides, the manifest, progress or any student data, and it stores
   nothing. It finds scheduling conflicts and RECOMMENDS solutions; every recommendation is for Mr. Bennett to decide.
   Dates come from the page's own planner (weekPlan in index.html, the same code as Today's Lesson) and the schedule
   engine (SLSchedule), run for each semester, period group and pathway, so the report always agrees with the site.

   The core (SLHealth.build) is pure: the Node tests run the same function with the same weekPlan source. */
(function (root) {
  "use strict";
  var SEMS = ["fall", "spring"], GROUPS = ["odd", "even"], PATHS = ["hs", "col"];
  var BLOCK = 90, JOURNAL = 10, ADVISORY = BLOCK / 2;
  var KEY = function (w, k) { return "w" + (w < 10 ? "0" : "") + w + "d" + (k + 1); };
  var isObj = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };

  /** The page's weekPlan, run against one semester's weeks (ISO dates) and one pathway, without touching the page. */
  function planner(src, S, cal, overrides, pacing, sem, level) {
    var v = S.courseWeeks(cal.semesterStart[sem], cal, overrides);
    var env = { level: level, paceOf: function (w) { return pacing.weeks[w]; }, courseWeeks: function () { return v; },
      weekDays: function (w) { return v.weeks[w - 1] || []; }, classDays: function (days, g) { return days.filter(function (d) { return S.groupOfDay(d, cal) === g; }); },
      blockGroup: function () { return null; } };
    // The source is the site's own function (index.html); "with" gives it this semester and pathway instead of the page's.
    /* eslint-disable no-new-func */
    var make = new Function("env", "with (env) { " + src + "\n return weekPlan; }");
    return { weekPlan: make(env), v: v };
  }

  /** The kind of a planned day: Mr. Bennett's setting (lessons.json kind), or a suggestion from the wording (never applied). */
  function kindOf(day, item) {
    if (day && day.kind) return { kind: day.kind, set: true };
    var t = String(item && item.t || "");
    if (item && item.speech) return { kind: "performance", set: false };
    if (item && item.due || /work day|check with the teacher|rehearsal|outline|bibliography/i.test(t)) return { kind: "essential", set: false };
    return { kind: "flexible", set: false };
  }

  /** input: { S, cal, overrides, pacing, lessons (days), units (units.json units), manifest, learn (id → lesson),
      checksFor(keys, path) → [checks], weekPlanSrc, planning: { size: { "fall-odd": n }, perSpeaker: { hs, col } } }. */
  function build(input) {
    var I = input, M = I.manifest || { placements: [] }, out = [];
    var placements = (M.placements || []).filter(function (p) { return p && !p.awaiting && I.learn[p.lesson]; });
    SEMS.forEach(function (sem) { GROUPS.forEach(function (g) { PATHS.forEach(function (lv) {
      var P = planner(I.weekPlanSrc, I.S, I.cal, I.overrides, I.pacing, sem, lv), gk = sem + " " + g;
      var items = [], byDate = {}, dates = [];
      for (var w = 1; w <= 16; w++) P.weekPlan(w, g).forEach(function (it) {
        var key = KEY(w, it.k), x = { key: key, week: w, t: it.t, speech: it.speech, due: it.due, date: it.date || null, fold: !!it.fold };
        x.kind = kindOf(I.lessons[key], it); items.push(x);
        if (x.date) { if (!byDate[x.date]) { byDate[x.date] = []; dates.push(x.date); } byDate[x.date].push(key); }
      });
      dates.sort();
      var at = {}; items.forEach(function (x) { at[x.key] = x; });
      var unitOf = function (w) { var u = (I.units || []).filter(function (u) { return (u.weeks || []).indexOf(w) >= 0; })[0]; return u ? u.id : null; };
      var conceptsOn = function (keys) { return placements.filter(function (p) { return keys.indexOf(p.key) >= 0; }); };
      var minutesOf = function (p) { var L = I.learn[p.lesson], m = p.kind === "review" && L.reviewPlan && L.reviewPlan.minutes ? L.reviewPlan.minutes : L.minutes || {}; return m[lv] || m.hs || 0; };
      // Known estimates (the Lesson Manager's own measure): journal + objective checks (≤ 2 min) + concept lessons.
      var meeting = function (d) { var keys = byDate[d], cs = conceptsOn(keys), oc = I.checksFor ? I.checksFor(keys, lv) : [];
        var known = JOURNAL + Math.min(2, oc.length) + cs.reduce(function (n, p) { return n + minutesOf(p); }, 0);
        return { date: d, keys: keys, unit: unitOf(at[keys[0]].week), known: known, concepts: cs.map(function (p) { return p.lesson; }),
          speech: keys.some(function (k) { return at[k].speech; }), due: keys.some(function (k) { return at[k].due; }) }; };
      var MT = dates.map(meeting), mOn = {}; MT.forEach(function (m) { m.keys.forEach(function (k) { mOn[k] = m; }); });
      /** Classes after a folded week in the same unit, up to the next speech (and, for an essential activity or checkpoint,
          before the next due date), lightest first. With none ahead, the last class before it in the same unit. */
      var minWeek = function (m) { return Math.min.apply(null, m.keys.map(function (k) { return at[k].week; })); };
      var candidates = function (x, beforeDue) {
        var u = unitOf(x.week), list = [];
        var ahead = MT.filter(function (m) { return minWeek(m) > x.week; });
        for (var i = 0; i < ahead.length; i++) { var m = ahead[i]; if (m.unit !== u || m.speech || beforeDue && m.due) break; list.push(m); }
        if (!list.length) { var back = MT.filter(function (m) { return minWeek(m) < x.week && m.unit === u && !m.speech; }); if (back.length) list = [back[back.length - 1]]; }
        return list.slice().sort(function (a, b) { return a.known - b.known || (a.date < b.date ? -1 : 1); }).slice(0, 3);
      };
      var folded = items.filter(function (x) { return x.fold; }).map(function (x) {
        var cs = conceptsOn([x.key]), rec = I.lessons[x.key] && I.lessons[x.key].ifFolded && I.lessons[x.key].ifFolded[gk];
        return { key: x.key, week: x.week, unit: unitOf(x.week), t: x.t, kind: x.kind.kind, kindSet: x.kind.set, due: x.due, speech: x.speech,
          concepts: cs.map(function (p) { return p.lesson; }), recovery: rec ? { key: rec, date: at[rec] && at[rec].date || null } : null,
          candidates: x.speech ? [] : candidates(x, x.kind.kind === "essential" || x.due).map(function (m) { return { date: m.date, keys: m.keys, known: m.known }; }) };
      });
      var checkpoints = folded.filter(function (f) { return f.kind === "essential" || f.due; });
      var concepts = [];
      folded.forEach(function (f) { conceptsOn([f.key]).forEach(function (p) {
        var fb = isObj(p.ifFolded) ? p.ifFolded[gk] : null;
        concepts.push({ lesson: p.lesson, key: p.key, minutes: minutesOf(p), fallback: fb ? { key: fb, date: at[fb] && at[fb].date || null, known: at[fb] && mOn[fb] ? mOn[fb].known : null } : null, candidates: f.candidates });
      }); });
      // Presentation opportunities: speech classes per unit compared with the plan.
      var speech = [];
      (I.units || []).forEach(function (u) {
        var planned = items.filter(function (x) { return x.speech && (u.weeks || []).indexOf(x.week) >= 0; }); if (!planned.length) return;
        var classes = MT.filter(function (m) { return m.speech && m.unit === u.id; }), lost = planned.filter(function (x) { return x.fold; });
        // What a group would normally get: one class per two to three planned speech days (90-minute blocks).
        var expected = Math.ceil(planned.length / 2);
        var per = I.planning && I.planning.perSpeaker ? I.planning.perSpeaker[lv] : null, size = I.planning && I.planning.size ? I.planning.size[sem + "-" + g] : null;
        var slots = per ? classes.length * Math.floor((BLOCK - JOURNAL) / per) : null;
        var next = MT.filter(function (m) { return classes.length && m.date > classes[classes.length - 1].date; })[0] || null;
        speech.push({ unit: u.id, planned: planned.map(function (x) { return x.key; }), classes: classes.map(function (m) { return m.date; }), lost: lost.map(function (x) { return x.key; }),
          reduced: lost.length > 0 || classes.length < expected, slots: slots, size: size || null, fits: slots != null && size ? slots >= size : null,
          makeup: next ? { date: next.date, keys: next.keys, known: next.known } : null });
      });
      var heavy = MT.filter(function (m) { return m.known > ADVISORY; });
      out.push({ sem: sem, group: g, path: lv, key: gk, folded: folded, checkpoints: checkpoints, concepts: concepts, speech: speech, heavy: heavy,
        recommendations: recommend(folded, concepts, speech, heavy) });
    }); }); });
    return { combos: out, advisory: ADVISORY, block: BLOCK };
  }

  /** Plain recommendations, each for Mr. Bennett to decide. Never applied. */
  function recommend(folded, concepts, speech, heavy) {
    var r = [];
    concepts.forEach(function (c) {
      if (c.fallback && c.fallback.date) r.push({ type: "concept", key: c.key, ok: true, en: c.lesson + " (" + c.key + ") is covered: Today's Lesson offers it as an optional review on " + c.fallback.date + " (" + c.fallback.key + "), with no checklist task or objective check.", es: c.lesson + " (" + c.key + ") está cubierta: la Lección de hoy la ofrece como repaso opcional el " + c.fallback.date + " (" + c.fallback.key + "), sin tarea de la lista ni pregunta de la meta." });
      else { var b = c.candidates[0]; r.push({ type: "concept", key: c.key, ok: false, en: "Offer " + c.lesson + " (" + c.key + ", " + c.minutes + " min) as an optional review" + (b ? " on " + b.date + " (" + b.keys.join(", ") + ", " + b.known + " known min)" : " in a nearby class") + ": set ifFolded on its placement. Let it replace an equivalent explanation, not add time.", es: "Ofrece " + c.lesson + " (" + c.key + ", " + c.minutes + " min) como repaso opcional" + (b ? " el " + b.date + " (" + b.keys.join(", ") + ", " + b.known + " min conocidos)" : " en una clase cercana") + ": define ifFolded en su colocación. Que reemplace una explicación equivalente, no que añada tiempo." }); }
    });
    folded.filter(function (f) { return !f.speech && (f.kind === "essential" || f.due); }).forEach(function (f) {
      if (f.recovery && f.recovery.date) r.push({ type: "essential", key: f.key, ok: true, en: f.key + " (" + f.t + ") is recovered on " + f.recovery.date + " (\"Also today (short week)\"); requirements and due dates are unchanged.", es: f.key + " (" + f.t + ") se recupera el " + f.recovery.date + " (\"También hoy (semana corta)\"); los requisitos y las fechas de entrega no cambian." });
      else { var b = f.candidates[0]; r.push({ type: "essential", key: f.key, ok: false, en: "Recover " + f.key + " (" + f.t + ")" + (b ? " on " + b.date + " (" + b.keys.join(", ") + ", " + b.known + " known min), before the next due date or speech" : " in the next class") + ": set kind essential and a short-week recovery for this group in the Lesson Manager.", es: "Recupera " + f.key + " (" + f.t + ")" + (b ? " el " + b.date + " (" + b.keys.join(", ") + ", " + b.known + " min conocidos), antes de la próxima entrega o discurso" : " en la próxima clase") + ": define el tipo esencial y una recuperación de semana corta para este grupo en el Administrador de lecciones." }); }
    });
    speech.filter(function (s) { return s.reduced; }).forEach(function (s) {
      r.push({ type: "performance", key: "unit " + s.unit, ok: false, en: "Unit " + s.unit + " speeches: " + s.classes.length + " speech class(es)" + (s.lost.length ? "; folded speech days " + s.lost.join(", ") : "") + (s.slots != null ? "; about " + s.slots + " speaker slots" + (s.size ? " for " + s.size + " students" : "") : "") + ". Protect presentation time: hold makeup speeches" + (s.makeup ? " at the start of " + s.makeup.date + " (" + s.makeup.keys.join(", ") + ")" : " in the next class") + ", or change the calendar. Nothing is changed automatically.",
        es: "Discursos de la Unidad " + s.unit + ": " + s.classes.length + " clase(s) de discursos" + (s.lost.length ? "; días de discursos plegados " + s.lost.join(", ") : "") + (s.slots != null ? "; unos " + s.slots + " turnos" + (s.size ? " para " + s.size + " estudiantes" : "") : "") + ". Protege el tiempo de presentación: haz los discursos pendientes" + (s.makeup ? " al inicio del " + s.makeup.date + " (" + s.makeup.keys.join(", ") + ")" : " en la próxima clase") + ", o cambia el calendario. Nada cambia automáticamente." });
    });
    heavy.forEach(function (m) {
      r.push({ type: "heavy", key: m.date, ok: false, en: m.date + " (" + m.keys.join(", ") + ") has " + m.known + " known minutes of " + BLOCK + ". Let each concept lesson replace the matching explanation in the agenda rather than add to it, so discussion, research, rehearsal and speaking keep their time.", es: "El " + m.date + " (" + m.keys.join(", ") + ") tiene " + m.known + " minutos conocidos de " + BLOCK + ". Que cada lección de concepto reemplace la explicación equivalente de la agenda en lugar de sumarse, para que la conversación, la investigación, el ensayo y la práctica oral conserven su tiempo." });
    });
    return r;
  }

  var H = { build: build, kindOf: kindOf, recommend: recommend, planner: planner, ADVISORY: ADVISORY };
  root.SLHealth = H;

  /* ---------- browser: the Lesson Manager tab (teacher view only) ---------- */
  if (typeof document === "undefined" || !root.SL2) return;
  var X = root.SL2, D = root.SL_DATA || {};
  function inputFromPage() {
    var LS = root.SLLearn, learn = {};
    return (LS && LS.ready ? LS.ready : Promise.resolve(null)).then(function () {
      var M = LS && LS.manifest || { placements: [] };
      var ids = (M.placements || []).filter(function (p) { return !p.awaiting; }).map(function (p) { return p.lesson; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
      return Promise.all(ids.map(function (id) { return LS.lesson(id).then(function (L) { if (L) learn[id] = L; }); })).then(function () {
        var plan = null; try { plan = JSON.parse(root.localStorage.getItem("speakup-teacher-planning-v1") || "null"); } catch (e) { plan = null; }
        var per = root.SLPlaybook && root.SLPlaybook.perSpeaker ? { hs: root.SLPlaybook.perSpeaker(null, plan, false), col: root.SLPlaybook.perSpeaker(null, plan, true) } : null;
        return { S: root.SLSchedule, cal: D.calendar, overrides: D.overrides, pacing: D.pacing, lessons: D.lessons.days, units: D.units.units, manifest: M, learn: learn,
          checksFor: function (keys, path) { return LS.core.objectiveChecksFor(keys, LS.objchecks, D.lessons.days, path, { teacher: true }); },
          // global weekPlan (index.html): its own source, run per semester and pathway (never the page's current settings)
          weekPlanSrc: typeof weekPlan === "function" ? weekPlan.toString() : "", planning: { size: plan && plan.size || {}, perSpeaker: per } };
      });
    });
  }
  H.input = inputFromPage;
  H.render = function (el) {
    if (!el) return;
    var L = X.L, h = X.h;
    inputFromPage().then(function (inp) {
      // The Lesson Manager may have redrawn while the lessons loaded: write into the element on the page now.
      el = (el.id && document.getElementById(el.id)) || el;
      if (!inp.weekPlanSrc) { el.innerHTML = "<p>" + L("The planner is not available on this page.", "El planificador no está disponible en esta página.") + "</p>"; return; }
      var R = build(inp), lab = { fall: L("Fall", "Otoño"), spring: L("Spring", "Primavera"), odd: L("odd periods", "periodos impares"), even: L("even periods", "periodos pares"), hs: L("high school", "preparatoria"), col: L("college", "universidad") };
      var KN = {}; ((root.SLManage && root.SLManage.WORK_KINDS) || []).forEach(function (k) { KN[k.id] = X.pick(k.label); });
      var li = function (a, f) { return a.length ? "<ul>" + a.map(f).join("") + "</ul>" : "<p class=\"sl2-small\">" + L("None.", "Ninguno.") + "</p>"; };
      var total = R.combos.reduce(function (n, c) { return n + c.folded.length; }, 0);
      el.innerHTML = '<p class="sl2-small">' + L("Read-only. This report never changes the pacing guide, lessons, assignments, due dates or student data; every recommendation is yours to decide (Lesson Manager → a planned day: kind and short-week recovery; concept placements: ifFolded).", "Solo lectura. Este informe nunca cambia la guía de ritmo, las lecciones, las tareas, las fechas de entrega ni los datos de los estudiantes; cada recomendación la decides tú.") + " " + L(total + " folded planned days across both semesters, both groups and both pathways.", total + " días planeados plegados en ambos semestres, grupos y trayectorias.") + "</p>" +
        R.combos.map(function (c) {
          var any = c.folded.length || c.heavy.length || c.speech.some(function (s) { return s.reduced; });
          return '<section class="sl2-card sh-combo"><h3 class="sl2-h3">' + h(lab[c.sem]) + " · " + h(lab[c.group]) + " · " + h(lab[c.path]) + "</h3>" + (!any ? '<p class="sl2-small">' + L("No folded days, no reduced speech time and no class above the advisory line.", "Sin días plegados, sin menos tiempo de discursos y sin clases sobre la línea de referencia.") + "</p>" :
            "<h4>1. " + L("Folded planned days", "Días planeados plegados") + "</h4>" + li(c.folded, function (f) { return "<li><b>" + h(f.key) + "</b> " + h(f.t) + " · " + h(KN[f.kind] || f.kind) + (f.kindSet ? "" : " <i>(" + L("suggested", "sugerido") + ")</i>") + (f.concepts.length ? " · " + L("concept lesson: ", "lección de concepto: ") + h(f.concepts.join(", ")) : "") + "</li>"; }) +
            "<h4>2. " + L("Missed checkpoints", "Puntos de control perdidos") + "</h4>" + li(c.checkpoints, function (f) { return "<li><b>" + h(f.key) + "</b> " + h(f.t) + (f.recovery && f.recovery.date ? " · " + L("recovered on ", "se recupera el ") + h(f.recovery.date) : "") + "</li>"; }) +
            "<h4>3. " + L("Presentation opportunities", "Oportunidades de presentación") + "</h4>" + li(c.speech.filter(function (s) { return s.reduced; }), function (s) { return "<li>" + L("Unit ", "Unidad ") + s.unit + ": " + s.classes.length + " " + L("speech class(es)", "clase(s) de discursos") + " (" + h(s.classes.join(", ")) + ")" + (s.lost.length ? " · " + L("folded: ", "plegados: ") + h(s.lost.join(", ")) : "") + (s.slots != null ? " · " + L("about ", "unos ") + s.slots + L(" speaker slots", " turnos") + (s.size ? (s.fits ? " ✓ " : " ⚠ ") + s.size + L(" students", " estudiantes") : "") : "") + "</li>"; }) +
            "<h4>4. " + L("Concept lessons not met", "Lecciones de concepto no vistas") + "</h4>" + li(c.concepts, function (x) { return "<li><b>" + h(x.lesson) + "</b> (" + h(x.key) + ")" + (x.fallback && x.fallback.date ? " · " + L("optional review on ", "repaso opcional el ") + h(x.fallback.date) : " · " + L("no fallback", "sin alternativa")) + "</li>"; }) +
            "<h4>5. " + L("Potential recovery dates", "Posibles fechas de recuperación") + "</h4>" + li(c.folded.filter(function (f) { return f.candidates.length; }), function (f) { return "<li><b>" + h(f.key) + "</b>: " + f.candidates.map(function (m) { return h(m.date) + " (" + h(m.keys.join(", ")) + ", " + m.known + " min)"; }).join(" · ") + "</li>"; }) +
            "<h4>6. " + L("Heavy classes", "Clases cargadas") + "</h4>" + li(c.heavy, function (m) { return "<li>" + h(m.date) + " (" + h(m.keys.join(", ")) + "): " + m.known + " / " + R.block + " " + L("known minutes", "minutos conocidos") + (m.concepts.length ? " · " + h(m.concepts.join(", ")) : "") + "</li>"; }) +
            "<h4>" + L("Recommendations (not applied)", "Recomendaciones (no aplicadas)") + "</h4>" + li(c.recommendations, function (r) { return '<li class="' + (r.ok ? "sh-ok" : "sh-rec") + '">' + (r.ok ? "✓ " : "→ ") + h(X.L(r.en, r.es)) + "</li>"; })) + "</section>";
        }).join("");
    }).catch(function (e) { el.innerHTML = "<p>" + L("The report could not be built: ", "No se pudo crear el informe: ") + X.h(String(e && e.message || e)) + "</p>"; });
  };
  // The Lesson Manager may already show the tab (this file loads last): fill it now.
  if (document.getElementById("tm-health")) H.render(document.getElementById("tm-health"));
})(typeof window !== "undefined" ? window : this);
