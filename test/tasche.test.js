import { describe, expect, it } from 'vitest';
import { STATIONEN } from '../src/spiel/stationen.js';
import { DINGE } from '../src/spiel/insel.js';
import { VERDIENST, inDerTasche, verdienst, verdient } from '../src/spiel/tasche.js';

const summe = (o) => Object.values(o).reduce((a, b) => a + b, 0);

describe('Tasche für die Hauptinsel', () => {
  it('jeder Spielplatz bringt etwas, und alles davon lässt sich aufstellen', () => {
    expect(Object.keys(VERDIENST).sort()).toEqual(STATIONEN.map((s) => s.waechst).sort());
    for (const k of Object.values(VERDIENST).flat()) expect(DINGE[k], k).toBeTruthy();
  });

  it('jede gelöste Aufgabe bringt genau ein Ding, und zwar das angekündigte', () => {
    for (const platz of Object.keys(VERDIENST))
      for (let n = 1; n < 12; n++) {
        const vorher = verdient({ [platz]: n - 1 });
        const nachher = verdient({ [platz]: n });
        const k = verdienst(platz, n);
        expect(nachher[k]).toBe((vorher[k] ?? 0) + 1);
        expect(summe(nachher)).toBe(n);
      }
  });

  it('sieben gezählte Nester sind sieben Küken, und aufgestellte fehlen in der Tasche', () => {
    expect(verdient({ count: 7 })).toEqual({ kueken: 7 });
    expect(inDerTasche({ count: 7 }, [{ k: 'kueken' }, { k: 'kueken' }])).toEqual([['kueken', 5]]);
    expect(inDerTasche({ count: 1 }, [{ k: 'kueken' }])).toEqual([]);
  });
});
