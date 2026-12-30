import { Kind } from '../src/core/kind.js';
import { nodesOf } from '../src/core/vorwissen.js';
import { createRng } from '../src/core/uebernommen/random.js';

/**
 * Simulierte Kinder, die das Vorwissen-Modul prüfen. Ihr Wissen entsteht absichtlich anders, als
 * das Modul es annimmt: Es wächst Schritt für Schritt in eine zufällige Richtung des Baums, also oft
 * sehr ungleichmäßig. Sonst würde das Modul nur seine eigenen Annahmen bestätigen.
 */
export function childKnowing(skills, share, rng) {
  const nodes = nodesOf(skills);
  const known = new Set();
  const goal = Math.round(share * nodes.length);
  while (known.size < goal) {
    const next = nodes.map((_, i) => i).filter((i) => !known.has(i) && nodes[i].needs.every((n) => known.has(n)));
    known.add(rng.pick(next));
  }
  const levels = Object.fromEntries(Object.keys(skills).map((id) => [id, 0]));
  for (const i of known) levels[nodes[i].skill] = Math.max(levels[nodes[i].skill], nodes[i].level);
  return levels;
}

/** Ein Kind spielt, bis das Vorwissen erkannt ist. Es lernt dabei nichts dazu. */
export function playPlacement(skills, truth, seed, { now = new Date(2026, 0, 5) } = {}) {
  const rng = createRng(seed);
  const kind = new Kind(skills, { seed });
  const seen = { tasks: 0, clean: 0, inARow: 0, worst: 0 };
  while (kind.vorwissen) {
    const { skill, level } = rng.pick(kind.offers({ now }));
    const guess = 1 / 3;
    // Wie im Modell: 12 % Ausrutscher, und wer es nicht kann, rät.
    const clean = rng.next() < (truth[skill] >= level ? 0.88 : guess);
    seen.tasks++;
    seen.clean += clean;
    seen.inARow = clean ? 0 : seen.inARow + 1;
    seen.worst = Math.max(seen.worst, seen.inARow);
    kind.record({ skill, difficulty: level, solved: true, mistakes: clean ? 0 : 1, maxHelp: 0, guess }, now);
  }
  const ids = Object.keys(skills);
  const found = Object.fromEntries(
    ids.map((id) => {
      const st = kind.learner.skills[id];
      return [id, st.done ? skills[id].maxLevel : st.level - 1];
    }),
  );
  const off = ids.map((id) => found[id] - truth[id]);
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  return {
    ...seen,
    kind,
    found,
    error: mean(off.map(Math.abs)),
    before: mean(ids.map((id) => truth[id])), // Fehler, wenn jedes Kind bei null anfängt
    tooHigh: off.filter((d) => d >= 2).length / ids.length, // zwei Stufen oder mehr zu schwer
  };
}
