import { createRng } from './uebernommen/random.js';
import { isClean, REVIEW_DAYS } from './uebernommen/learner.js';
import { HELP } from './uebernommen/help.js';

/**
 * Erkennt das Vorwissen eines neuen Kindes, während es spielt (docs/konzept.md, Abschnitt 4).
 *
 * Ein Wissensstand sagt für jede Fähigkeit, bis zu welcher Stufe das Kind sie kann. Nicht jeder
 * Stand ist möglich: Was der Fähigkeitenbaum voraussetzt (`needs`), muss das Kind auch können. Das
 * Modul hält eine Menge möglicher Stände, und jede gespielte Aufgabe macht die passenden
 * wahrscheinlicher. So sagt eine gelöste schwere Aufgabe zugleich etwas über alle leichteren
 * darunter, und ein Dutzend Aufgaben genügt für 39 Fähigkeiten.
 *
 * Gewählt wird die Aufgabe, die am meisten klärt, aber nur unter denen, die das Kind
 * wahrscheinlich schafft. Das Kind merkt keinen Test, es spielt nur.
 *
 * Gespeichert wird nur `{ seed, seen }`; alles andere wird daraus wieder berechnet.
 */
export const VORWISSEN = {
  states: 1200, // so viele mögliche Wissensstände
  slip: 0.12, // Kann es das Kind, geht es trotzdem manchmal schief.
  slipNew: 0.35, // Beim ersten Mal an einem Spielort oft: Das Kind lernt erst, wie er geht.
  luck: 0.08, // Kann es das Kind nicht, klappt es trotzdem manchmal (mehr, wo man raten kann).
  min: 8, // frühestens nach so vielen Aufgaben fertig
  max: 24, // spätestens nach so vielen
  clear: 0.045, // fertig, wenn die mittlere Unsicherheit je Stufe darunter liegt
  sure: 0.8, // Als gekonnt gilt eine Stufe erst ab dieser Wahrscheinlichkeit.
  basics: 3, // Nach so vielen Aufgaben ist auch fertig, wenn das Kind keine Stufe eher kann als nicht.
  look: 24, // so viele Aufgaben werden genau verglichen, die unklarsten zuerst
  first: 0.85, // Die erste Aufgabe schafft fast jedes Kind.
  usual: 0.5, // Sonst ist jede Aufgabe mindestens eher schaffbar als nicht.
  afterTrouble: 0.8, // Nach einer missglückten Aufgabe kommt etwas Leichtes.
};

/** Alle Stufen aller Fähigkeiten, Voraussetzungen zuerst: [{ skill, level, needs: [index], depth }], depth von 0 bis 1. */
export function nodesOf(skills) {
  const nodes = [];
  const index = new Map();
  const add = (skill, level) => {
    const key = `${skill}:${level}`;
    if (index.has(key)) return index.get(key);
    // `needs: 2` heißt: Stufe 1 ist gezeigt, `needs: 3`: Stufen 1 und 2.
    const needs =
      level > 1 ? [add(skill, level - 1)] : Object.entries(skills[skill].needs ?? {}).map(([n, l]) => add(n, l - 1));
    const steps = needs.length ? 1 + Math.max(...needs.map((n) => nodes[n].steps)) : 0;
    nodes.push({ skill, level, needs, steps });
    index.set(key, nodes.length - 1);
    return nodes.length - 1;
  };
  for (const [id, def] of Object.entries(skills)) for (let l = 1; l <= def.maxLevel; l++) add(id, l);
  const deepest = Math.max(...nodes.map((n) => n.steps));
  return nodes.map(({ steps, ...n }) => ({ ...n, depth: steps / deepest }));
}

/** Eine Zufallszahl um 0, ungefähr normalverteilt mit Streuung 1. */
const around = (rng) => Array.from({ length: 6 }, () => rng.next()).reduce((a, b) => a + b - 0.5, 0) * Math.SQRT2;

export class Vorwissen {
  /**
   * `saved`: was `toJSON` gab, sonst `{ seed }` für ein neues Kind.
   * `playable(skill)`: ob es dafür schon einen Spielort gibt. Nur was gespielt werden kann, wird erkannt.
   */
  constructor(skills, { seed = 1, seen = [] } = {}, playable = () => true) {
    this.skills = skills;
    this.playable = playable;
    this.seed = seed;
    this.nodes = nodesOf(skills);
    this.seen = [];
    const rng = createRng(seed);
    this.states = Array.from({ length: VORWISSEN.states }, () => this.#possibleState(rng));
    this.weights = this.states.map(() => 1 / this.states.length);
    for (const s of seen) this.observe(s);
  }

  toJSON() {
    return { seed: this.seed, seen: this.seen };
  }

  /** Ein möglicher Wissensstand: wie weit das Kind ist, dazu Stärken je Bereich und je Fähigkeit. */
  #possibleState(rng) {
    const far = rng.range(-0.15, 1.15);
    const strands = {};
    const own = {};
    const known = [];
    for (const n of this.nodes) {
      const strand = this.skills[n.skill].strand;
      strands[strand] ??= around(rng) * 0.15;
      own[n.skill] ??= around(rng) * 0.12;
      known.push(far + strands[strand] + own[n.skill] >= n.depth && n.needs.every((i) => known[i]));
    }
    return known;
  }

