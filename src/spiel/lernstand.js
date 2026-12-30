import skills from '../data/skills.json';
import { Kind } from '../core/kind.js';
import { spielbar } from '../aufgaben/aufgaben.js';
import { ortVon } from './stationen.js';

/** Verbindet den Spielstand der Inselwelt (src/welt/store.js) mit dem Lernmodell aus mathe-welt. */
const kinder = new WeakMap();

/** Das Kind eines Spielstands, wie es das Lernmodell kennt. */
export function kindVon(P) {
  if (!kinder.has(P)) {
    const saved = P.kind && JSON.parse(JSON.stringify(P.kind));
    kinder.set(P, new Kind(skills, { seed: P.seed, saved, playable: spielbar, station: (id) => ortVon[id] }));
  }
  return kinder.get(P);
}

/** Welche Stufe einer Fähigkeit jetzt gespielt wird. */
export function aufgabeFuer(P, skill) {
  const kind = kindVon(P);
  const { level, eased = false } = kind.offers().find((o) => o.skill === skill) ?? kind.taskFor(skill);
  return { skill, level, eased };
}

/** Eine gespielte Aufgabe: Das Lernmodell passt sich an, und sie steht im Protokoll für Erwachsene. */
export function melde(P, result) {
  const kind = kindVon(P);
  kind.record(result);
  P.kind = JSON.parse(JSON.stringify(kind));
  P.log = [...P.log, { ...result, at: Date.now() }].slice(-300);
  if (!result.solved) return;
  const s = P.skills[result.skill];
  s.solved++;
  if (!result.mistakes && !result.maxHelp) s.clean++;
}
