import { INK, num, rod, rr, spr } from '../welt/art.js';
import { mini } from '../welt/shapes.js';

/**
 * Das Bild in der Sprechblase: Es zeigt, welche Aufgabe an einem Ort wartet. Gezeichnet wird in ein Feld von
 * 96 mal 30, wie bei den Zeichen der großen Fuchsinseln.
 */
const ROT = '#ff6b5e';
const BLAU = '#3f8efc';
const GELB = '#ffd23f';
const GRUEN = '#7ed957';
const HOLZ = '#c98a55';

const punkt = (c, x, y, r = 4.5, farbe = ROT) => {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = farbe;
  c.fill();
};
/** Ein Kästchen; ohne Farbe ist es der leere, gestrichelte Platz. */
const kasten = (c, x, y, w, h, farbe = null, r = 6) => {
  rr(c, x, y, w, h, r);
  if (farbe) {
    c.fillStyle = farbe;
    c.fill();
  } else c.setLineDash([5, 4]);
  c.lineWidth = 2.5;
  c.strokeStyle = farbe ? INK : '#a85f38';
  c.stroke();
  c.setLineDash([]);
};
const strich = (c, farbe, dick, ...punkte) => {
  c.beginPath();
  punkte.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
  Object.assign(c, { lineWidth: dick, strokeStyle: farbe, lineCap: 'round', lineJoin: 'round' });
  c.stroke();
};
const pfeil = (c, x, y = 14) => {
  strich(c, INK, 4, [x - 9, y], [x + 7, y]);
  strich(c, INK, 4, [x + 1, y - 7], [x + 8, y], [x + 1, y + 7]);
};
const ei = (c, x, y, k = 1) => {
  c.beginPath();
  c.ellipse(x, y, 7 * k, 9 * k, 0, 0, 7);
  c.fillStyle = '#ffe3bd';
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = INK;
  c.stroke();
};
const wuerfel = (c, x, n, farbe = '#fff') => {
  kasten(c, x, 0, 28, 28, farbe);
  const an = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] }[n];
  for (const i of an) punkt(c, x + 7 + (i % 3) * 7, 7 + Math.floor(i / 3) * 7, 2.9, INK);
};
const wagen = (c, x, t = null, farbe = BLAU) => {
  kasten(c, x, 2, 26, 19, farbe);
  for (const d of [7, 19]) punkt(c, x + d, 24, 4, INK);
  if (t != null) num(c, t, x + 13, 12, 16, '#fff');
};
const kirschen = (c, orte, s = 0.85) => orte.forEach(([x, y]) => spr(c, 'cherry', x, y, s));
/** Zwei Reihen zu fünf, `voll` davon belegt. */
const feld = (c, x, voll, zeilen, farbe) => {
  for (let i = 0; i < zeilen * 5; i++) {
    const [a, b] = [x + (i % 5) * 13, (zeilen === 2 ? 1 : 8) + Math.floor(i / 5) * 14];
    kasten(c, a, b, 11, 12, i < voll ? farbe : '#fff', 3);
  }
};
const blume = (c, i, x, s = 0.55) => spr(c, 'fl' + i, x, 30, s);
const uhr = (c, x) => {
  punkt(c, x, 14, 15, INK);
  punkt(c, x, 14, 12, '#fff');
  strich(c, INK, 3, [x, 5], [x, 14], [x + 7, 14]);
};
const muenze = (c, x, t) => {
  punkt(c, x, 14, 14, '#d99a1c');
  punkt(c, x, 14, 11, GELB);
  num(c, t, x, 14, 15);
};
const glas = (c, x, farben) => {
  kasten(c, x, 0, 28, 30, '#e6f5fb');
  farben.forEach((f, i) => punkt(c, x + 9 + (i % 2) * 10, 23 - Math.floor(i / 2) * 9, 4, f));
};
const becher = (c, x, voll) => {
  kasten(c, x, 0, 24, 30, '#fff', 4);
  rr(c, x + 3, 27 - 24 * voll, 18, 24 * voll, 2);
  c.fillStyle = '#5cc8e8';
  c.fill();
};
const halbbogen = (c, d, farbe) => {
  c.beginPath();
  c.moveTo(48, 6);
  c.bezierCurveTo(48 + d * 14, -10, 48 + d * 40, -4, 48 + d * 32, 13);
  c.bezierCurveTo(48 + d * 38, 32, 48 + d * 12, 34, 48, 22);
  if (farbe) {
    c.fillStyle = farbe;
    c.fill();
  } else c.setLineDash([5, 4]);
  c.lineWidth = 3;
  c.strokeStyle = '#6b4fb0';
  c.stroke();
  c.setLineDash([]);
};
const treppe = (c, hoehen) => hoehen.forEach((h, i) => (h ? kasten(c, 14 + i * 24, 30 - h, 19, h, GRUEN, 3) : kasten(c, 14 + i * 24, 30 - 18, 19, 18, null, 3))); // prettier-ignore

