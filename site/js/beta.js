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
   and changes no data. */
(function (root) {
  "use strict";
  var B = root.SLBuild || {}, doc = root.document;
  if (!B.preview || !root.SL2) return;
  var LABEL = ["Module 1 beta", "Módulo 1 · versión beta"];
  var es = function () { return (doc.documentElement.lang || "").indexOf("es") === 0; };
  var LESSONS = [];   // [{ id, title: {en, es} }] in class order
  var ready = false;
  doc.documentElement.classList.add("sl-m1beta");
  var css = doc.createElement("style");
  css.textContent = "html.sl-m1beta header nav.links > a:not([href='#/m1beta']):not([data-m1b-today]),html.sl-m1beta .app-today .sl2-meta,html.sl-m1beta header nav.links .navmore,html.sl-m1beta header .navmore{display:none!important}" +
    "html.sl-m1beta .mw-more-h,html.sl-m1beta .mw-more{display:none!important}" +   // the module sidebar's links to omitted surfaces
    ".m1b-home{max-width:760px;margin:24px auto;padding:0 16px}.m1b-list{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:12px}" +
    ".m1b-list a{display:block;padding:14px 16px;border:1px solid var(--line,#C9CED8);border-radius:12px;background:var(--card,#fff);color:inherit;font-weight:700;text-decoration:none}" +
    ".m1b-list a:hover,.m1b-list a:focus-visible{border-color:var(--accent,#14666C);outline:3px solid var(--accent,#14666C);outline-offset:2px}";
  doc.head.appendChild(css);
  function hasPath() { try { return !!localStorage.getItem("speakup-path"); } catch (e) { return false; } }
  function allowed(h) {
    var p = (h || "").replace(/^#\/?/, "").split("/");
    if (!hasPath()) return !h || h === "#" || h === "#/" || p[0] === "start";   // first visit: the entrance (High school / College) comes first
    if (!/^#\//.test(h || "")) return false;
    if (p[0] === "m1beta" || p[0] === "start" || p[0] === "today") return true;
    if (p[0] === "unit" && p[1] === "1" && (p[2] === "today" || (p[2] === "day" && /^\d{4}-\d{2}-\d{2}$/.test(p[3] || "")))) return true;
    if (p[0] === "theory" && p[1]) return true;   // a Theory Library entry linked from an approved lesson (the library keeps approved entries only)
    if (p[0] === "concept" && p[1]) { var id = decodeURIComponent(p[1]).split("@")[0]; return LESSONS.some(function (l) { return l.id === id; }); }
    return false;
  }
  function home() { return hasPath() ? "#/m1beta" : "#/"; }
  function guard() { if (ready && !allowed(location.hash)) location.replace(home()); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function homeLink() {
    var nav = doc.querySelector("header nav.links"), a = nav && nav.querySelector("a[href='#/'], a[href='#/m1beta']");
    if (a) { a.setAttribute("href", "#/m1beta"); a.textContent = LABEL[es() ? 1 : 0]; }
    var brand = doc.querySelector("header .brand"); if (brand) brand.setAttribute("href", "#/m1beta");
    if (nav && a) {
      var t = nav.querySelector("a[data-m1b-today]");
      if (!t) { t = doc.createElement("a"); t.setAttribute("href", "#/today"); t.setAttribute("data-m1b-today", ""); t.setAttribute("data-notr", ""); a.parentNode.insertBefore(t, a.nextSibling); }
      t.textContent = es() ? "El aprendizaje de hoy" : "Today’s Learning";
    }
  }
  root.SL2.addRoute("m1beta", {
    view: function () {
      var e = es() ? 1 : 0;
      return '<section class="m1b-home" aria-labelledby="m1b-h"><h1 id="m1b-h">' + esc(LABEL[e]) + '</h1><p><a class="btn primary" href="#/today" data-m1b-start>' + esc(e ? "Empezar el aprendizaje de hoy" : "Start Today’s Learning") + ' →</a></p><ul class="m1b-list">' +
        LESSONS.map(function (l) { return '<li><a href="#/concept/' + encodeURIComponent(l.id) + '" lang="' + (e ? "es" : "en") + '">' + esc((l.title && (e ? l.title.es : l.title.en)) || l.id) + "</a></li>"; }).join("") + "</ul></section>";
    },
    after: function () { homeLink(); var h = doc.getElementById("m1b-h"); if (h) { h.setAttribute("tabindex", "-1"); } }
  });
  fetch("data/learn/index.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (I) {
    var seen = {}, ids = (I.placements || []).filter(function (p) { return /^u1-/.test(p.lesson) && p.kind !== "review"; })
      .sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : (a.order || 0) - (b.order || 0); })
      .map(function (p) { return p.lesson; }).filter(function (id) { return seen[id] ? false : (seen[id] = true); });
    return Promise.all(ids.map(function (id) { return fetch("data/learn/" + id + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }))
      .then(function (Ls) { LESSONS = Ls.filter(function (L) { return L && L.status === "approved"; }).map(function (L) { return { id: L.id, title: L.title }; }); });
  }).catch(function () { LESSONS = []; }).then(function () {
    ready = true; homeLink();
    root.addEventListener("hashchange", guard);
    // Choosing High school or College on the entrance re-draws without a hash change: check the address again afterwards.
    doc.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-sl2-path]")) setTimeout(guard, 0); });
    if (!allowed(location.hash)) location.replace(home()); else if (/^#\/m1beta/.test(location.hash)) root.SL2.refresh && root.SL2.refresh();
    new MutationObserver(function () { homeLink(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
  });
})(window);
