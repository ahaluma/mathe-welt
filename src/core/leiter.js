import { isClean } from './uebernommen/learner.js';
import { HELP } from './uebernommen/help.js';
import { nodesOf } from './vorwissen.js';

/**
 * Die Leiter: Jede Station beginnt leicht und wird schnell schwerer, bis zum ersten Mal etwas scheitert (docs/konzept.md, Abschnitt 5).
 *
 * - Jede Fähigkeit beginnt auf Stufe 1. Jede saubere Aufgabe bringt sofort die nächste Stufe.
 * - Ist eine Aufgabe einmal gescheitert, braucht diese Fähigkeit ab dann zwei saubere Aufgaben je Stufe.
 * - Nach zweimal Scheitern ohne saubere Aufgabe dazwischen geht es eine Stufe zurück.
 * - An einer Station kommt zuerst die leichteste Fähigkeit. Die nächste kommt, wenn die davor einmal
 *   sauber gelöst ist (oder nach drei Versuchen, damit kein Kind stecken bleibt).
 *
 * Gescheitert heißt: nicht gelöst, nur mit einem Schritt des Freundes gelöst oder mindestens zwei Fehler.
 * Ein einzelner Fehler lässt die Stufe, wie sie ist.
 *
 * Gespeichert je Fähigkeit: { stufe, sauber, mal, geschafft, muehe, gebremst, oben }
 *   sauber: saubere Aufgaben auf dieser Stufe; mal: alle Aufgaben; geschafft: je sauber gelöst;
 *   muehe: gescheitert seit der letzten sauberen; gebremst: schon einmal gescheitert; oben: höchste Stufe geschafft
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

  /** Ob das Kind hier gerade schnell steigt: noch nie gescheitert, und es gibt eine schwerere Stufe. */
  steigt(skill) {
    const s = this.stand[skill];
    return Boolean(s) && s.stufe > 1 && !s.gebremst && !s.oben;
  }

  /** Eine gespielte Aufgabe. */
  melde(result) {
    const { skill, difficulty } = result;
    const s = (this.stand[skill] ??= { stufe: 1, sauber: 0, mal: 0, geschafft: false, muehe: 0 });
    s.mal += 1;
    if (isClean(result)) {
      s.geschafft = true;
      s.muehe = 0;
      if (difficulty >= s.stufe && !result.eased) s.sauber += 1;
    } else if (!result.solved || (result.maxHelp ?? 0) >= HELP.TRY || (result.mistakes ?? 0) >= 2) {
      s.gebremst = true;
      s.muehe += 1;
      if (s.muehe >= LEITER.muehe) Object.assign(s, { stufe: Math.max(1, s.stufe - 1), sauber: 0, muehe: 0 });
    }
    if (s.sauber < (s.gebremst ? LEITER.sauber : 1)) return;
    if (s.stufe < this.skills[skill].maxLevel) Object.assign(s, { stufe: s.stufe + 1, sauber: 0 });
    else s.oben = true;
  }
}
