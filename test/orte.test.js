import { beforeAll, describe, expect, it } from 'vitest';
import skills from '../src/data/skills.json';
import { Kind } from '../src/core/kind.js';
import { BACH, STATIONEN, TEICH, gruppeVon, platzVon } from '../src/spiel/stationen.js';
import { inselVon, mass } from '../src/spiel/inseln.js';

describe('Plätze', () => {
  it('jede Aufgabenart wird an genau einem Platz gespielt, und die Plätze teilen sich mehrere', () => {
    expect(STATIONEN.flatMap((s) => Object.keys(s.aufgaben)).sort()).toEqual(Object.keys(skills).sort());
    expect(STATIONEN.length).toBeLessThan(16);
  });

  it('die Plätze liegen auf ihrer Insel und kommen sich nicht in die Quere', () => {
    for (const a of STATIONEN) {
      expect(inselVon(a.platz), a.id).toBe(a.insel);
      for (const b of STATIONEN)
        if (a !== b) expect(a.platz.distanceTo(b.platz), `${a.id} ${b.id}`).toBeGreaterThan(6.8);
    }
  });

  it('auf einer Insel gehört alles zum selben Ort', () => {
    for (const insel of ['wiese', 'wueste', 'herbst', 'schnee', 'blumen', 'wald'])
      expect(
        new Set(
          STATIONEN.filter((s) => s.insel === insel).flatMap((s) =>
            Object.keys(s.aufgaben).map((id) => skills[id].place),
          ),
        ).size,
        insel,
      ).toBe(1);
  });

  it('Brücken und Enten sind dort, wo Wasser ist', () => {
    expect(BACH.distanceTo(platzVon('bruecke').platz)).toBeLessThan(1);
    expect(mass('wald', BACH)).toBeLessThan(1);
    const floss = platzVon('teich').platz.clone();
    floss.z -= 1.7;
    expect(floss.distanceTo(TEICH.mitte)).toBeLessThan(TEICH.r);
  });
});

describe('Was es zu tun gibt', () => {
  const now = new Date('2026-01-05T10:00:00');
  const ort = (skill) => platzVon(skill).id;
  let kind;
  beforeAll(() => (kind = new Kind(skills, { seed: 1, station: (id) => gruppeVon[id] })));
  const spiele = ({ skill, level }, gut) =>
    kind.record(
      { skill, taskType: skill, obstacle: skill, difficulty: level, solved: true, mistakes: gut ? 0 : 3, maxHelp: gut ? 0 : 3 },
      now,
    ); // prettier-ignore

  it('schon am Anfang gibt es mehrere Plätze, und an jedem nur eine Aufgabe', () => {
    const plaetze = kind.plaetze({ now, ort });
    expect(plaetze.length).toBeGreaterThanOrEqual(3);
    expect(new Set(plaetze.map((o) => ort(o.skill))).size).toBe(plaetze.length);
  });

  it('was offen war, bleibt offen, solange es passt', () => {
    const vorher = kind.plaetze({ now, ort });
    spiele(vorher[0], true);
    const behalte = vorher.slice(1).map((o) => o.skill);
    const nachher = kind.plaetze({ now, behalte, ort }).map((o) => o.skill);
    expect(behalte.filter((id) => nachher.includes(id)).length).toBeGreaterThanOrEqual(behalte.length - 2);
  });

  it('nach zwei mühsamen Aufgaben wird es ruhiger', () => {
    for (let i = 0; i < 2; i++) spiele(kind.plaetze({ now, ort })[0], false);
    expect(kind.plaetze({ now, ort }).length).toBeLessThanOrEqual(3);
  });

  it('es gibt immer etwas zu tun, von der ersten bis zur letzten Aufgabe', () => {
    const k = new Kind(skills, { seed: 2, station: (id) => gruppeVon[id] });
    let behalte = [];
    const gesehen = new Set();
    for (let i = 0; i < 400; i++) {
      const tag = new Date(now.getTime() + Math.floor(i / 12) * 864e5);
      const plaetze = k.plaetze({ now: tag, behalte, ort });
      expect(plaetze.length, `Aufgabe ${i}`).toBeGreaterThanOrEqual(2);
      const o = plaetze[i % plaetze.length];
      gesehen.add(o.skill);
      k.record({ skill: o.skill, taskType: o.skill, obstacle: o.skill, difficulty: o.level, solved: true, mistakes: 0, maxHelp: 0 }, tag); // prettier-ignore
      behalte = plaetze.map((p) => p.skill);
    }
    expect(gesehen.size).toBe(Object.keys(skills).length);
  });
});
