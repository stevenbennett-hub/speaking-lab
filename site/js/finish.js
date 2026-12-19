/* Speak Up | The Speaking Lab — module finish screen, My Certificates, My Completion Certificate, My Learning Report and My
   Module Reflection. PRIVATE PILOT (Dec 18, 2026): Steven Bennett approved the Module 1 certificate design and authorized
   private development only (relayed by Scout). Not for the student site until separately approved. Settings: data/finish.json.

   Routes: #/finish (My Certificates), #/finish/N (the module's finish line), #/finish/N/certificate, /report, /reflect.

   COMPLETION (read only, the site's own records):
     - each lesson: SLLearn.moduleProgress(N) — the same rule and the same "complete" as My Modules, My Progress, the
       sidebar and the Expedition (Module 1: Practice participation; never correctness, optional supports, narration or
       the language chosen);
     - the Module Review: one full practice set submitted (every question answered; any score), from the review's own record
       (speakup-unitquiz-v1). The score never matters, so mistakes never cost the certificate.
   The only thing this file writes is speakup-finish-v1: { v: 1, m: { "1": { ref, on, celebrated } } } — a random reference,
   the date the module was first found complete on this device, and the date the Base Camp celebration was shown. No name,
   no answers. It travels with the student's progress backup file like every speakup-* key.

   PRIVACY (the name):
     - The name lives only in the variable NAME and in the visible certificate preview / downloaded PDF. It is never written
       to any storage, URL, history state, cookie, log, console, network request, PDF metadata (no /Info dictionary) or
       filename. The input has autocomplete off and is recreated empty on every render.
     - NAME is cleared after a download, when the student leaves the certificate page, on pagehide and when a page is
       restored from the back/forward cache. The temporary file URL is revoked right after the download starts.
     - Text is drawn with canvas fillText (never parsed as HTML); control and bidirectional-override characters are removed.
   INTEGRITY: a local record and an editable PDF cannot prove identity or prevent copying or editing. Nothing here signs,
   verifies or claims to. Canvas remains the record of graded work. */
