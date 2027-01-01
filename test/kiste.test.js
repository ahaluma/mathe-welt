import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/uebernommen/random.js';
import { STATIONEN } from '../src/spiel/stationen.js';
import { HEIMSTUFEN } from '../src/spiel/inseln.js';
import { DINGE } from '../src/spiel/insel.js';
import { DINGE_VON, GUETE, belohne, heimStufe, inDerKiste, uebernimm } from '../src/spiel/kiste.js';

const ALLE = Object.values(DINGE_VON).flat();
const summe = (o) => Object.values(o).reduce((a, b) => a + b, 0);

describe('Sterne, Geschenke und Kiste', () => {
  it('jeder Spielplatz hat eigene Dinge, jedes nur einmal, und alle lassen sich aufstellen', () => {
    expect(Object.keys(DINGE_VON).sort()).toEqual([...new Set(STATIONEN.map((s) => s.gruppe))].sort());
    expect(new Set(ALLE).size).toBe(ALLE.length);
    expect([...ALLE].sort()).toEqual(Object.keys(DINGE).sort());
  });

  it('jede Aufgabe ein Stern, jeder fünfte ein Geschenk, bis alle Dinge prächtig sind', () => {
    const stand = { sterne: 0, kiste: {} };
    const rng = createRng(3);
    const mal = ALLE.length * GUETE * 5;
    for (let n = 1; n <= mal + 20; n++) {
      const vorher = summe(stand.kiste);
      const g = belohne(stand, 'count', rng);
      expect(stand.sterne).toBe(n);
      expect(Boolean(g)).toBe(n % 5 === 0 && n <= mal);
      expect(summe(stand.kiste)).toBe(vorher + (g ? 1 : 0));
      if (g) expect(g.q).toBe(g.vorher + 1);
      if (n === 5) expect(g.k).toBe('kueken'); // passt zum Ort
      if (n === 25) expect(Object.keys(stand.kiste)).toHaveLength(5);
    }
    expect(stand.kiste).toEqual(Object.fromEntries(ALLE.map((k) => [k, GUETE])));
  });

  it('die Heimatinsel wächst mit den Sternen bis zur letzten Stufe', () => {
    expect([0, 9, 10, 25, 50, 99, 100, 999].map(heimStufe)).toEqual([0, 0, 1, 2, 3, 3, 4, 4]);
    expect(heimStufe(Infinity)).toBe(HEIMSTUFEN - 1);
  });

  it('was aufgestellt ist, liegt nicht mehr in der Kiste', () => {
    expect(inDerKiste({ kueken: 2, baum: 1 }, [{ k: 'kueken' }])).toEqual([['baum', 1]]);
    expect(inDerKiste({ kueken: 2 }, [])).toEqual([['kueken', 2]]);
  });

  it('alte Spielstände: jede Aufgabe ein Stern, jedes Ding einmal, Doppeltes wird neu oder schöner', () => {
    const alt = () => ({
      seed: 7,
      gewachsen: { count: 7, 'number-sequence': 3 },
      insel: [
        { k: 'kueken', x: 1, z: 1 },
        { k: 'kueken', x: 2, z: 1 },
        { k: 'wagen', x: 3, z: 1 },
      ],
    });
    const s = uebernimm(alt());
    expect(s.sterne).toBe(10);
    expect(summe(s.kiste)).toBe(10);
    expect(s.kiste).toMatchObject({ kueken: expect.any(Number), lok: expect.any(Number), wagen: expect.any(Number) });
    expect(s.insel).toEqual([
      { k: 'kueken', x: 1, z: 1 },
      { k: 'wagen', x: 3, z: 1 },
    ]);
    expect(s.heim).toBe(heimStufe(10));
    // Ein zweites Laden ändert nichts mehr, und sehr viele Aufgaben gehen auch.
    expect(uebernimm(structuredClone(s))).toEqual(s);
    expect(summe(uebernimm({ gewachsen: { sort: 5000 } }).kiste)).toBe(ALLE.length * GUETE);
    expect(uebernimm({}).kiste).toEqual({});
  });
});
