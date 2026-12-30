import { describe, expect, it } from 'vitest';
import skills from '../src/data/skills.json';
import { Kind } from '../src/core/kind.js';
import { Leiter } from '../src/core/leiter.js';
import { createRng } from '../src/core/uebernommen/random.js';
import { STATIONEN, ortVon } from '../src/spiel/stationen.js';

const station = (id) => ortVon[id];
const DAY = 86400000;
const start = new Date(2026, 0, 5).getTime();
const ergebnis = (o, gut) => ({
  skill: o.skill,
  difficulty: o.level,
  eased: o.eased,
  solved: gut,
  mistakes: gut ? 0 : 2,
  maxHelp: gut ? 0 : 3,
});

/** Ein Kind spielt `n` Aufgaben, mal ein Angebot, mal an einer Station seiner Wahl. */
function spiele({ n, seed, koennen }) {
  const rng = createRng(seed);
  const kind = new Kind(skills, { seed, station });
  const folge = [];
  for (let i = 0; i < n; i++) {
    const now = new Date(start + Math.floor(i / 10) * DAY);
    const o = rng.next() < 0.6 ? rng.pick(kind.offers({ now })) : kind.taskAt(Object.keys(rng.pick(STATIONEN).spiele));
    const gut = rng.next() < koennen;
    folge.push({ ...o, gut });
    kind.record(ergebnis(o, gut), now);
  }
  return folge;
}

describe('Jede Station beginnt leicht und wird langsam schwerer', () => {
  it('auch wer alles kann, beginnt überall auf Stufe 1 und steigt nach je zwei sauberen Aufgaben um eine', () => {
    for (const koennen of [1, 0.8, 0.4])
      for (let seed = 1; seed <= 5; seed++) {
        const hoch = {};
        const sauber = {};
        for (const { skill, level, gut } of spiele({ n: 150, seed, koennen })) {
          const bisher = hoch[skill] ?? 0;
          expect(level).toBeLessThanOrEqual(bisher + 1);
          if (level > 1 && level > bisher) expect(sauber[`${skill}${level - 1}`]).toBeGreaterThanOrEqual(2);
          hoch[skill] = Math.max(bisher, level);
          if (gut) sauber[skill + level] = (sauber[skill + level] ?? 0) + 1;
        }
      }
  });

  it('die erste Aufgabe an jeder Station ist ihre leichteste', () => {
    const { reihe } = new Leiter(skills, null, station);
    for (let seed = 1; seed <= 8; seed++) {
      const erste = {};
      for (const { skill, level } of spiele({ n: 80, seed, koennen: 0.9 })) erste[station(skill)] ??= { skill, level };
      for (const [ort, o] of Object.entries(erste))
        expect(o).toEqual({ skill: reihe.find((id) => station(id) === ort), level: 1 });
    }
  });

  it('wer viel kann, kommt trotzdem voran: nach 150 Aufgaben auch auf Stufe 3', () => {
    expect(spiele({ n: 150, seed: 3, koennen: 1 }).filter((o) => o.level >= 3).length).toBeGreaterThan(5);
  });

  it('nach zwei mühsamen Aufgaben geht es eine Stufe zurück', () => {
    const l = new Leiter(skills, null, station);
    const spiel = (gut) => l.melde(ergebnis({ skill: 'count', level: l.stufe('count') }, gut), 5);
    spiel(true);
    expect(l.stufe('count')).toBe(1);
    spiel(true);
    expect(l.stufe('count')).toBe(2);
    spiel(false);
    expect(l.stufe('count')).toBe(2);
    spiel(false);
    expect(l.stufe('count')).toBe(1);
  });

  it('ein Spielstand ohne Leiter beginnt wieder leicht, das Gelernte bleibt', () => {
    const kind = new Kind(skills, { seed: 1, station });
    const saved = JSON.parse(JSON.stringify(kind));
    delete saved.leiter;
    saved.vorwissen = null;
    Object.assign(saved.learner.skills.sort, { level: 3, attempts: 9, cleanTasks: 9 });
    const alt = new Kind(skills, { saved, station });
    expect(alt.taskFor('sort').level).toBe(1);
    for (let i = 0; i < 2; i++) alt.record(ergebnis(alt.taskFor('sort'), true), new Date(start));
    expect(alt.taskFor('sort').level).toBe(2);
    expect(alt.learner.skills.sort.level).toBe(3);
  });
});
