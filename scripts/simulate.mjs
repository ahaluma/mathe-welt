/** Prüft die Erkennung des Vorwissens an simulierten Kindern: npm run simulate */
import skills from '../src/data/skills.json' with { type: 'json' };
import { createRng } from '../src/core/uebernommen/random.js';
import { childKnowing, playPlacement } from './kinder.js';

const N = 40;
console.log('| Kind kann | Aufgaben | Sauber gelöst | Fehler je Fähigkeit | Ohne Erkennung | 2+ Stufen zu hoch |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const share of [0, 0.1, 0.25, 0.5, 0.75, 1]) {
  const runs = Array.from({ length: N }, (_, i) =>
    playPlacement(skills, childKnowing(skills, share, createRng(1000 + i)), i + 1),
  );
  const avg = (f) => runs.reduce((s, r) => s + f(r), 0) / N;
  const pct = (x) => `${Math.round(100 * x)} %`;
  console.log(
    `| ${pct(share)} der Stufen | ${avg((r) => r.tasks).toFixed(1)} | ${pct(avg((r) => r.clean / r.tasks))} | ${avg((r) => r.error).toFixed(2)} | ${avg((r) => r.before).toFixed(2)} | ${pct(avg((r) => r.tooHigh))} |`,
  );
}
