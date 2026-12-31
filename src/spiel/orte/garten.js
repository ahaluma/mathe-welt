import * as F from '../formen.js';
import * as D from '../dinge.js';
import { gleite, hops } from '../ablauf.js';
import { ton } from '../ton.js';
import { V, baueBuehne, reihe, vorn } from './buehne.js';

const welle = async (dinge) => {
  ton.fertig();
  await Promise.all(dinge.map((o, i) => hops(o, { mal: 2, hoch: 0.4, delay: i * 0.09 })));
};

export const garten = {
  id: 'garten',
  waechst: 'garten',
  platz: V(11.5, 0, 24),
  breite: 4.7,
  zeichen: '🌷',
  baue(g) {
    const haus = D.laden('giesskanne', 0xcfe6c4, F.FARBE.wald);
    haus.position.set(1.8, 0, -4.8);
    const wirt = F.figur({ fell: 0xd9b48f, bauch: 0xfff1e0, kleid: 0x4f9d4a, ohren: 'rund' });
    wirt.position.set(-1.4, 0, -3.4);
    g.add(haus, wirt);
    return { wirt, haus, weicht: [], regt: (t) => (wirt.position.y = Math.abs(Math.sin(t * 6)) * 0.35) };
  },
  spiele: {
    pattern: {
      buehne(g, a) {
        const xs = reihe(a.reihe.length, 1.08);
        const breite = a.reihe.length > 7 ? 5.2 : 4.7;
        const fest = a.reihe.map((art, i) => (a.targets.some((t) => t.at === i) ? null : [D.pflanze(art), V(xs[i], 0, -0.6)])).filter(Boolean); // prettier-ignore
        const heim = vorn(a.pieces.length, 1.5, { z: 2.4 });
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.pflanze(p.art), heim: heim[i] })),
          breite,
          ziele: a.targets.map((t) => ({ pos: V(xs[t.at], 0, -0.6), obj: D.rahmen(0.95, 1.2) })),
          deko: [[D.beet(a.reihe.length, 1.08), V(0, 0, -0.6)], ...fest],
          fertig: (zug, b) => welle([...fest.map(([o]) => o), ...[...zug.placed.keys()].map((id) => b.teile.get(id))]),
        });
      },
    },
    'pattern-error': {
      buehne(g, a) {
        const xs = reihe(a.reihe.length, 0.98);
        const heim = vorn(a.pieces.length, 1.5, { z: 2.4 });
        return baueBuehne(g, a, {
          breite: a.reihe.length > 8 ? 5.2 : 4.7,
          teile: a.pieces.map((p, i) => ({ obj: D.pflanze(p.art), heim: heim[i] })),
          ziele: a.reihe.map((art, i) => ({ pos: V(xs[i], 0, -0.6), obj: D.pflanze(art) })),
          deko: [[D.beet(a.reihe.length, 0.98), V(0, 0, -0.6)]],
          async fertig(zug, b) {
            const [[teil, ziel]] = zug.placed;
            const alt = b.zielding(ziel);
            await gleite(alt, alt.position.clone().add(V(0.6, 0, -2.4)), { dur: 0.5, hoch: 1.5 });
            alt.visible = false;
            await welle(a.targets.map((t) => (t.id === ziel ? b.teile.get(teil) : b.zielding(t.id))));
          },
        });
      },
    },
    'pattern-copy': {
      buehne(g, a) {
        const n = a.reihe.length;
        const xs = reihe(n, 1.2);
        const heim = vorn(n, 1.2, { z: 2.7 });
        const oben = a.reihe.map((art, i) => [D.pflanze(art), V(xs[i], 0, -2.4)]);
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.pflanze(p.art), heim: heim[i] })),
          ziele: xs.map((x) => ({ pos: V(x, 0, 0), obj: D.rahmen(1, 1.2) })),
          deko: [[D.beet(n, 1.2), V(0, 0, -2.4)], [D.beet(n, 1.2), V(0, 0, 0)], ...oben], // prettier-ignore
          fertig: (zug, b) => welle([...oben.map(([o]) => o), ...[...zug.placed.keys()].map((id) => b.teile.get(id))]),
        });
      },
    },
    'pattern-transfer': {
      buehne(g, a) {
        const n = a.reihe.length;
        const xs = reihe(n, 1.15);
        const heim = vorn(a.pieces.length, 1.5, { z: 2.6 });
        const oben = a.reihe.map((art, i) => [D.pflanze(art), V(xs[i], 0, -1.9)]);
        const unten = a.tiere.map((art, i) => (a.targets.some((t) => t.at === i) ? null : [D.tier(art), V(xs[i], 0, -0.1)])).filter(Boolean); // prettier-ignore
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.tier(p.art), heim: heim[i] })),
          ziele: a.targets.map((t) => ({ pos: V(xs[t.at], 0, -0.1), obj: D.rahmen(1.05, 1) })),
          deko: [[D.beet(n, 1.15), V(0, 0, -1.9)], ...oben, ...unten],
          fertig: (zug, b) => welle([...unten.map(([o]) => o), ...[...zug.placed.keys()].map((id) => b.teile.get(id))]),
        });
      },
    },
  },
};
