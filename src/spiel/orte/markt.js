import * as F from '../formen.js';
import * as D from '../dinge.js';
import { gleite, hops, wackel } from '../ablauf.js';
import { ton } from '../ton.js';
import { V, baueBuehne, kartenwahl, reihe, vorn, zahlenschild } from './buehne.js';
import { zuVielZuWenig } from './wiese.js';

export const markt = {
  id: 'markt',
  waechst: 'markt',
  platz: V(11.5, 0, -20),
  breite: 4.6,
  zeichen: '🍎',
  baue(g) {
    const haus = D.laden('apfel', 0xf3c9b8, F.FARBE.gelb);
    haus.position.set(1.8, 0, -4.7);
    const wirt = F.figur({ fell: 0x6b5a55, bauch: 0x8a7670, kleid: 0x3b8f8a, ohren: 'schaf' });
    wirt.position.set(-1.4, 0, -3.3);
    g.add(haus, wirt);
    return { wirt, haus, weicht: [wirt], regt: (t) => (wirt.position.y = Math.abs(Math.sin(t * 6)) * 0.35) };
  },
  spiele: {
    'numeral-set': {
      buehne(g, a) {
        const heim = vorn(a.pieces.length, 0.85, { z: 2.1 });
        const apfel = () => {
          const o = F.apfel();
          o.scale.setScalar(1.5);
          return o;
        };
        const liegt = (k) => V(((k % 5) - 2) * 0.72, 0.28, -1.3 + Math.floor(k / 5) * 0.6);
        return baueBuehne(g, a, {
          teile: a.pieces.map((_, i) => ({ obj: apfel(), heim: heim[i].add(V(0, 0.28, 0)) })),
          ziele: [{ pos: V(0, 0.2, -0.75), liegt }],
          deko: [
            [D.blech(0, 4.4, 2.3), V(0, 0, -0.75)],
            [zahlenschild({ zahl: a.want, n: a.punkte ? a.want : 0, look: 'wuerfel' }), V(-3.3, 0, -1.4)],
          ],
          glocke: V(3.3, 0, -0.5),
          falsch: (zug, b) => zuVielZuWenig(zug, b, a.want, liegt, F.leeresEi),
        });
      },
    },
    'match-sets': {
      buehne(g, a) {
        const wie = (n, look) =>
          look === 'aepfel' ? { n, look: 'reihe', bild: 'apfel' } : { n, look, bild: look === 'fuenfer' ? 'apfel' : 'punkt' }; // prettier-ignore
        const xs = reihe(a.targets.length, 2.6);
        const heim = vorn(a.pieces.length, 2.25, { z: 2.6 });
        return baueBuehne(g, a, {
          breite: a.pieces.length > 3 ? 5.3 : 4.6,
          teile: a.pieces.map((p, i) => ({
            obj: D.karte(wie(p.n, a.rechts), { w: 2, h: 1.25 }),
            heim: heim[i],
            gross: true,
          })),
          ziele: xs.map((x) => ({ pos: V(x, 0, 0.1), obj: D.rahmen(2.05, 1.25) })),
          deko: a.targets.map((t, i) => [D.karte(wie(t.n, a.links), { w: 2, h: 1.25 }), V(xs[i], 0, -2.15)]),
        });
      },
    },
    money: {
      buehne(g, a) {
        const heim = vorn(a.pieces.length, 1.25, { z: 2.3 });
        const ware = D.torte();
        ware.scale.setScalar(1.2);
        const wackle = () => wackel(ware, { dur: 0.9, stark: 0.15 });
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.muenze(p.wert), heim: heim[i] })),
          ziele: [{ pos: V(0.2, 0, -0.5), liegt: (k) => V(0.2 + ((k % 4) - 1.5) * 1.02, 0, -1.1 + Math.floor(k / 4) * 0.8) }], // prettier-ignore
          deko: [
            [D.blech(0, 4.4, 2.3), V(0.2, 0, -0.75)],
            [zahlenschild({ zahl: a.preis, n: a.punkte ? a.preis : 0, look: 'fuenfer' }, 1.7, 1.5), V(-3.4, 0, -1.2)],
            [ware, V(-3.3, 0, 0.4)],
          ],
          glocke: V(3.5, 0, -0.5),
          async falsch() {
            ton.boing();
            await wackle();
          },
          async fertig() {
            ton.fertig();
            await hops(ware, { mal: 3, hoch: 0.6 });
          },
        });
      },
    },
    difference: {
      buehne(g, a) {
        const abstand = Math.min(0.95, 6.4 / a.n);
        const xs = reihe(a.n, abstand).map((x) => x - 0.9);
        const kueken = xs.map((x) => {
          const o = F.kueken();
          o.scale.setScalar(1.35);
          return [o, V(x, 0, -1.6)];
        });
        // Auf Stufe 1 liegt jeder Apfel bei seinem Küken, sonst eng beieinander.
        const eng = reihe(a.aepfel, abstand * 0.75).map((x) => x - 0.9);
        const aepfel = Array.from({ length: a.aepfel }, (_, i) => {
          const o = F.apfel();
          o.scale.setScalar(1.35);
          return [o, V(a.versetzt ? eng[i] : xs[i], 0.25, -0.5)];
        });
        // Das Schild über dem Platz sagt, was gezählt wird: Küken ohne Apfel.
        return baueBuehne(g, a, {
          breite: 4.8,
          ...kartenwahl(a, { karte: (p) => D.karte({ n: p.n, look: a.karten }, { w: 1.4, h: 1.3 }), abstand: 2, w: 1.5, h: 1.4, pos: V(3.6, 0, -0.4) }), // prettier-ignore
          deko: [...kueken, ...aepfel, [D.ohneApfel(), V(3.6, 0, -1.7)]],
          async fertig() {
            await Promise.all(aepfel.map(([o], i) => gleite(o, V(xs[i], 0.25, -1.1), { dur: 0.6, hoch: 0.4 })));
            ton.fertig();
            await Promise.all(kueken.slice(a.aepfel).map(([o], i) => hops(o, { mal: 3, hoch: 0.5, delay: i * 0.1 })));
          },
        });
      },
    },
  },
};
