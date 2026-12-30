import { describe, expect, it } from 'vitest';
import skills from '../src/data/skills.json';
import { Kind } from '../src/core/kind.js';
import { STATIONEN, ortVon } from '../src/spiel/stationen.js';

describe('Spielorte', () => {
  it('jede Fähigkeit wird an genau einem Ort gespielt', () => {
    const alle = STATIONEN.flatMap((s) => Object.keys(s.spiele));
    expect([...alle].sort()).toEqual(Object.keys(skills).sort());
    expect(Object.keys(ortVon)).toHaveLength(alle.length);
  });

  it('an einem Spielplatz gehört alles zum selben Ort', () => {
    for (const s of STATIONEN) expect(new Set(Object.keys(s.spiele).map((id) => skills[id].place)).size, s.id).toBe(1);
  });

  it('wer von sich aus hingeht, bekommt etwas Leichtes und nicht zweimal dasselbe', () => {
    const kind = new Kind(skills, { seed: 1 });
    const markt = Object.keys(STATIONEN.find((s) => s.id === 'markt').spiele);
    expect(kind.taskAt(markt)).toMatchObject({ skill: 'numeral-set', level: 1 });
    kind.vorwissen = null;
    const wiese = ['sort', 'compare-sets'];
    const erst = kind.taskAt(wiese).skill;
    kind.record({ skill: erst, taskType: erst, obstacle: erst, difficulty: 1, solved: true, mistakes: 0, maxHelp: 0 });
    expect(kind.taskAt(wiese).skill).not.toBe(erst);
  });
});
