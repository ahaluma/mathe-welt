import * as F from '../formen.js';
import * as D from '../dinge.js';
import { gleite, hops } from '../ablauf.js';
import { ton } from '../ton.js';
import { V, baueBuehne, hoch, reihe, schild, vorn } from './buehne.js';
import { malePlan } from '../schilder.js';

const { FARBE } = F;

export const werkstatt = {
  id: 'werkstatt',
  waechst: 'werkstatt',
  platz: V(-11.5, 0, -20),
  breite: 4.7,
  zeichen: '🔨',
  baue(g) {
    const haus = D.laden('hammer', 0xd9c7a8, FARBE.blau);
    haus.position.set(-1.8, 0, -4.6);
    const wirt = F.figur({ fell: 0x8a5a3a, bauch: 0xe2bf98, kleid: 0xd9772b, ohren: 'rund' });
    wirt.position.set(1.2, 0, -3.2);
    g.add(haus, wirt);
    return { wirt, haus, weicht: [], regt: (t) => (wirt.position.y = Math.abs(Math.sin(t * 6)) * 0.35) };
  },
  spiele: {
    shapes: {
      buehne(g, a) {
        const xs = reihe(a.targets.length, 1.66);
        const heim = vorn(a.pieces.length, 1.6, { z: 2.4 });
        const r = (o) => (o.gross ? 0.58 : 0.36);
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.stein(p), heim: heim[i] })),
          ziele: a.targets.map((t, i) => {
            const pos = V(xs[i], 0, -0.6);
            // Der Stein sitzt mitten im Loch und dreht sich dabei gerade.
            const drin = pos.clone().add(V(0, hoch(D.LOCHMITTE - r(t)), 0.1));
            return { pos, obj: D.lochstein(t), liegt: () => drin.clone() };
          }),
        });
      },
    },
    'order-size': {
      buehne(g, a) {
        const n = a.laengen.length;
        const xs = reihe(n, 0.98);
        const heim = vorn(a.pieces.length, 1.3, { z: 3 });
        const steht = a.laengen
          .map((l, i) => (a.targets.some((t) => t.at === i) ? null : [D.stufe(l, a.punkte), V(xs[i], 0, -0.9)]))
          .filter(Boolean);
        const kueken = F.kueken();
        kueken.scale.setScalar(1.3);
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.stufe(p.laenge, a.punkte), heim: heim[i] })),
          ziele: a.targets.map((t) => ({ pos: V(xs[t.at], 0, -0.9), obj: D.rahmen(0.86, 0.5) })),
          deko: [...steht, [kueken, V(xs[0] - 1.1, 0, -0.7)]],
          async fertig() {
            // Das Küken hüpft die Treppe hinauf.
            for (let i = 0; i < n; i++) {
              ton.leg();
              await gleite(kueken, V(xs[i], hoch(a.laengen[i] * D.STUFE), -0.85), { dur: 0.24, hoch: 0.4 });
            }
            ton.piep();
            ton.fertig();
            await hops(kueken, { mal: 2, hoch: 0.6 });
          },
        });
      },
    },
    position: {
      buehne(g, a) {
        const xs = reihe(a.spalten, 1.25);
        const oben = hoch(1.12);
        const ort = (i) => V(0.9 + xs[i % a.spalten], a.zeilen === 2 && i < a.spalten ? oben : 0, -0.7);
        const heim = vorn(a.pieces.length, 1.3, { z: 2.5 });
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.kachel(p), heim: heim[i] })),
          ziele: a.targets.map((_, i) => ({ pos: ort(i), obj: D.rahmen(1.2, 1.08) })),
          deko: [[schild((x, w, h) => malePlan(x, w, h, a), 2.5, 1.7), V(-3.1, 0, -0.9)]],
        });
      },
    },
    length: {
      buehne(g, a) {
        const heim = a.pieces.map((p, i) => V(p.versatz, 0, 1.75 + i * 0.75));
        const kueken = F.kueken();
        kueken.scale.setScalar(1.5);
        kueken.rotation.y = Math.PI / 2;
        const rand = a.breit / 2 + 0.95;
        const deko = [[D.bach(a.breit), V(0, 0, -0.95)], [kueken, V(-rand - 0.9, 0, -0.75)]]; // prettier-ignore
        // Zwischen den Felsen ist nur begrenzt Platz: Ein zu langes Brett liegt nicht dazwischen.
        if (a.steine) for (const k of [-1, 1]) deko.push([D.fels(), V(k * rand, 0, -0.9)]);
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.brett(p.laenge), heim: heim[i] })),
          ziele: [{ pos: V(0, 0, -0.9), liegt: () => V(0, 0.05, -0.9) }],
          deko,
          async fertig() {
            ton.piep();
            await gleite(kueken, V(rand + 0.9, 0, -0.6), { dur: 1.5 });
            ton.fertig();
            await hops(kueken, { mal: 3, hoch: 0.5 });
          },
        });
      },
    },
    symmetry: {
      buehne(g, a) {
        const y = (z) => hoch(0.32 + (a.zeilen - 1 - z) * 1.1);
        const links = a.links.map((k, i) => [D.kachel(k), V([-1.95, -0.8][i % 2], y(Math.floor(i / 2)), -0.7)]);
        const heim = vorn(a.pieces.length, 1.35, { z: 2.5 });
        const falter = D.schmetterling(a.zeilen);
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.kachel(p), heim: heim[i] })),
          ziele: a.targets.map((_, i) => ({
            pos: V([0.8, 1.95][i % 2], y(Math.floor(i / 2)), -0.7),
            obj: D.rahmen(1.1, 1),
          })),
          deko: [[falter, V(0, 0, -0.72)], ...links],
          async fertig(zug, b) {
            ton.fertig();
            const alle = [falter, ...links.map(([o]) => o), ...[...zug.placed.keys()].map((id) => b.teile.get(id))];
            a.targets.forEach((t) => (b.zielding(t.id).visible = false));
            await Promise.all(alle.map((o) => hops(o, { mal: 3, hoch: 0.7 })));
          },
        });
      },
    },
    weight: {
      buehne: (g, a) =>
        aufSockel(g, a, 'gewicht', (p) => D.ding(p.ding), {
          deko: a.waagen.map((w, i) => [D.waage(w), V(reihe(a.waagen.length, 4)[i], 0, -2.1)]),
        }),
    },
    capacity: { buehne: (g, a) => aufSockel(g, a, 'tropfen', (p) => D.gefaess(p), {}) },
    solids: {
      buehne(g, a) {
        const heim = vorn(a.pieces.length, 1.7, { z: 2.4 });
        const teile = a.pieces.map((p, i) => ({
          obj: F.klotz({ color: p.farbe, shape: p.koerper, size: 'mittel' }),
          heim: heim[i],
        }));
        if (a.level === 3)
          return baueBuehne(g, a, {
            teile,
            ziele: reihe(a.targets.length, 2).map((x, i) => ({
              pos: V(x, 0, -0.9),
              obj: D.schattenkarte(a.targets[i].form),
              liegt: () => V(x, 0, -0.1),
            })),
          });
        const R = V(-2, 0, -0.8);
        const T = V(2.3, 0, -0.8);
        return baueBuehne(g, a, {
          teile,
          ziele: [
            { pos: R, obj: D.rampe(), liegt: (k) => R.clone().add(V(-1.25 + k * 0.55, hoch(1.42 - k * 0.32), 0.05)) },
            { pos: T, obj: D.turm(), liegt: (k) => T.clone().add(V(0, hoch(1.4 + k * 0.72), 0.05 + k * 0.02)) },
          ],
          async fertig(zug, b) {
            const rollt = zug.lying(0).map((id) => b.teile.get(id));
            ton.hops();
            await Promise.all(
              rollt.map((o, i) => gleite(o, V(1.0 - i * 0.9, 0, 0.5), { dur: 0.9 + i * 0.2, ease: (t) => t * t })),
            );
            ton.fertig();
            await Promise.all(zug.lying(1).map((id) => hops(b.teile.get(id), { mal: 2, hoch: 0.25 })));
          },
        });
      },
    },
  },
};

/** Vom Wenigsten zum Meisten auf drei Sockel, die mit ihrem Zeichen wachsen. */
function aufSockel(g, a, was, ding, mehr) {
  const n = a.targets.length;
  const xs = reihe(n, 2.2);
  const heim = vorn(n, 2.2, { z: 3 });
  const rang = (i) => (n === 2 ? [0, 2][i] : i);
  return baueBuehne(g, a, {
    teile: a.pieces.map((p, i) => ({ obj: ding(p), heim: heim[i] })),
    ziele: xs.map((x, i) => ({
      pos: V(x, 0, was === 'tropfen' ? -0.8 : -0.1),
      obj: D.sockel(was, rang(i)),
      liegt: () => V(x, hoch(D.sockelhoehe(rang(i))), was === 'tropfen' ? -0.78 : -0.08),
    })),
    ...mehr,
  });
}
