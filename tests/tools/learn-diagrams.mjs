#!/usr/bin/env node
// Draws the three original C1.1 diagrams (L3.1) as English and Spanish SVG files. DRAFT artwork for review: the wording
// comes from the C1.1 lessons' card text and alt text (ChatGPT), and the layout follows the instructional specifications
// in the L3.1 brief. No legacy images are used.
//   node tests/tools/learn-diagrams.mjs            write the six files
//   node tests/tools/learn-diagrams.mjs --check    exit 1 if any file differs from what this script draws
// Design: a white panel with navy text, so the diagram reads the same in light mode, dark mode and print. Meaning is
// carried by words and shapes, never by color alone. Each file has <title> and <desc> in its own language.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const NAVY = "#1B1F3B", INK = "#3A3F5C", GOLD = "#B8860B", TEAL = "#0F766E", PLUM = "#6D3A8C", LINE = "#C9CCD9";
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Lines of centered (or anchored) text. */
function text(x, y, lines, { size = 24, weight = 400, fill = NAVY, anchor = "middle", gap = 1.25 } = {}) {
  return lines.map((t, i) => `<text x="${x}" y="${(y + i * size * gap).toFixed(1)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(t)}</text>`).join("");
}
function svg(w, h, lang, title, desc, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" lang="${lang}" aria-labelledby="t d" font-family="${FONT}">` +
    `<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>` +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="#FFFFFF" stroke="${LINE}" stroke-width="2"/>` + body + "</svg>\n";
}

/* ---------- 1. Three persuasive goals: parallel choices, not stages (u6-understanding-persuasion, card c04) ---------- */
const GOALS = {
  en: { title: "Three possible persuasive goals", sub: "Match the goal to the audience’s starting point.", or: "or",
    items: [["Reinforce", "a belief"], ["Change", "a belief"], ["Encourage", "action"]], foot: "These are possible goals, not required steps.",
    desc: "Three side-by-side choices with no arrows between them: reinforce a belief, change a belief, or encourage action. A speaker chooses the goal that fits where the audience starts. They are possible goals, not required steps." },
  es: { title: "Tres metas persuasivas posibles", sub: "Adapta la meta a la postura inicial del público.", or: "o",
    items: [["Reforzar", "una creencia"], ["Cambiar", "una creencia"], ["Motivar", "una acción"]], foot: "Son metas posibles, no pasos obligatorios.",
    desc: "Tres opciones lado a lado, sin flechas entre ellas: reforzar una creencia, cambiar una creencia o motivar una acción. El orador elige la meta que corresponde a la postura inicial del público. Son metas posibles, no pasos obligatorios." },
};
function goals(lang) {
  const G = GOALS[lang], W = 840, H = 440, cw = 220, gap = 60, x0 = (W - (3 * cw + 2 * gap)) / 2, y = 132, ch = 220;
  const colors = [TEAL, GOLD, PLUM];
  const icons = [
    // reinforce: a solid check inside a circle
    (cx, cy, c) => `<circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="${c}" stroke-width="6"/><path d="M${cx - 14} ${cy + 1} l10 10 l19 -21" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    // change: two curved arrows turning around
    (cx, cy, c) => `<path d="M${cx - 26} ${cy - 4} a26 26 0 0 1 46 -14" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M${cx + 26} ${cy - 26} v14 h-14" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${cx + 26} ${cy + 4} a26 26 0 0 1 -46 14" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M${cx - 26} ${cy + 26} v-14 h14" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    // act: an arrow leaving a box
    (cx, cy, c) => `<path d="M${cx - 6} ${cy - 26} h-22 v52 h52 v-22" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><path d="M${cx - 4} ${cy + 4} l30 -30 m-18 0 h18 v18" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  ];
  let b = text(W / 2, 58, [G.title], { size: 32, weight: 700 }) + text(W / 2, 96, [G.sub], { size: 22, fill: INK });
  G.items.forEach(([a, z], i) => {
    const x = x0 + i * (cw + gap), cx = x + cw / 2;
    b += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="16" fill="#FFFFFF" stroke="${colors[i]}" stroke-width="4"/>` +
      `<rect x="${x}" y="${y}" width="${cw}" height="14" rx="7" fill="${colors[i]}"/>` + icons[i](cx, y + 82, colors[i]) +
      text(cx, y + 162, [a], { size: 28, weight: 700 }) + text(cx, y + 194, [z], { size: 22, fill: INK });
    if (i < 2) b += text(x + cw + gap / 2, y + ch / 2 + 8, [G.or], { size: 24, weight: 600, fill: INK });
  });
  b += text(W / 2, 404, [G.foot], { size: 22, weight: 600, fill: INK });
  return svg(W, H, lang, G.title, G.desc, b);
}

/* ---------- 2. Ethos, pathos and logos working together (u6-ethos-pathos-logos, card c01) ---------- */
const APPEALS = {
  en: { title: "Three appeals that often work together", items: [["Credibility", "(ethos)"], ["Emotion", "(pathos)"], ["Reasoning", "(logos)"]],
    mid: ["One message", "can use more", "than one"], foot: ["A name doesn’t make an appeal effective or ethical."],
    desc: "Three overlapping circles labeled credibility (ethos), emotion (pathos) and reasoning (logos). Where they overlap, the diagram says one message can use more than one appeal. Having a name does not make an appeal effective or ethical." },
  es: { title: "Tres recursos que suelen combinarse", items: [["Credibilidad", "(ethos)"], ["Emoción", "(pathos)"], ["Razonamiento", "(logos)"]],
    mid: ["Un mensaje", "puede usar", "más de uno"], foot: ["Que un recurso persuasivo tenga un nombre", "no significa que sea eficaz o ético."],
    desc: "Tres círculos superpuestos con los rótulos credibilidad (ethos), emoción (pathos) y razonamiento (logos). Donde se superponen, el diagrama indica que un mensaje puede usar más de un recurso. Que un recurso persuasivo tenga un nombre no significa que sea eficaz o ético." },
};
function appeals(lang) {
  const A = APPEALS[lang], W = 840, H = 612 + 28 * A.foot.length, r = 165;
  const c = [[420, 240, TEAL, ""], [320, 410, GOLD, "10 7"], [520, 410, PLUM, "3 7"]];
  let b = text(W / 2, 54, [A.title], { size: 32, weight: 700 });
  c.forEach(([x, y, col, dash]) => { b += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity="0.12" stroke="${col}" stroke-width="5"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`; });
  const at = [[420, 150], [262, 462], [578, 462]];
  A.items.forEach(([a, z], i) => { b += text(at[i][0], at[i][1], [a], { size: 26, weight: 700 }) + text(at[i][0], at[i][1] + 32, [z], { size: 22, fill: INK }); });
  b += `<rect x="345" y="${330 - 26}" width="150" height="86" rx="12" fill="#FFFFFF" fill-opacity="0.92" stroke="${LINE}" stroke-width="2"/>` + text(420, 330, A.mid, { size: 19, weight: 600, gap: 1.2 });
  b += text(W / 2, 612, A.foot, { size: 21, weight: 600, fill: INK, gap: 1.3 });
  return svg(W, H, lang, A.title, A.desc, b);
}

