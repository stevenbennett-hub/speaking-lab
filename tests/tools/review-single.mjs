#!/usr/bin/env node
// C12 (Nov 27, 2026): a self-contained instructor review file. One .html file that opens directly in Chrome (Mac or
// Windows), with no server, no installation and no setup (directive §20).
//
//   node tests/tools/review-single.mjs OUT.html
//
// Builds the review site (tests/tools/review-build.mjs: marked data-sl-review, development preview, drafts visible,
// storage under "slpreview:"), then packs it into one file:
//   - every data file, script, stylesheet, font and curriculum image is embedded;
//   - a small loader answers the site's own fetch() calls and script/image addresses from the embedded copies;
//   - the Review Hub opens first (an overlay); its links reopen this same file at the chosen day, lesson or pathway.
// Left out (too large for one file, or not in the repository): the Beyond the Podium film, the welcome video, the
// speech audio clips and the Unit 1 narration recordings (unreviewed; the Mac kit downloads them). The hub says so.
// Never embeds keys, credentials or student data. Never deployable (the data-sl-review mark stays).
import { readFileSync, writeFileSync, readdirSync, statSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, relative, sep, extname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.argv[2];
if (!OUT || !OUT.endsWith(".html")) { console.error("usage: node tests/tools/review-single.mjs OUT.html"); process.exit(2); }
const T = mkdtempSync(join(tmpdir(), "sl-single-")), S = join(T, "site");
try {
  execFileSync("node", [join(ROOT, "tests/tools/review-build.mjs"), S], { stdio: "ignore" });
  const MIME = { ".json": "application/json", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png",
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".woff2": "font/woff2", ".vtt": "text/vtt", ".mp3": "audio/mpeg", ".txt": "text/plain" };
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  const LEAVE = /^(media\/btp\/|audio\/|media\/narration\/|media\/welcome\.mp4$|review\.html$|index\.html$)/;
  const files = {};
  let bytes = 0;
  for (const f of walk(S)) {
    const rel = relative(S, f).split(sep).join("/"), ext = extname(f).toLowerCase();
    if (LEAVE.test(rel) || !MIME[ext]) continue;
    const buf = readFileSync(f); bytes += buf.length;
    files[rel] = [MIME[ext], buf.toString("base64")];
  }
  // Fonts and images named in the stylesheets become data: addresses (CSS can't ask the loader).
  const dataUrl = rel => files[rel] ? "data:" + files[rel][0] + ";base64," + files[rel][1] : null;
  const cssInline = (css, base) => css.replace(/url\((["']?)([^"')]+)\1\)/g, (m, q, u) => {
    if (/^(data:|https?:|#)/.test(u)) return m;
    const rel = join(base, u).split(sep).join("/").replace(/^\.\//, ""); const d = dataUrl(rel); return d ? `url("${d}")` : m; });
  const safeJs = s => s.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
  let html = readFileSync(join(S, "index.html"), "utf8");
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) => existsSync(join(S, href)) ? "<style>" + cssInline(readFileSync(join(S, href), "utf8"), dirname(href)) + "</style>" : m);
  html = html.replace(/<script src="(js\/[^"]+)"><\/script>/g, (m, src) => "<script>" + safeJs(readFileSync(join(S, src), "utf8")) + "</script>");
  // The hub (review.html, with its data already inlined by review-build) runs in an overlay frame; links reopen this file.
  let hub = readFileSync(join(S, "review.html"), "utf8")
    .replace("var D = ", "var SELF = (function () { try { return top.location.href.split(/[?#]/)[0]; } catch (e) { return \"\"; } })();\n  var D = ")
    .replace(/data-go href="index\.html/g, "data-go href=\"' + SELF + '")
    .replace(/fetch\("data\/narration\.json"[\s\S]*?\.catch\(function \(\) \{ el\.textContent = "Narration status unavailable\."; \}\);/,
      'el.textContent = "This single-file preview has no recordings: the 406 Unit 1 recordings are not stored in the repository. To hear Adam and Marto, use the Mac review kit (Open Speaking Lab.command), which downloads them free from your ElevenLabs account.";');
  hub = hub.replace(/data-go href="/g, 'data-go target="_top" href="');
  const LOADER = `<script>/* Single-file review loader (tests/tools/review-single.mjs). Answers the site's fetch() calls and script and image
   addresses from the copies embedded below. Nothing is sent anywhere. */
(function () {
  "use strict";
  var F = ${JSON.stringify(files)};
  var base = location.href.split(/[?#]/)[0].replace(/[^/]*$/, ""), blobs = {};
  function key(u) {
    if (typeof u !== "string" && !(u && u.url)) return null; u = typeof u === "string" ? u : u.url;
    if (/^(data:|blob:|https?:\\/\\/(?!localhost))/.test(u)) return null;
    var s = u.indexOf(base) === 0 ? u.slice(base.length) : u; s = s.replace(/^\\.\\//, "").split(/[?#]/)[0];
    try { s = decodeURIComponent(s); } catch (e) {}
    return Object.prototype.hasOwnProperty.call(F, s) ? s : null;
  }
  function bytes(k) { var b = atob(F[k][1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function blob(k) { return blobs[k] || (blobs[k] = URL.createObjectURL(new Blob([bytes(k)], { type: F[k][0] }))); }
  var ofetch = window.fetch;
  window.fetch = function (u, o) {
    var k = key(u); if (k) return Promise.resolve(new Response(new Blob([bytes(k)], { type: F[k][0] }), { status: 200, headers: { "Content-Type": F[k][0] } }));
    var s = typeof u === "string" ? u : u && u.url;
    if (s && !/^(https?:|data:|blob:)/.test(s)) return Promise.resolve(new Response("", { status: 404 })); // not in this file
    return ofetch.apply(this, arguments);
  };
  window.SL_SINGLE_FILE = true;
  [HTMLScriptElement, HTMLImageElement, HTMLSourceElement].forEach(function (C) {
    var d = Object.getOwnPropertyDescriptor(C.prototype, "src"); if (!d) return;
    Object.defineProperty(C.prototype, "src", { configurable: true, get: d.get, set: function (v) { var k = key(String(v)); d.set.call(this, k ? blob(k) : v); } });
  });
  function fix(el) { if (el.getAttribute) { var s = el.getAttribute("src"), k = s && key(s); if (k) el.setAttribute("src", blob(k)); } }
  new MutationObserver(function (ms) { ms.forEach(function (m) {
    if (m.type === "attributes") return fix(m.target);
    m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; if (/^(IMG|SOURCE)$/.test(n.tagName)) fix(n); if (n.querySelectorAll) n.querySelectorAll("img[src],source[src]").forEach(fix); });
  }); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  // The Review Hub opens when the file is opened without a page address (no #...).
  document.addEventListener("DOMContentLoaded", function () {
    var hub = document.createElement("iframe"); hub.id = "slr-hub"; hub.title = "Speaking Lab Review Hub";
    hub.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483646;background:#f5f7fa";
    hub.srcdoc = ${JSON.stringify(hub).replace(/<\//g, "<\\/").replace(/<!--/g, "<\\!--")};
    var btn = document.createElement("a"); btn.href = base.length ? location.href.split(/[?#]/)[0] : "#"; btn.textContent = "Review Hub";
    btn.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483645;padding:8px 14px;border-radius:999px;background:#1e4e8c;color:#fff;font:600 14px system-ui,sans-serif;text-decoration:none";
    btn.setAttribute("aria-label", "Back to the Review Hub");
    document.body.appendChild(btn);
    if (!location.hash) document.body.appendChild(hub);
    // A hub link changes only the #address of this same file: reload so the site starts with the chosen settings.
    window.addEventListener("hashchange", function () { if (document.getElementById("slr-hub")) location.reload(); });
  });
})();
</script>`;
  html = html.replace(/<head>/i, "<head>\n" + LOADER);
  html = html.replace(/<title>([^<]*)<\/title>/i, "<title>Speaking Lab · Instructor Review (single file)</title>");
  writeFileSync(OUT, html);
  console.log(`Review file ${OUT}: ${(statSync(OUT).size / 1048576).toFixed(1)} MB, ${Object.keys(files).length} embedded files (${(bytes / 1048576).toFixed(1)} MB before encoding).`);
} finally { rmSync(T, { recursive: true, force: true }); }
