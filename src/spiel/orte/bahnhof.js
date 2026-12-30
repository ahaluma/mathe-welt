import * as F from '../formen.js';
import * as D from '../dinge.js';
import { ablauf, gleite, hops, weich } from '../ablauf.js';
import { ton } from '../ton.js';
import { maleZug } from '../schilder.js';
import { V, baueBuehne, kartenwahl, reihe, schild, vorn, zahlenschild } from './buehne.js';

const { FARBE } = F;
/** Dreht ein Fahrzeug quer, mit der Nase nach links. */
const quer = (o) => {
  o.rotation.y = -Math.PI / 2;
  return o;
};
function gleis(g, x) {
  g.add(F.schienen());
  const lok = quer(F.lok());
  lok.position.set(x, 0, -0.8);
  g.add(lok);
  return { lok, regt: (t) => (lok.position.y = Math.abs(Math.sin(t * 6)) * 0.16) };
}
function zahlWagen(zahl, punkte) {
  const t = F.tafel((x, w, h) => F.maleZahl(x, w, h, punkte ? { n: zahl, look: 'wuerfel' } : { zahl }), {
    w: 0.95,
    h: 0.8,
  });
  t.position.set(0, 0.66, 0.56);
  return F.gruppe(quer(F.wagen()), t);
}
async function abfahrt(zug, richtung) {
  ton.tuut();
  await ablauf.warte(0.5);
  let puff = 0;
  const start = zug.map((o) => o.position.x);
  await ablauf.lauf(
    2.2,
    (_, t) => {
      const weit = 15 * t * t;
      zug.forEach((o, i) => (o.position.x = start[i] + richtung * weit));
      if (t * 10 > puff) {
        puff++;
        ton.tschuff();
      }
    },
    { ease: weich },
  );
}

const zahlenzug = {
  mit: ({ lok }) => [lok],
  buehne(g, a, { lok }) {
    const xs = a.row.map((_, i) => -4.2 + (i + 1) * (8.4 / a.row.length));
    const ort = (i) => V(xs[i], 0, -0.8);
    const fest = a.row.map((n, i) => (a.targets.some((t) => t.at === i) ? null : [zahlWagen(n, a.dots), ort(i)]));
    const heim = vorn(a.pieces.length, 2, { z: 2.4 });
    return baueBuehne(g, a, {
      teile: a.pieces.map((p, i) => ({ obj: zahlWagen(p.number, a.dots), heim: heim[i] })),
      ziele: a.targets.map((t) => ({ pos: ort(t.at), obj: F.geist(), liegt: () => ort(t.at) })),
      deko: fest.filter(Boolean),
      async fertig(zug, b) {
        a.targets.forEach((t) => (b.zielding(t.id).visible = false));
        await abfahrt([lok, ...fest.filter(Boolean).map(([o]) => o), ...[...zug.placed.keys()].map((id) => b.teile.get(id))], -1); // prettier-ignore
        ton.fertig();
      },
      ende: () => lok.position.set(-4.5, 0, -0.8),
    });
  },
};

/** Das Depot: Züge aus Zahlen, vorwärts und rückwärts. */
export const depot = {
  id: 'depot',
  waechst: 'number-sequence',
  platz: V(10.5, 0, -6),
  breite: 5.1,
  zeichen: '🚂',
  baue(g) {
    const da = gleis(g, -4.5);
    return { ...da, weicht: [da.lok] };
  },
  spiele: {
    'number-sequence': zahlenzug,
    'count-back': zahlenzug,
    'one-more': {
      mit: ({ lok }) => [lok],
      buehne(g, a, { lok }) {
        const wagen = quer(F.wagen(FARBE.blau));
        wagen.scale.setScalar(2.3);
        const W = V(-1.6, 0, -0.8);
        // Zwei Reihen zu fünft; die hintere schaut über die vordere.
        const sitz = (k) => W.clone().add(V(((k % 5) - 2) * 0.46, k < 5 ? 1.0 : 1.5, k < 5 ? 0 : -0.28));
        const kueken = Array.from({ length: a.n }, (_, i) => {
          const o = F.kueken();
          o.scale.setScalar(1.15);
          return [o, sitz(i)];
        });
        const draussen = V(1.6, 0, 0.2);
        const wer = a.plus > 0 ? F.kueken() : kueken.at(-1)[0];
        if (a.plus > 0) {
          wer.scale.setScalar(1.35);
          wer.rotation.y = -Math.PI / 2;
        }
        const pfeil = D.pfeil();
        const deko = [[wagen, W], ...kueken, [pfeil, a.plus > 0 ? V(1.35, 2, 0) : sitz(a.n - 1).add(V(1.1, 0.9, 0))]];
        if (a.plus > 0) deko.push([wer, draussen]);
        const b = baueBuehne(g, a, {
          breite: 5,
          ...kartenwahl(a, { karte: (p) => D.karte({ n: p.n, look: a.karten }, { w: 1.4, h: 1.3 }), abstand: 2, w: 1.5, h: 1.4, pos: V(3.6, 0, -0.5) }), // prettier-ignore
          deko,
          // Wer ein- oder aussteigen will, hüpft, und der Pfeil zeigt, wohin.
          los: async (b) => {
            pfeil.rotation.z = a.plus > 0 ? Math.PI : 0;
            while (!b.vorbei && !b.faehrt) {
              await ablauf.warte(1.2);
              if (b.vorbei || b.faehrt) return;
              hops(pfeil, { mal: 2, hoch: 0.2, dur: 0.35 });
              await hops(wer, { mal: 2, hoch: 0.35, dur: 0.35 });
            }
          },
          async fertig() {
            b.faehrt = true;
            pfeil.visible = false;
            ton.piep();
            await gleite(wer, a.plus > 0 ? sitz(a.n) : draussen, { dur: 0.8, hoch: 1.3 });
            ton.fertig();
            const mit = a.plus > 0 ? [...kueken.map(([o]) => o), wer] : kueken.slice(0, -1).map(([o]) => o);
            await abfahrt([lok, wagen, ...mit], -1);
          },
          ende: () => lok.position.set(-4.5, 0, -0.8),
        });
        return b;
      },
    },
  },
};

