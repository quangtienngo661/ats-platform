// Record the presentation videos of CHECKLIST.md on the stack that holds the demo data.
// Usage (repo root): stack up with a fresh volume, demo/seed-demo.mjs run, web on :3001, then
//   node docs/tasks/manual-testing-gd1-gd4/record/record.mjs all       # or: gd1 gd2 gd3 gd4
// The phases change the demo data (they create accounts, move applications), so record on a fresh seed.
// Videos land in record/videos/ (not committed).
import { openBrowser } from './lib.mjs';
import { recordGd1 } from './gd1.mjs';
import { recordGd2 } from './gd2.mjs';
import { recordGd3 } from './gd3.mjs';
import { recordGd4 } from './gd4.mjs';
import { recordRag } from './rag.mjs';

const phases = { gd1: recordGd1, gd2: recordGd2, gd3: recordGd3, gd4: recordGd4, rag: recordRag };
const wanted = process.argv.slice(2);
const keys = wanted.includes('all') ? Object.keys(phases) : wanted;
if (!keys.length || keys.some((k) => !phases[k])) throw new Error(`Usage: node record.mjs <all|${Object.keys(phases).join('|')}>...`);

const browser = await openBrowser();
try {
  for (const key of keys) {
    console.log(`\n== ${key} ==`);
    const saved = await phases[key](browser);
    console.log(`Saved: ${[saved].flat().join(', ')}`);
  }
} finally {
  await browser.close();
}
