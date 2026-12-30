import { createLearner, dayNumber, recordTask, isClean, isEased, levelOf } from './uebernommen/learner.js';
import { Vorwissen, applyKnown, correctPlaced } from './vorwissen.js';
import { Leiter } from './leiter.js';
import { offersFor } from './angebote.js';
import { openSkills } from './uebernommen/skills.js';

/**
 * Ein Kind im Spiel: Die Welt fragt nach Angeboten und meldet, was gespielt wurde. Ob das Vorwissen
 * noch erkannt wird oder das Lernmodell schon führt, muss sie nicht wissen. Welche
 * Stufe gespielt wird, sagt die Leiter: Jede Station beginnt leicht.
 */
export class Kind {
  constructor(skills, { seed = 1, saved = null, playable = () => true, station } = {}) {
    this.playable = playable;
    this.skills = skills;
    this.learner = saved?.learner ?? createLearner(skills);
    this.vorwissen = saved && !saved.vorwissen ? null : new Vorwissen(skills, saved?.vorwissen ?? { seed }, playable);
    this.leiter = new Leiter(skills, saved?.leiter, station);
  }

  toJSON() {
    return { learner: this.learner, vorwissen: this.vorwissen?.toJSON() ?? null, leiter: this.leiter.toJSON() };
  }

  /**
   * Bis zu drei Angebote. Steigt das Kind an einer Fähigkeit gerade schnell, geht es dort gleich eine Stufe
   * höher weiter; daneben bleiben andere Stationen zur Wahl.
   */
  offers({ now = new Date() } = {}) {
    const sonst = this.#angebote(now);
    const skill = this.zuletzt;
    if (!skill || !this.playable(skill) || !this.leiter.steigt(skill)) return sonst;
    const hier = this.leiter.station(skill);
    const woanders = (o) => this.leiter.station(o.skill) !== hier;
    const andere = sonst.filter((o) => o.skill !== skill).sort((a, b) => woanders(b) - woanders(a));
    return [{ role: 'steigern', skill, level: this.leiter.stufe(skill), eased: false }, ...andere.slice(0, 2)];
  }

  /** Was zuletzt gespielt wurde. */
  get zuletzt() {
    return (this.vorwissen ? this.vorwissen.seen : this.learner.history).at(-1)?.skill;
  }

  #angebote(now) {
    if (this.vorwissen) {
      const erlaubt = ({ skill, level }) => this.#dran(skill) && level === this.leiter.stufe(skill);
      return this.vorwissen.offers(3, erlaubt).map((o) => ({ role: 'entdecken', ...o }));
    }
    const playable = (id) => this.playable(id) && this.#dran(id);
    return offersFor(this.learner, this.skills, { day: dayNumber(now), playable }).map((o) => {
      const { level, eased } = this.taskFor(o.skill);
      // Gekonntes kommt so leicht wieder, wie es gelernt wurde.
      return o.review ? { ...o, level: Math.min(o.level, level) } : { ...o, level, eased };
    });
  }

  /** Ob eine Fähigkeit an ihrer Station schon dran ist; was noch nicht offen ist, hält die anderen nicht auf. */
  #dran(id) {
    const offen = this.vorwissen ? null : openSkills(this.skills, this.learner);
    return this.leiter.dran(id, (x) => this.playable(x) && (!offen || offen.includes(x)));
  }

  /** Welche Stufe gespielt wird, wenn das Kind von sich aus zu einem Ort geht, an dem sich gerade nichts regt. */
  taskFor(skill) {
    const level = this.leiter.stufe(skill);
    // Kleinere Zahlen gibt es nur auf der Stufe, auf der das Lernmodell sie für nötig hält.
    return {
      skill,
      level,
      eased: !this.vorwissen && level === levelOf(this.learner, skill) && isEased(this.learner, skill),
    };
  }

  /**
   * Alles, was an irgendeinem Ort der Welt warten kann: [{ skill, kann, oben }]. `kann` heißt, das
   * Kind ist vermutlich so weit. Das andere kommt nur, wenn sonst überall dasselbe stünde. `oben`: Die höchste
   * Stufe ist schon geschafft.
   */
  moeglich() {
    const offen = this.vorwissen ? null : openSkills(this.skills, this.learner);
    const kann = (id) =>
      this.vorwissen ? this.vorwissen.likely(id) : this.learner.skills[id].attempts > 0 || offen.includes(id);
    return Object.keys(this.skills)
      .filter((id) => this.playable(id) && this.#dran(id))
      .map((skill) => ({ skill, kann: Boolean(kann(skill)), oben: Boolean(this.leiter.stand[skill]?.oben) }));
  }

  /**
   * Was an einem Ort mit mehreren Fähigkeiten drankommt, wenn sich dort gerade nichts regt: eine, die schon
   * offen oder gelernt ist, und davon die, die am längsten nicht dran war. Ist noch keine offen, die leichteste.
   * Steigt das Kind hier gerade schnell, geht es damit weiter.
   */
  taskAt(ids) {
    const kann = this.vorwissen
      ? ids.filter((id) => this.vorwissen.likely(id))
      : ids.filter((id) => this.learner.skills[id].attempts > 0 || openSkills(this.skills, this.learner).includes(id));
    const zuletzt = this.vorwissen ? this.vorwissen.seen.map((s) => s.skill) : this.learner.history.map((r) => r.skill);
    const steigt = ids.filter((id) => this.playable(id) && this.leiter.steigt(id));
    const wahl = steigt.length
      ? steigt
      : kann
          .filter((id) => this.playable(id) && this.#dran(id))
          .sort((a, b) => zuletzt.lastIndexOf(a) - zuletzt.lastIndexOf(b));
    return this.taskFor(wahl[0] ?? this.leiter.leichteste(ids));
  }

  /** result: wie bei `recordTask`; `difficulty` ist die Stufe, `obstacle` der Spielort. */
  record(result, now = new Date()) {
    if (!this.vorwissen) {
      recordTask(this.learner, this.skills, result, now);
      correctPlaced(this.learner, result);
      this.leiter.melde(result);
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
    this.leiter.melde(result);
    if (!this.vorwissen.done) return;
    applyKnown(this.learner, this.skills, this.vorwissen.known(), dayNumber(now));
    this.vorwissen = null;
  }
}
