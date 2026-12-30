import { describe, expect, it } from 'vitest';
import skills from '../src/data/skills.json';
import { FRIENDS, known } from '../src/welt/friends.js';
import { has } from '../src/welt/art.js';
import { boatsWaiting, houseWaiting, stars } from '../src/welt/stars.js';
import { apply, fresh, store } from '../src/welt/store.js';
import { DORT } from '../src/spiel/frueher.js';
import { kindVon } from '../src/spiel/lernstand.js';
import { ortVon } from '../src/spiel/stationen.js';
import { ausAltem } from '../src/spiel/uebernahme.js';

const lies = (alt) => {
  expect(apply(ausAltem(alt, Object.keys(skills)))).toBe(true);
  return store.slots;
};
const alt = (o) => ({
  plaetze: [{ nummer: 1, name: '', seed: 7, kind: null, gespielt: [], weg: [], insel: [], ...o }],
});

describe('Spielstand der früheren Welt', () => {
  it('ohne Spielstand oder mit einem kaputten beginnen drei neue Füchse', () => {
    for (const s of [null, 5, {}, { plaetze: 'kaputt' }, { plaetze: [null, { gewachsen: 3 }] }]) {
      const slots = lies(s);
      expect(slots).toHaveLength(3);
      expect(slots.every((p) => !p.played && stars(p) === 0)).toBe(true);
    }
  });

  it('jede Station von damals gehört zu einem Ort, jedes Tier und jedes Ding gibt es noch', () => {
    const da = Object.values(DORT).flatMap((o) => o.stationen);
    expect(da.sort()).toEqual([...new Set(Object.values(ortVon))].sort());
    for (const o of Object.values(DORT)) {
      expect(FRIENDS.find((f) => f.k === o.freund)?.gift, o.freund).toBe(o.andenken);
      expect(o.stationen).toContain(ortVon[o.zuerst]);
      for (const k of o.dinge) expect(has(k), k).toBe(true);
    }
  });

  it('Sterne, Name, Geschenke, Fahrzeug, Haus und Lernstand bleiben', () => {
    const r = { skill: 'sort', difficulty: 1, solved: true, mistakes: 0, maxHelp: 0 };
    const kind = JSON.parse(JSON.stringify(kindVon({ ...fresh(0), seed: 7 })));
    const [p] = lies(
      alt({
        name: 'Mia',
        kind,
        gewachsen: { sort: 60, markt: 50, unbekannt: 4 },
        gespielt: [r, { ...r, mistakes: 1 }, { ...r, skill: 'money' }],
        bag: { slide: 1, crown: 1 },
        grown: { slide: 6 },
        gifts: 22,
        boats: 2,
        boat: 1,
        house: 1,
        look: { scarf: 2, hat: 'crown' },
      }),
    );
    expect(p).toMatchObject({ name: 'Mia', played: true, boats: 2, boat: 1, house: 1, gifts: 22, kind, seed: 7 });
    expect([stars(p), boatsWaiting(p), houseWaiting(p)]).toEqual([110, 0, 0]);
    expect(p.skills.sort).toEqual({ solved: 60, clean: 1 });
    expect([p.skills.money.solved, p.skills['numeral-set'].solved]).toEqual([1, 49]);
    expect(p.bag).toMatchObject({ slide: 1, crown: 1, sunflower: 1, cactus: 1, rocket: 1 });
    expect(p.grown.slide).toBe(6);
    expect(p.look).toMatchObject({ scarf: 2, hat: 'crown' });
    expect(p.log).toHaveLength(3);
    expect(['bunny', 'turtle', 'bear'].map((k) => Boolean(known(p, k)))).toEqual([true, true, false]);
  });

  it('wer vor den Geschenken gespielt hat, bekommt sie dazu, und das nur einmal', () => {
    const [p] = lies(alt({ gewachsen: { count: 40, sort: 13 } }));
    expect(stars(p)).toBe(53);
    expect(p.gifts).toBe(10);
    expect([p.bag.tree, p.bag.mushroom]).toEqual([1, 1]);
    expect(boatsWaiting(p)).toBe(1);
    const einmal = JSON.stringify(store);
    apply(JSON.parse(einmal));
    expect(JSON.stringify(store)).toBe(einmal);
  });

  it('ein Spielstand von vor den drei Füchsen gehört dem ersten', () => {
    const slots = lies({ jetzt: { seed: 3, gewachsen: { sort: 2 }, gespielt: [] }, ton: false });
    expect([stars(slots[0]), stars(slots[1]), store.sound]).toEqual([2, 0, false]);
  });
});
