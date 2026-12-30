import { HELP, HelpLadder } from '../core/uebernommen/help.js';

/** Eine Aufgabe, während sie gespielt wird: was wo liegt, Fehler, Hilfe und am Ende das Ergebnis. */
export class Spielzug {
  constructor(aufgabe, { now = Date.now(), onHelp = () => {} } = {}) {
    this.aufgabe = aufgabe;
    this.placed = new Map(); // Teil -> Ziel
    this.mistakes = 0;
    this.maxHelp = HELP.NONE;
    this.start = now;
    this.done = false;
    this.help = new HelpLadder({
      onLevel: (level) => {
        // Einen anderen Weg gibt es hier nicht: Die Hilfe bleibt bei der Lösung stehen.
        this.help.level = Math.min(level, HELP.SOLVE);
        this.maxHelp = Math.max(this.maxHelp, this.help.level);
        onHelp(this.help.level);
      },
    });
  }

  lying(target) {
    return [...this.placed].filter(([, t]) => t === target).map(([p]) => p);
  }

  /** Legt ein Teil ab: 'liegt' (die Glocke entscheidet), 'passt', 'fertig', 'falsch' oder 'voll'. */
  put(pieceId, targetId) {
    const { check, pieces, targets, fits } = this.aufgabe;
    const target = targets.find((t) => t.id === targetId);
    if (this.done || this.lying(targetId).length >= target.room) return 'voll';
    this.help.activity();
    if (check === 'glocke') {
      this.placed.set(pieceId, targetId);
      return 'liegt';
    }
    if (
      !fits(
        pieces.find((p) => p.id === pieceId),
        target,
      )
    )
      return this.#wrong();
    this.placed.set(pieceId, targetId);
    this.done = this.placed.size >= this.needed;
    return this.done ? 'fertig' : 'passt';
  }

  takeBack(pieceId) {
    this.help.activity();
    return this.placed.delete(pieceId);
  }

  /** Das Kind läutet: 'fertig' oder 'falsch'. `off`: wie viele zu viel (+) oder zu wenig (-) waren. */
  ring() {
    this.off = this.placed.size - this.aufgabe.want;
    if (this.off === 0) {
      this.done = true;
      return 'fertig';
    }
    return this.#wrong();
  }

  #wrong() {
    this.mistakes++;
    this.help.mistake();
    return 'falsch';
  }

  /** Wie viele Teile am Ende liegen müssen. */
  get needed() {
    const { want, needs, targets } = this.aufgabe;
    return want ?? needs ?? targets.reduce((n, t) => n + t.room, 0);
  }

  /** Ein richtiger nächster Schritt: { piece, target }, { back: piece }, { ring: true }. */
  next() {
    const { check, pieces, targets, fits, want } = this.aufgabe;
    if (check === 'glocke') {
      if (this.placed.size === want) return { ring: true };
      if (this.placed.size > want) return { back: [...this.placed.keys()].at(-1) };
    }
    for (const p of pieces) {
      if (this.placed.has(p.id)) continue;
      const t = targets.find((x) => fits(p, x) && this.lying(x.id).length < x.room);
      if (t) return { piece: p.id, target: t.id };
    }
    return null;
  }

  result(now = Date.now()) {
    const { skill, level, eased, guess } = this.aufgabe;
    return {
      skill,
      taskType: skill,
      obstacle: skill,
      difficulty: level,
      eased,
      guess,
      solved: this.done,
      mistakes: this.mistakes,
      maxHelp: this.maxHelp,
      seconds: Math.round((now - this.start) / 1000),
    };
  }
}
