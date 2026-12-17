/* PRIVATE pilots v2 (Dec 15, 2026): the switch. Loads data/pilots-v2.json once; without that file every pilot is off and
   the site behaves exactly as before. Pilots: Practice Studio (js/practice-studio.js), the Readiness Lab in groups
   (js/readiness-groups.js) and the Conversations one-episode player (js/conv-pilot.js). Never published or deployed. */
(function (root) {
  "use strict";
  var CFG = null, DONE = false, waiters = [];
  var ready = (root.fetch ? root.fetch("data/pilots-v2.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null))
    .then(function (j) { CFG = j && j.schema === 1 ? j : null; DONE = true; waiters.forEach(function (f) { try { f(CFG); } catch (e) {} }); return CFG; });
  // Once the switch is read, redraw an open lesson so its pilots appear (the lesson may have drawn first).
  ready.then(function (C) { if (C && /^#\/(concept|resources)(\/|$)/.test((root.location && root.location.hash) || "")) setTimeout(function () { try { if (root.SL2 && root.SL2.refresh) root.SL2.refresh(); } catch (e) {} }, 0); });
  function part(name) { return CFG && CFG[name] && CFG[name].on === true ? CFG[name] : null; }
  root.SLPilots = { ready: ready, loaded: function () { return DONE; }, part: part, on: function (name) { return !!part(name); },
    /* Redraw the current app view once a pilot's data arrives (only if the page is showing something it changes). */
    refresh: function () { try { if (root.SL2 && root.SL2.refresh) root.SL2.refresh(); } catch (e) {} } };
})(typeof window !== "undefined" ? window : globalThis);
