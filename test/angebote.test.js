import { describe, it, expect } from 'vitest';
import skills from '../src/data/skills.json';
import { Kind } from '../src/core/kind.js';
import { createRng } from '../src/core/uebernommen/random.js';
import { isSkillOpen } from '../src/core/uebernommen/skills.js';
import { childKnowing, playPlacement } from '../scripts/kinder.js';

const DAY = 86400000;
const start = new Date(2026, 0, 5).getTime();
const ready = (share, seed) => playPlacement(skills, childKnowing(skills, share, createRng(seed)), seed).kind;
const clean = (o) => ({ skill: o.skill, difficulty: o.level, eased: o.eased, solved: true, mistakes: 0, maxHelp: 0 });
const hard = (o) => ({ ...clean(o), solved: false, mistakes: 2, maxHelp: 3 });

describe('Angebote der Welt', () => {
  it('drei verschiedene, offene Fähigkeiten auf erreichbaren Stufen, über Wochen', () => {
    for (const share of [0, 0.4, 0.8]) {
      const rng = createRng(7);
      const kind = ready(share, 3);
      for (let i = 0; i < 120; i++) {
        const now = new Date(start + Math.floor(i / 6) * DAY);
        const offers = kind.offers({ now });
        expect(offers.length).toBeGreaterThan(0);
        expect(new Set(offers.map((o) => o.skill)).size).toBe(offers.length);
        for (const o of offers) {
          expect(isSkillOpen(skills, kind.learner, o.skill)).toBe(true);
          expect(o.level).toBeLessThanOrEqual(kind.learner.skills[o.skill].level);
        }
        const o = rng.pick(offers);
        kind.record(rng.next() < 0.75 ? clean(o) : hard(o), now);
      }
    }
  });

  it('nach zwei mühsamen Aufgaben kommt nichts Neues', () => {
    const kind = ready(0.4, 3);
    const now = new Date(start);
    for (let i = 0; i < 2; i++) kind.record(hard(kind.offers({ now })[1]), now);
    const roles = kind.offers({ now }).map((o) => o.role);
    expect(roles).not.toContain('neu');
    expect(roles).toContain('leicht');
  });

  it('ein gespeichertes Kind geht gleich weiter, vor und nach der Erkennung', () => {
    const now = new Date(start);
    for (const kind of [new Kind(skills, { seed: 2 }), ready(0.5, 2)]) {
      const again = new Kind(skills, { saved: JSON.parse(JSON.stringify(kind)) });
      expect(again.offers({ now })).toEqual(kind.offers({ now }));
    }
  });
});
