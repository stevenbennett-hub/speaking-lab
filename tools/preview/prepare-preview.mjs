#!/usr/bin/env node
// Turn a checked-out, version-pinned release into the development preview site (Nov 28, 2026; D0-D5).
//   node tools/preview/prepare-preview.mjs SITE_DIR --tag preview-u1-rcN --commit <40-hex sha> [--date YYYY-MM-DD]
// Run by the speaking-lab-preview workflow (docs/preview/preview.yml) on the pinned checkout, after the tests and before the
// upload. It only changes the copy it is given:
//   1. data/preview.json = { channel: "preview", build: { tag, commit, date } } (the banner shows the build, D4);
//   2. <meta name="robots" content="noindex, nofollow"> in every page (search engines are asked not to list it, D4);
//   3. the Learning Insights prototype with its FICTIONAL data at insights/ (D3; never in production);
//   4. then runs the pre-publication check (tools/preview/prepublish-check.mjs --preview) and fails on any problem.
// The Canvas safeguard (D4) and name badges until likeness approval (D2) are already in the site code and data.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "./prepublish-check.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const META = '<meta name="robots" content="noindex, nofollow">';

export function prepare(site, { tag, commit, date }) {
  if (!/^preview-[A-Za-z0-9._-]{1,50}$/.test(tag || "")) throw new Error("--tag must be a preview release tag, e.g. preview-u1-rc1");
  if (!/^[0-9a-f]{40}$/.test(commit || "")) throw new Error("--commit must be the full 40-character commit of that tag");
  date = date || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("--date must be YYYY-MM-DD");
  if (existsSync(join(site, "data/preview.json"))) throw new Error("data/preview.json already exists: start from a clean checkout");
  writeFileSync(join(site, "data/preview.json"), JSON.stringify({ channel: "preview", build: { tag, commit, date } }, null, 1) + "\n");
  // Learning Insights prototype (fictional data), served at insights/learning-insights.html.
  mkdirSync(join(site, "insights"), { recursive: true });
  for (const f of ["learning-insights.html", "insights-core.js", "fictional-data.js"]) copyFileSync(join(ROOT, "tools/insights", f), join(site, "insights", f));
  // noindex in every page.
  let pages = 0;
  for (const f of walk(site).filter(f => /\.html?$/i.test(f))) {
    const t = readFileSync(f, "utf8"); if (t.includes(META)) continue;
    const m = t.match(/<head[^>]*>/i); if (!m) continue;
    writeFileSync(f, t.replace(m[0], m[0] + "\n" + META)); pages++;
  }
  return { pages, result: check(site, { preview: true }) };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const a = process.argv.slice(2), opt = k => a.includes(k) ? a[a.indexOf(k) + 1] : null, site = a[0];
  if (!site || site.startsWith("--")) { console.error("usage: node tools/preview/prepare-preview.mjs SITE_DIR --tag preview-u1-rcN --commit SHA [--date YYYY-MM-DD]"); process.exit(2); }
  const { pages, result } = prepare(site, { tag: opt("--tag"), commit: opt("--commit"), date: opt("--date") });
  console.log(`preview prepared: ${opt("--tag")} (${opt("--commit").slice(0, 7)}); noindex added to ${pages} page(s); Learning Insights prototype (fictional) at insights/`);
  console.log(`prepublish check: ${result.files} files, ${(result.bytes / 1048576).toFixed(1)} MB`);
  if (result.fails.length) { console.error("FAILED (nothing should be published):\n  " + result.fails.join("\n  ")); process.exit(1); }
  console.log("prepublish check: passed");
}
