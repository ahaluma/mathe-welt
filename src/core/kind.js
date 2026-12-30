import { createLearner, dayNumber, recordTask, isClean } from './uebernommen/learner.js';
import { Vorwissen, applyKnown, correctPlaced } from './vorwissen.js';
import { offersFor } from './angebote.js';

/**
 * Ein Kind im Spiel: Die Welt fragt nach Angeboten und meldet, was gespielt wurde. Ob das Vorwissen
 * noch erkannt wird oder das Lernmodell schon führt, muss sie nicht wissen.
 */
export class Kind {
  constructor(skills, { seed = 1, saved = null } = {}) {
    this.skills = skills;
    this.learner = saved?.learner ?? createLearner(skills);
    this.vorwissen = saved && !saved.vorwissen ? null : new Vorwissen(skills, saved?.vorwissen ?? { seed });
  }

  toJSON() {
    return { learner: this.learner, vorwissen: this.vorwissen?.toJSON() ?? null };
  }

  offers({ now = new Date(), playable } = {}) {
    if (this.vorwissen) return this.vorwissen.offers(3, playable).map((o) => ({ role: 'entdecken', ...o }));
    return offersFor(this.learner, this.skills, { day: dayNumber(now), playable });
  }

  /** result: wie bei `recordTask`; `difficulty` ist die Stufe, `obstacle` der Spielort. */
  record(result, now = new Date()) {
    if (!this.vorwissen) {
      recordTask(this.learner, this.skills, result, now);
      correctPlaced(this.learner, result);
      return;
    }
    const kinds = this.learner.kinds;
    const kind = result.obstacle;
    this.vorwissen.observe({
      skill: result.skill,
      level: result.difficulty,
      clean: isClean(result),
      guess: result.guess ?? 0,
      isNew: kind != null && !kinds[kind],
    });
    if (kind != null) kinds[kind] = (kinds[kind] ?? 0) + 1;
    if (!this.vorwissen.done) return;
    applyKnown(this.learner, this.skills, this.vorwissen.known(), dayNumber(now));
    this.vorwissen = null;
  }
}
