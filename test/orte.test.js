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
    const spielt = (skill, difficulty) =>
      kind.record({ skill, taskType: skill, obstacle: skill, difficulty, solved: true, mistakes: 0, maxHelp: 0 });
    const kennt = ['sort', 'compare-sets'];
    // Eine angefangene Fähigkeit steigt erst bis oben, danach wechseln sie sich ab.
    for (const id of kennt)
      for (let l = 1; l <= skills[id].maxLevel; l++) {
        if (l > 1) expect(kind.taskAt(kennt)).toMatchObject({ skill: id, level: l });
        spielt(id, l);
      }
    expect(kind.taskAt(kennt).skill).toBe('sort');
    spielt('sort', 3);
    expect(kind.taskAt(kennt).skill).toBe('compare-sets');
  });
});
