// Outlines a word into SVG path data, one path per letter, so a logo ships
// without its font at runtime. Design choices (font, tracking, favicon) stay in the app.
import { readFile } from 'node:fs/promises';
import opentype from 'opentype.js';

export async function loadFont(file) {
  const buf = await readFile(file);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

export const round = (n) => Math.round(n * 10) / 10;

/** tracking is in em; size is units per em of the output; pad is viewBox padding. */
export function outlineWord(font, word, { tracking = 0, size = 1000, pad = 12 } = {}) {
  const scale = size / font.unitsPerEm;
  const baseline = font.ascender * scale;
  const glyphs = [...word].map((ch) => font.charToGlyph(ch));
  let x = 0;
  const letters = glyphs.map((g, i) => {
    const path = g.getPath(x, baseline, size);
    const letter = { char: word[i], d: path.toPathData(1), bbox: path.getBoundingBox() };
    const kern = i < glyphs.length - 1 ? font.getKerningValue(g, glyphs[i + 1]) * scale : 0;
    x += g.advanceWidth * scale + kern + tracking * size;
    return letter;
  });

  const minX = Math.min(...letters.map((l) => l.bbox.x1)) - pad;
  const maxX = Math.max(...letters.map((l) => l.bbox.x2)) + pad;
  const minY = Math.min(...letters.map((l) => l.bbox.y1)) - pad;
  const maxY = Math.max(...letters.map((l) => l.bbox.y2)) + pad;

  return {
    word,
    em: size,
    baseline: round(baseline),
    viewBox: [round(minX), round(minY), round(maxX - minX), round(maxY - minY)],
    letters: letters.map(({ char, d }) => ({ char, d })),
  };
}
