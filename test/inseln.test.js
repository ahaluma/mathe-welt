import { Vector3 } from 'three';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BRUECKEN, INSELN, anLand, inselVon, mass, wachseHeim, wegNach, HEIMSTUFEN } from '../src/spiel/inseln.js';
import { STATIONEN } from '../src/spiel/stationen.js';

const namen = Object.keys(INSELN);

describe.each(Array.from({ length: HEIMSTUFEN }, (_, i) => i))('Inseln und Brücken, Heimatinsel Stufe %i', (stufe) => {
  beforeAll(() => wachseHeim(stufe));
  afterAll(() => wachseHeim(0));

  it('jede Brücke steht mit beiden Enden auf ihren Inseln', () => {
    for (const { inseln, enden } of BRUECKEN) enden.forEach((e, i) => expect(inselVon(e)).toBe(inseln[i]));
  });

  it('die Inseln berühren sich nicht', () => {
    for (const n of namen)
      for (let a = 0; a < 200; a++) {
        const { mitte, rx, rz } = INSELN[n];
        const p = mitte.clone().add(new Vector3(Math.cos(a / 31.8) * rx, 0, Math.sin(a / 31.8) * rz));
        for (const m of namen) if (m !== n) expect(mass(m, p), `${n} ${m}`).toBeGreaterThan(1.05);
      }
  });

  it('jeder Weg führt trocken über die Brücken', () => {
    const orte = [...namen.map((n) => INSELN[n].mitte), ...STATIONEN.map((s) => s.platz)];
    for (const von of orte)
      for (const nach of orte) {
        let p = von;
        for (const q of wegNach(von, nach)) {
          for (let t = 0; t <= 1; t += 0.05) {
            const r = p.clone().lerp(q, t);
            expect(anLand(r.clone()).distanceTo(r)).toBeLessThan(0.01);
          }
          p = q;
        }
        expect(p.distanceTo(nach)).toBe(0);
      }
  });

  it('wer ins Wasser zeigt, kommt ans Ufer; jeder Spielort hat genug Land', () => {
    const p = anLand(new Vector3(-14, 0, 11));
    expect(anLand(p.clone()).distanceTo(p)).toBeLessThan(0.01);
    for (const { platz, id } of STATIONEN)
      for (const [x, z] of [
        [-4.5, 1.1],
        [4.5, 1.1],
        [0, 3.6],
      ])
        // prettier-ignore
        expect(inselVon(platz.clone().add(new Vector3(x, 0, z))), id).toBe(inselVon(platz));
  });
});
