// Private production accounting (Nov 28, 2026; Mr. Bennett): the ElevenLabs production ledger (authorizations, estimates,
// credits, flow/node/generation ids, account balances) and the full recording list with those fields live OUTSIDE the
// repository, in ../speaking-lab-private/production/ (or SL_PRIVATE_PRODUCTION). The public repository keeps only what the
// site and the review kit need (tests/production-privacy.test.mjs). Tests that check the accounting run only where the
// private records exist (Mr. Bennett's / Claude's working copy) and are skipped, with that reason, everywhere else.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname;
export const PRIVATE_PRODUCTION = process.env.SL_PRIVATE_PRODUCTION || join(ROOT, "..", "speaking-lab-private", "production");
const load = f => { const p = join(PRIVATE_PRODUCTION, f); return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null; };
export const ledger = () => load("production-ledger.json");
export const fullRecordings = () => load("u1-recordings-full.json");
export const NO_PRIVATE = "the private production records are not on this computer (kept outside the repository, Nov 28)";

// Every provider id and account figure in the private records: these must never appear in the public tree.
export function privateMarkers() {
  const L = ledger(), R = fullRecordings(); if (!L && !R) return null;
  const PUBLIC_VOICES = new Set();     // library voice ids are public (data/narration.json, the character registry)
  for (const f of ["site/data/narration.json", "docs/c12/characters/v0.3/character-registry.json"]) {
    const t = readFileSync(join(ROOT, f), "utf8"); for (const m of t.matchAll(/\b[A-Za-z0-9]{20}\b/g)) PUBLIC_VOICES.add(m[0]);
  }
  const ids = new Set(), figures = new Set();
  const walk = (x, path) => {
    if (Array.isArray(x)) return x.forEach(v => walk(v, path));
    if (x && typeof x === "object") return Object.entries(x).forEach(([k, v]) => walk(v, path + "." + k));
    if (typeof x === "string" && /^[A-Za-z0-9]{20}$/.test(x) && !PUBLIC_VOICES.has(x)) ids.add(x);
    if (typeof x === "number" && x >= 100000 && /balance|used|character_count|character_limit/i.test(path)) figures.add(x);
  };
  walk(L, ""); walk(R, "");
  return { ids: [...ids], figures: [...figures] };
}
