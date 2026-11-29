// Windows narration plan (Nov 28, 2026, P0 fix). The first Windows 11 test of the rc2 kit failed in get-narration.ps1:
// it saw "1 of 1" recordings and then "Cannot index into a null array" while updating the manifest. Both come from
// Windows PowerShell 5.1's JSON conversion (ConvertFrom-Json turns the clip array and the empty "items" object into
// objects whose shape differs from PowerShell 7), which this workspace cannot run.
// The fix removes JSON object handling from PowerShell entirely. This module, run when the kit is built (Node, tested
// here), writes:
//   tools/windows/narration-plan.tsv   header "speaking-lab-narration-plan<TAB>1<TAB>406", then one line per recording:
//                                      id, language, site-relative Windows path, SHA-256 of voice + NUL + exact text,
//                                      and the exact manifest entry (JSON) for that recording;
//   tools/windows/narration-base.json  the site's data/narration.json with "items" set to the placeholder "__SL_ITEMS__".
// get-narration.ps1 then only reads lines, downloads, hashes with .NET SHA-256 and joins strings. buildManifest() below is
// the same assembly in JavaScript; tests prove its result equals what the tested Mac downloader (get-narration.pl) writes.
import { createHash } from "node:crypto";

export const PLACEHOLDER = "__SL_ITEMS__";
export const HEADER = "speaking-lab-narration-plan";
export const keyOf = (voice, text) => createHash("sha256").update(voice + "\u0000" + text, "utf8").digest("hex");

// The manifest entry get-narration.pl writes for a downloaded, not yet reviewed recording (same fields, same order).
export const entryOf = c => ({ present: true, reviewed: false, rev: c.rev, voice: c.voice, model: c.model, settings: c.settings, chars: c.chars, recorded: c.recorded });

export function makePlan(recordings, narrationJson) {
  const clips = recordings.clips, seen = new Set();
  if (!Array.isArray(clips) || !clips.length) throw new Error("no clips");
  const lines = [[HEADER, "1", String(clips.length)].join("\t")];
  for (const c of clips) {
    for (const k of ["id", "language", "file", "voice", "text", "rev"]) if (typeof c[k] !== "string" || !c[k]) throw new Error("clip without " + k);
    if (!/^[a-z0-9:_.-]+$/i.test(c.id) || !/^(en|es)$/.test(c.language)) throw new Error("unsafe id or language: " + c.id);
    if (!/^media\/narration\/[a-z0-9_.\/-]+\.mp3$/i.test(c.file)) throw new Error("unexpected file: " + c.file);
    const k = c.id + "|" + c.language; if (seen.has(k)) throw new Error("duplicate " + k); seen.add(k);
    const frag = JSON.stringify(entryOf(c));
    if (/[\t\r\n]/.test(frag)) throw new Error("entry with a tab or line break: " + k);
    lines.push([c.id, c.language, c.file.replace(/\//g, "\\"), keyOf(c.voice, c.text), frag].join("\t"));
  }
  const N = JSON.parse(narrationJson); N.items = PLACEHOLDER;
  const base = JSON.stringify(N, null, 2) + "\n";
  if (base.split(JSON.stringify(PLACEHOLDER)).length !== 2) throw new Error("placeholder must appear exactly once");
  return { tsv: lines.join("\r\n") + "\r\n", base };
}

// The manifest PowerShell assembles: items for every recording whose file is present, grouped by id in plan order.
export function buildManifest(tsv, base, isPresent) {
  const rows = tsv.split(/\r?\n/).filter(Boolean), head = rows[0].split("\t");
  if (head[0] !== HEADER || head[1] !== "1") throw new Error("not a narration plan");
  const order = [], byId = new Map();
  for (const line of rows.slice(1)) {
    const [id, lang, rel, , frag] = line.split("\t");
    if (!isPresent(rel)) continue;
    if (!byId.has(id)) { byId.set(id, []); order.push(id); }
    byId.get(id).push('"' + lang + '":' + frag);
  }
  const items = "{" + order.map(id => '"' + id + '":{' + byId.get(id).join(",") + "}").join(",") + "}";
  return base.replace(JSON.stringify(PLACEHOLDER), items);
}