/** Der Bahnsteig: der wievielte Wagen, welches Fach, wie spät, was zuerst. */
export const bahnsteig = {
  id: 'bahnsteig',
  waechst: 'ordinal',
  platz: V(10.5, 0, 6.5),
  breite: 4.7,
  zeichen: '🎫',
  baue(g) {
    const da = gleis(g, -3.9);
    const haus = F.haus(0xf6d6c2, 0x3b7dd8);
    haus.position.set(3.4, 0, -4);
    g.add(haus);
    return { ...da, haus, weicht: [da.lok] };
  },
  spiele: {
    ordinal: {
      mit: ({ lok }) => [lok],
      buehne(g, a, { lok }) {
        const links = a.from === 'links';
        const abstand = 7.4 / 5;
        const lx = (a.wagons * abstand) / 2 + 0.2;
        lok.position.x = links ? -lx : lx;
        lok.rotation.y = links ? -Math.PI / 2 : Math.PI / 2;
        const xs = reihe(a.wagons, abstand).map((x) => x + (links ? 0.4 : -0.4));
        const gast = F.figur({ fell: 0xb0703c, bauch: 0xe9c9a0, kleid: FARBE.gelb, ohren: 'spitz' });
        gast.scale.setScalar(0.85);
        return baueBuehne(g, a, {
          teile: [{ obj: gast, heim: V(0, 0, 2.2) }],
          ziele: xs.map((x) => ({
            pos: V(x, 0, -0.8),
            mitte: V(x, 0.3, -0.8),
            obj: F.gruppe(quer(F.wagen())),
            liegt: () => V(x, 0.3, -0.8),
          })),
          deko: [[schild((x, w, h) => maleZug(x, w, h, a), 3, 1.7), V(-0.2, 0, -2.6)]],
          async fertig(_, b) {
            await abfahrt([lok, ...a.targets.map((t) => b.zielding(t.id)), gast], links ? -1 : 1);
            ton.fertig();
          },
          ende() {
            lok.position.set(-3.9, 0, -0.8);
            lok.rotation.y = -Math.PI / 2;
          },
        });
      },
    },
    numerals: {
      buehne(g, a) {
        const xs = reihe(a.targets.length, 1.65);
        const sage = () => ton.sage(a.richtig);
        const b = baueBuehne(g, a, {
          teile: [{ obj: D.koffer(a.richtig), heim: V(0, 0, 2.2) }],
          ziele: xs.map((x, i) => ({
            pos: V(x, 0, -0.8),
            obj: D.fach(a.targets[i].n),
            liegt: () => V(x, 0.15, -0.72),
          })),
          los: () => ablauf.warte(0.6).then(sage),
          async fertig(zug) {
            sage();
            ton.fertig();
            await hops(b.zielding([...zug.placed.values()][0]), { mal: 2, hoch: 0.25 });
          },
        });
        return b;
      },
    },
    clock: {
      buehne(g, a) {
        const b = baueBuehne(g, a, {
          ...kartenwahl(a, { karte: (p) => D.uhr(p.n, a.ziffern), abstand: 2.4, w: 2, h: 2, pos: V(1.4, 0, -0.6) }), // prettier-ignore
          deko: [[zahlenschild({ zahl: a.richtig }, 1.9, 1.7), V(-1.6, 0, -0.9)]],
          tipps: [{ p: V(-1.6, 2, -0.9), r: 1, tipp: () => ton.sage(a.richtig, 'Uhr') }],
          async fertig(zug) {
            ton.sage(a.richtig, 'Uhr');
            ton.tuut();
            await hops(b.teile.get([...zug.placed.keys()][0]), { mal: 3, hoch: 0.3 });
          },
        });
        return b;
      },
    },
    'first-then': {
      buehne(g, a) {
        const n = a.targets.length;
        const xs = reihe(n, 2.1);
        const heim = vorn(n, 2.1, { z: 2.6 });
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.geschichte(a.geschichte, p.art), heim: heim[i], gross: true })),
          ziele: xs.map((x) => ({ pos: V(x, 0, -0.5), obj: D.rahmen(1.7, 1.7) })),
          // Ein, zwei, drei Punkte über den Plätzen: von links nach rechts.
          deko: xs.map((x, i) => [zahlenschild({ n: i + 1, look: 'reihe' }, 1.1, 0.6), V(x, 0, -1.5)]),
          async fertig(zug, b) {
            const folge = a.targets.map((t) => b.teile.get(zug.lying(t.id)[0]));
            for (const o of folge) {
              ton.leg();
              await hops(o, { hoch: 0.5, dur: 0.4 });
            }
            ton.fertig();
          },
        });
      },
    },
  },
};
