/* Speak Up | The Speaking Lab — which build is this? (production or development preview)
   The development preview (https://stevenbennett-hub.github.io/speaking-lab-preview/) is built by the separate
   speaking-lab-preview repository from this repository's dev branch. Preview behavior turns on only when BOTH:
     1. the page is served from the preview address (/speaking-lab-preview/…) or from this computer (localhost), and
     2. the preview workflow added data/preview.json with {"channel": "preview"} (that file is never committed here;
        a test and the production workflow both fail if it is).
   The production address (/speaking-lab/) never even asks for data/preview.json, so production cannot switch to
   preview behavior by accident. Preview behavior: all six high school units open, any date can be viewed, a
   "Development Preview" banner, and its own saved progress (every localStorage key is stored under "slpreview:",
   so preview testing never reads or changes students' real progress on the same github.io address).
   Links to Ad Detective (a separate site on the same github.io address) go to its own preview address
   (/ad-detective-preview/) instead, so preview testing never writes students' real Ad Detective progress; until that
   preview site exists those links show GitHub's 404 page (see docs/preview/ad-detective-preview.md).
   The college gate and the teacher-view code work exactly as in production. Like every gate on this site, this is
   a classroom convenience, not security. */
(function (root) {
  "use strict";
  var PREFIX = "slpreview:";
  function previewPlace(loc) {
    if (!loc) return false;
    if (/^\/speaking-lab(\/|$)/.test(loc.pathname || "") && loc.hostname !== "localhost" && loc.hostname !== "127.0.0.1") return false; // the live site, never
    return /^\/speaking-lab-preview(\/|$)/.test(loc.pathname || "") || loc.hostname === "localhost" || loc.hostname === "127.0.0.1" || reviewBuild();
  }
  /** C10.4: an instructor review build (tests/tools/review-build.mjs, a private copy for Mr. Bennett, never deployed) marks
      its own index.html with <html data-sl-review="1"> and adds data/preview.json. The repository's index.html never has
      the mark (tested), and the production filter refuses an artifact that has it, so production cannot become a preview. */
  function reviewBuild() {
    var d = root.document && root.document.documentElement;
    return !!(d && d.getAttribute && d.getAttribute("data-sl-review") === "1");
  }
  function decide(loc, file) {
    return !!(previewPlace(loc) && file && typeof file === "object" && file.channel === "preview");
  }
  function isLocal(loc) { return !!loc && (loc.hostname === "localhost" || loc.hostname === "127.0.0.1"); }
  /* TA6.3.1 (Mr. Bennett, Dec 8, 2026, storage-isolation correction): fail closed. The preview address shares its origin
     (stevenbennett-hub.github.io) with the official student site, so a preview that starts WITHOUT its configuration would
     read and write students' real progress. At the preview address and in a review build the configuration is required:
     if it is missing, malformed, unreachable or invalid, startup stops (js/boot.js). On this computer (localhost) a missing
     file (404) still means "a local copy of the student site" (a private origin); any other failure there stops too. */
  function previewRequired(loc) {
    if (!loc) return false;
    if (reviewBuild()) return true;
    if (isLocal(loc)) return false;
    return /^\/speaking-lab-preview(\/|$)/.test(loc.pathname || "");
  }
  /** TA6.3.1: why a preview file is not a valid configuration (null = valid). Strict: an object with channel "preview";
      a build block, when present, must carry the tag, commit and date the preparation tool writes. */
  function invalidReason(file) {
    if (!file || typeof file !== "object" || Array.isArray(file)) return "not-an-object";
    if (file.channel !== "preview") return "wrong-channel";
    if (Object.prototype.hasOwnProperty.call(file, "build")) {
      var b = file.build;
      if (!b || typeof b !== "object" || Array.isArray(b)) return "bad-build";
      if (!/^[A-Za-z0-9._-]{1,60}$/.test(b.tag || "") || !/^[0-9a-f]{7,40}$/.test(b.commit || "") || !/^\d{4}-\d{2}-\d{2}$/.test(b.date || "")) return "bad-build";
    }
    return null;
  }
  /** Keep every localStorage key of this page under PREFIX (only for this Storage object). */
  function namespaceStorage(store, proto) {
    if (!store || !proto || proto.__slpreview) return false;
    var get = proto.getItem, set = proto.setItem, rem = proto.removeItem, key = proto.key, clear = proto.clear;
    var lenDesc = Object.getOwnPropertyDescriptor(proto, "length");
    var own = function (s) { var out = [], n = lenDesc.get.call(s); for (var i = 0; i < n; i++) { var k = key.call(s, i); if (k != null && k.indexOf(PREFIX) === 0) out.push(k); } return out; };
    proto.getItem = function (k) { return get.call(this, this === store ? PREFIX + k : k); };
    proto.setItem = function (k, v) { return set.call(this, this === store ? PREFIX + k : k, v); };
    proto.removeItem = function (k) { return rem.call(this, this === store ? PREFIX + k : k); };
    proto.key = function (i) { if (this !== store) return key.call(this, i); var k = own(this)[i]; return k == null ? null : k.slice(PREFIX.length); };
    proto.clear = function () { if (this !== store) return clear.call(this); var self = this; own(this).forEach(function (k) { rem.call(self, k); }); };
    Object.defineProperty(proto, "length", { configurable: true, enumerable: true, get: function () { return this === store ? own(this).length : lenDesc.get.call(this); } });
    Object.defineProperty(proto, "__slpreview", { value: true });
    return true;
  }
  var AD_LIVE = "https://stevenbennett-hub.github.io/ad-detective/", AD_PREVIEW = "https://stevenbennett-hub.github.io/ad-detective-preview/";
  /** Preview only: the Ad Detective address → its preview address (anything else unchanged). */
  function adHref(href) { return typeof href === "string" && href.indexOf(AD_LIVE) === 0 ? AD_PREVIEW + href.slice(AD_LIVE.length) : href; }
  /** Nov 28 (D4): which build is this preview? The preview workflow writes data/preview.json build = { tag, commit, date }
      from the version-pinned release tag. Only safe short values are shown; anything else is ignored. */
  function buildInfo(file) {
    var b = file && typeof file === "object" ? file.build : null; if (!b || typeof b !== "object") return null;
    var tag = /^[A-Za-z0-9._-]{1,60}$/.test(b.tag || "") ? b.tag : null, commit = /^[0-9a-f]{7,40}$/.test(b.commit || "") ? b.commit.slice(0, 7) : null;
    var date = /^\d{4}-\d{2}-\d{2}$/.test(b.date || "") ? b.date : null;
    return tag || commit ? { tag: tag, commit: commit, date: date } : null;
  }
  /** Nov 28 (D4): Canvas safeguard. In the preview, a link to Canvas (any *.instructure.com address or a canvas.* host) is
      never followed, so testing can't open or submit a real graded assignment. Production is unchanged. */
  var CANVAS = /^https?:\/\/([a-z0-9-]+\.)*(instructure\.com|canvas\.[a-z0-9.-]+)(:\d+)?(\/|$)/i;
  function isCanvas(href) { return typeof href === "string" && CANVAS.test(href); }
  /* TA1-12 (Mr. Bennett, Nov 30, 2026): Master Tester Mode, preview and private review builds only. Its flag is a raw key
     outside every namespace (TESTER_KEY), read here before saved progress is namespaced, so a tester's progress lives under
     TESTER_PREFIX, apart from preview progress (slpreview:) and from real student progress. The code check, the bypasses and
     the navigator are in js/tester.js, which only a preview build loads (js/boot.js) and the production filter removes. A
     development convenience, never security. */
  var TESTER_KEY = "sl-master-tester-v1", TESTER_PREFIX = "sltester:";
  function testerFlag(raw) { try { var t = JSON.parse(raw || "null"); return t && t.v === 1 && t.on === true ? { v: 1, on: true, restrict: t.restrict === true, notes: t.notes === true, since: /^\d{4}-\d{2}-\d{2}$/.test(t.since || "") ? t.since : null, setup: t.setup && typeof t.setup === "object" ? t.setup : null } : null; } catch (e) { return null; } }
  var B = { PREFIX: PREFIX, TESTER_KEY: TESTER_KEY, TESTER_PREFIX: TESTER_PREFIX, testerFlag: testerFlag, tester: null, previewPlace: previewPlace, previewRequired: previewRequired, invalidReason: invalidReason, decide: decide, namespaceStorage: namespaceStorage, adHref: adHref, AD_LIVE: AD_LIVE, AD_PREVIEW: AD_PREVIEW, buildInfo: buildInfo, isCanvas: isCanvas, preview: false, isolated: false, build: null };
  /** TA6.3.1: prove that this page's localStorage is namespaced before anything reads saved progress. Reads and writes must
      go under the prefix, and the page must see only its own keys. The probe touches only a fresh key under the prefix
      (never an existing key, never an official key) and is removed afterwards. */
  function verifyIsolation(store) {
    if (!store || !B.rawGet || !B.rawSet || !B.rawRemove) return false;
    var probe = "sl-isolation-probe-" + Math.random().toString(36).slice(2), v = "ok-" + Math.random().toString(36).slice(2);
    var nsKey = PREFIX + probe, wroteRaw = false;
    try {
      if (B.rawGet(nsKey) !== null || B.rawGet(probe) !== null) return false;
      B.rawSet(nsKey, v);
      var reads = store.getItem(probe) === v;            // a read goes to the namespaced key
      B.rawRemove(nsKey);
      if (!reads) return false;
      wroteRaw = true; store.setItem(probe, v);             // a write goes to the namespaced key, never the official one
      var writes = B.rawGet(nsKey) === v && B.rawGet(probe) === null;
      B.rawRemove(nsKey); if (B.rawGet(probe) === v) B.rawRemove(probe); wroteRaw = false;
      if (!writes) return false;
      for (var i = 0, n = store.length; i < n; i++) { var k = store.key(i); if (k == null || B.rawGet(PREFIX + k) === null) return false; } // only our own keys
      return true;
    } catch (e) {
      try { B.rawRemove(nsKey); if (wroteRaw && B.rawGet(probe) === v) B.rawRemove(probe); } catch (e2) {}
      return false;
    }
  }
  B.verifyIsolation = function () { try { return verifyIsolation(root.localStorage); } catch (e) { return false; } };
  /** Returns true only when storage isolation is established and verified; false means the page must not start (js/boot.js).
      TA6.3.1: before, a failure here was ignored and the preview went on with the official storage. */
  B.activate = function (file) {
    B.isolated = false;
    var proto0 = root.Storage && root.Storage.prototype, store;
    try { store = root.localStorage; } catch (e) { return false; }       // storage blocked: nothing can be isolated
    if (!proto0 || !store) return false;
    if (!proto0.__slpreview) {
      // TA1-12: read the Master Tester flag (raw, before namespacing) and, when it is on, keep this page's progress under sltester:.
      var g0 = proto0.getItem, s0 = proto0.setItem, r0 = proto0.removeItem, k0 = proto0.key, c0 = proto0.clear;
      var lenDesc0 = Object.getOwnPropertyDescriptor(proto0, "length");
      try {
        B.rawGet = function (k) { return g0.call(store, k); }; B.rawSet = function (k, v) { return s0.call(store, k, v); }; B.rawRemove = function (k) { return r0.call(store, k); };
        B.tester = null;   // Module 1 beta (Dec 9, 2026): no Master Tester Mode in this build (the raw flag is not read)
      } catch (e) { return false; }
      if (B.tester) { PREFIX = TESTER_PREFIX; B.PREFIX = PREFIX; }
      var undo = function () {   // put back whatever was replaced, so nothing half-namespaced stays behind
        try { proto0.getItem = g0; proto0.setItem = s0; proto0.removeItem = r0; proto0.key = k0; proto0.clear = c0; if (lenDesc0) Object.defineProperty(proto0, "length", lenDesc0); } catch (e) {}
      };
      var ok = false;
      try { ok = namespaceStorage(store, proto0); } catch (e) { ok = false; }
      if (!ok || !verifyIsolation(store)) { undo(); return false; }
    } else if (!verifyIsolation(store)) return false;
    B.isolated = true;
    B.preview = true; B.build = buildInfo(file);
    if (root.document) {
      root.document.documentElement.setAttribute("data-build", "preview");
      // Rewrite an Ad Detective link just before it is followed (click, middle-click, keyboard or "open in new tab").
      ["click", "auxclick", "contextmenu"].forEach(function (ev) {
        root.document.addEventListener(ev, function (e) { var a = e.target && e.target.closest && e.target.closest("a[href]"); if (a && adHref(a.href) !== a.href) a.href = adHref(a.href); }, true);
      });
      // Canvas safeguard: stop the link and say why (in the preview bar's live region; never a dialog).
      ["click", "auxclick"].forEach(function (ev) {
        root.document.addEventListener(ev, function (e) {
          var a = e.target && e.target.closest && e.target.closest("a[href]"); if (!a || !isCanvas(a.href)) return;
          e.preventDefault(); e.stopPropagation();
          var m = root.document.getElementById("slPreviewMsg");
          if (m) m.textContent = "Canvas links are turned off in the preview, so testing never opens a real graded assignment.";
        }, true);
      });
    }
    return true;
  };
  root.SLBuild = B;
})(typeof window !== "undefined" ? window : globalThis);
