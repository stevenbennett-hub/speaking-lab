// Terminology report (L6.1): lists Spanish wording in concept lessons and objective checks that differs from the shared
// terminology (docs/learn/terminology.json), for review by Mr. Bennett and correction by the author. It REPORTS only: it
// never edits text, because the right word depends on context and grammar (no search-and-replace).
//   node tests/tools/learn-terms.mjs [files…]      default: every lesson in site/data/learn/ and objective-checks.json
//   node tests/tools/learn-terms.mjs --json          the same findings as JSON
import { readFileSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "../../..");
const GUIDE = JSON.parse(readFileSync(join(ROOT, "docs/learn/terminology.json"), "utf8"));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Spanish strings with a readable location: [path, text]. Card ids name the place (cards[c03]/body). */
function spanish(o, path = "", out = []) {
  if (Array.isArray(o)) o.forEach((v, i) => spanish(v, path + (v && typeof v === "object" && !Array.isArray(v) && v.id ? `[${v.id}]` : `[${i}]`), out));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
    if (k === "es" && (typeof v === "string" || Array.isArray(v))) out.push([path, Array.isArray(v) ? v.join(" ") : v]);
    else spanish(v, path + "/" + k, out);
  }
  return out;
}
export function findings(file) {
  const data = JSON.parse(readFileSync(file, "utf8")), out = [];
  for (const [where, text] of spanish(data)) for (const t of GUIDE.terms) for (const f of t.flag) {
    const re = new RegExp(`(^|[^\\p{L}])(${esc(f)})(?![\\p{L}])`, "giu");
    let m; while ((m = re.exec(text))) {
      // "compañero de clase" is the preferred classmate term, not a variant.
      if (t.id === "classmate" && /^\s+de\s+clase/i.test(text.slice(m.index + m[0].length))) continue;
      out.push({ file: basename(file), where, term: t.id, found: m[2], preferred: t.es, context: text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).trim() });
    }
  }
  return out;
}
export function defaultFiles() {
  const dir = join(ROOT, "site/data/learn");
  return readdirSync(dir).filter(f => /^u\d-.*\.json$/.test(f)).sort().map(f => join(dir, f)).concat([join(dir, "objective-checks.json")]);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), files = args.filter(a => !a.startsWith("--"));
  const all = (files.length ? files : defaultFiles()).flatMap(findings);
  if (args.includes("--json")) { console.log(JSON.stringify(all, null, 2)); process.exit(0); }
  console.log(`Terminology report (docs/learn/terminology.json): ${all.length} place(s) to review. Nothing is changed.`);
  let last = "";
  for (const x of all) {
    if (x.file !== last) { console.log("\n" + x.file); last = x.file; }
    console.log(`  ${x.where}: "${x.found}" (preferred: ${x.preferred}) … ${x.context} …`);
  }
}