  /** Wie wahrscheinlich das Kind jede Stufe kann, in der Reihenfolge von `nodes`. */
  chances() {
    const p = this.nodes.map(() => 0);
    this.states.forEach((s, k) => {
      for (let i = 0; i < p.length; i++) if (s[i]) p[i] += this.weights[k];
    });
    return p;
  }

  /**
   * Eine gespielte Aufgabe: { skill, level, clean, guess, isNew }.
   * `guess`: die Chance, sie durch Raten zu lösen; `isNew`: das Kind war zum ersten Mal an diesem Spielort.
   */
  observe({ skill, level, clean, guess = 0, isNew = false }) {
    const i = this.nodes.findIndex((n) => n.skill === skill && n.level === level);
    if (i < 0) return;
    this.seen.push({ skill, level, clean, guess, isNew });
    const can = 1 - (isNew ? VORWISSEN.slipNew : VORWISSEN.slip);
    const cannot = Math.max(VORWISSEN.luck, guess);
    let sum = 0;
    this.weights = this.states.map((s, k) => {
      const chance = s[i] ? can : cannot;
      const w = this.weights[k] * (clean ? chance : 1 - chance);
      sum += w;
      return w;
    });
    this.weights = this.weights.map((w) => w / sum);
  }

  /** Mittlere Unsicherheit je spielbarer Stufe: 0, wenn alles klar ist, höchstens 0,25. */
  doubt(p = this.chances()) {
    const mine = p.filter((_, i) => this.playable(this.nodes[i].skill));
    return mine.reduce((sum, x) => sum + x * (1 - x), 0) / mine.length;
  }

  get done() {
    const n = this.seen.length;
    if (n >= VORWISSEN.max) return true;
    if (n < VORWISSEN.basics) return false;
    const p = this.chances();
    const best = Math.max(...p.filter((_, i) => this.playable(this.nodes[i].skill)));
    return best < VORWISSEN.usual || (n >= VORWISSEN.min && this.doubt(p) < VORWISSEN.clear);
  }

