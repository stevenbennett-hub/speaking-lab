// Nov 28, 2026 (Mr. Bennett, visual design handoff): the design tokens in css/app.css meet WCAG AA contrast (4.5:1 for
// text, 3:1 for focus rings, control borders that carry meaning and the progress bar) in both themes. This checks the
// token values only; the rendered pages are checked in the browser (tests/browser/class_meeting.py) and by people
// (VoiceOver on a district MacBook). It does not by itself establish WCAG conformance.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
function block(sel) {
  const i = css.indexOf(sel + " {"); assert.ok(i >= 0, sel);
  const body = css.slice(i, css.indexOf("}", i));
  const out = {}; for (const m of body.matchAll(/--([a-z0-9-]+):\s*(#[0-9A-Fa-f]{6})/g)) out[m[1]] = m[2];
  return out;
}
const light = block(":root"), dark = Object.assign({}, light, block(':root[data-theme="dark"]'));
const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// [foreground token, background token, minimum]
const PAIRS = [
  ["app-ink", "app-bg", 4.5], ["app-ink", "app-surface", 4.5], ["app-text", "app-surface", 4.5], ["app-text", "app-bg", 4.5],
  ["app-muted", "app-surface", 4.5], ["app-muted", "app-bg", 4.5], ["app-muted", "app-surface-2", 4.5],
  ["app-teal", "app-surface", 4.5], ["app-teal", "app-bg", 4.5], ["app-teal", "app-teal-bg", 4.5], ["app-ink", "app-teal-bg", 4.5],
  ["app-on-teal", "app-teal", 4.5], ["app-chip-on-ink", "app-chip-on", 4.5], ["app-ink", "app-chip", 4.5],
  ["app-header-ink", "app-header", 4.5], ["app-header-muted", "app-header", 4.5],
  ["app-on-gold", "app-gold-bg", 4.5], ["app-gold", "app-surface", 4.5],
  ["app-teal", "app-track", 3] // the progress bar's filled part against its track
];
for (const [name, T] of [["light", light], ["dark", dark]]) {
  test(`design tokens: every text pairing meets WCAG AA in the ${name} theme`, () => {
    for (const [fg, bg, min] of PAIRS) {
      assert.ok(T[fg] && T[bg], `${name}: ${fg} and ${bg} are defined`);
      const r = ratio(T[fg], T[bg]);
      assert.ok(r >= min, `${name}: ${fg} ${T[fg]} on ${bg} ${T[bg]} is ${r.toFixed(2)}:1 (needs ${min}:1)`);
    }
  });
}
test("design tokens: the handoff palette (light default)", () => {
  assert.equal(light["app-bg"], "#F0F2F7"); assert.equal(light["app-surface"], "#FFFFFF"); assert.equal(light["app-ink"], "#172238");
  assert.equal(light["app-teal"], "#14666C"); assert.equal(light["app-teal-bg"], "#E7F2F1"); assert.equal(light["app-line"], "#D6DEEB");
  assert.equal(dark["app-bg"], "#141B2E"); assert.equal(dark["app-surface"], "#202940"); assert.equal(dark["app-ink"], "#EEF1F6");
  assert.equal(dark["app-teal"], "#8DD7BC"); assert.equal(dark["app-teal-bg"], "#263D43");
});
test("design tokens: gold is reserved for achievements and the read-along highlight", () => {
  // Every rule that uses a gold value must be one of the reserved places (achievements, celebrations, the word highlight,
  // review/awaiting chips that were gold before and the certificate reminder).
  const RESERVED = /(sk-|slc|cert-remind|is-word|lr-chip\.is-review|cv-st-awaiting-package|app-film|--sl-gold|--app-gold)/;
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "").split("}").map(r => r.trim()).filter(r => /#E9BB70|#e9bb70|var\(--app-gold(-bg)?\)|var\(--sl-gold\)|var\(--glow\)/.test(r));
  for (const r of rules) {
    const sel = r.split("{")[0];
    assert.ok(RESERVED.test(sel) || /^:root/.test(sel.trim()) || /--glow/.test(r) && /slc/.test(sel), "gold outside the reserved places: " + sel.trim().slice(0, 120));
  }
});
