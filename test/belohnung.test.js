import { describe, expect, it } from 'vitest';
import { ordne } from '../src/spiel/speicher.js';
import { eintrag, fuchsEintrag } from '../src/spiel/fuchsinseln/art.js';
import { CLOSET, GIFTS, RARE, WEAR, earn, grown, quality } from '../src/spiel/fuchsinseln/gifts.js';
import {
  BOATS,
  HOUSES,
  boatsWaiting,
  chooseBoat,
  houseWaiting,
  nextReward,
  stars,
  takeBoat,
} from '../src/spiel/fuchsinseln/stars.js';
import { ANDENKEN, FREUNDE } from '../src/spiel/freunde.js';
import { TRUHEN } from '../src/spiel/belohnung.js';
import { mass } from '../src/spiel/inseln.js';

const neu = () => ordne(null).plaetze[0];
/** Löst `n` Aufgaben, wie es das Spiel tut, und sammelt die Geschenke. */
const loese = (p, n) =>
  Array.from({ length: n }, () => {
    p.gewachsen.sort = (p.gewachsen.sort ?? 0) + 1;
    return earn(p);
  }).filter(Boolean);

describe('Belohnungen wie in Fuchsinseln', () => {
  it('jede Aufgabe ist ein Stern, jeder fünfte Stern ein Geschenk', () => {
    const p = neu();
    expect(loese(p, 4)).toEqual([]);
    expect(loese(p, 1)).toHaveLength(1);
    expect(loese(p, 20)).toHaveLength(4);
    expect(stars(p)).toBe(25);
  });

  it('ein neuer Tierfreund bringt sein Andenken sofort mit, aber nur einmal', () => {
    const p = neu();
    p.gewachsen.sort = 1;
    expect(earn(p, 'sunflower')).toEqual({ key: 'sunflower' });
    expect(earn(p, 'sunflower')).toBe(null);
  });

  it('Gegenstände wachsen: ab 5-mal schöner, ab 10-mal prächtig, und nie darüber hinaus', () => {
    const p = neu();
    loese(p, 5 * 700);
    const dinge = Object.keys(p.bag).filter((k) => !WEAR[k]);
    expect(new Set(Object.keys(p.bag))).toEqual(new Set([...GIFTS, ...RARE]));
    for (const k of dinge) expect(grown(p, k), k).toBe(10);
    expect([1, 4, 5, 9, 10].map(quality)).toEqual([0, 0, 1, 1, 2]);
  });

  it('Boote und Häuser kommen bei denselben Sternen wie dort', () => {
    const p = neu();
    expect(nextReward(p)).toEqual({ k: 'motor', at: 50 });
    p.gewachsen.sort = 100;
    expect([boatsWaiting(p), houseWaiting(p)]).toEqual([1, 1]);
    expect(takeBoat(p).k).toBe('motor');
    expect([boatsWaiting(p), chooseBoat(p, 0), chooseBoat(p, 5)]).toEqual([0, true, false]);
    p.gewachsen.sort = 1450;
    expect([boatsWaiting(p), houseWaiting(p)]).toEqual([BOATS.length - 2, HOUSES.length - 1]);
  });

  it('zu allem, was man bekommen kann, gibt es ein Bild', () => {
    const dinge = [...GIFTS, ...RARE, ...TRUHEN.map((t) => t.gift), ...Object.values(ANDENKEN)].filter(Boolean);
    for (const k of dinge)
      for (const q of WEAR[k] ? [0] : [0, 1, 2]) expect(eintrag(k, q)?.[4], `${k} ${q}`).toMatch(/^<|<path/);
    for (const k of [...CLOSET, ...BOATS.map((b) => b.k), ...HOUSES.map((_, i) => 'house' + i)]) expect(eintrag(k), k).toBeTruthy(); // prettier-ignore
    expect(fuchsEintrag('joy', neu().look)[4]).not.toMatch(/undefined|NaN/);
    expect(Object.keys(ANDENKEN).sort()).toEqual(Object.values(FREUNDE).sort());
  });

  it('die Truhen stehen auf ihren Inseln', () => {
    for (const { id, p } of TRUHEN) expect(mass(id, p), id).toBeLessThan(0.93);
  });
});
