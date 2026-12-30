import { describe, expect, it } from 'vitest';
import { STATIONEN } from '../src/spiel/stationen.js';
import { DINGE } from '../src/spiel/insel.js';
import { VERDIENST, inDerTasche, verdient } from '../src/spiel/tasche.js';

const summe = (o) => Object.values(o).reduce((a, b) => a + b, 0);

describe('Tasche für die Hauptinsel', () => {
  it('jeder Spielplatz bringt etwas, und alles davon lässt sich aufstellen', () => {
    expect(Object.keys(VERDIENST).sort()).toEqual(STATIONEN.map((s) => s.waechst).sort());
    for (const k of Object.values(VERDIENST).flat()) expect(DINGE[k], k).toBeTruthy();
  });

  it('aus der Zeit vor den Sternen zählt jede gelöste Aufgabe genau ein Ding', () => {
    for (const platz of Object.keys(VERDIENST))
      for (let n = 1; n < 12; n++) {
        expect(summe(verdient({ [platz]: n }))).toBe(n);
      }
  });

  it('Geschenke und alte Dinge stecken in der Tasche, Kleidung und Aufgestelltes nicht', () => {
    expect(verdient({ count: 7 })).toEqual({ kueken: 7 });
    const stand = { bag: { slide: 1, crown: 1, tent: 1 }, alt: { kueken: 7 } };
    expect(inDerTasche(stand, [{ k: 'kueken' }, { k: 'kueken' }, { k: 'tent' }])).toEqual([
      ['slide', 1],
      ['kueken', 5],
    ]);
    expect(inDerTasche({ bag: { tent: 1 }, alt: {} }, [{ k: 'tent' }])).toEqual([]);
  });
});
