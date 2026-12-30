import { describe, expect, it } from 'vitest';
import skills from '../src/data/skills.json';
import { AUFGABEN } from '../src/aufgaben/aufgaben.js';
import { aufgabeFuer, melde } from '../src/spiel/lernstand.js';
import { ZEICHEN } from '../src/spiel/zeichen.js';
import { KINDS, PASST, doneAt, kindAt, moved, needs, trail } from '../src/welt/next.js';
import { stars } from '../src/welt/stars.js';
import { fresh } from '../src/welt/store.js';

const kind = (seed = 5) => ({ ...fresh(0), seed });
const orte = Array.from({ length: 8 }, (_, i) => ({ id: 'o' + i, place: 'wood', by: Object.keys(PASST)[i] }));
/** Spielt n Aufgaben, die meisten richtig, und wandert dabei wie ein Kind umher. */
function spiele(P, n, richtig = () => true) {
  const wo = [];
  for (let i = 0; i < n; i++) {
    if (i % 6 === 0) moved(P, ['wood', 'snow', 'play'][(i / 6) % 3]);
    const o = { ...orte[i % 8], place: P.at };
    const skill = kindAt(P, o);
    const { level, eased } = aufgabeFuer(P, skill);
    const gut = richtig(i);
    wo.push({ skill, level });
    melde(P, {
      skill,
      obstacle: skill,
      difficulty: level,
      eased,
      solved: true,
      mistakes: gut ? 0 : 2,
      maxHelp: gut ? 0 : 2,
      seconds: 9,
    });
    trail(P, skill);
    doneAt(P, o.id);
  }
  return wo;
}

describe('Welche Aufgabe wo wartet', () => {
  it('jede Fähigkeit hat ein Zeichen, und die Orte nennen nur Fähigkeiten, die es gibt', () => {
    expect(Object.keys(ZEICHEN).sort()).toEqual(Object.keys(AUFGABEN).sort());
    expect(Object.keys(skills).sort()).toEqual([...KINDS].sort());
    for (const k of Object.values(PASST).flat()) expect(KINDS).toContain(k);
  });

  it('das Zeichen an einem Ort bleibt, bis die Aufgabe gelöst ist oder das Kind weitergeht', () => {
    const P = kind();
    moved(P, 'wood');
    const k = kindAt(P, orte[0]);
    for (let i = 0; i < 20; i++) expect(kindAt(P, orte[0])).toBe(k);
    moved(P, 'snow');
    expect(P.jobs).toEqual({});
  });

  it('am selben Ort stehen verschiedene Zeichen, solange es genug offene Aufgaben gibt', () => {
    const P = kind();
    spiele(P, 40);
    moved(P, 'desert');
    const da = orte.slice(0, 5).map((o) => kindAt(P, { ...o, place: 'desert' }));
    expect(new Set(da).size).toBeGreaterThanOrEqual(4);
  });

  it('wer richtig löst, kommt voran: mehr Fähigkeiten und höhere Stufen', () => {
    const P = kind();
    const wo = spiele(P, 150);
    expect(stars(P)).toBe(150);
    expect(P.log).toHaveLength(150);
    expect(new Set(wo.map((w) => w.skill)).size).toBeGreaterThan(29);
    expect(Math.max(...wo.slice(-40).map((w) => w.level))).toBeGreaterThanOrEqual(3);
  });

  it('wem es schwerfällt, der bekommt weiter leichte Aufgaben und nie nichts', () => {
    const P = kind();
    const wo = spiele(P, 80, () => false);
    expect(Math.max(...wo.slice(-20).map((w) => w.level))).toBeLessThanOrEqual(2);
    expect(Object.keys(needs(P)).length).toBeGreaterThan(2);
  });

  it('der Lernstand übersteht das Speichern', () => {
    const P = kind();
    spiele(P, 30);
    const Q = JSON.parse(JSON.stringify(P));
    expect(needs(Q)).toEqual(needs(P));
  });
});
