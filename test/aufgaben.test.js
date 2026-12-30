import { describe, it, expect } from 'vitest';
import skills from '../src/data/skills.json';
import { AUFGABEN, neueAufgabe, spielbar } from '../src/aufgaben/aufgaben.js';
import { Spielzug } from '../src/aufgaben/zug.js';
import { Kind } from '../src/core/kind.js';
import { createRng } from '../src/core/uebernommen/random.js';
import { isSkillOpen } from '../src/core/uebernommen/skills.js';

const every = (fn) => {
  for (const skill of Object.keys(AUFGABEN))
    for (let level = 1; level <= skills[skill].maxLevel; level++)
      for (const eased of [false, true])
        for (let seed = 0; seed < 40; seed++) fn(neueAufgabe({ skill, level, eased }, createRng(seed)));
};

function solve(zug) {
  for (let i = 0; i < 50 && !zug.done; i++) {
    const s = zug.next();
    if (s.ring) expect(zug.ring()).toBe('fertig');
    else expect(['liegt', 'passt', 'fertig'], zug.aufgabe.skill).toContain(zug.put(s.piece, s.target));
  }
  return zug;
}

describe('Aufgaben', () => {
  it('jede lässt sich ohne Fehler lösen, auf jeder Stufe', () => {
    every((a) => {
      const zug = solve(new Spielzug(a));
      expect(zug.done).toBe(true);
      expect(zug.result()).toMatchObject({ solved: true, mistakes: 0, maxHelp: 0 });
    });
  });

  it('bei jeder ist ein Fehler möglich, wird bemerkt, und danach geht es weiter', () => {
    every((a) => {
      const zug = new Spielzug(a);
      if (a.check === 'glocke') expect(zug.ring()).toBe('falsch');
      else {
        const wrong = a.pieces.flatMap((p) => a.targets.filter((t) => !a.fits(p, t)).map((t) => [p.id, t.id]));
        expect(wrong.length, a.skill).toBeGreaterThan(0);
        expect(zug.put(...wrong[0])).toBe('falsch');
      }
      solve(zug);
      expect(zug.result()).toMatchObject({ solved: true, mistakes: 1 });
    });
  });

  it('jede der 39 Fähigkeiten hat eine Aktivität', () => {
    expect(Object.keys(AUFGABEN).sort()).toEqual(Object.keys(skills).sort());
  });

  it('von jedem Durcheinander führt die Hilfe zur Lösung', () => {
    every((a) => {
      if (a.check !== 'glocke') return;
      const rng = createRng(7);
      const zug = new Spielzug(a);
      for (const p of a.pieces) if (rng.next() < 0.6) zug.put(p.id, rng.pick(a.targets).id);
      for (let i = 0; i < 60 && !zug.done; i++) {
        const s = zug.next();
        if (s.ring) zug.ring();
        else if (s.back != null) zug.takeBack(s.back);
        else zug.put(s.piece, s.target);
      }
      expect(zug.done, a.skill).toBe(true);
    });
  });

  it('jedes Teil, das übrig bleiben darf, passt nirgends', () => {
    every((a) => {
      if (a.check !== 'stueck' || a.needs) return;
      // Wäre ein Teil an zwei Plätzen richtig, könnte ein anderer Platz leer bleiben.
      const zug = solve(new Spielzug(a));
      expect(zug.placed.size, a.skill).toBe(zug.needed);
    });
  });

  it('zu viele Teile: die Hilfe nimmt eins zurück', () => {
    const zug = new Spielzug(neueAufgabe({ skill: 'count', level: 1 }, createRng(1)));
    for (const p of zug.aufgabe.pieces) zug.put(p.id, 0);
    expect(zug.next()).toHaveProperty('back');
  });
});

describe('Das ganze Spiel', () => {
  it('führt ein starkes Kind über Wochen, ohne dass die Angebote ausgehen', () => {
    const rng = createRng(4);
    const kind = new Kind(skills, { seed: 4, playable: spielbar });
    for (let i = 0; i < 700; i++) {
      const now = new Date(2026, 0, 5 + Math.floor(i / 8));
      const offers = kind.offers({ now });
      // Ganz am Anfang regt sich nur ein Ort, der leichteste. Nach der Erkennung sind es immer drei.
      expect(offers.length).toBeGreaterThanOrEqual(kind.vorwissen ? 1 : 3);
      for (const o of offers) {
        expect(spielbar(o.skill)).toBe(true);
        if (!kind.vorwissen) expect(isSkillOpen(skills, kind.learner, o.skill)).toBe(true);
      }
      const a = neueAufgabe(rng.pick(offers), rng);
      kind.record(solve(new Spielzug(a)).result(), now);
    }
    expect(kind.vorwissen).toBeNull();
    for (const id of Object.keys(AUFGABEN)) expect(kind.learner.skills[id].level).toBe(skills[id].maxLevel);
  });

  it('erkennt nur, was gespielt werden konnte', () => {
    const kind = new Kind(skills, { seed: 1, playable: spielbar });
    const rng = createRng(1);
    while (kind.vorwissen) kind.record(solve(new Spielzug(neueAufgabe(kind.offers()[0], rng))).result());
    for (const [id, st] of Object.entries(kind.learner.skills)) if (!spielbar(id)) expect(st.level).toBe(1);
  });
});
