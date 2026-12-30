import { createLearner, dayNumber, recordTask, isClean, isEased, levelOf } from './uebernommen/learner.js';
import { Vorwissen, applyKnown, correctPlaced } from './vorwissen.js';
import { offersFor } from './angebote.js';
import { openSkills } from './uebernommen/skills.js';

/**
 * Ein Kind im Spiel: Die Welt fragt nach Angeboten und meldet, was gespielt wurde. Ob das Vorwissen
 * noch erkannt wird oder das Lernmodell schon führt, muss sie nicht wissen.
 */
export class Kind {
  constructor(skills, { seed = 1, saved = null, playable = () => true } = {}) {
    this.playable = playable;
    this.skills = skills;
    this.learner = saved?.learner ?? createLearner(skills);
    this.vorwissen = saved && !saved.vorwissen ? null : new Vorwissen(skills, saved?.vorwissen ?? { seed }, playable);
  }

  toJSON() {
    return { learner: this.learner, vorwissen: this.vorwissen?.toJSON() ?? null };
  }

  offers({ now = new Date() } = {}) {
    if (this.vorwissen) return this.vorwissen.offers(3).map((o) => ({ role: 'entdecken', ...o }));
    return offersFor(this.learner, this.skills, { day: dayNumber(now), playable: this.playable });
  }

  /** Welche Stufe gespielt wird, wenn das Kind von sich aus zu einem Ort geht, an dem sich gerade nichts regt. */
  taskFor(skill) {
    if (this.vorwissen) return { skill, level: this.vorwissen.levelFor(skill), eased: false };
    return { skill, level: levelOf(this.learner, skill), eased: isEased(this.learner, skill) };
  }

  /**
   * Was an einem Ort mit mehreren Fähigkeiten drankommt, wenn sich dort gerade nichts regt: eine, die schon
   * offen oder gelernt ist, und davon die, die am längsten nicht dran war. Ist noch keine offen, die erste.
   */
  taskAt(ids) {
    const kann = this.vorwissen
      ? ids.filter((id) => this.vorwissen.likely(id))
      : ids.filter((id) => this.learner.skills[id].attempts > 0 || openSkills(this.skills, this.learner).includes(id));
    const zuletzt = this.vorwissen ? this.vorwissen.seen.map((s) => s.skill) : this.learner.history.map((r) => r.skill);
    const wahl = kann.filter(this.playable).sort((a, b) => zuletzt.lastIndexOf(a) - zuletzt.lastIndexOf(b));
    return this.taskFor(wahl[0] ?? ids[0]);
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
