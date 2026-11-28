// Outlines the "startfrom" wordmark (Fraunces 500, OFL) into SVG path data,
// one path per letter, so the logo ships without the font at runtime.
// Run with `pnpm wordmark`; commits src/data/wordmark.json and public/favicon.svg.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';

const require = createRequire(import.meta.url);
const WORD = 'startfrom';
const TRACKING = -0.055; // em, matches the reference wordmark's letter-spacing
const SIZE = 1000; // draw at 1000 units per em

const fontFile = require.resolve('@fontsource/fraunces/files/fraunces-latin-500-normal.woff');
const buf = await readFile(fontFile);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const scale = SIZE / font.unitsPerEm;
const baseline = font.ascender * scale;

const glyphs = [...WORD].map((ch) => font.charToGlyph(ch));
let x = 0;
const letters = glyphs.map((g, i) => {
  const path = g.getPath(x, baseline, SIZE);
  const bb = path.getBoundingBox();
  const letter = { char: WORD[i], d: path.toPathData(1), bbox: bb };
  const kern = i < glyphs.length - 1 ? font.getKerningValue(g, glyphs[i + 1]) * scale : 0;
  x += g.advanceWidth * scale + kern + TRACKING * SIZE;
  return letter;f
});

const pad = 12;
const minX = Math.min(...letters.map((l) => l.bbox.x1)) - pad;
const maxX = Math.max(...letters.map((l) => l.bbox.x2)) + pad;
const minY = Math.min(...letters.map((l) => l.bbox.y1)) - pad;
const maxY = Math.max(...letters.map((l) => l.bbox.y2)) + pad;
const r = (n) => Math.round(n * 10) / 10;

const out = {
  word: WORD,
  em: SIZE,
  baseline: r(baseline),
  viewBox: [r(minX), r(minY), r(maxX - minX), r(maxY - minY)],
  letters: letters.map(({ char, d }) => ({ char, d })),
};
await writeFile(new URL('../src/data/wordmark.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');

// Favicon: lowercase "s" on a rounded tile in the primary reflection color.
const s = font.charToGlyph('s');
const sPath = s.getPath(0, 0, 30);
const sb = sPath.getBoundingBox();
const tx = 20 - (sb.x1 + sb.x2) / 2;
const ty = 20 - (sb.y1 + sb.y2) / 2;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#1f7a72"/><path transform="translate(${r(tx)} ${r(ty)})" fill="#e9e7de" d="${sPath.toPathData(2)}"/></svg>\n`;
await writeFile(new URL('../public/favicon.svg', import.meta.url), favicon);

console.log(`wordmark: ${letters.length} letters, viewBox ${out.viewBox.join(' ')}`);
