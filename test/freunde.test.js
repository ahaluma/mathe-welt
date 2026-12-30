import { describe, expect, it } from 'vitest';
import { DAHEIM, FREUNDE, eingezogen } from '../src/spiel/freunde.js';
import { KUNST } from '../src/spiel/kunst.js';
import { BRUECKEN, mass } from '../src/spiel/inseln.js';
import { STATIONEN } from '../src/spiel/stationen.js';

describe('Tierfreunde', () => {
  it('an jedem Spielort wartet ein anderes Tier, und für jedes gibt es ein Bild und einen Platz', () => {
    expect(Object.keys(FREUNDE).sort()).toEqual(STATIONEN.map((s) => s.waechst).sort());
    const tiere = Object.values(FREUNDE);
    expect(new Set(tiere).size).toBe(tiere.length);
    for (const t of tiere) for (const m of ['smile', 'joy']) expect(KUNST[`${t}-${m}`], t).toBeTruthy();
    expect(DAHEIM).toHaveLength(tiere.length);
  });

  it('auf der Hauptinsel stehen sie an Land und nicht im Weg', () => {
    for (const p of DAHEIM) {
      expect(mass('heim', p)).toBeLessThan(0.95);
      for (const b of BRUECKEN) for (const e of b.enden) expect(e.distanceTo(p)).toBeGreaterThan(1.2);
    }
  });

  it('wer schon einem Ort geholfen hat, findet das Tier auch in einem alten Spielstand daheim', () => {
    expect(eingezogen({})).toEqual([]);
    expect(eingezogen({ sort: 3, markt: 1, count: 0 })).toEqual(['bunny', 'turtle']);
  });

  it('jeder Ort hat ein Zeichen für die Blase am Rand', () => {
    for (const s of STATIONEN) expect(KUNST[s.zeichen], s.id).toBeTruthy();
  });
});
