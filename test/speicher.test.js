import { describe, expect, it } from 'vitest';
import { boatsWaiting, houseWaiting, stars } from '../src/spiel/fuchsinseln/stars.js';
import { PLAETZE, ordne } from '../src/spiel/speicher.js';

describe('Spielstand', () => {
  it('beginnt mit drei leeren Füchsen, auch wenn nichts Lesbares da ist', () => {
    for (const s of [null, 5, {}, { plaetze: 'kaputt' }]) {
      const { plaetze, frueher, ton } = ordne(s);
      expect(plaetze.map((p) => p.nummer)).toEqual([1, 2, 3]);
      expect(plaetze).toHaveLength(PLAETZE);
      expect([frueher, ton]).toEqual([[], true]);
    }
  });

  it('ein Spielstand von vor den drei Füchsen gehört dem ersten, und nichts geht verloren', () => {
    const jetzt = { nummer: 4, seed: 7, kind: { a: 1 }, gewachsen: { sort: 3 }, insel: [{ k: 'pilz', x: 1, z: 2 }], gespielt: [{}], weg: [], seit: 9 }; // prettier-ignore
    const { plaetze, frueher } = ordne({ jetzt, frueher: [{ nummer: 1 }] });
    expect(plaetze[0]).toMatchObject({ ...jetzt, nummer: 1, name: '' });
    expect(plaetze[1].gespielt).toEqual([]);
    expect(frueher).toEqual([{ nummer: 1 }]);
  });

  it('wer schon vor den Sternen gespielt hat, behält alle Dinge und bekommt die Geschenke dazu', () => {
    const alt = { nummer: 2, gewachsen: { count: 40, sort: 13 }, insel: [], gespielt: [], weg: [], seit: 1 };
    const p = ordne({ plaetze: [null, alt] }).plaetze[1];
    expect(p.alt.kueken).toBe(40);
    expect(stars(p)).toBe(53);
    expect([p.bag.sunflower, p.bag.sandcastle]).toEqual([1, 1]); // die Andenken von Hase und Küken
    expect(p.gifts).toBe(10);
    expect([boatsWaiting(p), houseWaiting(p)]).toEqual([1, 0]);
    expect(p.look).toMatchObject({ scarf: 1, hat: null });
    // Beim nächsten Lesen kommt nichts noch einmal dazu.
    expect(ordne({ plaetze: [null, p] }).plaetze[1]).toEqual(p);
  });

  it('kaputte Zahlen bei Haus und Booten schaden nicht', () => {
    const p = ordne({ plaetze: [{ bag: {}, gewachsen: {}, boats: 'x', boat: 99, house: -3, look: null }] }).plaetze[0];
    expect([p.boats, p.boat, p.house, p.look.neck]).toEqual([1, 0, 0, 'scarf0']);
  });

  it('bleibt beim Speichern und Lesen gleich', () => {
    const s = ordne(null);
    s.plaetze[2].name = 'Mia';
    s.ton = false;
    expect(ordne(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});
