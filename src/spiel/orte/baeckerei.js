import * as F from '../formen.js';
import * as D from '../dinge.js';
import { ablauf, gleite, hops, wackel } from '../ablauf.js';
import { ton } from '../ton.js';
import { V, baueBuehne, kartenwahl, nur, reihe, verdeckt, vorn, zahlenschild } from './buehne.js';
import { zuVielZuWenig } from './wiese.js';

const BAER = { fell: 0x8a5a3a, bauch: 0xe2bf98, ohren: 'rund' };
const baer = (kleid) => {
  const b = F.figur({ ...BAER, kleid });
  b.scale.setScalar(0.95);
  return b;
};
/** Zwei Reihen zu fünf auf dem Blech, darunter ist noch Platz für zu viele. */
const zelle = (i, z = -0.75) => V(((i % 5) - 2) * 0.82, 0, z - 0.42 + Math.floor(i / 5) * 0.84);
const einReihig = (i, z = -0.75) => V(((i % 5) - 2) * 0.82, 0, z + Math.floor(i / 5) * 0.7);
const aufTeller = (x, z) => (k) => V(x + ((k % 3) - 1) * 0.56, 0, z - 0.45 + Math.floor(k / 3) * 0.45);

const freunde = {
  buehne(g, a) {
    const platz = a.ganz === 5 ? einReihig : zelle;
    const kekse = Array.from({ length: a.schon }, (_, i) => [D.keks(), platz(i)]);
    const pos = V(0, 0, -0.6);
    const v = a.deckel ? verdeckt({ haube: D.haube(4.7, a.ganz === 5 ? 1.5 : 1.9), pos, zeigen: a.zeigen, immer: a.zeigen > 0 }) : null; // prettier-ignore
    const deko = [
      [D.blech(a.ganz, 4.6, a.ganz === 5 ? 1.2 : 2), V(0, 0, -0.75)],
      [zahlenschild({ zahl: a.ganz, n: a.ganz, look: 'fuenfer' }, 1.7, 1.5), V(-3.6, 0, -1.3)],
      ...kekse,
    ];
    if (v) deko.push([v.haube, pos]);
    if (a.ziffer) {
      // Auf der Haube steht, wie viele schon darunter sind.
      const t = F.tafel((x, w, h) => F.maleZahl(x, w, h, { zahl: a.schon }), { w: 0.95, h: 0.8 });
      t.position.set(0, 0.35, 0);
      t.userData.tiefe = 1.2;
      v.haube.add(t);
    }
    const b = baueBuehne(g, a, {
      breite: 4.8,
      ...kartenwahl(a, { karte: (p) => D.karte({ n: p.n, look: 'fuenfer', bild: 'keks' }, { w: 1.9, h: 1.2 }), abstand: 2.3, w: 2, h: 1.3, pos: V(3.6, 0, -0.5) }), // prettier-ignore
      deko,
      tipps: v ? [{ p: V(0, 0.7, -0.5), r: 1.7, tipp: () => v.tipp(b) }] : [],
      los: v?.los,
      async fertig() {
        if (v) await v.weg();
        // Die Tüte füllt genau die leeren Plätze.
        const neu = Array.from({ length: a.richtig }, () => b.lege(D.keks(), V(3.6, 0.4, -0.4)));
        await Promise.all(
          neu.map((o, i) => gleite(o, platz(a.schon + i), { dur: 0.5, hoch: 1, delay: 0.2 + i * 0.12 })),
        );
        ton.fertig();
        await Promise.all([...kekse.map(([o]) => o), ...neu].map((o, i) => hops(o, { mal: 2, hoch: 0.3, delay: i * 0.04 }))); // prettier-ignore
      },
    });
    return b;
  },
};

