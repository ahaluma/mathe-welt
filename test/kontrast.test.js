import { describe, expect, it } from 'vitest';
import { COLORS } from '../src/aufgaben/aufgaben.js';
import { FARBE, MUSTER } from '../src/spiel/formen.js';

/** Farbenblindheit nach Machado, Oliveira und Fernandes (2009), volle Ausprägung, auf linearem RGB. */
const SEHEN = {
  normal: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  grau: [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722],
};
const linear = (hex) =>
  [16, 8, 0].map((s) => ((hex >> s) & 255) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const sieht = (hex, art) => {
  const c = linear(hex);
  const m = SEHEN[art];
  return [0, 3, 6].map((i) => Math.min(1, Math.max(0, m[i] * c[0] + m[i + 1] * c[1] + m[i + 2] * c[2])));
};
const hell = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const kontrast = (a, b) => {
  const [x, y] = [hell(a), hell(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const lab = ([r, g, b]) => {
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505);
  const y = f(hell([r, g, b]));
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const abstand = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));

describe('Farbenblindheit', () => {
  it('Jede Sortierfarbe hat ein Muster', () => {
    for (const c of COLORS) expect(MUSTER).toHaveProperty(c);
  });
  for (const art of ['normal', 'protan', 'deutan', 'tritan'])
    it(`Die Sortierfarben bleiben verschieden: ${art}`, () => {
      for (const a of COLORS)
        for (const b of COLORS)
          if (a < b) expect(abstand(sieht(FARBE[a], art), sieht(FARBE[b], art)), `${a}/${b}`).toBeGreaterThan(25);
    });
  for (const art of Object.keys(SEHEN)) {
    it(`Das Muster ist auf seiner Farbe zu sehen: ${art}`, () => {
      for (const c of COLORS)
        expect(kontrast(sieht(MUSTER[c], art), sieht(FARBE[c], art)), c).toBeGreaterThanOrEqual(3);
    });
    it(`Die dunkle Kontur hebt sich von Wiese, Sand und Wasser ab: ${art}`, () => {
      for (const boden of [0x8fcb62, 0x9dd570, 0x83c158, 0xecdfae, FARBE.wasser])
        expect(kontrast(sieht(FARBE.tinte, art), sieht(boden, art))).toBeGreaterThanOrEqual(3);
    });
    it(`Punkte und Ziffern sind auf dem Schild zu sehen: ${art}`, () => {
      for (const f of [FARBE.rot, FARBE.tinte])
        expect(kontrast(sieht(f, art), sieht(0xfffaf0, art))).toBeGreaterThanOrEqual(3);
    });
  }
});
