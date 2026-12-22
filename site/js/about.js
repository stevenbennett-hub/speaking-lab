/* Speak Up | The Speaking Lab — About Speaking Lab (checkpoint 3, Dec 11, 2026; Mr. Bennett's direction relayed by
   Scout). Route #/about, for students and families. The words come from data/about/about.json (Mr. Bennett's English; the
   Spanish is a draft pending fluent review). The welcome video (with its English and Spanish captions and transcript), the
   photo, role, bio and educational philosophy are the site's existing ones (index.html #welcomeFig and #about), moved in with
   SL2.host exactly as the course welcome (#/course) does: never copied, so the instructor page stays the one source.
   Captions follow the site's language. No syllabus or Course Essentials content. Stores nothing. */
(function (root) {
  "use strict";
  var X = root.SL2, doc = root.document; if (!X || !X.addRoute || !X.host) return;
  var D = null;
  var ready = root.fetch("data/about/about.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 ? d : null; var r = X.route && X.route(); if (r && r.name === "about") X.refresh(); return !!D; });
  var es = function () { try { var S = typeof SL !== "undefined" ? SL : root.SL; if (S && S.isEs) return S.isEs(); } catch (e) {} return /^es/.test(doc.documentElement.lang || ""); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var tx = function (v) { return v ? (es() ? v.es || v.en : v.en) : ""; };
  function view() {
    if (!D) return '<div class="wrap sl2 app-view" id="sl2-main"><p class="sl2-small" role="status">…</p></div>';
    return '<div class="wrap sl2 app-view ab-view" id="sl2-main" data-notr>' +
      '<section class="ab-hero" aria-labelledby="ab-h"><h1 class="sl2-h1" id="ab-h">' + esc(tx(D.eyebrow)) + "</h1>" + root.SLBanner.html("about", { es: es(), support: tx(D.intro[0]) }) +
        D.intro.slice(1).map(function (p) { return '<p class="sl2-lead">' + esc(tx(p)) + "</p>"; }).join("") +
        '<p class="ab-motto">' + D.motto.map(function (m) { return "<span>" + esc(tx(m)) + "</span>"; }).join(" ") + "</p></section>" +
      '<div class="ab-grid"><div class="ab-video" id="ab-slot-video"></div>' +
        '<section class="ab-meet" aria-labelledby="ab-m"><h2 class="sl2-h2" id="ab-m">' + esc(tx(D.meetTitle)) + '</h2><div class="ab-who"><div>' +
          D.meet.map(function (p) { return "<p>" + esc(tx(p)) + "</p>"; }).join("") + '<div id="ab-slot-role"></div></div></div><div id="ab-slot-candid"></div>' +
          '<details class="ab-more"><summary>' + esc(tx(D.more)) + '</summary><div id="ab-slot-photo"><img class="aphoto" style="object-position:center 35%" width="1177" height="1536" src="media/instructor/bennett-school-v57.webp" alt="'+(es()?'Sr. Bennett':'Mr. Bennett')+'"></div><div id="ab-slot-bio"></div><section data-notr lang="'+(es()?'es':'en')+'">'+(es()?'<h3>Formación académica</h3><ul><li>Licenciatura en Educación (B.S.E.) en Comunicación Oral y Teatro, University of Central Missouri</li><li>Maestría (M.A.) en Estudios de Comunicación, Arkansas State University</li><li>Especialización en Educación (Ed.S.) en Tecnología Educativa, University of Central Missouri <strong>(en curso)</strong></li></ul>':'<h3>Education</h3><ul><li>B.S.E. in Speech Communication and Theatre Education, University of Central Missouri</li><li>M.A. in Communication Studies, Arkansas State University</li><li>Ed.S. in Educational Technology, University of Central Missouri <strong>(in progress)</strong></li></ul>')+'</section><div id="ab-slot-philo"></div></details>' +
        '<p class="sl2-btns"><a class="btn primary" href="#/today">' + esc(tx(D.start)) + " →</a></p></section></div></div>";
  }
  function captions() {   // the welcome video's captions follow the site language
    var v = doc.getElementById("welcomeVid"); if (!v || !v.textTracks) return;
    var want = es() ? "es" : "en";
    for (var i = 0; i < v.textTracks.length; i++) { var t = v.textTracks[i]; t.mode = t.language === want ? "showing" : "disabled"; }
  }
  function after() {
    X.host("welcomeFig", doc.getElementById("ab-slot-video"));
    X.host("aboutRole", doc.getElementById("ab-slot-role"));
    X.host("aboutCandid", doc.getElementById("ab-slot-candid"));   // Dec 16 (Mr. Bennett, relayed by Scout): secondary candid photo, the headshot stays primary
    X.host("aboutBio", doc.getElementById("ab-slot-bio")); X.host("aboutPhilo", doc.getElementById("ab-slot-philo"));
    var v = doc.getElementById("welcomeVid"); if (v) { v.removeAttribute("autoplay"); v.autoplay = false; v.preload = "none"; }
    if (typeof applyLang === "function") try { applyLang(); } catch (e) {}   // the hosted elements' own Spanish (as js/course.js does)
    captions(); root.setTimeout(captions, 300);
  }
  X.addRoute("about", { view: view, after: after });
  root.addEventListener("hashchange", function () { var v = doc.getElementById("welcomeVid"); if (v && !v.paused) try { v.pause(); } catch (e) {} });
  var css = doc.createElement("style");
  css.textContent = ".ab-view .ab-hero>:not(.pb){max-width:52rem}.ab-view .ab-motto{display:flex;flex-wrap:wrap;gap:6px 14px;font-weight:800;font-size:1.15rem;color:var(--m1-ink,#14666C);margin:14px 0 6px}" +
    ".ab-view .ab-grid{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:28px;align-items:start;margin-top:18px}" +
    ".ab-view .ab-video .welcome-vid{margin:0;max-width:320px}.ab-view .ab-video video{width:100%;height:auto;border-radius:12px}" +
    ".ab-view .ab-who{display:flex;gap:16px;align-items:flex-start}.ab-view #ab-slot-photo{width:120px;margin:14px 0}.ab-view .ab-who>div+div{min-width:0}.ab-view #ab-slot-photo img{display:block;width:120px;height:160px;object-fit:cover;border-radius:50%;flex:none}" +
    ".ab-view video:focus-visible,.ab-view video:focus,.ab-view video:focus-within{outline:3px solid var(--m1,#14666C);outline-offset:3px}.ab-view #ab-slot-candid .acandid{margin:16px 0 4px;max-width:420px}.ab-view .ab-more{margin:14px 0}.ab-view .ab-more summary{cursor:pointer;font-weight:700}.ab-view .ab-more .philo{margin:12px 0}" +
    "@media (max-width:720px){.ab-view .ab-grid{grid-template-columns:1fr}.ab-view .ab-video .welcome-vid{max-width:100%}.ab-view .ab-who{flex-direction:column;gap:4px}.ab-view #ab-slot-photo,.ab-view #ab-slot-photo img{width:90px;height:120px}}";
  doc.head.appendChild(css);
  root.SLAbout = { ready: ready };
})(window);
