/**
 * Servamus wordmark generator.
 *
 * Converts the typographic lockups into pure SVG outlines so the logo never
 * depends on a web font being available (favicons, email signatures, letterheads).
 *
 *   npm run brand
 *
 * Writes:
 *   src/components/brand/wordmark-paths.ts   (used by <Wordmark />)
 *   public/brand/*.svg                       (standalone brand assets)
 *
 * Construction (provisional identity — replace with approved artwork when available):
 *   Divider lockup (primary): SERVAMUS | LAW
 *   • SERVAMUS and LAW — Cormorant Garamond Medium, same size, tracked +340/1000
 *   • A hairline rule divides the two words; LAW is tinted slate blue
 *   Stacked lockup (secondary assets):
 *   • SERVAMUS — Cormorant Garamond Medium, tracked +160/1000
 *   • LAW      — Inter Medium, tracked +420/1000, centred between two hairline rules
 *   • Line gap — 0.36 × the serif cap height
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as opentypeNs from "opentype.js";

const opentype = opentypeNs.parse ? opentypeNs : opentypeNs.default;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fontFile = (pkg, file) => fs.readFileSync(path.join(root, "node_modules/@fontsource", pkg, "files", file));
const load = (buf) => opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

const serif = load(fontFile("cormorant-garamond", "cormorant-garamond-latin-500-normal.woff"));
const sans = load(fontFile("inter", "inter-latin-500-normal.woff"));

const r = (n) => Math.round(n * 100) / 100;

/** Lay out a string with uniform tracking; return path data + ink box. */
function setLine(font, text, size, tracking, baseline = 0) {
  let x = 0;
  const parts = [];
  let x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity;
  const scale = size / font.unitsPerEm;
  [...text].forEach((ch, i) => {
    const glyph = font.charToGlyph(ch);
    if (ch !== " ") {
      const bb = glyph.getPath(x, baseline, size).getBoundingBox();
      x1 = Math.min(x1, bb.x1); x2 = Math.max(x2, bb.x2);
      y1 = Math.min(y1, bb.y1); y2 = Math.max(y2, bb.y2);
      parts.push({ glyph, x, baseline, size });
    }
    x += glyph.advanceWidth * scale + (i < text.length - 1 ? tracking : 0);
  });
  return { parts, box: { x1, x2, y1, y2, w: x2 - x1, h: y2 - y1 } };
}

/** Re-draw each glyph at its final offset (glyph paths are cached by opentype.js, so never mutate them). */
function toD(parts, dx, dy) {
  const f = (n) => String(r(n));
  const ser = (c) =>
    c.type === "M" ? `M${f(c.x)} ${f(c.y)}`
    : c.type === "L" ? `L${f(c.x)} ${f(c.y)}`
    : c.type === "Q" ? `Q${f(c.x1)} ${f(c.y1)} ${f(c.x)} ${f(c.y)}`
    : c.type === "C" ? `C${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ${f(c.x)} ${f(c.y)}`
    : "Z";
  // Serialise commands ourselves: opentype.js' toPathData optimiser can emit NaN.
  return parts.map(({ glyph, x, baseline, size }) => glyph.getPath(x + dx, baseline + dy, size).commands.map(ser).join("")).join("");
}

// ── SERVAMUS ────────────────────────────────────────────────────────────────
const S_SIZE = 100;
const S_TRACK = 0.16 * S_SIZE;
const serv = setLine(serif, "SERVAMUS", S_SIZE, S_TRACK);
const capH = serv.box.h;

// ── LAW (stacked: centred between two hairline rules) ───────────────────────
const L_SIZE = 21;
const L_TRACK = 0.42 * L_SIZE;
const law = setLine(sans, "LAW", L_SIZE, L_TRACK);
const GAP = capH * 0.36;
const stackedW = serv.box.w;
const lawX = (stackedW - law.box.w) / 2;
const servD = toD(serv.parts, -serv.box.x1, -serv.box.y1);
const lawD = toD(law.parts, lawX - law.box.x1, capH + GAP - law.box.y1);
const stackedH = capH + GAP + law.box.h;
const RULE_T = 2.2;
const RULE_PAD = 18;
const ruleY = capH + GAP + law.box.h / 2 - RULE_T / 2;
const rules = [
  { x: 0, y: ruleY, w: lawX - RULE_PAD, h: RULE_T },
  { x: lawX + law.box.w + RULE_PAD, y: ruleY, w: stackedW - (lawX + law.box.w + RULE_PAD), h: RULE_T },
].map((q) => ({ x: r(q.x), y: r(q.y), w: r(q.w), h: r(q.h) }));

