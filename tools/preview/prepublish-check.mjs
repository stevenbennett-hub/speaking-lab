#!/usr/bin/env node
// Pre-publication privacy and security check for a built site folder (Nov 28, 2026).
//   node tools/preview/prepublish-check.mjs SITE_DIR [--preview]
// Run by the preview workflow on the exact files it is about to publish, and by tests. Exit 1 on any failure.
// Fails on:
//   - credentials: API keys and tokens (ElevenLabs, GitHub, AWS, private keys, bearer tokens, "api_key" values);
//   - personal data: email addresses and phone numbers in data, scripts or pages;
//   - private material: graded exit-ticket items (byg-… ids with options), formal assessment banks, the private likeness
//     files (docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256 lists them by hash), character portraits while no likeness
//     is approved;
//   - narration that Mr. Bennett has not approved: an MP3 under media/narration/ without present + reviewed in
//     data/narration.json, or a manifest entry marked present without its file;
//   - an instructor review build (data-sl-review), or, for --preview, a missing or wrong data/preview.json;
//   - Learning Insights data that is not labelled FICTIONAL;
//   - production accounting (Nov 28): ledger balance fields, provider flow/node/generation ids, account balance figures, or
//     credits on narration manifest entries (the ledger stays in ../speaking-lab-private/production/).
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const ACCOUNTING = [
  [/"balance_(before|after)"\s*:|production-ledger/, "production ledger content"],
  [/"(flow|node|generation_id|history_item_id)"\s*:\s*"[A-Za-z0-9]{20}"/, "a provider flow/node/generation id"],
  [/\bbalance\b[^.\n]{0,40}\b\d{3},\d{3}\b|\b\d{3},\d{3} of \d{3},\d{3} credits/i, "an account balance figure"],
];
const TEXT = /\.(html?|js|mjs|json|css|vtt|txt|md|svg|xml|csv)$/i;
const SECRETS = [
  [/sk_[A-Za-z0-9]{24,}/, "ElevenLabs-style secret key"], [/sk-[A-Za-z0-9_-]{24,}/, "secret key"], [/xi-api-key\s*[:=]\s*["']?[A-Za-z0-9]{16,}/i, "ElevenLabs API key"],
  [/AKIA[0-9A-Z]{16}/, "AWS access key"], [/gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/, "GitHub token"], [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/Bearer\s+[A-Za-z0-9._-]{30,}/, "bearer token"], [/["']?api[_-]?key["']?\s*[:=]\s*["'][A-Za-z0-9_-]{20,}["']/i, "API key value"]
];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(?:com|org|net|edu|gov|us|io|k12\.[a-z]{2}\.us)\b/;
// TA1-33 (Dec 1, 12:51, Q3): a narrowly scoped allowlist (tools/preview/contact-allowlist.json). An address passes only when
// an entry names that exact address (case-insensitive) AND the exact site file, AND records the instructor's confirmation.
export function contactAllowed(list, file, address) {
  return (list || []).some(e => e && e.confirmedBy && /^\d{4}-\d{2}-\d{2}$/.test(e.confirmed || "") && String(e.address || "").toLowerCase() === address.toLowerCase()
    && Array.isArray(e.files) && e.files.includes(file));
}
const ALLOW = () => { const f = join(ROOT, "tools/preview/contact-allowlist.json"); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).entries : []; };
const PHONE = /\(?\b[2-9][0-9]{2}\)?[-. ][0-9]{3}[-. ][0-9]{4}\b/;

export function check(site, { preview = false, allow = ALLOW() } = {}) {
  const fails = [], files = walk(site), rel = f => relative(site, f).split("\\").join("/");
  const likeness = existsSync(join(ROOT, "docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256"))
    ? new Set(readFileSync(join(ROOT, "docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256"), "utf8").split("\n").filter(l => /^[0-9a-f]{64}  /.test(l)).map(l => l.slice(0, 64))) : new Set();
  for (const f of files) {
    const r = rel(f), buf = readFileSync(f);
    if (likeness.size && likeness.has(createHash("sha256").update(buf).digest("hex"))) fails.push(r + ": a private character likeness file (G8 pending)");
    if (!TEXT.test(f) || statSync(f).size > 8e6) continue;
    const t = buf.toString("utf8");
    for (const [re, what] of SECRETS) if (re.test(t)) fails.push(r + ": " + what);
    if (!/\.svg$/i.test(f)) {
      for (const e of t.match(new RegExp(EMAIL.source, "g")) || []) if (!contactAllowed(allow, r, e)) { fails.push(r + ": email address " + e); break; }
      if (!/\.css$/i.test(f)) { const p = t.match(PHONE); if (p) fails.push(r + ": phone number " + p[0]); }
    }
    if (/"id"\s*:\s*"byg-[^"]*"[\s\S]{0,400}"options"/.test(t)) fails.push(r + ": a graded exit-ticket item");
    if (/"kind"\s*:\s*"(formal|formal-assessment)"|formal-assessment-bank/i.test(t)) fails.push(r + ": formal assessment material");
    if (/\.html?$/i.test(f) && /<html[^>]*data-sl-review="1"/.test(t)) fails.push(r + ": an instructor review build (never published)");
    for (const [re, what] of ACCOUNTING) if (re.test(t)) fails.push(r + ": " + what + " (production accounting is private)");
  }
  // Character likenesses: none while no likeness is approved. Dec 12, 2026 (Mr. Bennett, relayed by Scout): the four
  // portraits cleared for transcript use on the preview, as these exact files (SHA-256), with the registry recording it.
  const CLEARED = { "jordan.webp": "74f9eb4e94089d24ab777256b5e3a353e3aa67416d2e15ee2d78d64d15b6eec1", "maya.webp": "5bb50252957c9e91395dbda721d08a5a9a2b4739c89bea8f9c816b7212b63833",
    "imani.webp": "ba216de74582116156fcc760e507a3542b5780b721ef6bc36d5a05ac16048197", "mateo.webp": "351994bd5e15752bebbfe570d69fedc6c1c2f3805ee8018a493a09f7d854a5df" };
  const pdir = join(site, "media/conversations/portraits"), cleared = f => preview && CLEARED[f] && existsSync(join(pdir, f)) && createHash("sha256").update(readFileSync(join(pdir, f))).digest("hex") === CLEARED[f];
  const regF = join(site, "data/learn/conversations/registry.json");
  if (existsSync(regF)) for (const c of JSON.parse(readFileSync(regF, "utf8")).characters || []) if (c.portrait) {
    const f = String(c.portrait).replace(/^media\/conversations\/portraits\//, "");
    if (!(c.portrait === "media/conversations/portraits/" + f && cleared(f) && /^approved 2026-12-12/.test((c.status && c.status.likeness) || ""))) fails.push("registry: " + c.id + " has a portrait that is not a cleared file (likeness approval G8)");
  }
  if (existsSync(pdir)) for (const f of readdirSync(pdir)) if (!cleared(f)) fails.push("media/conversations/portraits/" + f + ": not a cleared portrait");
  // Narration: only approved (reviewed) recordings.
  const NF = join(site, "data/narration.json"), N = existsSync(NF) ? JSON.parse(readFileSync(NF, "utf8")) : { items: {} }, listed = new Set();
  for (const [id, langs] of Object.entries(N.items || {})) for (const [lg, it] of Object.entries(langs || {})) {
    if (!it || !it.present) continue;
    const p = id.split(":"), path = "media/narration/" + p.join("/") + "." + lg + ".mp3"; listed.add(path);
    // beta.4 (Dec 10, 2026): on the development preview only, an unreviewed recording may ship with Mr. Bennett's explicit
    // PUBLIC PROTOTYPE clearance (narration.json publicPrototype + the entry's prototype id + its file's SHA-256). Listening
    // approval (reviewed) is a separate decision and is never set by the clearance.
    const P0 = N.publicPrototype, proto = !!(it.prototype && P0 && P0.scope === "public-development-preview" && it.prototype === P0.id);
    if (!it.reviewed && !(preview && proto)) fails.push(path + (proto ? ": public prototype clearance is for the development preview only" : ": present but not approved (reviewed: false) and not publicly cleared"));
    if (it.prototype) {
      if (!proto) fails.push(path + ": names a public prototype clearance that narration.json does not record");
      const extra = Object.keys(it).filter(k => !["present", "reviewed", "rev", "sha256", "prototype"].includes(k));
      if (extra.length) fails.push(path + ": private metadata on a publicly cleared entry (" + extra.join(", ") + ")");
      if (existsSync(join(site, path)) && createHash("sha256").update(readFileSync(join(site, path))).digest("hex") !== it.sha256) fails.push(path + ": file does not match the cleared SHA-256");
    }
    if ("credits" in it) fails.push(path + ": credits on the manifest entry (production accounting is private)");
    if (!existsSync(join(site, path))) fails.push(path + ": marked present but the file is missing");
  }
  // Dec 16, 2026 (Steven Bennett): listening-approved English conversation recordings, development preview only, exact files.
  const CA = join(site, "data/conversation-audio.json");
  if (existsSync(CA)) for (const r of JSON.parse(readFileSync(CA, "utf8")).recordings || []) {
    const a = r && r.approval, path = r && r.src;
    if (!(a && a.status === "listening-approved" && a.scope === "public-development-preview" && a.by && /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") && a.statement && /^media\/narration\/conversation\/[a-z0-9-]+\.(en|es)\.mp3$/.test(path || ""))) { fails.push("data/conversation-audio.json: incomplete approval record for " + (r && r.id)); continue; }
    if (!existsSync(join(site, path))) continue;
    if (!preview) { fails.push(path + ": conversation listening approval is for the development preview only"); continue; }
    if (createHash("sha256").update(readFileSync(join(site, path))).digest("hex") !== r.sha256) { fails.push(path + ": file does not match its approved SHA-256"); continue; }
    listed.add(path);
  }
  for (const f of files.filter(f => /\/media\/narration\/.+\.mp3$/.test(f.split("\\").join("/")))) if (!listed.has(rel(f))) fails.push(rel(f) + ": a recording not listed as approved in data/narration.json");
  // Preview marking.
  const pf = join(site, "data/preview.json");
  if (preview) {
    let P = null; try { P = JSON.parse(readFileSync(pf, "utf8")); } catch (e) {}
    if (!P || P.channel !== "preview") fails.push("data/preview.json: missing or not the preview channel");
    else if (!P.build || !/^preview-[A-Za-z0-9._-]+$/.test(P.build.tag || "") || !/^[0-9a-f]{40}$/.test(P.build.commit || "")) fails.push("data/preview.json: build must name the pinned preview tag and full commit");
    const idx = join(site, "index.html"); if (existsSync(idx) && !/<meta name="robots" content="noindex, nofollow">/.test(readFileSync(idx, "utf8"))) fails.push("index.html: noindex instruction missing");
  } else if (existsSync(pf)) fails.push("data/preview.json in a non-preview build");
  // Learning Insights (preview only, D3): fictional data, labelled.
  const fd = join(site, "insights/fictional-data.js");
  if (existsSync(join(site, "insights"))) {
    if (!preview) fails.push("insights/: the prototype is never part of a production build");
    if (!existsSync(fd) || !/"FICTIONAL":true/.test(readFileSync(fd, "utf8"))) fails.push("insights/: data must be the labelled FICTIONAL demonstration data");
  }
  return { files: files.length, bytes: files.reduce((s, f) => s + statSync(f).size, 0), fails };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const dir = process.argv[2]; if (!dir) { console.error("usage: node tools/preview/prepublish-check.mjs SITE_DIR [--preview]"); process.exit(2); }
  const r = check(dir, { preview: process.argv.includes("--preview") });
  console.log(`prepublish check: ${r.files} files, ${(r.bytes / 1048576).toFixed(1)} MB`);
  if (r.fails.length) { console.error("FAILED:\n  " + r.fails.join("\n  ")); process.exit(1); }
  console.log("prepublish check: passed (no credentials, personal data, private material, unapproved narration or likenesses)");
}
