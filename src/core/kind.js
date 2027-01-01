import { createLearner, dayNumber, recordTask, isClean, isEased, levelOf } from './uebernommen/learner.js';
import { VORWISSEN, Vorwissen, applyKnown, correctPlaced } from './vorwissen.js';
import { Leiter, scheitert } from './leiter.js';
import { offersFor } from './angebote.js';
import { focusSkills, openSkills } from './uebernommen/skills.js';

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

  /**
   * An welchen Plätzen der Welt es gerade etwas zu tun gibt: die Angebote und dazu, was sonst noch passt.
   * Was schon offen war (`behalte`), bleibt es, solange es passt. `ort(skill)`: wo die Fähigkeit gespielt wird;
   * jeder Platz zeigt nur eine Aufgabe. Nach zwei mühsamen Aufgaben bleibt es bei wenigen und bei Bekanntem.
   */
  plaetze({ now = new Date(), behalte = [], anzahl = 6, ort = (id) => id } = {}) {
    const out = [];
    const frei = (id) => !out.some((o) => ort(o.skill) === ort(id));
    for (const o of this.offers({ now })) if (frei(o.skill)) out.push(o);
    const muede = this.#muede();
    const hoechstens = muede ? 3 : anzahl;
    const dazu = (ids, bis = hoechstens) => {
      for (const id of ids) {
        if (out.length >= bis) return;
        if (id !== this.zuletzt && frei(id)) out.push({ role: 'offen', ...this.taskFor(id) });
      }
    };
    const passt = this.#passend().filter((id) => !muede || this.#gespielt(id));
    dazu(behalte.filter((id) => passt.includes(id)));
    dazu(passt);
    // Schon das erste Mal gibt es mehr als einen Platz: das Leichteste, was es gibt.
    if (this.vorwissen && !muede && out.length < 3)
      dazu(this.#nachLeichtigkeit().map((o) => o.skill), 4); // prettier-ignore
    return out;
  }

  #gespielt(id) {
    return this.vorwissen ? this.vorwissen.seen.some((s) => s.skill === id) : this.learner.skills[id].attempts > 0;
  }

  /** Die letzten beiden Aufgaben waren mühsam. */
  #muede() {
    if (this.vorwissen) return this.vorwissen.seen.length > 1 && this.vorwissen.seen.slice(-2).every((s) => !s.clean);
    const h = this.learner.history;
    return h.length > 1 && h.slice(-2).every(scheitert);
  }

  /** Alle Fähigkeiten, deren Aufgabe gerade passt, das Wichtigste zuerst. */
  #passend() {
    if (this.vorwissen)
      return this.#nachLeichtigkeit().filter((o) => o.chance >= VORWISSEN.usual).map((o) => o.skill); // prettier-ignore
    const offen = openSkills(this.skills, this.learner).filter((id) => this.playable(id) && this.#dran(id));
    const zuletzt = this.learner.history.map((r) => r.skill);
    const gelernt = Object.keys(this.learner.skills)
      .filter((id) => this.learner.skills[id].attempts && this.playable(id) && !offen.includes(id))
      .sort((a, b) => zuletzt.lastIndexOf(a) - zuletzt.lastIndexOf(b));
    return [...focusSkills(this.skills, this.learner, offen, offen.length), ...gelernt];
  }

  #nachLeichtigkeit() {
    return this.vorwissen.chancen(({ skill, level }) => this.#dran(skill) && level === this.leiter.stufe(skill));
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

  /** Die Aufgabe, die bei dieser Fähigkeit gerade passt. */
  taskFor(skill) {
    const level = this.leiter.stufe(skill);
    // Kleinere Zahlen gibt es nur auf der Stufe, auf der das Lernmodell sie für nötig hält.
    return {
      skill,
      level,
      eased: !this.vorwissen && level === levelOf(this.learner, skill) && isEased(this.learner, skill),
    };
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
