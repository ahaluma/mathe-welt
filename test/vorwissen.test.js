import { describe, it, expect } from 'vitest';
import skills from '../src/data/skills.json';
import places from '../src/data/places.json';
import { checkTree } from '../src/core/uebernommen/skills.js';
import { createRng } from '../src/core/uebernommen/random.js';
import { createLearner } from '../src/core/uebernommen/learner.js';
import { Vorwissen, VORWISSEN, applyKnown, correctPlaced, nodesOf } from '../src/core/vorwissen.js';
import { childKnowing, playPlacement } from '../scripts/kinder.js';

const all = Object.fromEntries(Object.entries(skills).map(([id, s]) => [id, s.maxLevel]));
const none = Object.fromEntries(Object.keys(skills).map((id) => [id, 0]));
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

describe('Fähigkeiten', () => {
  it('hängen in einem Baum, und jede hat einen Ort in der Welt', () => {
    expect(checkTree(skills)).toEqual([]);
    for (const s of Object.values(skills)) expect(places[s.place]).toBeTruthy();
    for (const p of Object.keys(places)) expect(Object.values(skills).some((s) => s.place === p)).toBe(true);
  });
  it('Voraussetzungen stehen vor dem, was sie brauchen', () => {
    nodesOf(skills).forEach((n, i) => expect(n.needs.every((j) => j < i)).toBe(true));
  });
});

describe('Vorwissen', () => {
  it('beginnt mit etwas, das fast jedes Kind schafft, an verschiedenen Orten', () => {
    const offers = new Vorwissen(skills).offers(3);
    expect(offers.length).toBeGreaterThan(0);
    for (const o of offers) expect(o.chance).toBeGreaterThanOrEqual(VORWISSEN.first);
    expect(new Set(offers.map((o) => skills[o.skill].place)).size).toBe(offers.length);
  });

  it('eine gelöste schwere Aufgabe macht auch ihre Voraussetzungen wahrscheinlicher', () => {
    const v = new Vorwissen(skills);
    const at = (skill, level) => v.chances()[v.nodes.findIndex((n) => n.skill === skill && n.level === level)];
    const before = at('count', 1);
    v.observe({ skill: 'complete', level: 2, clean: true });
    expect(at('count', 1)).toBeGreaterThan(before);
    expect(at('count', 1)).toBeGreaterThanOrEqual(at('complete', 2));
  });

  it('nach einer missglückten Aufgabe kommt etwas Leichteres', () => {
    const v = new Vorwissen(skills);
    v.observe({ skill: 'count', level: 1, clean: true });
    v.observe({ skill: 'complete', level: 2, clean: false });
    for (const o of v.offers(3)) expect(o.chance).toBeGreaterThanOrEqual(VORWISSEN.afterTrouble);
  });

  it('Raten zählt weniger als Können', () => {
    const after = (guess) => {
      const v = new Vorwissen(skills);
      v.observe({ skill: 'compare-sets', level: 1, clean: true, guess });
      return v.chances()[v.nodes.findIndex((n) => n.skill === 'compare-sets')];
    };
    expect(after(0.5)).toBeLessThan(after(0));
  });

  it('bietet nur an, wofür es einen Spielort gibt', () => {
    const offers = new Vorwissen(skills, {}, (id) => id === 'sort' || id === 'count').offers(3);
    expect(offers.length).toBeGreaterThan(0);
    for (const o of offers) expect(['sort', 'count']).toContain(o.skill);
  });

  it('macht nach dem Speichern genau dort weiter', () => {
    const v = new Vorwissen(skills, { seed: 5 });
    v.observe({ skill: 'sort', level: 2, clean: true });
    v.observe({ skill: 'count', level: 3, clean: false });
    const again = new Vorwissen(skills, JSON.parse(JSON.stringify(v)));
    expect(again.offers(3)).toEqual(v.offers(3));
  });
});

describe('Vorwissen an simulierten Kindern', () => {
  const play = (truth, n = 12) => Array.from({ length: n }, (_, i) => playPlacement(skills, truth(i), i + 1));

  it('wer alles kann, fängt nicht bei null an', () => {
    const runs = play(() => all);
    expect(mean(runs.map((r) => r.error))).toBeLessThan(1);
    expect(mean(runs.map((r) => r.clean / r.tasks))).toBeGreaterThan(0.8);
  });

  it('wer noch nichts kann, wird nicht überschätzt und schnell in Ruhe gelassen', () => {
    const runs = play(() => none);
    expect(mean(runs.map((r) => r.error))).toBeLessThan(0.1);
    expect(mean(runs.map((r) => r.tasks))).toBeLessThan(7);
  });

  it('ungleichmäßiges Wissen: deutlich näher dran als ein Start bei null, selten viel zu hoch', () => {
    const runs = play((i) => childKnowing(skills, 0.5, createRng(200 + i)));
    expect(mean(runs.map((r) => r.error))).toBeLessThan(0.75 * mean(runs.map((r) => r.before)));
    expect(mean(runs.map((r) => r.tooHigh))).toBeLessThan(0.1);
    for (const r of runs) expect(r.tasks).toBeLessThanOrEqual(VORWISSEN.max);
  });
});

describe('Vorläufige Einschätzung', () => {
  const day = 100;
  const placed = () => applyKnown(createLearner(skills), skills, { count: 3, sort: 3 }, day);

  it('gekonnte Stufen kommen als leichte Aufgabe wieder, volle Fähigkeiten nur so', () => {
    const l = placed();
    expect(l.skills.count).toMatchObject({ level: 4, done: false, review: { level: 3, due: day + 2 } });
    expect(l.skills.sort).toMatchObject({ level: 3, done: true, review: { level: 3 } });
  });

  it('zwei missglückte Aufgaben nehmen sie zurück, zwei saubere machen sie fest', () => {
    const l = placed();
    const bad = { skill: 'count', difficulty: 3, solved: false, mistakes: 2, maxHelp: 3 };
    correctPlaced(l, bad);
    expect(l.skills.count.level).toBe(4);
    correctPlaced(l, bad);
    expect(l.skills.count.level).toBe(2);
    const good = { skill: 'sort', difficulty: 3, solved: true, mistakes: 0, maxHelp: 0 };
    correctPlaced(l, good);
    correctPlaced(l, good);
    expect(l.skills.sort.placed).toBeUndefined();
  });
});
