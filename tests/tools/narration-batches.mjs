// Unit 1 narration review batches (Nov 28, 2026). The 406 existing recordings (docs/learn/narration/u1-recordings.json),
// grouped in the order a student meets them, so Mr. Bennett can review and approve one batch at a time:
//   - one batch per Unit 1 planned day: that day's objectives and objective checks, then the concept lessons first taught
//     that day (cards, knowledge checks, vocabulary and pronunciations);
//   - the shared Guided Learning step descriptions (used every day);
//   - the Unit 1 journals.
// Every clip is checked against the CURRENT script revision (the generated narration inventories); a stale clip is listed
// apart and can never be approved.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const J = p => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

function csv(p) {
  const rows = [], text = readFileSync(join(ROOT, p), "utf8");
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [h, ...r] = rows; return r.map(x => Object.fromEntries(h.map((k, i) => [k, x[i]])));
}

export function currentRevisions() {
  const cur = {};
  for (const f of ["docs/learn/narration/narration-inventory.csv", "docs/learn/narration/narration-daily-inventory.csv"])
    for (const r of csv(f)) cur[r.id + "|" + r.language] = r.revision;
  return cur;
}

export function batches() {
  const clips = J("docs/learn/narration/u1-recordings.json").clips, cur = currentRevisions();
  const M = J("site/data/learn/index.json"), first = {};
  for (const p of M.placements) if ((p.kind || "initial") === "initial" && p.lesson.startsWith("u1-") && !first[p.lesson]) first[p.lesson] = p.key;
  const days = [...new Set([...Object.values(first), ...clips.filter(c => /^(day|objcheck):/.test(c.id)).map(c => c.id.split(":")[1])])].sort();
  const titles = Object.fromEntries(Object.keys(first).map(l => [l, J("site/data/learn/" + l + ".json").title]));
  const out = days.map(k => ({ id: k, title: { en: "Class day " + k, es: "Día de clase " + k }, lessons: Object.keys(first).filter(l => first[l] === k), clips: [] }));
  const steps = { id: "steps", title: { en: "Guided Learning step descriptions (every day)", es: "Descripciones de los pasos (todos los días)" }, lessons: [], clips: [] };
  const journals = { id: "journals", title: { en: "Unit 1 journals", es: "Diarios de la Unidad 1" }, lessons: [], clips: [] };
  for (const c of clips) {
    const [kind, a] = c.id.split(":");
    const clip = Object.assign({}, c, { current: cur[c.id + "|" + c.language] || null, stale: cur[c.id + "|" + c.language] !== c.rev });
    let b = null;
    if (kind === "stage") b = steps;
    else if (kind === "journal") b = journals;
    else if (kind === "day" || kind === "objcheck") b = out.find(x => x.id === a);
    else b = out.find(x => x.lessons.includes(a));
    if (!b) throw new Error("no batch for " + c.id);
    b.clips.push(clip);
  }
  for (const b of out) b.lessonTitles = b.lessons.map(l => titles[l]);
  const all = [...out, steps, journals];
  const n = all.reduce((s, b) => s + b.clips.length, 0);
  if (n !== clips.length) throw new Error("batches cover " + n + " of " + clips.length + " clips");
  return all;
}

// The first instructional class meeting (Nov 28, Mr. Bennett: review it first so the complete lesson sequence can be
// experienced). Taken from the schedule engine (learn-lib meetingsWithKeys, spring, the course's first block with planned
// days): its planned days' batches, the step descriptions used in every meeting, and that meeting's journal (j01).
export async function firstMeeting() {
  const { meetingsWithKeys } = await import("./learn-lib.mjs");
  const odd = meetingsWithKeys("spring", "odd").find(m => m.keys.length), even = meetingsWithKeys("spring", "even").find(m => m.keys.length);
  if (odd.keys.join() !== even.keys.join()) throw new Error("the two spring groups start differently");
  return { semester: "spring", dates: [even.date, odd.date].sort(), keys: odd.keys, batches: [...odd.keys, "steps"], journal: "j01" };
}
