// Welche Aufgabe kommt wo? Aufgaben gehören nicht fest zu einem Ort, sondern wandern zum Kind.
// Jeder Ort (Hindernis, Tierfreund, Beet, Teil einer Station) fragt hier nach der Fähigkeit, die nach dem Lernstand als Nächstes dran ist.
// So übt ein Kind alles, auch wenn es immer auf seiner Lieblingsinsel bleibt.
import { AUFGABEN } from '../aufgaben/aufgaben.js';
import { kindVon } from '../spiel/lernstand.js';

export const KINDS = Object.keys(AUFGABEN);
/** So viele zuletzt gelöste Aufgaben merkt sich das Spiel. */
export const TRAIL = 40;
/** Was zu den Orten der großen Fuchsinseln passt. Es hat dort einen kleinen Vorsprung, damit jeder Ort seinen Charakter behält. */
export const PASST = {
  bridge: ['length', 'complete', 'five-friends', 'ten-friends', 'five-frame'],
  steps: ['number-sequence', 'count-back', 'one-more', 'ordinal'],
  gate: ['weight', 'compare-sets', 'difference', 'capacity'],
  lift: ['order-size', 'one-more', 'difference', 'capacity'],
  magic: ['double', 'take-away', 'split', 'one-more'],
  wings: ['symmetry', 'pattern-copy', 'position'],
  drum: ['subitize', 'count', 'estimate', 'clock'],
  stairs: ['order-size', 'length', 'number-sequence'],
  pattern: ['pattern', 'pattern-error', 'pattern-copy', 'pattern-transfer'],
  shapes: ['shapes', 'solids', 'position', 'sort'],
  garden: ['count', 'numeral-set', 'pattern', 'match-sets'],
  animals: ['share', 'one-to-one', 'conserve', 'count'],
};
const solved = P => Object.values(P.skills).reduce((a, s) => a + s.solved, 0);

/** Wie dringend jede mögliche Fähigkeit für dieses Kind ist: Was das Lernmodell anbietet, was es schon kann und was lange nicht dran war, zählt mehr. Was auf jeder Stufe geschafft ist, kommt seltener. */
export function needs(P) {
  const kind = kindVon(P), offers = Object.fromEntries(kind.offers().map(o => [o.skill, o.role === 'steigern' ? 4 : 1.5]));
  const at = k => { const i = P.trail.lastIndexOf(k); return i < 0 ? TRAIL : P.trail.length - 1 - i; };
  const all = kind.moeglich().map(({ skill, kann, oben }) => [skill, (kann ? 2 : 0) - (oben ? 2 : 0) + (offers[skill] || 0) + Math.min(at(skill), 20) / 20 * 3]);
  for (const k in offers) if (!all.some(a => a[0] === k)) all.push([k, 2 + offers[k]]);
  return Object.fromEntries(all);
}
/**
 * Fähigkeit an einem Ort. Sie bleibt dort, bis das Kind sie löst oder den Ort verlässt, damit das Bild in der Sprechblase nicht wechselt.
 * o: id, place = Ort in der Navigation, by = was dort in den großen Fuchsinseln zu Hause ist
 */
export function kindAt(P, o, r = Math.random) {
  const old = P.jobs[o.id]; if (old) return old.k;
  const need = needs(P), all = Object.entries(P.jobs).filter(([id]) => id !== o.id).map(([, j]) => j), fits = PASST[o.by] || [];
  // Zweimal dasselbe Zeichen nebeneinander ist selten, und auch auf anderen Inseln wartet lieber etwas anderes.
  const score = k => need[k] + (fits.includes(k) ? .8 : 0) - all.reduce((a, j) => a + (j.k !== k ? 0 : j.at === o.place ? 4 : .5), 0) + r() * .6;
  const k = Object.keys(need).map(k => [score(k), k]).sort((a, b) => b[0] - a[0])[0][1];
  P.jobs[o.id] = { k, at: o.place, n: solved(P) }; return k;
}
/** Nach einer gelösten Aufgabe: Der Ort ist frei und bekommt beim nächsten Mal eine neue. */
export function doneAt(P, id) { delete P.jobs[id]; }
/** Merkt sich die zuletzt gelösten Aufgaben. */
export function trail(P, kind) { P.trail = [...P.trail, kind].slice(-TRAIL); }
/** Kommt das Kind an einen anderen Ort, wird für den alten Ort und für länger nicht besuchte neu ausgewählt. */
export function moved(P, place) {
  if (!place || place === P.at) return; const n = solved(P);
  for (const [id, j] of Object.entries(P.jobs)) if (j.at === P.at || j.n < n && j.at !== place || j.n < n - 6) delete P.jobs[id]; P.at = place;
}
/** Prüft gespeicherte Angaben. */
export function cleanNext(f) {
  const ok = k => KINDS.includes(k), obj = o => Object.entries(o && typeof o === 'object' ? o : {});
  f.jobs = Object.fromEntries(obj(f.jobs).filter(([, j]) => j && ok(j.k) && typeof j.at === 'string' && Number.isFinite(j.n)));
  f.made = Object.fromEntries(obj(f.made).filter(([, k]) => ok(k))); f.trail = f.trail.filter(ok).slice(-TRAIL); if (typeof f.at !== 'string') f.at = null;
  f.asked = Object.fromEntries(obj(f.asked).filter(([, n]) => Number.isInteger(n) && n >= 0));
}
