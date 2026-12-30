import { isClean } from './uebernommen/learner.js';
import { HELP } from './uebernommen/help.js';
import { nodesOf } from './vorwissen.js';

/**
 * Die Leiter: Jede Station beginnt leicht und wird langsam schwerer (docs/konzept.md, Abschnitt 5).
 *
 * - Jede Fähigkeit beginnt auf Stufe 1 und steigt immer nur um eine Stufe.
 * - An einer Station kommt zuerst die leichteste Fähigkeit. Die nächste kommt, wenn die davor einmal
 *   sauber gelöst ist (oder nach drei Versuchen, damit kein Kind stecken bleibt).
 * - Nach zwei mühsamen Aufgaben hintereinander geht es eine Stufe zurück.
 *
 * Wie weit ein Kind steigen darf, sagt nicht die Leiter, sondern das erkannte Vorwissen (`kann` in `melde`).
 *
 * Gespeichert je Fähigkeit: { stufe, sauber, mal, geschafft, muehe }
 *   sauber: saubere Aufgaben auf dieser Stufe; mal: alle Aufgaben; geschafft: je sauber gelöst
 */
export const LEITER = { sauber: 2, muehe: 2, versuche: 3 };

export class Leiter {
  /** `station(skill)`: an welcher Station die Fähigkeit gespielt wird. */
  constructor(skills, saved = null, station = (id) => skills[id].place) {
    this.stand = saved ?? {};
    this.skills = skills;
    this.station = station;
    // Leichteste zuerst: Was weniger voraussetzt, ist leichter.
    this.reihe = nodesOf(skills)
      .filter((n) => n.level === 1)
      .sort((a, b) => a.depth - b.depth)
      .map((n) => n.skill);
  }

  toJSON() {
    return this.stand;
  }

  stufe(skill) {
    return this.stand[skill]?.stufe ?? 1;
  }

  /** Ob diese Fähigkeit an ihrer Station schon dran ist. `zaehlt`: welche Fähigkeiten davor überhaupt spielbar sind. */
  dran(skill, zaehlt = () => true) {
    if (this.stand[skill]) return true;
    const davor = this.reihe.slice(0, this.reihe.indexOf(skill));
    return davor.every((id) => {
      if (this.station(id) !== this.station(skill) || !zaehlt(id)) return true;
      const s = this.stand[id];
      return Boolean(s) && (s.geschafft || s.mal >= LEITER.versuche);
    });
  }

  /** Die leichteste dieser Fähigkeiten. */
  leichteste(ids) {
    return this.reihe.find((id) => ids.includes(id));
  }

  /** Eine gespielte Aufgabe. `kann`: bis zu welcher Stufe das Kind nach seinem Vorwissen höchstens spielen soll. */
  melde(result, kann) {
    const { skill, difficulty } = result;
    const s = (this.stand[skill] ??= { stufe: 1, sauber: 0, mal: 0, geschafft: false, muehe: 0 });
    s.mal += 1;
    if (isClean(result)) {
      s.geschafft = true;
      s.muehe = 0;
      if (difficulty >= s.stufe && !result.eased) s.sauber += 1;
    } else if (!result.solved || (result.maxHelp ?? 0) >= HELP.TRY || (result.mistakes ?? 0) >= 2) {
      s.muehe += 1;
      if (s.muehe >= LEITER.muehe) Object.assign(s, { stufe: Math.max(1, s.stufe - 1), sauber: 0, muehe: 0 });
    }
    if (s.sauber >= LEITER.sauber && s.stufe < Math.min(kann, this.skills[skill].maxLevel))
      Object.assign(s, { stufe: s.stufe + 1, sauber: 0 });
  }
}