// ── Divider lockup: SERVAMUS | LAW ──────────────────────────────────────────
// Both words in the serif at one size and tracking; the hairline rule runs a
// little beyond the cap height, above and below.
const D_TRACK = 0.34 * S_SIZE;
const servI = setLine(serif, "SERVAMUS", S_SIZE, D_TRACK);
const lawI = setLine(serif, "LAW", S_SIZE, D_TRACK);
const RULE_GAP = capH * 0.95;
const RULE_W = 2;
const OVERHANG = capH * 0.16;
const inlineH = capH + OVERHANG * 2;
const inlineServD = toD(servI.parts, -servI.box.x1, OVERHANG - servI.box.y1);
const inlineRuleX = servI.box.w + RULE_GAP;
const lawIx = inlineRuleX + RULE_W + RULE_GAP;
const inlineLawD = toD(lawI.parts, lawIx - lawI.box.x1, OVERHANG - lawI.box.y1);
const inlineW = lawIx + lawI.box.w;

// ── Monogram: geometric S built from two tangent arcs ───────────────────────
// 64-unit grid. Upper bowl r=9.5 centred (32,22.5); lower bowl r=10.5 centred (32,42.5).
// The bowls meet on the vertical axis at y=32 — the classical smaller-upper-bowl proportion.
function arcPoint(cx, cy, rad, deg) {
  const a = (deg * Math.PI) / 180;
  return [r(cx + rad * Math.cos(a)), r(cy + rad * Math.sin(a))];
}
const [ax, ay] = arcPoint(32, 22.5, 9.5, -38);
const [bx, by] = arcPoint(32, 42.5, 10.5, 142);
const monoD = `M${ax} ${ay}A9.5 9.5 0 1 0 32 32A10.5 10.5 0 1 1 ${bx} ${by}`;

// ── Write TS module ─────────────────────────────────────────────────────────
const ts = `/* Generated by scripts/build-wordmark.mjs — do not edit by hand. */
export const STACKED = {
  width: ${r(stackedW)},
  height: ${r(stackedH)},
  servamus: "${servD}",
  law: "${lawD}",
  rules: ${JSON.stringify(rules)},
} as const;

export const DIVIDER = {
  width: ${r(inlineW)},
  height: ${r(inlineH)},
  servamus: "${inlineServD}",
  law: "${inlineLawD}",
  ruleX: ${r(inlineRuleX)},
  ruleW: ${RULE_W},
} as const;

export const SERVAMUS_ONLY = {
  width: ${r(serv.box.w)},
  height: ${r(capH)},
  d: "${servD}",
} as const;

export const MONOGRAM_D = "${monoD}";
`;
fs.writeFileSync(path.join(root, "src/components/brand/wordmark-paths.ts"), ts);

// ── Standalone SVG assets ───────────────────────────────────────────────────
const pad = 0;
const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${r(w + pad * 2)} ${r(h + pad * 2)}" role="img" aria-labelledby="t"><title id="t">${title}</title>${body}</svg>\n`;

const stackedBody = (fill) =>
  `<g fill="${fill}"><path d="${servD}"/><path d="${lawD}"/>${rules.map((q) => `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" opacity=".55"/>`).join("")}</g>`;
const inlineBody = (fill, accent, rule) =>
  `<path fill="${fill}" d="${inlineServD}"/><rect x="${r(inlineRuleX)}" y="0" width="${RULE_W}" height="${r(inlineH)}" fill="${rule}"/><path fill="${accent}" d="${inlineLawD}"/>`;
const monoBody = (stroke, frame) =>
  `${frame ? `<circle cx="32" cy="32" r="29.5" fill="none" stroke="${frame}" stroke-width="1"/>` : ""}<path d="${monoD}" fill="none" stroke="${stroke}" stroke-width="3.4"/>`;

const out = (name, content) => fs.writeFileSync(path.join(root, "public/brand", name), content);
out("servamus-wordmark-stacked.svg", svg(stackedW, stackedH, stackedBody("#202831"), "Servamus Law"));
out("servamus-wordmark-stacked-light.svg", svg(stackedW, stackedH, stackedBody("#FFFFFF"), "Servamus Law"));
out("servamus-wordmark-inline.svg", svg(inlineW, inlineH, inlineBody("#202831", "#405D74", "#879DAD"), "Servamus Law"));
out("servamus-wordmark-inline-light.svg", svg(inlineW, inlineH, inlineBody("#FFFFFF", "#C2CFD9", "#879DAD"), "Servamus Law"));
out("servamus-monogram.svg", svg(64, 64, monoBody("#202831", "#879DAD"), "Servamus monogram"));
out("servamus-monogram-light.svg", svg(64, 64, monoBody("#FFFFFF", "#879DAD"), "Servamus monogram"));

// Favicon: monogram reversed out of a slate square
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#202831"/><path d="${monoD}" fill="none" stroke="#FFFFFF" stroke-width="5.2" transform="translate(32 32) scale(1.18) translate(-32 -32.6)"/></svg>\n`;
fs.writeFileSync(path.join(root, "src/app/icon.svg"), favicon);
out("servamus-favicon.svg", favicon);

console.log("Wordmark generated:", { stackedW: r(stackedW), stackedH: r(stackedH), capH: r(capH), lawWidth: r(law.box.w) });