(function (root) {
  "use strict";
  var doc = root.document, X = root.SL2; if (!doc || !X || !X.addRoute) return;
  var KEY = "speakup-finish-v1", CFG = null, NAME = "", REFL = "", lastView = "", busy = false;

  var ready = root.fetch("data/finish.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { CFG = d && d.schema === 1 ? d : null; var r = X.route && X.route(); if (r && r.name === "finish") X.refresh(); return !!CFG; });

  /* PRIVATE PILOT: active only on development preview builds until data/finish.json says "status": "approved". The student
     site shows nothing of it (no routes, no banners). */
  function pilotOn() { return !!(root.SLBuild && root.SLBuild.preview) || !!(CFG && CFG.status === "approved"); }

  /* ---------- small helpers ---------- */
  function es() { return /^es/.test(doc.documentElement.lang || ""); }
  function L(en, sp) { return es() ? sp : en; }
  function tx(v) { return v ? (es() ? v.es || v.en : v.en) : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function path() { try { return X.path && X.path() === "col" ? "col" : "hs"; } catch (e) { return "hs"; } }
  function today() { try { return X.today(); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function isDate(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  function longDate(iso, lang) {
    if (!isDate(iso)) return "";
    var p = iso.split("-").map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
    try { return d.toLocaleDateString((lang || (es() ? "es" : "en")) === "es" ? "es-US" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }); } catch (e) { return iso; }
  }
  function reduced() { try { if (root.SLSound && root.SLSound.reducedMotion) return !!root.SLSound.reducedMotion(); return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
  function mcfg(n) { var m = CFG && CFG.modules && CFG.modules[String(n)]; return m && m.on ? m : null; }
  function unitTitle(n) { var U = ((root.SL_DATA || {}).units || {}).units || []; var u = U.filter(function (x) { return x.id === n; })[0]; return u ? (X.trText ? X.trText(u.title) : u.title) : ""; }
  function campName(n, lang) {
    var C = [["Base Camp", "Charting the Course", "Exploration Ridge", "The Ascent", "Discovery Point", "The Summit"], ["Campamento base", "Trazando la ruta", "Cresta de exploración", "El ascenso", "Punto de descubrimiento", "La cumbre"]];
    var m = mcfg(n), i = m && typeof m.camp === "number" ? m.camp : n - 1; return C[(lang || (es() ? "es" : "en")) === "es" ? 1 : 0][i] || "";
  }

  /* ---------- the one stored record (reference + dates) ---------- */
  var REF_RX = /^[A-Z]{2,5}-M[1-6]-[2-9A-HJ-NP-Z]{5}$/;
  function read() {
    var out = { v: 1, m: {} };
    try { var A = JSON.parse(root.localStorage.getItem(KEY) || "null"); if (A && A.v === 1 && A.m && typeof A.m === "object") Object.keys(A.m).forEach(function (k) {
      var r = A.m[k]; if (/^[1-6]$/.test(k) && r && REF_RX.test(r.ref || "") && isDate(r.on)) out.m[k] = { ref: r.ref, on: r.on, celebrated: isDate(r.celebrated) ? r.celebrated : null };
    }); } catch (e) {}
    return out;
  }
  function write(A) { try { root.localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {} }
  /** A random, independent reference (browser cryptographic randomness; 32 symbols without 0/O/1/I, 5 characters). */
  function newRef(n) {
    var A = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ", b = new Uint8Array(5), s = "";
    root.crypto.getRandomValues(b); for (var i = 0; i < 5; i++) s += A[b[i] & 31];
    return ((CFG && CFG.refPrefix) || "SUS") + "-M" + n + "-" + s;
  }

  /* ---------- completion from the site's records ---------- */
  function reviewState(n, pth) {
    var m = mcfg(n); if (!m || !m.review) return Promise.resolve({ needed: false });
    return root.fetch("data/learn/review/u" + n + ".json", { cache: "no-cache" }).then(function (r) { return r.ok; }).catch(function () { return false; }).then(function (exists) {
      var rec = null;
      try { var A = JSON.parse(root.localStorage.getItem("speakup-unitquiz-v1") || "null"), raw = A && A.v === 1 && A.units ? A.units[String(n)] : null;
        if (raw && typeof raw === "object") rec = (raw.hs || raw.col) ? raw[pth] : (pth === "hs" ? raw : null); } catch (e) { rec = null; }
      var att = rec && typeof rec.attempts === "number" ? rec.attempts : 0, last = rec && rec.last && isDate(rec.last.date) ? rec.last.date : null;
      return { needed: true, available: exists, done: exists && att >= 1, attempts: att, best: rec && typeof rec.best === "number" ? rec.best : null, last: last, href: "#/review/u" + n };
    });
  }
  /** { n, lessons:[{id,num,title,complete,href,resume,saved,total}], review, done, total, allDone, record } — reads, and records
      the first completion (reference + date) the first time it is found. */
  function status(n) {
    var API = root.SLLearn; if (!API || !API.ready || !mcfg(n)) return Promise.resolve(null);
    var pth = path();
    return API.ready.then(function () { return Promise.all([API.moduleProgress(n, pth), reviewState(n, pth)]); }).then(function (v) {
      var P = v[0] || { lessons: [] }, R = v[1];
      var lessons = (P.lessons || []).map(function (x, i) {
        var rec = x.rec || {}, cards = [], at = null, k = -1;
        try { cards = API.core.cardsFor(x.L, pth); at = rec.card ? API.core.resumeCard(x.L, rec.card, cards) : null; } catch (e) { cards = []; }
        cards.forEach(function (c, j) { if (c.id === at) k = j; });
        return { id: x.lesson, num: n + "." + (i + 1), title: tx(x.L && x.L.title), complete: !!x.complete, href: "#/concept/" + encodeURIComponent(x.lesson), saved: k >= 0 ? k + 1 : null, total: cards.length, viewed: !!rec.viewed };
      });
      var done = lessons.filter(function (l) { return l.complete; }).length + (R.needed && R.done ? 1 : 0), total = lessons.length + (R.needed ? 1 : 0);
      var allDone = lessons.length > 0 && done === total;
      var A = read(), rec = A.m[String(n)] || null;
      if (allDone && !rec) { rec = { ref: newRef(n), on: today(), celebrated: null }; A.m[String(n)] = rec; write(A); }
      return { n: n, lessons: lessons, review: R, done: done, total: total, allDone: allDone, record: rec, lessonCount: lessons.length };
    });
  }
  function markCelebrated(n) { var A = read(), r = A.m[String(n)]; if (r && !r.celebrated) { r.celebrated = today(); write(A); } }
  function nextModuleLink(n) {
    var API = root.SLLearn, nx = n + 1, list = []; try { list = API && API.moduleLessons ? API.moduleLessons(nx) : []; } catch (e) { list = []; }
    var open = false; try { open = !!(X.unitOpen && X.unitOpen(nx)) || !!(root.SLBuild && root.SLBuild.preview); } catch (e) { open = false; }
    if (!list.length) return null;
    var at = null; try { at = X.releasedAt ? X.releasedAt(nx) : null; } catch (e) { at = null; }
    return { open: open, href: "#/concept/" + encodeURIComponent(list[0].lesson), num: nx + ".1", lesson: list[0].lesson, opens: at };
  }

  /* ---------- styles ---------- */
  var css = doc.createElement("style"); css.id = "fin-css";
  css.textContent = ".fin{max-width:1100px}.fin h1{margin-bottom:6px}.fin-sub{color:var(--app-muted,#4b4f63);margin:0 0 18px}" +
    ".fin-card{background:var(--app-surface,#fff);border:1px solid var(--app-line,#d7dae3);border-radius:16px;padding:20px 22px;margin:16px 0}" +
    ".fin-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}.fin-list li{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;padding:10px 14px;border:1px solid var(--app-line,#d7dae3);border-radius:12px;min-width:0}" +
    ".fin-list .is-done{border-color:#2f7d4f}.fin-st{font-weight:700;white-space:nowrap}.fin-list .is-done .fin-st{color:#1f6b3f}[data-theme=dark] .fin-list .is-done .fin-st{color:#7fd6a2}" +
    ".fin-lt{min-width:0;overflow-wrap:anywhere}.fin-bar{height:10px;border-radius:999px;background:var(--app-line,#e3e5ee);overflow:hidden;margin:8px 0 4px}.fin-bar span{display:block;height:100%;background:#5336ac}" +
    ".fin-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}.fin-tile{display:flex;flex-direction:column;gap:6px}.fin-tile .btn{align-self:flex-start;margin-top:auto}" +
    ".fin-cele{position:relative;overflow:hidden;border-radius:18px;padding:22px;display:grid;grid-template-columns:minmax(0,160px) 1fr;gap:20px;align-items:center;color:#fff;background:#211944 center/cover no-repeat}" +
    ".fin-cele::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(33,25,68,.92),rgba(33,25,68,.55))}.fin-cele>*{position:relative}" +
    ".fin-cele img{width:100%;max-width:160px;height:auto;border-radius:50%;border:4px solid #f3ce82;background:#fff}.fin-cele h2{color:#fff;margin:0 0 6px}.fin-cele p{color:#f4f1ff;margin:4px 0}" +
    ".fin-cele .fin-camp{color:#ffda90;font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:14px}" +
    "@keyframes finRise{from{transform:translateY(18px);opacity:0}to{transform:none;opacity:1}}.fin-cele.is-anim img,.fin-cele.is-anim h2,.fin-cele.is-anim p{animation:finRise .7s ease-out both}.fin-cele.is-anim h2{animation-delay:.15s}.fin-cele.is-anim p{animation-delay:.3s}" +
    "@media (prefers-reduced-motion: reduce){.fin-cele.is-anim *{animation:none!important}}" +
    "@media (max-width:560px){.fin-cele{grid-template-columns:1fr;text-align:center}.fin-cele img{margin:0 auto;max-width:120px}}" +
    ".fin-form{display:grid;gap:8px;max-width:560px}.fin-form input,.fin-form textarea{font:inherit;padding:10px 12px;border:1px solid var(--app-line,#9aa0b4);border-radius:10px;width:100%;box-sizing:border-box;background:var(--app-surface,#fff);color:inherit}" +
    ".fin-btns{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.fin-prev{margin:16px 0}.fin-prev canvas{width:100%;height:auto;border:1px solid var(--app-line,#d7dae3);border-radius:8px;background:#fff;display:block}" +
    ".fin-note{border-left:4px solid #bf903b;padding:8px 12px;background:var(--app-surface-2,rgba(191,144,59,.08));border-radius:6px;margin:10px 0}" +
    ".fin-msg{min-height:1.4em;font-weight:600}.fin-table{width:100%;border-collapse:collapse}.fin-table th,.fin-table td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--app-line,#d7dae3);vertical-align:top}" +
    ".fin-table-wrap{overflow-x:auto}.fin-entry{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between}.fin-entry p{margin:0}" +
    ".fin-starters{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.fin-starters button{font:inherit}";
  doc.head.appendChild(css);

  /* ---------- fonts (bundled OFL Modified Versions, renamed; see fonts/cert/FONTS-NOTICE.txt) ---------- */
  var FONTS = null;
  function fonts() {
    if (FONTS) return FONTS;
    if (!root.FontFace || !doc.fonts) return (FONTS = Promise.resolve(false));
    var list = [["FinSerif", "fonts/cert/cert-serif-700.woff", { weight: "700" }], ["FinScript", "fonts/cert/cert-serif-italic-400.woff", { style: "italic", weight: "400" }],
      ["FinSans", "fonts/cert/cert-sans-400.woff", { weight: "400" }], ["FinSans", "fonts/cert/cert-sans-700.woff", { weight: "700" }]];
    FONTS = Promise.all(list.map(function (f) { var ff = new root.FontFace(f[0], "url(" + f[1] + ")", f[2]); return ff.load().then(function (x) { doc.fonts.add(x); return true; }); })).then(function () { return true; }, function () { return false; });
    return FONTS;
  }

  /* ---------- the name: plain text only ---------- */
  function cleanName(s) {
    s = String(s || "");
    try { s = s.normalize("NFC"); } catch (e) {}
    s = s.replace(/[\u0000-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "").replace(/\s+/g, " ").trim();
    return s.slice(0, 80);
  }

  /* ---------- certificate drawing (US Letter landscape, 200 dpi: 2200 × 1700; design units are points, 792 × 612) ---------- */
  var SC = 2200 / 792;
  function certCanvas(opt) {
    var cv = doc.createElement("canvas"); cv.width = 2200; cv.height = 1700; drawCert(cv, opt); return cv;
  }
  function drawCert(cv, o) {
    var c = cv.getContext("2d"), W = 792, H = 612, lang = o.lang;
    var ink = "#211944", vio = "#5336ac", gold = "#bf903b", muted = "#514e68";
    c.setTransform(SC, 0, 0, SC, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
    // design coordinates have y up (PDF); flip helper
    function Y(y) { return H - y; }
    function text(y, t, font, size, col, x, spacing) {
      c.fillStyle = col; c.font = font.replace("{s}", size + "px"); c.textAlign = "center"; c.textBaseline = "alphabetic";
      if (spacing) { try { c.letterSpacing = spacing + "px"; } catch (e) {} }
      c.fillText(t, x == null ? W / 2 : x, Y(y));
      if (spacing) { try { c.letterSpacing = "0px"; } catch (e) {} }
    }
    function fit(t, font, size, max, min) { var s = size; c.font = font.replace("{s}", s + "px"); while (c.measureText(t).width > max && s > min) { s -= 0.5; c.font = font.replace("{s}", s + "px"); } return s; }
    function line(x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, Y(y1)); c.lineTo(x2, Y(y2)); c.stroke(); }
    function poly(col, pts) { c.fillStyle = col; c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], Y(p[1])); else c.moveTo(p[0], Y(p[1])); }); c.closePath(); c.fill(); }
    var SERIF = "700 {s} FinSerif, Georgia, serif", SCRIPT = "italic 400 {s} FinScript, Georgia, serif", SANS = "400 {s} FinSans, Arial, sans-serif", SANSB = "700 {s} FinSans, Arial, sans-serif";
    // mountains (both corners)
    [[26, 1], [766, -1]].forEach(function (q) {
      var x = q[0], k = q[1]; function m(col, pts) { poly(col, pts.map(function (p) { return [x + k * p[0], p[1]]; })); }
      m("#eeeafd", [[0, 26], [0, 138], [29, 151], [47, 139], [93, 176], [151, 120], [175, 128], [278, 60], [326, 26]]);
      m("#dbd4f6", [[0, 26], [0, 97], [93, 176], [83, 143], [116, 108], [110, 111], [197, 26]]);
      m("#b8ace7", [[0, 26], [0, 107], [29, 93], [60, 112], [149, 48], [185, 26]]);
      m("#7862bd", [[0, 26], [0, 71], [43, 48], [58, 52], [118, 26]]);
    });
    // border
    c.strokeStyle = vio; c.lineWidth = 2; c.strokeRect(19, 19, W - 38, H - 38);
    c.strokeStyle = gold; c.lineWidth = 0.7; c.strokeRect(25, 25, W - 50, H - 50);
    // waveform + brand
    var brand = tx(CFG.brand) || "SPEAK UP STUDIO";
    c.font = SANSB.replace("{s}", "15px"); try { c.letterSpacing = "3px"; } catch (e) {}
    var bw = c.measureText(brand).width; try { c.letterSpacing = "0px"; } catch (e) {}
    var wx = W / 2 - (bw + 40) / 2;
    [10, 22, 34, 17, 26, 11].forEach(function (h, j) { c.lineCap = "round"; line(wx + j * 5, 549 - h / 2, wx + j * 5, 549 + h / 2, vio, 3); });
    c.lineCap = "butt";
    c.fillStyle = vio; c.font = SANSB.replace("{s}", "15px"); c.textAlign = "left"; try { c.letterSpacing = "3px"; } catch (e) {}
    c.fillText(brand, wx + 40, Y(543)); try { c.letterSpacing = "0px"; } catch (e) {}
    text(483, tx2(CFG.title, lang), SERIF, fit(tx2(CFG.title, lang), SERIF, 41, 640, 26), ink);
    text(443, tx2(CFG.recognizes, lang), SANS, 14, muted);
    // the name (plain text; fitted; two lines when needed)
    var nm = o.name || "";
    if (nm) {
      var s1 = fit(nm, SCRIPT, 45, 560, 26);
      c.font = SCRIPT.replace("{s}", s1 + "px");
      if (c.measureText(nm).width <= 560) text(386, nm, SCRIPT, s1, vio);
      else {
        var words = nm.split(" "), best = null;
        for (var i = 1; i < words.length; i++) { var a = words.slice(0, i).join(" "), b = words.slice(i).join(" "), wa, wb; c.font = SCRIPT.replace("{s}", "26px"); wa = c.measureText(a).width; wb = c.measureText(b).width; var mx = Math.max(wa, wb); if (!best || mx < best.mx) best = { a: a, b: b, mx: mx }; }
        if (!best) best = { a: nm.slice(0, Math.ceil(nm.length / 2)), b: nm.slice(Math.ceil(nm.length / 2)) };
        var s2 = Math.min(fit(best.a, SCRIPT, 26, 600, 14), fit(best.b, SCRIPT, 26, 600, 14));
        text(409, best.a, SCRIPT, s2, vio); text(381, best.b, SCRIPT, s2, vio);   // descenders stay above the gold rule (y 370)
      }
    }
    line(207, 370, 585, 370, gold, 0.8);
    var M = mcfg(o.n), forT = tx2(M.for, lang).replace("{n}", String(o.lessonCount || 10));
    text(342, forT, SANS, fit(forT, SANS, 13, 700, 9), muted);
    text(309, (lang === "es" ? "MÓDULO " : "MODULE ") + o.n, SANSB, 12, vio, null, 3);
    var mt = o.moduleTitle || ""; text(273, mt, SERIF, fit(mt, SERIF, 26, 700, 14), ink);
    // skills line (name-independent), wrapped to two lines
    var sk = tx2(M.skills, lang), ws = sk.split(" "), l1 = "", l2 = ""; c.font = SANS.replace("{s}", "13px");
    ws.forEach(function (w) { if (!l2 && c.measureText((l1 ? l1 + " " : "") + w).width <= 520) l1 = (l1 ? l1 + " " : "") + w; else l2 = (l2 ? l2 + " " : "") + w; });
    text(242, l1, SANS, 13, muted); if (l2) text(223, l2, SANS, fit(l2, SANS, 13, 640, 9), muted);
    // badge
    [[55, gold], [53, "#ffffff"], [50, ink]].forEach(function (r) { c.fillStyle = r[1]; c.beginPath(); c.arc(396, Y(139), r[0], 0, Math.PI * 2); c.fill(); });
    text(165, "EVEREST", SANSB, 8, "#f3ce82", null, 2);
    poly("#b8a5fa", [[361, 129], [379, 148], [389, 139], [402, 158], [431, 129]]);
    poly("#ffffff", [[377, 129], [402, 158], [396, 142], [405, 145], [395, 129]]);
    line(361, 126, 431, 126, gold, 0.8);
    var camp = campName(o.n, lang).toUpperCase(); text(108, camp, SANSB, fit(camp, SANSB, 10, 70, 6), "#ffda90");   // the circle is about 78 pt wide at this height
    // instructor and date (printed names, not signatures)
    var I = CFG.instructor;
    text(151, I.name, SANSB, 15, ink, 223); line(140, 141, 306, 141, gold, 0.8); text(122, tx2(I.role, lang), SANS, fit(tx2(I.role, lang), SANS, 11, 170, 8), muted, 223); text(105, I.school, SANS, 11, muted, 223);
    var dt = o.date ? longDate(o.date, lang) : (lang === "es" ? "Fecha de finalización" : "Completion date");
    text(151, dt, SANSB, fit(dt, SANSB, 15, 170, 9), ink, 569); line(486, 141, 652, 141, gold, 0.8); text(122, tx2(CFG.dateLabel, lang), SANS, 11, muted, 569);
    // footer: SAMPLE (not earned) or DEVELOPMENT PREVIEW (preview builds), then the reference
    var label = o.sample ? (lang === "es" ? "MUESTRA" : "SAMPLE") : o.preview ? (lang === "es" ? "VISTA PREVIA DE DESARROLLO" : "DEVELOPMENT PREVIEW") : "";
    var ref = o.ref ? tx2(CFG.refLabel, lang) + "   " + o.ref : "";
    var foot = [label, ref].filter(Boolean).join("     /     ");
    if (foot) text(51, foot, SANSB, 9, muted);
    if (o.sample) { c.save(); c.globalAlpha = 0.07; c.fillStyle = vio; c.font = SANSB.replace("{s}", "120px"); c.textAlign = "center"; c.translate(W / 2, H / 2 + 40); c.rotate(-0.32); c.fillText(lang === "es" ? "MUESTRA" : "SAMPLE", 0, 0); c.restore(); }
  }
  function tx2(v, lang) { return v ? (lang === "es" ? v.es || v.en : v.en) : ""; }

  /* ---------- a minimal PDF (one page per canvas, JPEG). No /Info dictionary: no title, author or other metadata. ---------- */
  function toBlob(cv, type, q) { return new Promise(function (res) { cv.toBlob(res, type, q); }); }
  function pdf(canvases, landscape) {
    var PW = landscape ? 792 : 612, PH = landscape ? 612 : 792;
    return Promise.all(canvases.map(function (cv) { return toBlob(cv, "image/jpeg", 0.92).then(function (b) { return b.arrayBuffer(); }).then(function (a) { return { w: cv.width, h: cv.height, data: new Uint8Array(a) }; }); })).then(function (imgs) {
      var enc = new TextEncoder(), parts = [], offs = [], len = 0;
      function put(x) { var b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; }
      function obj(n, body) { offs[n] = len; put(n + " 0 obj\n"); body(); put("\nendobj\n"); }
      put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
      var n = imgs.length, kids = imgs.map(function (_, i) { return (3 + i * 3) + " 0 R"; }).join(" ");
      obj(1, function () { put("<< /Type /Catalog /Pages 2 0 R >>"); });
      obj(2, function () { put("<< /Type /Pages /Kids [" + kids + "] /Count " + n + " >>"); });
      imgs.forEach(function (im, i) {
        var p = 3 + i * 3, c = p + 1, x = p + 2, content = "q " + PW + " 0 0 " + PH + " 0 0 cm /Im0 Do Q";
        obj(p, function () { put("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH + "] /Resources << /XObject << /Im0 " + x + " 0 R >> >> /Contents " + c + " 0 R >>"); });
        obj(c, function () { put("<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream"); });
        obj(x, function () { put("<< /Type /XObject /Subtype /Image /Width " + im.w + " /Height " + im.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + im.data.length + " >>\nstream\n"); put(im.data); put("\nendstream"); });
      });
      var total = 3 + n * 3, xref = len;
      put("xref\n0 " + total + "\n0000000000 65535 f \n");
      for (var i = 1; i < total; i++) put(String(offs[i]).padStart(10, "0") + " 00000 n \n");
      put("trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
      return new Blob(parts, { type: "application/pdf" });
    });
  }
  /** Starts the download, then revokes the temporary URL. The filename never contains the name. */
  function save(blob, filename) {
    var a = doc.createElement("a"), u = root.URL.createObjectURL(blob); a.href = u; a.download = filename; a.rel = "noopener"; a.hidden = true;
    doc.body.appendChild(a); a.click();
    setTimeout(function () { try { root.URL.revokeObjectURL(u); } catch (e) {} a.remove(); }, 0);
  }

  /* ---------- views ---------- */
  function wrap(inner) { return '<div class="wrap sl2 app-view fin" id="sl2-main" data-notr>' + inner + "</div>"; }
  function back(n) { return '<p class="sl2-small"><a href="#/finish/' + n + '">← ' + esc(L("Back to the Module " + n + " finish line", "Volver a la meta del Módulo " + n)) + "</a></p>"; }
  function loading() { return wrap('<p class="sl2-small" role="status">' + esc(L("Loading…", "Cargando…")) + "</p>"); }
  var CACHE = {};
  function viewIndex() {
    var A = read(), mods = CFG ? Object.keys(CFG.modules).filter(function (k) { return CFG.modules[k].on; }) : [];
    var rows = mods.map(function (k) {
      var r = A.m[k], n = Number(k);
      return '<li class="' + (r ? "is-done" : "") + '"><span class="fin-lt"><b>' + esc(L("Module ", "Módulo ") + n + " · " + unitTitle(n)) + "</b><br><span class=\"sl2-small\">" +
        (r ? esc(campName(n) + " · " + L("completed ", "completado el ") + longDate(r.on) + " · " + tx(CFG.refLabel) + " " + r.ref) : esc(L("Not finished yet", "Todavía sin terminar"))) + "</span></span>" +
        (r ? '<a class="btn primary" href="#/finish/' + n + '/certificate">' + esc(L("Reprint my certificate", "Volver a imprimir mi certificado")) + "</a>" : '<a class="btn" href="#/finish/' + n + '">' + esc(L("See what’s left", "Ver lo que falta")) + "</a>") + "</li>";
    }).join("");
    return wrap('<p class="app-eyebrow">' + esc(L("My Progress", "Mi progreso")) + '</p><h1 class="sl2-h1" id="fin-h" tabindex="-1">' + esc(L("My Certificates", "Mis certificados")) + "</h1>" +
      '<p class="fin-sub">' + esc(L("Certificates for the modules you’ve finished. You can print one again at any time on this device.", "Certificados de los módulos que terminaste. Puedes volver a imprimirlos cuando quieras en este dispositivo.")) + "</p>" +
      '<ul class="fin-list">' + rows + "</ul>" +
      '<div class="fin-note" role="note"><p>' + esc(L("This device keeps only each certificate’s reference and original completion date, not your name. Clearing this browser or using another computer loses them unless you restore your progress backup file (Preferences → Progress backup).", "Este dispositivo guarda solo la referencia y la fecha original de cada certificado, no tu nombre. Si borras este navegador o usas otra computadora, se pierden, a menos que restaures tu archivo de copia de tu progreso (Preferencias → Copia de tu progreso).")) + "</p></div>");
  }
  function lessonRow(l) {
    var act = l.complete ? '<span class="fin-st">✓ ' + esc(L("Complete", "Completa")) + "</span>"
      : '<a class="btn" href="' + l.href + '">' + esc(l.saved ? L("Continue where you left off", "Continúa donde te quedaste") : L("Start lesson", "Empezar la lección")) + "</a>";
    return '<li class="' + (l.complete ? "is-done" : "") + '"><span class="fin-lt"><b>' + esc(l.num) + "</b> · " + esc(l.title) + (l.complete ? "" : l.saved ? ' <span class="sl2-small">(' + esc(L("card ", "tarjeta ") + l.saved + L(" of ", " de ") + l.total) + ")</span>" : "") + "</span>" + act + "</li>";
  }
  function reviewRow(S) {
    var R = S.review; if (!R.needed) return "";
    var title = L("Module " + S.n + " Review", "Repaso del Módulo " + S.n), act;
    if (!R.available) act = '<span class="sl2-small">' + esc(L("Not available yet", "Todavía no está disponible")) + "</span>";
    else if (R.done) act = '<span class="fin-st">✓ ' + esc(L("Practice set submitted", "Grupo de práctica enviado")) + "</span>";
    else act = '<a class="btn" href="' + R.href + '">' + esc(L("Open the review", "Abrir el repaso")) + "</a>";
    return '<li class="' + (R.done ? "is-done" : "") + '"><span class="fin-lt"><b>' + esc(title) + '</b><br><span class="sl2-small">' + esc(L("Submit one full practice set. Every answer counts as practice; the score doesn’t matter.", "Envía un grupo de práctica completo. Cada respuesta cuenta como práctica; el puntaje no importa.")) + "</span></span>" + act + "</li>";
  }
  function viewModule(n) {
    var S = CACHE["s" + n]; if (!S) return loading();
    var pct = Math.round(100 * S.done / Math.max(1, S.total)), rec = S.record, nx = nextModuleLink(n);
    var head = '<p class="app-eyebrow">' + esc(L("Module ", "Módulo ") + n + " · " + unitTitle(n)) + '</p><h1 class="sl2-h1" id="fin-h" tabindex="-1">' + esc(S.allDone ? L("You reached " + campName(n) + "!", "¡Llegaste al " + campName(n) + "!") : L("Module " + n + " finish line", "Meta del Módulo " + n)) + "</h1>";
    var cele = "";
    if (S.allDone) {
      var first = !rec.celebrated, anim = first && !reduced();
      cele = '<section class="fin-cele' + (anim ? " is-anim" : "") + '" style="background-image:url(media/expedition/expedition-sunrise.webp)" aria-labelledby="fin-ch">' +
        '<img src="media/companion/duke-portrait-640.webp" alt="' + esc(L("Duke, the Wyandotte bulldog", "Duke, el bulldog de Wyandotte")) + '" width="160" height="160">' +
        '<div><p class="fin-camp">Everest · ' + esc(campName(n)) + '</p><h2 id="fin-ch">' + esc(first ? L("Duke says: you made it to " + campName(n) + "!", "Duke dice: ¡llegaste al " + campName(n) + "!") : L(campName(n) + " reached", campName(n) + " alcanzado")) + "</h2>" +
        "<p>" + esc(L("You finished every Module " + n + " lesson and the Module Review.", "Terminaste todas las lecciones del Módulo " + n + " y el repaso del módulo.")) + "</p>" +
        "<p>" + esc(L("Completed on ", "Completado el ") + longDate(rec.on)) + "</p></div></section>";
    }
    var list = '<section class="fin-card" aria-labelledby="fin-lh"><h2 class="sl2-h2" id="fin-lh">' + esc(L("What this module asks for", "Lo que pide este módulo")) + "</h2>" +
      '<p class="sl2-small">' + esc(L(S.done + " of " + S.total + " complete", S.done + " de " + S.total + " completos")) + '</p><div class="fin-bar" role="img" aria-label="' + esc(L(S.done + " of " + S.total + " complete", S.done + " de " + S.total + " completos")) + '"><span style="width:' + pct + '%"></span></div>' +
      '<p class="sl2-small">' + esc(L("Optional supports, listening, the language you choose and right or wrong answers never hold you back here.", "Los apoyos opcionales, escuchar, el idioma que eliges y las respuestas correctas o incorrectas nunca te detienen aquí.")) + "</p>" +
      '<ul class="fin-list">' + S.lessons.map(lessonRow).join("") + reviewRow(S) + "</ul></section>";
    var tiles = S.allDone ? '<section aria-labelledby="fin-th"><h2 class="sl2-h2" id="fin-th">' + esc(L("Take it with you", "Llévalo contigo")) + '</h2><div class="fin-grid">' +
      tile(L("My Completion Certificate", "Mi certificado de finalización"), L("Add your name if you like, preview it and download a PDF.", "Agrega tu nombre si quieres, revísalo y descarga un PDF."), "#/finish/" + n + "/certificate", L("Open my certificate", "Abrir mi certificado")) +
      tile(L("My Learning Report", "Mi informe de aprendizaje"), L("What you did in this module, from your records on this device.", "Lo que hiciste en este módulo, según tus registros en este dispositivo."), "#/finish/" + n + "/report", L("Open my report", "Abrir mi informe")) +
      tile(L("My Module Reflection", "Mi reflexión del módulo"), L("Think about the skill that improved most, then copy your answer for Canvas.", "Piensa en la habilidad que más mejoró y copia tu respuesta para Canvas."), "#/finish/" + n + "/reflect", L("Write my reflection", "Escribir mi reflexión")) +
      (nx ? tile(L("Keep climbing", "Sigue subiendo"), nx.open ? L("Lesson " + nx.num + " is ready when you are.", "La lección " + nx.num + " está lista cuando tú lo estés.") : L("Module " + (n + 1) + " opens when your teacher releases it.", "El Módulo " + (n + 1) + " se abre cuando tu docente lo publique."), nx.open ? nx.href : "#/m1beta", nx.open ? L("Start lesson " + nx.num, "Empezar la lección " + nx.num) : L("Back to My Modules", "Volver a Mis módulos")) : "") +
      "</div></section>" : "";
    var more = '<p class="sl2-small"><a href="#/finish">' + esc(L("My Certificates", "Mis certificados")) + '</a> · <a href="#/progress">' + esc(L("My Progress", "Mi progreso")) + "</a></p>";
    return wrap(head + cele + (S.allDone ? tiles + list : list) + more);
  }
  function tile(h, p, href, btn) { return '<div class="fin-card fin-tile"><h3 class="sl2-h3">' + esc(h) + "</h3><p>" + esc(p) + '</p><a class="btn primary" href="' + href + '">' + esc(btn) + " →</a></div>"; }

  function viewCert(n) {
    var S = CACHE["s" + n]; if (!S) return loading();
    var earned = !!(S.allDone && S.record);
    var intro = earned ? L("Your certificate uses your original completion date and reference, every time you print it.", "Tu certificado usa tu fecha original de finalización y tu referencia cada vez que lo imprimes.")
      : L("This is a sample. Your own certificate appears here when you finish every lesson and the Module Review.", "Esta es una muestra. Tu propio certificado aparece aquí cuando terminas todas las lecciones y el repaso del módulo.");
    var form = earned ? '<div class="fin-form"><label for="finName"><b>' + esc(L("Your name, as you want it on the certificate (optional)", "Tu nombre, como quieres que aparezca en el certificado (opcional)")) + "</b></label>" +
      '<input id="finName" type="text" maxlength="80" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" inputmode="text" data-lpignore="true" data-1p-ignore data-form-type="other" aria-describedby="finPriv" value="">' +
      '<p class="sl2-small" id="finPriv">' + esc(L("Your name stays only on this page and in the PDF you download. It isn’t saved in this browser or sent anywhere, and it’s cleared when you download, leave or reload this page.", "Tu nombre queda solo en esta página y en el PDF que descargues. No se guarda en este navegador ni se envía a ningún lugar, y se borra cuando descargas, sales o vuelves a cargar esta página.")) + "</p></div>" +
      '<div class="fin-btns"><button type="button" class="btn" data-fin-act="preview">' + esc(L("Preview", "Vista previa")) + '</button><button type="button" class="btn" data-fin-act="clear">' + esc(L("Clear", "Borrar")) + '</button><button type="button" class="btn primary" data-fin-act="download">' + esc(L("Download PDF", "Descargar PDF")) + '</button><a class="btn" href="#/finish/' + n + '">' + esc(L("Return", "Volver")) + "</a></div>" +
      '<p class="fin-msg" id="finMsg" role="status" aria-live="polite"></p>' : "";
    return wrap(back(n) + '<p class="app-eyebrow">' + esc(L("Module ", "Módulo ") + n + " · " + campName(n)) + '</p><h1 class="sl2-h1" id="fin-h" tabindex="-1">' + esc(L("My Completion Certificate", "Mi certificado de finalización")) + "</h1>" +
      '<p class="fin-sub">' + esc(intro) + "</p>" + form +
      '<figure class="fin-prev"><canvas id="finCanvas" width="2200" height="1700" role="img" aria-label=""></canvas><figcaption class="sl2-small">' + esc(L("Preview: this is exactly what downloads and prints (US Letter, landscape).", "Vista previa: así exactamente se descarga e imprime (tamaño carta, horizontal).")) + "</figcaption></figure>" +
      (earned ? '<div class="fin-note" role="note"><p><b>' + esc(L("On a shared or school computer:", "En una computadora compartida o de la escuela:")) + "</b> " + esc(L("the PDF you download stays in that computer’s Downloads folder. Move it to your own school Google Drive, then delete the downloaded copy.", "el PDF que descargues se queda en la carpeta de Descargas de esa computadora. Muévelo a tu Google Drive escolar y luego borra la copia descargada.")) + "</p>" +
        "<p>" + esc(L("About this certificate: it celebrates your progress recorded on this device. It isn’t signed, it can’t prove who you are, and a PDF can be copied or edited. Your grades are in Canvas.", "Sobre este certificado: celebra tu progreso registrado en este dispositivo. No está firmado, no puede demostrar quién eres y un PDF se puede copiar o editar. Tus calificaciones están en Canvas.")) + "</p></div>" : ""));
  }
  function certOpts(n, lang) {
    var S = CACHE["s" + n], earned = !!(S && S.allDone && S.record);
    return { n: n, lang: lang, name: earned ? NAME : "", date: earned ? S.record.on : null, ref: earned ? S.record.ref : null, sample: !earned, preview: !!(root.SLBuild && root.SLBuild.preview), moduleTitle: unitTitle(n), lessonCount: S ? S.lessonCount : 10 };
  }
  function redrawCert(n) {
    var cv = doc.getElementById("finCanvas"); if (!cv) return;
    var lang = es() ? "es" : "en", o = certOpts(n, lang);
    fonts().then(function () { drawCert(cv, o); });
    cv.setAttribute("aria-label", L("Certificate preview", "Vista previa del certificado") + ": " + (o.sample ? L("sample. ", "muestra. ") : "") + tx(CFG.title) + ", " + (o.name ? o.name + ", " : "") + L("Module ", "Módulo ") + n + ", " + o.moduleTitle + ". " + tx(mcfg(n).skills) + (o.date ? " " + longDate(o.date) + "." : "") + (o.ref ? " " + tx(CFG.refLabel) + " " + o.ref + "." : ""));
  }
  function clearName(n) { NAME = ""; var i = doc.getElementById("finName"); if (i) i.value = ""; if (n) redrawCert(n); }

  /* ---------- learning report ---------- */
  function reportData(n) {
    var S = CACHE["s" + n]; if (!S) return null;
    var CC = root.SLLearn && root.SLLearn.ccStatus, SK = root.SLSkill, pth = path(), M = mcfg(n);
    var rows = S.lessons.map(function (l) {
      var cc = null, g = null; try { cc = CC ? CC(l.id) : null; } catch (e) { cc = null; } try { g = SK && SK.gate ? SK.gate(l.id, pth) : null; } catch (e) { g = null; }
      var practice = cc && cc.state !== "none" && typeof cc.n === "number" ? { answered: cc.answered, n: cc.n, right: cc.right } : null;
      var skill = g && g.best > 0 ? { best: g.best, need: g.need, badge: g.proficient || null } : null;
      return { l: l, practice: practice, skill: skill, focus: M.lessonSkills && M.lessonSkills[l.id] ? tx(M.lessonSkills[l.id]) : "" };
    });
    // next practice (rule-based): unfinished lessons first; then lessons whose first-try answers were mostly not yet right
    var next = [];
    rows.forEach(function (r) { if (!r.l.complete) next.push({ l: r.l, why: L("not finished yet", "todavía sin terminar") }); });
    rows.forEach(function (r) { if (r.l.complete && r.practice && r.practice.answered >= 3 && r.practice.right / r.practice.answered < 0.5) next.push({ l: r.l, why: L("fewer than half of your first tries were right; a second look will help", "menos de la mitad de tus primeros intentos fueron correctos; repasarla te ayudará") }); });
    return { S: S, rows: rows, next: next.slice(0, 3), nx: nextModuleLink(n) };
  }
  function viewReport(n) {
    var D = reportData(n); if (!D) return loading();
    var S = D.S, R = S.review;
    var body = '<section class="fin-card" aria-labelledby="fin-r1"><h2 class="sl2-h2" id="fin-r1">' + esc(L("Everest milestone", "Hito del Everest")) + "</h2><p>" +
      esc(S.allDone ? L(campName(n) + " reached on " + longDate(S.record.on) + ".", campName(n) + " alcanzado el " + longDate(S.record.on) + ".") : L(S.done + " of " + S.total + " steps toward " + campName(n) + ".", S.done + " de " + S.total + " pasos hacia el " + campName(n) + ".")) + "</p></section>";
    body += '<section class="fin-card" aria-labelledby="fin-r2"><h2 class="sl2-h2" id="fin-r2">' + esc(L("Lessons", "Lecciones")) + '</h2><div class="fin-table-wrap"><table class="fin-table"><caption class="sl2-small" style="text-align:left">' +
      esc(L("Quick Check practice counts your first try at each question. Practice is never a grade.", "La práctica de Quick Check cuenta tu primer intento en cada pregunta. La práctica nunca es una calificación.")) + "</caption><thead><tr><th scope=\"col\">" + esc(L("Lesson", "Lección")) + "</th><th scope=\"col\">" + esc(L("Status", "Estado")) + "</th><th scope=\"col\">" + esc(L("Quick Check practice", "Práctica de Quick Check")) + "</th><th scope=\"col\">" + esc(L("Practiced", "Practicaste")) + "</th></tr></thead><tbody>" +
      D.rows.map(function (r) {
        var st = r.l.complete ? L("Complete", "Completa") : r.l.viewed ? L("In progress", "En curso") : L("Not started", "Sin empezar");
        var pr = r.practice ? L(r.practice.answered + " of " + r.practice.n + " answered · " + r.practice.right + " right on the first try", r.practice.answered + " de " + r.practice.n + " respondidas · " + r.practice.right + " correctas al primer intento") : "—";
        if (r.skill) pr += " · " + L("SkillScore Challenge best ", "Mejor resultado en el Desafío SkillScore: ") + r.skill.best + (r.skill.badge ? L(" (badge earned)", " (insignia obtenida)") : "");
        return "<tr><th scope=\"row\">" + esc(r.l.num + " " + r.l.title) + "</th><td>" + esc(st) + "</td><td>" + esc(pr) + "</td><td>" + esc(r.l.complete || r.l.viewed ? r.focus : "—") + "</td></tr>";
      }).join("") + "</tbody></table></div></section>";
    if (R.needed) body += '<section class="fin-card" aria-labelledby="fin-r3"><h2 class="sl2-h2" id="fin-r3">' + esc(L("Module Review", "Repaso del módulo")) + "</h2><p>" +
      esc(!R.available ? L("Not available yet.", "Todavía no está disponible.") : R.attempts ? L("Practice sets submitted: " + R.attempts + (R.best != null ? " · best " + R.best + "%" : "") + (R.last ? " · last on " + longDate(R.last) : "") + ".", "Grupos de práctica enviados: " + R.attempts + (R.best != null ? " · mejor " + R.best + " %" : "") + (R.last ? " · el último el " + longDate(R.last) : "") + ".") : L("No practice set submitted yet.", "Todavía no has enviado un grupo de práctica.")) + "</p></section>";
    body += '<section class="fin-card" aria-labelledby="fin-r4"><h2 class="sl2-h2" id="fin-r4">' + esc(L("Next practice", "Próxima práctica")) + "</h2>" +
      (D.next.length ? "<ul>" + D.next.map(function (x) { return '<li><a href="' + x.l.href + '">' + esc(x.l.num + " " + x.l.title) + "</a>: " + esc(x.why) + "</li>"; }).join("") + "</ul>"
        : "<p>" + esc(D.nx ? (D.nx.open ? L("Keep climbing: lesson " + D.nx.num + " is next.", "Sigue subiendo: la lección " + D.nx.num + " es la siguiente.") : L("Keep climbing: Module " + (n + 1) + " opens when your teacher releases it.", "Sigue subiendo: el Módulo " + (n + 1) + " se abre cuando tu docente lo publique.")) : L("Keep practicing in Speech Games and the labs.", "Sigue practicando en los juegos de oratoria y los laboratorios.")) + "</p>") + "</section>";
    body += '<p class="sl2-small">' + esc(L("Built only from what this device recorded. It leaves out your journal, anything you typed, and anything not recorded here. It isn’t a grade; Canvas has your grades.", "Hecho solo con lo que este dispositivo registró. No incluye tu diario, nada de lo que escribiste ni lo que no se registró aquí. No es una calificación; tus calificaciones están en Canvas.")) + "</p>";
    return wrap(back(n) + '<p class="app-eyebrow">' + esc(L("Module ", "Módulo ") + n + " · " + unitTitle(n)) + '</p><h1 class="sl2-h1" id="fin-h" tabindex="-1">' + esc(L("My Learning Report", "Mi informe de aprendizaje")) + "</h1>" +
      '<div class="fin-btns"><button type="button" class="btn primary" data-fin-act="report-pdf">' + esc(L("Download PDF", "Descargar PDF")) + '</button></div><p class="fin-msg" id="finMsg" role="status" aria-live="polite"></p>' + body);
  }
  /** The report as PDF pages (portrait, 200 dpi). Same facts as the HTML; the HTML page is the accessible version. */
  function reportPages(n, lang) {
    var D = reportData(n), S = D.S, R = S.review, pages = [], cv, c, y, W = 1700, H = 2200, M0 = 150;
    function tl(en, sp) { return lang === "es" ? sp : en; }
    function page() { cv = doc.createElement("canvas"); cv.width = W; cv.height = H; c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.strokeStyle = "#5336ac"; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80); pages.push(cv); y = 180; }
    function wrapText(t, font, size, col, x, maxW, lh) {
      c.font = font + " " + size + "px FinSans, Arial, sans-serif"; c.fillStyle = col; c.textAlign = "left";
      var words = String(t).split(" "), ln = "";
      words.forEach(function (w) { var test = ln ? ln + " " + w : w; if (c.measureText(test).width > maxW && ln) { if (y > H - 200) page(), c.font = font + " " + size + "px FinSans, Arial, sans-serif", c.fillStyle = col; c.fillText(ln, x, y); y += lh; ln = w; } else ln = test; });
      if (ln) { if (y > H - 200) { page(); c.font = font + " " + size + "px FinSans, Arial, sans-serif"; c.fillStyle = col; } c.fillText(ln, x, y); y += lh; }
    }
    page();
    c.font = "700 34px FinSans, Arial, sans-serif"; c.fillStyle = "#5336ac"; c.textAlign = "left"; c.fillText(tl("MY LEARNING REPORT", "MI INFORME DE APRENDIZAJE"), M0, y); y += 70;
    c.font = "700 56px FinSerif, Georgia, serif"; c.fillStyle = "#211944"; c.fillText(tl("Module ", "Módulo ") + n, M0, y); y += 60;
    wrapText(unitTitle(n), "700", 40, "#211944", M0, W - 2 * M0, 52); y += 10;
    wrapText(S.allDone ? tl(campName(n, lang) + " reached on " + longDate(S.record.on, lang) + ".", campName(n, lang) + " alcanzado el " + longDate(S.record.on, lang) + ".") : tl(S.done + " of " + S.total + " steps toward " + campName(n, lang) + ".", S.done + " de " + S.total + " pasos hacia el " + campName(n, lang) + "."), "400", 32, "#514e68", M0, W - 2 * M0, 44);
    y += 30;
    D.rows.forEach(function (r) {
      if (y > H - 320) page();
      wrapText(r.l.num + "  " + r.l.title, "700", 30, "#211944", M0, W - 2 * M0, 38);
      var st = r.l.complete ? tl("Complete", "Completa") : r.l.viewed ? tl("In progress", "En curso") : tl("Not started", "Sin empezar");
      var pr = r.practice ? tl(r.practice.answered + " of " + r.practice.n + " Quick Check questions answered, " + r.practice.right + " right on the first try", r.practice.answered + " de " + r.practice.n + " preguntas de Quick Check respondidas, " + r.practice.right + " correctas al primer intento") : "";
      if (r.skill) pr += (pr ? " · " : "") + tl("SkillScore Challenge best " + r.skill.best + (r.skill.badge ? " (badge earned)" : ""), "Mejor resultado en el Desafío SkillScore: " + r.skill.best + (r.skill.badge ? " (insignia obtenida)" : ""));
      wrapText(st + (pr ? " · " + pr : ""), "400", 26, "#514e68", M0 + 30, W - 2 * M0 - 30, 34);
      if ((r.l.complete || r.l.viewed) && r.focus) wrapText(tl("Practiced: ", "Practicaste: ") + r.focus, "400", 26, "#514e68", M0 + 30, W - 2 * M0 - 30, 34);
      y += 12;
    });
    if (R.needed) { if (y > H - 300) page(); y += 10; wrapText(tl("Module Review", "Repaso del módulo"), "700", 32, "#211944", M0, W - 2 * M0, 42);
      wrapText(!R.available ? tl("Not available yet.", "Todavía no está disponible.") : R.attempts ? tl("Practice sets submitted: " + R.attempts + (R.best != null ? ", best " + R.best + "%" : ""), "Grupos de práctica enviados: " + R.attempts + (R.best != null ? ", mejor " + R.best + " %" : "")) : tl("No practice set submitted yet.", "Todavía no has enviado un grupo de práctica."), "400", 28, "#514e68", M0 + 30, W - 2 * M0 - 30, 38); }
    if (y > H - 300) page(); y += 20;
    wrapText(tl("Next practice", "Próxima práctica"), "700", 32, "#211944", M0, W - 2 * M0, 42);
    if (D.next.length) D.next.forEach(function (x) { wrapText("• " + x.l.num + " " + x.l.title + ": " + x.why, "400", 28, "#514e68", M0 + 30, W - 2 * M0 - 30, 38); });
    else wrapText(D.nx ? (D.nx.open ? tl("Keep climbing: lesson " + D.nx.num + " is next.", "Sigue subiendo: la lección " + D.nx.num + " es la siguiente.") : tl("Keep climbing: Module " + (n + 1) + " opens when your teacher releases it.", "Sigue subiendo: el Módulo " + (n + 1) + " se abre cuando tu docente lo publique.")) : tl("Keep practicing in Speech Games and the labs.", "Sigue practicando en los juegos de oratoria y los laboratorios."), "400", 28, "#514e68", M0 + 30, W - 2 * M0 - 30, 38);
    y += 30; if (y > H - 220) page();
    wrapText(tl("Built only from what this device recorded. It leaves out your journal and anything you typed. Practice is never a grade; Canvas has your grades.", "Hecho solo con lo que este dispositivo registró. No incluye tu diario ni nada de lo que escribiste. La práctica nunca es una calificación; tus calificaciones están en Canvas."), "400", 24, "#514e68", M0, W - 2 * M0, 32);
    if (root.SLBuild && root.SLBuild.preview) { c.font = "700 24px FinSans, Arial, sans-serif"; c.fillStyle = "#8a3b12"; c.textAlign = "center"; pages.forEach(function (p) { var cc = p.getContext("2d"); cc.font = "700 24px FinSans, Arial, sans-serif"; cc.fillStyle = "#8a3b12"; cc.textAlign = "center"; cc.fillText(tl("DEVELOPMENT PREVIEW", "VISTA PREVIA DE DESARROLLO"), W / 2, H - 70); }); }
    return pages;
  }

  /* ---------- reflection (page memory only) ---------- */
  function viewReflect(n) {
    var F = CFG.reflection, lvl = 2; try { lvl = X.supportLevel ? Number(X.supportLevel()) || 2 : 2; } catch (e) {}
    return wrap(back(n) + '<p class="app-eyebrow">' + esc(L("Module ", "Módulo ") + n + " · " + unitTitle(n)) + '</p><h1 class="sl2-h1" id="fin-h" tabindex="-1">' + esc(L("My Module Reflection", "Mi reflexión del módulo")) + "</h1>" +
      '<section class="fin-card"><h2 class="sl2-h2" id="finQ">' + esc(tx(F.prompt)) + "</h2>" +
      "<details" + (lvl <= 1 ? " open" : "") + '><summary><b>' + esc(L("See a worked example", "Ver un ejemplo resuelto")) + "</b></summary><p>" + esc(tx(F.example)) + '</p><p class="sl2-small">' + esc(L("A sample answer from a made-up student.", "Una respuesta de muestra de un estudiante inventado.")) + "</p></details>" +
      '<p class="sl2-small" style="margin-top:14px">' + esc(L("Sentence starters (tap one to add it):", "Inicios de oración (toca uno para agregarlo):")) + '</p><div class="fin-starters">' + F.starters.map(function (s, i) { return '<button type="button" class="btn" data-fin-starter="' + i + '">' + esc(tx(s)) + "</button>"; }).join("") + "</div>" +
      '<div class="fin-form"><label for="finRefl"><b>' + esc(L("Your reflection", "Tu reflexión")) + "</b></label>" +
      '<textarea id="finRefl" rows="7" maxlength="2000" autocomplete="off" spellcheck="true" data-lpignore="true" data-1p-ignore aria-describedby="finQ finRp"></textarea>' +
      '<p class="sl2-small" id="finRp">' + esc(L("Your answer stays only on this page. It isn’t saved or sent, and it’s cleared when you leave or reload. Copy it, then paste it into the Canvas assignment when Mr. Bennett asks.", "Tu respuesta queda solo en esta página. No se guarda ni se envía, y se borra cuando sales o vuelves a cargar. Cópiala y pégala en la tarea de Canvas cuando el Sr. Bennett lo pida.")) + "</p></div>" +
      '<div class="fin-btns"><button type="button" class="btn primary" data-fin-act="copy">' + esc(L("Copy my reflection", "Copiar mi reflexión")) + '</button><button type="button" class="btn" data-fin-act="clear-refl">' + esc(L("Clear", "Borrar")) + "</button></div>" +
      '<p class="fin-msg" id="finMsg" role="status" aria-live="polite"></p></section>');
  }

  /* ---------- route ---------- */
  function argsOf(r) { var a = (r && r.args) || []; return { n: /^[1-6]$/.test(a[0] || "") ? Number(a[0]) : null, sub: a[1] || "", bad: (a[0] && !/^[1-6]$/.test(a[0])) || a.length > 2 || (a[1] && !/^(certificate|report|reflect)$/.test(a[1])) }; }
  function allowed(p) { if (!pilotOn()) return false; var a = argsOf({ args: p.slice(1) }); return !a.bad && (a.n === null || !!mcfg(a.n) || !CFG); }
  function view(r) {
    if (!CFG) return loading();
    if (!pilotOn()) return wrap("<p>" + esc(L("That page isn’t available.", "Esa página no está disponible.")) + "</p>");
    var a = argsOf(r); if (a.bad || (a.n !== null && !mcfg(a.n))) return wrap("<p>" + esc(L("That page isn’t available.", "Esa página no está disponible.")) + ' <a href="#/finish">' + esc(L("My Certificates", "Mis certificados")) + "</a></p>");
    if (a.n === null) return viewIndex();
    if (!CACHE["s" + a.n]) { if (!busy) { busy = true; status(a.n).then(function (S) { busy = false; if (S) CACHE["s" + a.n] = S; X.refresh(); }, function () { busy = false; }); } return loading(); }
    return a.sub === "certificate" ? viewCert(a.n) : a.sub === "report" ? viewReport(a.n) : a.sub === "reflect" ? viewReflect(a.n) : viewModule(a.n);
  }
  function viewKey() { var r = X.route && X.route(); return r && r.name === "finish" ? (r.args || []).join("/") : ""; }
  function after(r) {
    var a = argsOf(r), k = viewKey();
    if (k !== lastView) { NAME = ""; REFL = ""; lastView = k; }
    if (a.n === null || !CACHE["s" + a.n]) return;
    var h = doc.getElementById("fin-h"); if (h && doc.activeElement === doc.body) { try { h.focus({ preventScroll: true }); } catch (e) {} }
    if (a.sub === "certificate") { var i = doc.getElementById("finName"); if (i) i.value = NAME; redrawCert(a.n); }
    if (a.sub === "reflect") { var t = doc.getElementById("finRefl"); if (t) t.value = REFL; }
    if (!a.sub && CACHE["s" + a.n].allDone && !CACHE["s" + a.n].record.celebrated) markCelebrated(a.n);   // the next visit shows the calm version
  }
  X.addRoute("finish", { view: view, after: after });

  /* leaving, reloading or restoring from history clears the name and the reflection */
  root.addEventListener("hashchange", function () {
    var k = viewKey(); if (k !== lastView) { NAME = ""; REFL = ""; lastView = k; }
    var r = X.route && X.route(); if (!r || r.name !== "finish") CACHE = {};   // fresh status next time
  });
  root.addEventListener("pagehide", function () { NAME = ""; REFL = ""; var i = doc.getElementById("finName"); if (i) i.value = ""; var t = doc.getElementById("finRefl"); if (t) t.value = ""; });
  root.addEventListener("pageshow", function (e) { if (e.persisted) { NAME = ""; REFL = ""; var i = doc.getElementById("finName"); if (i) i.value = ""; var t = doc.getElementById("finRefl"); if (t) t.value = ""; var a = argsOf(X.route && X.route()); if (a.n && a.sub === "certificate") redrawCert(a.n); } });

  doc.addEventListener("input", function (e) {
    var t = e.target;
    if (t && t.id === "finName") { NAME = cleanName(t.value); var a = argsOf(X.route && X.route()); if (a.n) { clearTimeout(t._fin); t._fin = setTimeout(function () { redrawCert(a.n); }, 250); } }
    if (t && t.id === "finRefl") REFL = String(t.value || "").slice(0, 2000);
  });
  doc.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-fin-act],[data-fin-starter]") : null; if (!b) return;
    var a = argsOf(X.route && X.route()), n = a.n, msg = doc.getElementById("finMsg"), say = function (s) { if (msg) msg.textContent = s; };
    if (b.hasAttribute("data-fin-starter")) { var ta = doc.getElementById("finRefl"), s = tx(CFG.reflection.starters[Number(b.getAttribute("data-fin-starter"))]); if (ta) { ta.value = (ta.value ? ta.value.replace(/\s*$/, "") + " " : "") + s + " "; REFL = ta.value.slice(0, 2000); ta.focus(); } return; }
    var act = b.getAttribute("data-fin-act");
    if (act === "preview") { var i = doc.getElementById("finName"); NAME = cleanName(i ? i.value : ""); redrawCert(n); say(L("Preview updated.", "Vista previa actualizada.")); return; }
    if (act === "clear") { clearName(n); say(L("Name cleared.", "Nombre borrado.")); return; }
    if (act === "download") {
      var j = doc.getElementById("finName"); NAME = cleanName(j ? j.value : NAME);
      var S = CACHE["s" + n]; if (!S || !S.allDone) return;
      var lang = es() ? "es" : "en";
      b.disabled = true; say(L("Making your PDF…", "Preparando tu PDF…"));
      fonts().then(function () { return pdf([certCanvas(certOpts(n, lang))], true); }).then(function (blob) {
        save(blob, mcfg(n).file || "Certificate.pdf"); clearName(n); b.disabled = false;
        say(L("Downloaded. Your name was cleared from this page.", "Descargado. Tu nombre se borró de esta página."));
      }, function () { b.disabled = false; say(L("The PDF couldn’t be made in this browser.", "No se pudo crear el PDF en este navegador.")); });
      return;
    }
    if (act === "report-pdf") {
      var lang2 = es() ? "es" : "en"; b.disabled = true; say(L("Making your PDF…", "Preparando tu PDF…"));
      fonts().then(function () { return pdf(reportPages(n, lang2), false); }).then(function (blob) { save(blob, "SpeakUpStudio-Module-0" + n + "-Learning-Report.pdf"); b.disabled = false; say(L("Downloaded.", "Descargado.")); }, function () { b.disabled = false; say(L("The PDF couldn’t be made in this browser.", "No se pudo crear el PDF en este navegador.")); });
      return;
    }
    if (act === "copy") {
      var t = doc.getElementById("finRefl"), v = t ? t.value : "";
      if (!v.trim()) { say(L("Write your reflection first.", "Primero escribe tu reflexión.")); return; }
      var done = function () { say(L("Copied. Paste it into Canvas when you’re ready.", "Copiado. Pégalo en Canvas cuando estés listo.")); };
      if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(v).then(done, function () { t.select(); say(L("Press Ctrl+C (or ⌘+C) to copy the selected text.", "Presiona Ctrl+C (o ⌘+C) para copiar el texto seleccionado.")); });
      else { t.select(); say(L("Press Ctrl+C (or ⌘+C) to copy the selected text.", "Presiona Ctrl+C (o ⌘+C) para copiar el texto seleccionado.")); }
      return;
    }
    if (act === "clear-refl") { REFL = ""; var t2 = doc.getElementById("finRefl"); if (t2) t2.value = ""; say(L("Cleared.", "Borrado.")); }
  });

  /* ---------- entry points (My Progress always; My Modules and a lesson's end once the module is complete and not yet celebrated) ---------- */
  var ENTRY_BUSY = false;
  function decorate() {
    if (!CFG || ENTRY_BUSY || !pilotOn()) return;
    var r = X.route && X.route(), h = root.location.hash || "";
    var onProgress = /^#\/progress\/?$/.test(h), onHome = /^#\/(m1beta\/?)?$/.test(h) || h === "" || h === "#", onEnd = /^#\/concept\//.test(h) && !!doc.querySelector(".lr-end");
    if (!(onProgress || onHome || onEnd) || doc.querySelector("[data-fin-entry]")) return;
    ENTRY_BUSY = true;
    status(1).then(function (S) {
      ENTRY_BUSY = false; if (!S || doc.querySelector("[data-fin-entry]")) return;
      var pending = S.allDone && !S.record.celebrated, box = doc.createElement("section");
      if (!onProgress && !pending) return;
      box.className = "fin-card fin-entry"; box.setAttribute("data-fin-entry", ""); box.setAttribute("aria-label", L("Module 1 finish line", "Meta del Módulo 1"));
      box.innerHTML = pending
        ? "<p><b>" + esc(L("You reached Base Camp!", "¡Llegaste al Campamento base!")) + "</b> " + esc(L("Duke has something for you.", "Duke tiene algo para ti.")) + '</p><a class="btn primary" href="#/finish/1">' + esc(L("Celebrate and get my certificate", "Celebrar y obtener mi certificado")) + " →</a>"
        : "<p><b>" + esc(L("Module 1 finish line", "Meta del Módulo 1")) + "</b> · " + esc(S.allDone ? L("Base Camp reached", "Campamento base alcanzado") : L(S.done + " of " + S.total + " complete", S.done + " de " + S.total + " completos")) + '</p><p><a class="btn" href="#/finish/1">' + esc(S.allDone ? L("My certificate and report", "Mi certificado e informe") : L("See what’s left", "Ver lo que falta")) + '</a> <a class="btn" href="#/finish">' + esc(L("My Certificates", "Mis certificados")) + "</a></p>";
      var vis = function (e) { try { return e.checkVisibility ? e.checkVisibility() : !!e.offsetParent; } catch (er) { return !!e.offsetParent; } };
      if (onEnd) { var end = [].slice.call(doc.querySelectorAll(".lr-end")).filter(vis)[0]; if (end) end.appendChild(box); return; }
      // the page's visible heading (the classic page keeps hidden copies of some containers)
      var h1 = [].slice.call(doc.querySelectorAll("h1")).filter(vis)[0];
      if (h1 && h1.parentNode) h1.parentNode.insertBefore(box, h1.nextSibling);
    }, function () { ENTRY_BUSY = false; });
  }
  var tmr = null; new root.MutationObserver(function () { clearTimeout(tmr); tmr = setTimeout(decorate, 300); }).observe(doc.body, { childList: true, subtree: true });

  root.SLFinish = { ready: ready, status: status, allowed: allowed, read: read, cleanName: cleanName, _pdf: pdf, _cert: certCanvas, _reportPages: reportPages, _personal: function () { return { name: NAME, refl: REFL }; }, KEY: KEY };
})(window);