/* ---------- 3. Evaluating a credible source: four steps in order (u2-credible-sources, card c04) ---------- */
const SOURCE = {
  en: { title: "Look beyond the page", steps: [[["Identify"], ["Who is the author", "or organization?"]], [["Investigate", "elsewhere"], ["Open another", "trusted source."]],
    [["Trace the", "evidence"], ["Find the original", "context."]], [["Match the", "claim"], ["Does it support", "your point?"]]], foot: "Read the actual source before you cite it.",
    desc: "Four numbered steps in order, joined by arrows: 1, identify the author or organization; 2, investigate elsewhere by opening another trusted source; 3, trace the evidence to its original context; 4, match the claim by checking that the source supports your point. Read the actual source before you cite it." },
  es: { title: "Busca más allá de la página", steps: [[["Identifica"], ["¿Quién es el autor", "o la organización?"]], [["Investiga en", "otras fuentes"], ["Abre otra", "fuente confiable."]],
    [["Rastrea la", "evidencia"], ["Busca el", "contexto original."]], [["Relaciona con", "la afirmación"], ["¿Apoya lo", "que afirmas?"]]], foot: "Lee la fuente real antes de citarla.",
    desc: "Cuatro pasos numerados en orden, unidos por flechas: 1, identifica al autor o la organización; 2, investiga en otras fuentes abriendo otra fuente confiable; 3, rastrea la evidencia hasta su contexto original; 4, relaciona con la afirmación comprobando que la fuente apoya lo que afirmas. Lee la fuente real antes de citarla." },
};
function source(lang) {
  const S = SOURCE[lang], W = 1000, H = 440, bw = 200, gap = 46, x0 = (W - (4 * bw + 3 * gap)) / 2, y = 100, bh = 260;
  let b = text(W / 2, 58, [S.title], { size: 32, weight: 700 });
  S.steps.forEach(([head, sub], i) => {
    const x = x0 + i * (bw + gap), cx = x + bw / 2;
    b += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="16" fill="#FFFFFF" stroke="${TEAL}" stroke-width="4"/>` +
      `<circle cx="${cx}" cy="${y + 46}" r="26" fill="${NAVY}"/>` + text(cx, y + 56, [String(i + 1)], { size: 28, weight: 700, fill: "#FFFFFF" }) +
      text(cx, y + 116, head, { size: 25, weight: 700, gap: 1.15 }) + text(cx, y + 194, sub, { size: 19, fill: INK, gap: 1.25 });
    if (i < 3) { const ax = x + bw + 8, ay = y + bh / 2; b += `<path d="M${ax} ${ay} h${gap - 20}" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/><path d="M${ax + gap - 28} ${ay - 10} l12 10 l-12 10" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; }
  });
  b += text(W / 2, 406, [S.foot], { size: 22, weight: 600, fill: INK });
  return svg(W, H, lang, S.title, S.desc, b);
}

export const DIAGRAMS = [
  ["site/media/learn/u6-understanding-persuasion/persuasive-goals", goals],
  ["site/media/learn/u6-ethos-pathos-logos/appeals-triangle", appeals],
  ["site/media/learn/u2-credible-sources/source-verification", source],
];

const check = process.argv.includes("--check");
let bad = 0;
for (const [base, draw] of DIAGRAMS) for (const lang of ["en", "es"]) {
  const file = join(ROOT, `${base}.${lang}.svg`), want = draw(lang);
  if (check) { if (!existsSync(file) || readFileSync(file, "utf8") !== want) { console.log("differs: " + file); bad++; } continue; }
  mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, want); console.log("wrote " + file.slice(ROOT.length + 1));
}
if (check) { console.log(bad ? bad + " file(s) differ" : "all diagrams match"); process.exit(bad ? 1 : 0); }
