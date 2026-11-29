// Prints the Units and Planned days sections of CURRICULUM_MAP.md from units.json and pacing.json.
// Usage: node tests/tools/curriculum-map.cjs  (paste the output over those two sections)
const R = require("path").join(__dirname, "../../site/data/");
const u = require(R + "units.json"), p = require(R + "pacing.json");
const t = d => Array.isArray(d) ? (d[0] === d[1] || !d[1] ? d[0] : `${d[0]} (college: ${d[1]})`) : d;
const out = ["## Units", "", "| Unit | Title | Weeks | Textbook chapters | Labs | Summative assignment (HS / college) |", "| --- | --- | --- | --- | --- | --- |"];
for (const x of u.units) out.push(`| ${x.id} | ${x.title} | ${x.weeks[0]}–${x.weeks[x.weeks.length - 1]} | ${x.reads.join(", ")} | ${u.unitLabs[x.id].map(i => u.labNames[i][0]).join("; ")} | ${x.assign.hs.name} / ${x.assign.col ? x.assign.col.name : "—"} |`);
out.push("", "## Planned days (from `pacing.json`)", "");
for (const x of u.units) {
  out.push(`### Unit ${x.id}: ${x.title}`, "", "| Key | Planned day |", "| --- | --- |");
  for (const w of x.weeks) p.weeks[w].forEach((d, i) => out.push(`| w${String(w).padStart(2, "0")}d${i + 1} | ${String(t(d)).replace(/\|/g, "/")} |`));
  out.push("");
}
process.stdout.write(out.join("\n"));
