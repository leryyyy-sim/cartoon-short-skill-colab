// Puts the real word times (speech recognition) into vo/plan.js instead of the estimates.
// Run after every `oneshot vo audio`:  node scripts/words_to_plan.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const raw = JSON.parse(readFileSync('../Cheops_Pyramid/audio/words.json', 'utf8'));
const W = (Array.isArray(raw) ? raw : raw.words).map(w => ({ w: (w.w ?? w.word ?? w.text).trim(), a: w.s ?? w.start ?? w.a, b: w.e ?? w.end ?? w.b }));
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]/gu, '');
const plan = JSON.parse(readFileSync('vo/plan.json', 'utf8')); let j = 0, miss = 0;
for (const l of plan.lines) { let last = null; let first = true;
  l.words = l.words.filter(w => norm(w.w));
  for (const w of l.words) { let k = j; while (k < W.length && k < j + 4 && norm(W[k].w) !== norm(w.w)) k++;
    if (k < W.length && k < j + 4) { w.t = W[k].a; last = W[k]; j = k + 1; if (first) l.start = W[k].a; } else { miss++; console.log('no match', l.i, w.w, '| heard', W[j]?.w); }
    first = false; }
  if (last) l.end = last.b; }
plan.total = 48.7;
writeFileSync('vo/plan.json', JSON.stringify(plan, null, 1));
writeFileSync('vo/plan.js', 'window.VO = ' + JSON.stringify(plan) + ';\n');
for (const l of plan.lines) console.log(l.i, l.start, l.end, l.words.map(w => w.w + '@' + w.t).join(' '));
console.log('missed', miss);