export const baeckerei = {
  id: 'baeckerei',
  waechst: 'baeckerei',
  platz: V(-1.5, 0, 17.5),
  breite: 4.6,
  zeichen: '🥨',
  baue(g) {
    const haus = D.laden('brezel', 0xf7dcae, F.FARBE.rot);
    haus.position.set(1.6, 0, -4.7);
    const wirt = F.figur({ ...BAER, kleid: 0xfffaf0 });
    wirt.position.set(-1.4, 0, -3.3);
    g.add(haus, wirt);
    return { wirt, haus, weicht: [wirt], regt: (t) => (wirt.position.y = Math.abs(Math.sin(t * 6)) * 0.35) };
  },
  spiele: {
    complete: {
      buehne(g, a) {
        const heim = vorn(a.pieces.length, 0.85, { z: 2.1 });
        const liegt = (k) => zelle(a.schon + k);
        const schon = Array.from({ length: a.schon }, (_, i) => [D.keks(), zelle(i)]);
        return baueBuehne(g, a, {
          teile: a.pieces.map((_, i) => ({ obj: D.keks(), heim: heim[i] })),
          ziele: [{ pos: V(0, 0, -0.75), liegt }],
          deko: [
            [D.blech(0, 4.6, 2.2), V(0, 0, -0.75)],
            [zahlenschild({ zahl: a.level > 1 ? a.summe : null, n: a.summe, look: a.look }), V(-3.4, 0, -1.4)],
            ...schon,
          ],
          glocke: V(3.4, 0, -0.5),
          falsch: (zug, b) => zuVielZuWenig(zug, b, a.want, liegt, F.leeresEi),
          async fertig(zug, b) {
            ton.fertig();
            const alle = [...schon.map(([o]) => o), ...zug.lying(0).map((id) => b.teile.get(id))];
            await Promise.all(alle.map((o, i) => hops(o, { mal: 2, hoch: 0.35, delay: i * 0.05 })));
          },
        });
      },
    },
    'five-friends': freunde,
    'ten-friends': freunde,
    share: {
      buehne(g, a) {
        const xs = reihe(a.targets.length, 2.7);
        const heim = vorn(a.pieces.length, 0.85, { z: 2.4 });
        const baeren = xs.map((_, i) => baer([0xe4513d, 0x3b7dd8, 0xf7c331][i]));
        return baueBuehne(g, a, {
          breite: a.targets.length > 2 ? 5.4 : 4.6,
          teile: a.pieces.map((_, i) => ({ obj: D.keks(), heim: heim[i] })),
          ziele: xs.map((x) => ({ pos: V(x, 0, -0.4), obj: D.teller(1.2), liegt: aufTeller(x, -0.4) })),
          deko: baeren.map((o, i) => [o, V(xs[i], 0, -1.8)]),
          glocke: V(a.targets.length > 2 ? 4.3 : 3.4, 0, 0.6),
          async falsch(zug) {
            ton.boing();
            // Wer weniger hat als ein anderer, wackelt.
            const n = a.targets.map((t) => zug.lying(t.id).length);
            const wenig = baeren.filter((_, i) => n[i] < Math.max(...n));
            await Promise.all((wenig.length ? wenig : baeren).map((o) => wackel(o, { dur: 1, stark: 0.2 })));
          },
          async fertig() {
            ton.fertig();
            await Promise.all(baeren.map((o, i) => hops(o, { mal: 3, hoch: 0.5, delay: i * 0.1 })));
          },
        });
      },
    },
    double: {
      buehne(g, a) {
        const xs = [-2.9, -0.1];
        const zwillinge = xs.map(() => baer(0x3b7dd8));
        const kekse = xs.map((x) => Array.from({ length: a.halb }, (_, i) => [D.keks(), aufTeller(x, -0.4)(i)]));
        const pos = V(xs[1], 0, -0.3);
        const v = a.haube ? verdeckt({ haube: D.haube(2.7, 1.3), pos, zeigen: 0, immer: false }) : null;
        const deko = [
          ...xs.map((x) => [D.teller(1.2), V(x, 0, -0.4)]),
          ...zwillinge.map((o, i) => [o, V(xs[i], 0, -1.8)]),
          ...kekse.flat(),
        ];
        if (v) deko.push([v.haube, pos]);
        const b = baueBuehne(g, a, {
          breite: 4.8,
          ...kartenwahl(a, { karte: (p) => D.karte({ n: p.n, look: a.karten, bild: 'keks' }, { w: 1.9, h: 1.3 }), abstand: 2.3, w: 2, h: 1.4, pos: V(3.4, 0, -0.5) }), // prettier-ignore
          deko,
          tipps: v ? [{ p: V(xs[1], 0.5, -0.3), r: 1.2, tipp: () => v.tipp(b) }] : [],
          async fertig() {
            if (v) await v.weg();
            ton.fertig();
            await Promise.all([...kekse.flat().map(([o]) => o), ...zwillinge].map((o) => hops(o, { mal: 2, hoch: 0.4 }))); // prettier-ignore
          },
        });
        return b;
      },
    },
    'take-away': {
      buehne(g, a) {
        const mitte = -0.75;
        const kekse = Array.from({ length: a.n }, (_, i) => [D.keks(), zelle(i, mitte)]);
        const vogel = F.kueken();
        vogel.scale.setScalar(1.7);
        vogel.rotation.y = -Math.PI / 2;
        const V0 = V(-3.2, 0, 0.5);
        const geholt = (i) => V(-4.05 + (i % 2) * 0.55, 0, 1.35 + Math.floor(i / 2) * 0.45);
        const pos = V(0.2, 0, -0.6);
        const haube = a.haube ? D.haube(4.7, 1.9) : null;
        const deko = [
          [D.blech(0, 4.6, 2.2), V(0, 0, mitte)],
          [vogel, V0],
          [zahlenschild({ zahl: a.n, n: a.level < 3 ? a.n : 0, look: 'fuenfer' }, 1.6, 1.4), V(-3.6, 0, -1.4)],
          ...kekse,
        ];
        if (haube) deko.push([haube, pos.clone().setY(6)]);
        const b = baueBuehne(g, a, {
          breite: 4.8,
          ...kartenwahl(a, { karte: (p) => D.karte({ n: p.n, look: a.karten, bild: 'keks' }, { w: 1.6, h: 1.3 }), abstand: 2.1, w: 1.7, h: 1.4, pos: V(3.5, 0, -0.5) }), // prettier-ignore
          deko,
          // Alle sind zu sehen, die Haube geht zu, der Vogel holt sich seine Kekse.
          los: async (b) => {
            await nur(
              b,
              () => ablauf.warte(1.8),
              () => haube && gleite(haube, pos, { dur: 0.4 }),
              ...kekse.slice(-a.weg).map(([o], i) => () => (ton.piep(), hops(vogel, { hoch: 0.5, dur: 0.45 }), gleite(o, geholt(i), { dur: 0.45, hoch: 1.6 }))), // prettier-ignore
            );
          },
          async fertig() {
            if (haube) await gleite(haube, pos.clone().setY(6), { dur: 0.5 });
            ton.fertig();
            await Promise.all(kekse.slice(0, -a.weg).map(([o], i) => hops(o, { mal: 2, hoch: 0.35, delay: i * 0.08 })));
          },
        });
        return b;
      },
    },
    'five-frame': {
      buehne(g, a) {
        // Vorn die zwei Stangen, darunter die einzelnen Brötchen.
        const heim = [V(-1.4, 0, 2.1), V(1.4, 0, 2.1), ...reihe(4, 1.1).map((x) => V(x, 0, 3))];
        const liegt = (k) => V(k < 2 ? 0 : reihe(4, 0.9)[k - 2], 0, k < 2 ? -1.5 + k * 0.65 : -0.15);
        return baueBuehne(g, a, {
          breite: 4.8,
          teile: a.pieces.map((p, i) => ({ obj: D.stange(p.wert), heim: heim[i] })),
          ziele: [{ pos: V(0, 0, -0.75), liegt: (k, teil) => stangenplatz(liegt, a, k, teil) }],
          deko: [
            [D.blech(0, 4.6, 2.4), V(0, 0, -0.75)],
            [zahlenschild({ zahl: a.n, n: a.punkte ? a.n : 0, look: 'fuenfer' }), V(-3.5, 0, -1.4)],
          ],
          glocke: V(3.4, 0, -0.5),
        });
      },
    },
    split: {
      buehne(g, a) {
        const xs = [-1.85, 1.85];
        const z = -0.3;
        const heim = vorn(a.pieces.length, 0.85, { z: 2.3 });
        const viele = (x) => (k) => V(x + ((k % 4) - 1.5) * 0.52, 0, z - 0.5 + Math.floor(k / 4) * 0.42);
        const zeig = (n) => (a.ziffer ? { zahl: n } : { n, look: 'wuerfel' });
        const deko = a.teile.map((n, i) => n && [zahlenschild(zeig(n), 1.2, 1), V(xs[i], 0, -1.7)]).filter(Boolean);
        if (a.summe) deko.push([zahlenschild({ zahl: a.summe, n: a.ziffer ? 0 : a.summe, look: 'fuenfer' }, 1.5, 1.3), V(0, 0, -2)]); // prettier-ignore
        return baueBuehne(g, a, {
          breite: 4.6,
          teile: a.pieces.map((_, i) => ({ obj: D.keks(), heim: heim[i] })),
          ziele: xs.map((x) => ({ pos: V(x, 0, z), obj: D.teller(1.35), liegt: viele(x) })),
          deko,
          glocke: V(4, 0, 0),
        });
      },
    },
  },
};

/** Stangen liegen hinten übereinander, einzelne Brötchen davor in einer Reihe. */
function stangenplatz(liegt, a, k, teil) {
  const p = a.pieces.find((x) => x.id === teil);
  if (!p) return liegt(k);
  const gleiche = a.pieces.filter((x) => x.wert === p.wert);
  return liegt(gleiche.indexOf(p) + (p.wert === 5 ? 0 : 2));
}