  /**
   * Bis zu `n` Aufgaben, unter denen das Kind frei wählt: [{ skill, level, chance }], die nützlichste
   * zuerst, wenn möglich jede an einem anderen Ort der Welt. `erlaubt({ skill, level })`: was schon dran ist.
   */
  offers(n = 3, erlaubt = () => true) {
    const p = this.chances();
    const last = this.seen.at(-1);
    const atLeast = !last ? VORWISSEN.first : last.clean ? VORWISSEN.usual : VORWISSEN.afterTrouble;
    const all = this.nodes
      .map((node, i) => ({ node, i, chance: p[i] }))
      .filter(({ node }) => this.playable(node.skill) && node.skill !== last?.skill && erlaubt(node));
    let fit = all.filter(({ chance }) => chance >= atLeast);
    // Ist nichts leicht genug, dann das Leichteste, was es gibt.
    if (!fit.length) fit = all.sort((a, b) => b.chance - a.chance).slice(0, n);
    const unclear = (c) => c.chance * (1 - c.chance);
    const ranked = fit
      .sort((a, b) => unclear(b) - unclear(a) || a.i - b.i)
      .slice(0, VORWISSEN.look)
      .map((c) => ({ ...c, gain: this.#gain(c.i, p) - (this.#timesSeen(c.node.skill) ? 0.002 : 0) }))
      .sort((a, b) => b.gain - a.gain || a.i - b.i);
    const out = [];
    const take = (samePlace) => {
      for (const { node, chance } of ranked) {
        if (out.length === n) return;
        if (out.some((o) => o.skill === node.skill || (!samePlace && this.#placeOf(o) === this.#placeOf(node))))
          continue;
        out.push({ skill: node.skill, level: node.level, chance });
      }
    };
    take(false);
    take(true); // Gibt es noch zu wenige Orte, dann auch zweimal am selben.
    return out;
  }

  /** Alle erlaubten Aufgaben, die leichteste zuerst. */
  chancen(erlaubt = () => true) {
    const p = this.chances();
    return this.nodes
      .map(({ skill, level }, i) => ({ skill, level, chance: p[i] }))
      .filter((o) => this.playable(o.skill) && erlaubt(o))
      .sort((a, b) => b.chance - a.chance);
  }

  #placeOf({ skill }) {
    return this.skills[skill].place;
  }

  /** Die höchste Stufe einer Fähigkeit, die das Kind eher kann als nicht; mindestens 1. */
  levelFor(skill) {
    const p = this.chances();
    return this.nodes.reduce((l, n, i) => (n.skill === skill && p[i] >= VORWISSEN.usual ? Math.max(l, n.level) : l), 1);
  }

  /** Ob das Kind Stufe 1 dieser Fähigkeit vermutlich schafft. */
  likely(skill) {
    const p = this.chances();
    return this.nodes.some((n, i) => n.skill === skill && n.level === 1 && p[i] >= VORWISSEN.usual);
  }

  #timesSeen(skill) {
    return this.seen.filter((s) => s.skill === skill).length;
  }

  /** Wie viel Unsicherheit über alle Stufen die Aufgabe `i` im Mittel nimmt. */
  #gain(i, p) {
    const { slip, luck } = VORWISSEN;
    const right = p[i] * (1 - slip) + (1 - p[i]) * luck;
    const both = this.nodes.map(() => 0); // Wahrscheinlichkeit, i und j zu können
    this.states.forEach((s, k) => {
      if (s[i]) for (let j = 0; j < both.length; j++) if (s[j]) both[j] += this.weights[k];
    });
    let gain = 0;
    for (let j = 0; j < both.length; j++) {
      const a = (both[j] * (1 - slip) + (p[j] - both[j]) * luck) / right;
      const b = (both[j] * slip + (p[j] - both[j]) * (1 - luck)) / (1 - right);
      gain += p[j] * (1 - p[j]) - right * a * (1 - a) - (1 - right) * b * (1 - b);
    }
    return gain / both.length;
  }

  /** Wie viele Stufen jeder spielbaren Fähigkeit das Kind sicher genug kann: { count: 2, ... }. */
  known() {
    const p = this.chances();
    const out = Object.fromEntries(Object.keys(this.skills).map((id) => [id, 0]));
    this.nodes.forEach((n, i) => {
      if (this.playable(n.skill) && p[i] >= VORWISSEN.sure && out[n.skill] === n.level - 1) out[n.skill] = n.level;
    });
    return out;
  }
}

/**
 * Trägt das erkannte Vorwissen in das Lernmodell ein. Gekonnte Stufen kommen nach zwei Tagen als
 * leichte Aufgabe wieder und bestätigen sich dann. Bis dahin gilt die Einschätzung als vorläufig
 * (`placed`), und zwei missglückte Aufgaben nehmen eine Stufe zurück (`correctPlaced`).
 */
export function applyKnown(learner, skills, known, day) {
  for (const [id, levels] of Object.entries(known)) {
    const st = learner.skills[id];
    if (!st || !levels) continue;
    const max = skills[id].maxLevel;
    st.level = Math.min(levels + 1, max);
    st.done = levels >= max;
    st.review = { level: levels, step: 0, due: day + REVIEW_DAYS[0] };
    st.placed = { misses: 0, clean: 0 };
  }
  return learner;
}

/** So oft muss eine vorläufige Einschätzung daneben liegen, bis sie eine Stufe sinkt, oder stimmen, bis sie fest ist. */
export const PLACED = { misses: 2, clean: 2 };

/** Prüft eine vorläufige Einschätzung an einer gespielten Aufgabe. Nach `recordTask` aufrufen. */
export function correctPlaced(learner, result) {
  const st = learner.skills[result.skill];
  if (!st?.placed) return;
  const trouble = !result.solved || (result.maxHelp ?? 0) >= HELP.TRY || (result.mistakes ?? 0) >= 2;
  if (isClean(result)) {
    st.placed.clean += 1;
    if (st.placed.clean >= PLACED.clean) delete st.placed;
  } else if (trouble && ++st.placed.misses >= PLACED.misses) {
    const from = Math.min(result.difficulty, st.level);
    st.level = Math.max(1, from - 1);
    st.done = false;
    st.review = st.level > 1 ? { level: st.level - 1, step: 0, due: st.review?.due ?? 0 } : null;
    Object.assign(st, { recent: [], tries: [], fails: 0, struggles: 0, eased: false });
    st.placed = { misses: 0, clean: 0 };
    if (st.level === 1) delete st.placed;
  }
}