export const ZEICHEN = {
  sort: (c) => (mini(c, 'circle', 14, 14, 12, ROT), mini(c, 'circle', 40, 14, 12, ROT), mini(c, 'square', 78, 14, 12, BLAU)), // prettier-ignore
  subitize: (c) => (wuerfel(c, 4, 3), wuerfel(c, 60, 5)),
  'one-to-one': (c) => [16, 48, 80].forEach((x) => (spr(c, 'chick-smile', x, 14, 0.15), kirschen(c, [[x, 27]], 0.6))),
  shapes: (c) => (mini(c, 'triangle', 22, 14, 15, null, [5, 4]), mini(c, 'triangle', 72, 14, 15, GELB)),
  pattern: (c) => [ROT, BLAU, ROT, null].forEach((f, i) => mini(c, i % 2 ? 'square' : 'circle', 11 + i * 25, 14, 11, f, f ? null : [4, 3])), // prettier-ignore
  'order-size': (c) => treppe(c, [10, 0, 28]),
  count: (c) => [[14, 1], [32, 1], [50, 1]].forEach(([x]) => ei(c, x, 15)) ?? num(c, '3', 80, 14, 26), // prettier-ignore
  position: (c) => {
    [ROT, GELB, BLAU, null].forEach((f, i) => kasten(c, 32 + (i % 2) * 17, -1 + Math.floor(i / 2) * 17, 15, 15, f, 3));
  },
  length: (c) => (kasten(c, 4, 2, 88, 10, HOLZ, 4), kasten(c, 4, 18, 52, 10, HOLZ, 4)),
  numerals: (c) => (kasten(c, 4, 0, 26, 28, '#fff'), kasten(c, 35, 0, 26, 28, GELB), kasten(c, 66, 0, 26, 28, '#fff'), num(c, '2', 17, 14, 19), num(c, '3', 48, 14, 19), num(c, '4', 79, 14, 19)), // prettier-ignore
  'numeral-set': (c) => (num(c, '4', 18, 14, 28), kirschen(c, [[48, 12], [70, 12], [48, 26], [70, 26]], 0.75)), // prettier-ignore
  'compare-sets': (c) => (kirschen(c, [[16, 18]]), strich(c, INK, 5, [38, 4], [56, 14], [38, 24]), kirschen(c, [[72, 10], [88, 10], [72, 26], [88, 26]], 0.7)), // prettier-ignore
  complete: (c) => feld(c, 15, 3, 1, ROT),
  'number-sequence': (c) => (wagen(c, 3, '1'), wagen(c, 35, '2'), wagen(c, 67, '3')),
  'match-sets': (c) => (wuerfel(c, 2, 3), pfeil(c, 48), kirschen(c, [[70, 10], [88, 10], [79, 26]], 0.75)), // prettier-ignore
  chance: (c) => (glas(c, 12, [ROT, ROT, ROT, BLAU]), glas(c, 56, [BLAU, BLAU, ROT, BLAU])),
  'five-friends': (c) => (rod(c, 3, 2, 0, 54, 28, { label: false }), rod(c, 2, 58, 0, 36, 28, { label: false })),
  ordinal: (c) => (wagen(c, 3), wagen(c, 35, null, GELB), wagen(c, 67), spr(c, 'hand', 48, 12, 0.22)),
  'count-back': (c) => (wagen(c, 3, '3', ROT), wagen(c, 35, '2', ROT), wagen(c, 67, '1', ROT)),
  conserve: (c) => {
    [32, 48, 64].forEach((x) => punkt(c, x, 6, 5.5, ROT));
    [12, 48, 84].forEach((x) => punkt(c, x, 23, 5.5, BLAU));
  },
  share: (c) => (spr(c, 'bear-smile', 16, 28, 0.24), spr(c, 'bunny-smile', 80, 28, 0.2), kirschen(c, [[40, 18], [56, 18]], 0.8)), // prettier-ignore
  'one-more': (c) => (spr(c, 'chick-smile', 16, 28, 0.23), spr(c, 'chick-smile', 80, 28, 0.23), strich(c, INK, 5, [48, 5], [48, 23]), strich(c, INK, 5, [39, 14], [57, 14])), // prettier-ignore
  double: (c) => (kirschen(c, [[14, 10], [14, 26], [82, 10], [82, 26]], 0.8), strich(c, '#8d6fd1', 4, [48, 0], [48, 28])), // prettier-ignore
  symmetry: (c) => (halbbogen(c, -1, '#cdb9f2'), halbbogen(c, 1, null)),
  'take-away': (c) => (kirschen(c, [[14, 18], [34, 18]]), strich(c, INK, 5, [50, 14], [64, 14]), kirschen(c, [[82, 18]])), // prettier-ignore
  'five-frame': (c) => feld(c, 15, 7, 2, BLAU),
  split: (c) => {
    kasten(c, 34, -1, 28, 13, '#fff', 5);
    strich(c, INK, 3, [42, 13], [28, 19]);
    strich(c, INK, 3, [54, 13], [68, 19]);
    [40, 48, 56].forEach((x) => punkt(c, x, 5.5, 3));
    punkt(c, 24, 24, 4.5);
    [66, 77].forEach((x) => punkt(c, x, 24, 4.5));
  },
  'ten-friends': (c) => (feld(c, 4, 10, 2, GELB), num(c, '10', 84, 14, 20)),
  'pattern-error': (c) => [ROT, BLAU, ROT, ROT].forEach((f, i) => (mini(c, i === 1 || i === 3 ? 'square' : 'circle', 11 + i * 25, 14, 11, i === 3 ? GELB : f))), // prettier-ignore
  weight: (c) => {
    strich(c, INK, 5, [48, 30], [48, 6]);
    strich(c, INK, 5, [18, 11], [78, 1]);
    kasten(c, 6, 13, 24, 15, ROT, 5);
    kasten(c, 70, 4, 16, 12, GRUEN, 4);
  },
  capacity: (c) => (becher(c, 8, 0.3), becher(c, 36, 0.6), becher(c, 64, 0.95)),
  solids: (c) => {
    punkt(c, 14, 15, 13, ROT);
    punkt(c, 10, 10, 3.5, '#ffb0a8');
    kasten(c, 38, 4, 22, 24, BLAU, 2);
    strich(c, INK, 2.5, [38, 4], [45, -2], [67, -2], [67, 21], [60, 28]);
    strich(c, INK, 2.5, [60, 4], [67, -2]);
    mini(c, 'triangle', 84, 15, 11, GELB);
  },
  money: (c) => (muenze(c, 20, '1'), muenze(c, 52, '2'), spr(c, 'cake', 82, 30, 0.3)),
  clock: (c) => uhr(c, 48),
  difference: (c) => {
    [18, 38, 58, 78].forEach((x) => punkt(c, x, 6, 6, GELB));
    [18, 38].forEach((x) => punkt(c, x, 23, 6, ROT));
    [58, 78].forEach((x) => (c.beginPath(), c.arc(x, 23, 6, 0, 7), (c.lineWidth = 2.5), (c.strokeStyle = '#a85f38'), c.stroke())); // prettier-ignore
  },
  estimate: (c) => {
    c.beginPath();
    c.arc(48, 28, 27, Math.PI, 0);
    c.fillStyle = '#cfe9f5';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    [32, 43, 54, 65, 38, 49, 60].forEach((x, i) => ei(c, x, i < 4 ? 22 : 11, 0.55));
  },
  'pattern-copy': (c) => (blume(c, 0, 10), blume(c, 1, 28), pfeil(c, 48), blume(c, 0, 68), blume(c, 1, 86)),
  'pattern-transfer': (c) => (blume(c, 0, 10), blume(c, 1, 28), pfeil(c, 48), spr(c, 'cat-smile', 68, 28, 0.15), spr(c, 'frog-smile', 86, 28, 0.15)), // prettier-ignore
  'first-then': (c) => (ei(c, 16, 15), pfeil(c, 46), spr(c, 'chick-smile', 78, 28, 0.23)),
};

export function zeichen(ctx, skill) {
  ctx.save();
  ZEICHEN[skill]?.(ctx);
  ctx.restore();
}
