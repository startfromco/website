// Outlines the "startfrom" wordmark (Fraunces 500, OFL) and the favicon.
// Run with `pnpm wordmark`; commits src/data/wordmark.json and public/favicon.svg.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { loadFont, outlineWord, round as r } from '@startfrom/helpers/wordmark';

const require = createRequire(import.meta.url);
const font = await loadFont(require.resolve('@fontsource/fraunces/files/fraunces-latin-500-normal.woff'));

// -0.055em matches the reference wordmark's letter-spacing
const out = outlineWord(font, 'startfrom', { tracking: -0.055 });
await writeFile(new URL('../src/data/wordmark.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');

// Favicon: lowercase "s" on a rounded tile in the primary reflection color.
const sPath = font.charToGlyph('s').getPath(0, 0, 30);
const sb = sPath.getBoundingBox();
const tx = 20 - (sb.x1 + sb.x2) / 2;
const ty = 20 - (sb.y1 + sb.y2) / 2;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#1f7a72"/><path transform="translate(${r(tx)} ${r(ty)})" fill="#e9e7de" d="${sPath.toPathData(2)}"/></svg>\n`;
await writeFile(new URL('../public/favicon.svg', import.meta.url), favicon);

console.log(`wordmark: ${out.letters.length} letters, viewBox ${out.viewBox.join(' ')}`);
