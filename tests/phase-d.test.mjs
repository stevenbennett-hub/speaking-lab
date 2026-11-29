// C12 Phase D (Nov 27, 2026): four flexible language-support levels: 1 Understanding Together, 2 Building Connections,
// 3 Growing Independence, 4 Independent Application. They set how much support appears first. They are never a measured
// English level: every support stays reachable at every level, nothing changes the level automatically, SkillScore and
// the Unit Review never read it, and academic expectations are the same. Docs: docs/c12/PHASE_D_LANGUAGE_SUPPORT.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { C } from "./tools/learn-lib.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const student = read("site/js/student.js");

test("Four levels with the approved names in English and Spanish; earlier stored values keep their meaning", () => {
  assert.match(student, /const SUPPORT_LEVELS = \["guided", "supported", "growing", "independent"\];/);
  for (const [en, es] of [["Understanding Together", "Comprendiendo juntos"], ["Building Connections", "Construyendo conexiones"], ["Growing Independence", "Creciendo en independencia"], ["Independent Application", "Aplicación independiente"]]) {
    assert.ok(student.includes(`"${en}"`) && student.includes(`"${es}"`), en);
  }
  assert.match(student, /path\(\) === "eld" \? "guided" : "supported"/, "defaults unchanged: ELD starts at 1, everyone else at 2");
  assert.match(student, /A learning preference, not a language level\./);
  assert.match(student, /Every level has the same goals and the same work\. Narration, translation, vocabulary, accommodations and every other support stay available at every level, and using them never lowers your SkillScore\./);
  assert.doesNotMatch(student, /WIDA|proficiency level \d|Entering|Emerging|Bridging/i);
});

test("Nothing changes the level automatically: only the student's own choice, or the ELD pathway's first default", () => {
  const writes = student.match(/put\(K\.level,[^)]*\)/g) || [];
  assert.equal(writes.length, 2, writes.join(" | "));
  assert.match(student, /if \(!get\(K\.level\)\) put\(K\.level, "guided"\)/, "ELD sets a default only when no level was chosen");
  assert.match(student, /e\.target\.matches\("\[data-sl2-suplv\]"\)\) \{[^}]*put\(K\.level, e\.target\.value\)/, "the student's own choice");
  for (const f of ["site/js/skillscore.js", "site/js/unitreview.js"]) assert.doesNotMatch(read(f), /supportLevel|speakup-support/, f + " never reads the support level");
});

test("Every support stays reachable at every level; the same objectives, cards and checks at every level", () => {
  const units = JSON.parse(read("site/data/units.json"));
  for (const l of ["u1-transactional-communication", "u1-ethical-communication"]) {
    const L = JSON.parse(read(`site/data/learn/${l}.json`));
    const views = {};
    for (const support of ["guided", "supported", "growing", "independent"]) {
      const o = { lang: "en", path: "hs", support, teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} };
      views[support] = L.cards.map((c, i) => C.view.guided(L, o, i)).join("");
      // Same cards, objectives and checks at every level.
      for (const c of L.cards.filter(c => !c.path || c.path === "hs")) assert.ok(views[support].includes(`data-lr-card="${c.id}"`), `${l} ${support} ${c.id}`);
      for (const v of L.vocabulary || []) assert.ok(views[support].includes(v.term.en), `${l} ${support}: term ${v.term.en}`);
    }
    // Level 1 adds side-by-side Spanish; the others keep it one switch away (the Spanish toggle is never disabled for them).
    assert.ok((views.guided.match(/sl2-alt/g) || []).length > 0);
  }
  assert.match(student, /data-sl2-support \$\{on \? "checked" : ""\} \$\{lv === "guided" \? "disabled" : ""\}/, "the Spanish switch is available at levels 2-4 (always on at level 1)");
  // Folded supports are <details> (always openable), never removed.
  assert.match(read("site/js/learn.js"), /o\.support === "independent" \|\| o\.support === "growing" \? '<details class="lr-mll">/);
  assert.match(student, /supportLevel\(\) === "independent" \? `<details class="sl2-fold"><summary>\$\{L\("Sentence starters \(optional\)"/);
});
