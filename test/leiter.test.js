import { describe, expect, it } from 'vitest';
import skills from '../src/data/skills.json';
import { Kind } from '../src/core/kind.js';
import { Leiter } from '../src/core/leiter.js';
import { createRng } from '../src/core/uebernommen/random.js';
import { gruppeVon } from '../src/spiel/stationen.js';

const station = (id) => gruppeVon[id];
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

/** Ein Kind spielt `n` Aufgaben an Plätzen, an denen es gerade etwas zu tun gibt. */
function spiele({ n, seed, koennen }) {
  const rng = createRng(seed);
  const kind = new Kind(skills, { seed, station });
  const folge = [];
  let behalte = [];
  for (let i = 0; i < n; i++) {
    const now = new Date(start + Math.floor(i / 10) * DAY);
    const plaetze = kind.plaetze({ now, behalte });
    behalte = plaetze.map((p) => p.skill);
    const o = rng.pick(plaetze);
    const gut = rng.next() < koennen;
    folge.push({ ...o, gut });
    kind.record(ergebnis(o, gut), now);
  }
  return folge;
}

describe('Jede Station beginnt leicht und wird schnell schwerer, bis etwas scheitert', () => {
  // Je Können ein eigener Test: Zusammen dauern 15 simulierte Kinder auf langsamen Rechnern zu lange.
  it.each([1, 0.8, 0.4])(
    'Können %d: jede saubere Aufgabe eine Stufe, nach dem ersten Scheitern erst zwei',
    (koennen) => {
      for (let seed = 1; seed <= 5; seed++) {
        const stand = {};
        for (const { skill, level, gut, eased } of spiele({ n: 150, seed, koennen })) {
          const s = (stand[skill] ??= { hoch: 0, sauber: 0, gescheitert: false });
          expect(level).toBeLessThanOrEqual(s.hoch + 1);
          if (s.gescheitert && level > s.hoch) expect(s.sauber).toBeGreaterThanOrEqual(2);
          if (level > s.hoch) Object.assign(s, { hoch: level, sauber: 0 });
          if (gut && !eased) s.sauber += 1;
          if (!gut) s.gescheitert = true;
        }
      }
    },
  );

  it('wer die erste Aufgabe schafft, bekommt an derselben Station gleich die nächste Stufe angeboten', () => {
    const kind = new Kind(skills, { seed: 1, station });
    const erste = kind.offers()[0];
    expect(erste.level).toBe(1);
    for (let level = 2; level <= skills[erste.skill].maxLevel; level++) {
      kind.record(ergebnis(kind.offers()[0], true));
      const angebote = kind.offers();
      expect(angebote[0]).toMatchObject({ skill: erste.skill, level });
      expect(new Set(angebote.map((o) => station(o.skill))).size).toBe(angebote.length);
    }
    kind.record(ergebnis(kind.offers()[0], true));
    expect(kind.offers().some((o) => o.role === 'steigern')).toBe(false);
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

  it('wer viel kann, ist nach 15 Aufgaben schon auf Stufe 3', () => {
    for (let seed = 1; seed <= 8; seed++)
      expect(Math.max(...spiele({ n: 15, seed, koennen: 1 }).map((o) => o.level))).toBeGreaterThanOrEqual(3);
  });

  it('nach zweimal Scheitern geht es eine Stufe zurück, danach langsamer hinauf', () => {
    const l = new Leiter(skills, null, station);
    const spiel = (gut) => l.melde(ergebnis({ skill: 'count', level: l.stufe('count') }, gut));
    const folge = [true, true, false, false, true, true].map((gut) => (spiel(gut), l.stufe('count')));
    expect(folge).toEqual([2, 3, 3, 2, 2, 3]);
  });

  it('ein einzelner Fehler lässt die Stufe und bremst nicht', () => {
    const l = new Leiter(skills, null, station);
    l.melde({ ...ergebnis({ skill: 'count', level: 1 }, true), mistakes: 1 });
    expect(l.stufe('count')).toBe(1);
    l.melde(ergebnis({ skill: 'count', level: 1 }, true));
    expect(l.stufe('count')).toBe(2);
  });

  it('ein Spielstand ohne Leiter beginnt wieder leicht, das Gelernte bleibt', () => {
    const kind = new Kind(skills, { seed: 1, station });
    const saved = JSON.parse(JSON.stringify(kind));
    delete saved.leiter;
    saved.vorwissen = null;
    Object.assign(saved.learner.skills.sort, { level: 3, attempts: 9, cleanTasks: 9 });
    const alt = new Kind(skills, { saved, station });
    expect(alt.taskFor('sort').level).toBe(1);
    alt.record(ergebnis(alt.taskFor('sort'), true), new Date(start));
    expect(alt.taskFor('sort').level).toBe(2);
    expect(alt.learner.skills.sort.level).toBe(3);
  });
});
