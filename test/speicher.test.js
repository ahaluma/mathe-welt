import { describe, expect, it } from 'vitest';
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
    expect(plaetze[0]).toEqual({ ...jetzt, nummer: 1, name: '' });
    expect(plaetze[1].gespielt).toEqual([]);
    expect(frueher).toEqual([{ nummer: 1 }]);
  });

  it('bleibt beim Speichern und Lesen gleich', () => {
    const s = ordne(null);
    s.plaetze[2].name = 'Mia';
    s.ton = false;
    expect(ordne(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});
