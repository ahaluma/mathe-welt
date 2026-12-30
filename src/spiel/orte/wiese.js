import * as F from '../formen.js';
import * as D from '../dinge.js';
import { ablauf, gleite, hops, wackel, wachse } from '../ablauf.js';
import { ton } from '../ton.js';
import { V, baueBuehne, kartenwahl, nur, reihe, verdeckt, vorn, zahlenschild } from './buehne.js';

/** Körbe auf der Wiese: sortieren, vergleichen, Reihen verschieben, in Gläser schauen. */
export const koerbe = {
  id: 'koerbe',
  waechst: 'sort',
  platz: V(-10.5, 0, 7),
  breite: 4.3,
  zeichen: '🧺',
  baue(g) {
    const stehen = [-2.8, 0, 2.8].map((x) => {
      const k = F.korb();
      k.position.set(x, 0, -0.5);
      g.add(k);
      return k;
    });
    return {
      koerbe: stehen,
      weicht: stehen,
      regt: (t) => stehen.forEach((k, i) => (k.rotation.z = Math.sin(t * 6 + i) * 0.09)),
    };
  },
  spiele: {
    sort: {
      mit: ({ koerbe }) => koerbe,
      buehne(g, a, { koerbe }) {
        koerbe.forEach((k) => (k.rotation.z = 0));
        const heim = vorn(a.pieces.length, a.pieces.length > 3 ? 1.3 : 1.8, { z: 2.5 });
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: F.klotz(p), heim: heim[i] })),
          ziele: koerbe.map((k) => {
            const pos = k.position.clone().setY(0.2);
            return { pos, liegt: (i) => pos.clone().add(V(i ? 0.36 : -0.36, 0, 0)) };
          }),
          // Über jedem Korb steht auf einem Pfosten, was hinein soll.
          deko: a.targets.map((t, i) => {
            const m = F.klotz({ color: 'grau', shape: 'kugel', size: 'mittel', [a.feature]: t.value });
            m.position.y = 1.5;
            return [F.gruppe(F.pfosten(), m), V(koerbe[i].position.x, 0, -1.8)];
          }),
          async fertig() {
            ton.fertig();
            await Promise.all(koerbe.map((k, i) => hops(k, { mal: 2, hoch: 0.4, delay: i * 0.1 })));
          },
        });
      },
    },
    'compare-sets': {
      buehne(g, a) {
        const n = a.targets.length;
        const xs = reihe(n, 3);
        const heim = vorn(n, 2.9, { z: 2.5 });
        // Je größer das Huhn, desto größer der Hunger.
        const huehner = xs.map((_, i) => {
          const h = F.huhn();
          h.scale.setScalar(n === 2 ? [0.62, 1.25][i] : [0.55, 0.9, 1.3][i]);
          return h;
        });
        return baueBuehne(g, a, {
          breite: n > 2 ? 5.4 : 4.3,
          teile: a.pieces.map((p, i) => ({
            obj: D.karte({ n: p.n, look: p.look, bild: 'apfel', weit: p.look === 'reihe' && !p.weit ? 0.62 : 1 }, { w: 2.5, h: 1.25 }), // prettier-ignore
            heim: heim[i],
            gross: true,
          })),
          ziele: xs.map((x) => ({ pos: V(x, 0, 0.1), obj: D.rahmen(2.5, 1.25) })),
          deko: huehner.map((h, i) => [h, V(xs[i], 0, -2)]),
          async fertig() {
            ton.gack();
            ton.fertig();
            await Promise.all(huehner.map((h, i) => hops(h, { mal: 3, hoch: 0.4, delay: i * 0.1 })));
          },
        });
      },
    },
    conserve: {
      buehne(g, a) {
        const n = Math.max(a.oben, a.unten);
        const M = -1.1; // links die beiden Reihen, rechts der Platz für die Karte
        const eng = reihe(n, 0.72).map((x) => x + M);
        const oben = eng.map(() => F.kueken());
        const unten = eng.map(() => F.apfel());
        unten.forEach((o) => o.scale.setScalar(1.35));
        const z = { oben: -2.2, unten: -0.9 };
        const y = { oben: 0, unten: 0.25 };
        const zieh = async (b) => {
          const wer = { oben, unten };
          // Erst steht jedes Küken bei seinem Apfel. Dann geht vielleicht eines weg, und eine Reihe wird lang.
          await nur(
            b,
            () => ablauf.warte(1.6),
            () => {
              const kommt = a.oben < n ? oben : a.unten < n ? unten : null;
              if (!kommt) return null;
              ton.hops();
              return gleite(
                kommt.at(-1),
                kommt
                  .at(-1)
                  .position.clone()
                  .add(V(3.2, 0, -1.5)),
                { dur: 0.8, hoch: 1 },
              ).then(() => (kommt.at(-1).visible = false));
            },
            () => {
              const da = a[a.weit];
              const weit = reihe(da, Math.min(1.2, 5.6 / da)).map((x) => x + M);
              return Promise.all(wer[a.weit].slice(0, da).map((o, i) => gleite(o, V(weit[i], y[a.weit], z[a.weit]), { dur: 1 }))); // prettier-ignore
            },
          );
        };
        return baueBuehne(g, a, {
          ...kartenwahl(a, { karte: (p) => D.wippenkarte(p.n), abstand: 2, w: 1.7, h: 1.4, pos: V(3.2, 0, -0.7) }),
          breite: 4.8,
          deko: [
            ...oben.map((o, i) => [o, V(eng[i], y.oben, z.oben)]),
            ...unten.map((o, i) => [o, V(eng[i], y.unten, z.unten)]),
          ],
          los: zieh,
          async fertig() {
            // Zum Schluss rückt alles wieder zusammen: Man sieht, wer übrig bleibt.
            const eins = (wer, was, da) => wer.slice(0, da).map((o, i) => gleite(o, V(eng[i], y[was], z[was]), { dur: 0.7 })); // prettier-ignore
            await Promise.all([...eins(oben, 'oben', a.oben), ...eins(unten, 'unten', a.unten)]);
            ton.fertig();
            await Promise.all(oben.slice(0, a.oben).map((o, i) => hops(o, { mal: 2, hoch: 0.4, delay: i * 0.06 })));
          },
        });
      },
    },
    chance: {
      mit: ({ koerbe }) => [koerbe[1]],
      buehne(g, a, { koerbe }) {
        koerbe[1].rotation.z = 0;
        const heim = vorn(a.pieces.length, 2.5, { z: 2.4 });
        const wunsch = F.klotz({ color: a.farbe, shape: 'kugel', size: 'mittel' });
        wunsch.position.y = 1.5;
        const pos = koerbe[1].position.clone();
        return baueBuehne(g, a, {
          teile: a.pieces.map((p, i) => ({ obj: D.glas(a.glaeser[i]), heim: heim[i], gross: true })),
          ziele: [{ pos, liegt: () => V(2.3, 0, -0.6) }],
          deko: [[F.gruppe(F.pfosten(), wunsch), V(0, 0, -1.8)]],
          async fertig(zug, b) {
            const g2 = b.teile.get([...zug.placed.keys()][0]);
            await wackel(g2, { dur: 0.9, stark: 0.2 });
            const kugel = b.lege(F.klotz({ color: a.farbe, shape: 'kugel', size: 'klein' }), V(2.3, 1.6, -0.6));
            await gleite(kugel, pos.clone().setY(0.35), { dur: 0.8, hoch: 1.2 });
            ton.fertig();
            await hops(koerbe[1], { mal: 2, hoch: 0.3 });
          },
        });
      },
    },
  },
};

/** Der Teich: Jede Ente bekommt ein Brot. */
export const teich = {
  id: 'teich',
  waechst: 'one-to-one',
  platz: V(-10, 0, -3),
  breite: 4.1,
  zeichen: '🦆',
  baue(g) {
    const floss = F.floss();
    floss.position.set(0, 0, -1.7);
    const wirt = F.ente();
    wirt.position.set(-2.6, 0, -1.8);
    g.add(floss, wirt);
    return { floss, wirt, weicht: [wirt], regt: (t) => (wirt.position.y = Math.abs(Math.sin(t * 5)) * 0.35) };
  },
  spiele: {
    'one-to-one': {
      buehne(g, a, { floss }) {
        const n = a.want;
        const heim = vorn(a.pieces.length, 0.95, { z: 2 });
        const enten = reihe(n, 1.35).map((x, i) => [F.ente(), V(x, 0, -4.1 + (a.look === 'verstreut' ? [0.3, -0.7, 0.1, -0.9, -0.1][i] : 0))]); // prettier-ignore
        const liegt = (k) => V(((k % 4) - 1.5) * 0.7, 0.3, -1.95 + Math.floor(k / 4) * 0.5);
        // Das Floß bringt die Brote; jede Ente nimmt sich eines.
        const bringen = async (zug, b) => {
          const brote = zug.lying(0).map((id) => b.teile.get(id));
          await Promise.all([floss, ...brote].map((o) => gleite(o, o.position.clone().add(V(0, 0, -1)), { dur: 0.7 })));
          for (let i = 0; i < Math.min(n, brote.length); i++) {
            ton.quak();
            hops(enten[i][0], { hoch: 0.25, dur: 0.3 });
            await gleite(brote[i], enten[i][0].position.clone().add(V(0, 0.95, 0.35)), { dur: 0.3, hoch: 0.5 });
          }
          return brote;
        };
        return baueBuehne(g, a, {
          teile: a.pieces.map((_, i) => ({ obj: F.brot(), heim: heim[i] })),
          ziele: [{ pos: V(0, 0.3, -1.7), liegt }],
          deko: enten,
          glocke: V(3, 0, 0.3),
          async falsch(zug, b) {
            const brote = await bringen(zug, b);
            ton.boing();
            await Promise.all([...enten.slice(brote.length).map(([e]) => e), ...brote.slice(n)].map((o) => wackel(o, { dur: 1.1 }))); // prettier-ignore
            await Promise.all([
              gleite(floss, V(0, 0, -1.7), { dur: 0.6 }),
              ...brote.map((o, i) => gleite(o, liegt(i), { dur: 0.6, hoch: 0.4 })),
            ]);
          },
          async fertig(zug, b) {
            const brote = await bringen(zug, b);
            ton.fertig();
            brote.forEach((o) => (o.visible = false));
            await Promise.all(enten.map(([e], i) => hops(e, { mal: 3, delay: i * 0.07 })));
          },
          ende: () => floss.position.set(0, 0, -1.7),
        });
      },
    },
  },
};

const HUHN = V(0, 0, -1.9);
const imNest = (k) => V(((k % 5) - 2) * 0.45, 0.12 + (k >= 10 ? 0.2 : 0), -0.3 + (Math.floor(k / 5) % 2) * 0.55);

/** Das Nest: Eier zählen, auf einen Blick erkennen, schätzen. */
export const nest = {
  id: 'nest',
  waechst: 'count',
  platz: V(0.5, 0, -10.5),
  breite: 4,
  zeichen: '🥚',
  baue(g) {
    const huhn = F.huhn();
    huhn.position.copy(HUHN);
    const nest = F.nest();
    const stall = F.haus(0xe0b27a, 0x9c5a3c);
    stall.position.set(0, 0, -4.8);
    g.add(huhn, nest, stall);
    return {
      huhn,
      nest,
      haus: stall,
      weicht: [nest, huhn],
      regt: (t) => {
        huhn.position.y = Math.abs(Math.sin(t * 5)) * 0.3;
        huhn.rotation.y = Math.sin(t * 2.5) * 0.4;
      },
    };
  },
  spiele: {
    count: {
      mit: ({ huhn, nest }) => [huhn, nest],
      buehne(g, a, { huhn }) {
        huhn.position.y = huhn.rotation.y = 0;
        const zahl = a.look === 'ziffer' || a.level >= 3 ? a.want : null;
        const heim = vorn(a.pieces.length, 0.85, { z: 2.1 });
        return baueBuehne(g, a, {
          teile: a.pieces.map((_, i) => ({ obj: F.ei(), heim: heim[i] })),
          ziele: [{ pos: V(0, 0.2, 0), liegt: imNest }],
          deko: [[zahlenschild({ zahl, n: a.look === 'ziffer' ? 0 : a.want, look: a.look }), V(-2.4, 0, -1.4)]],
          glocke: V(2.7, 0, -0.4),
          async falsch(zug, b) {
            ton.gack();
            await wackel(huhn, { stark: 0.15 });
            await zuVielZuWenig(zug, b, a.want, imNest, F.leeresEi);
          },
          async fertig() {
            ton.gack();
            await gleite(huhn, V(0, 0.45, -0.1), { hoch: 1, dur: 0.6 });
            ton.fertig();
            await wackel(huhn, { dur: 0.9, stark: 0.12 });
            await gleite(huhn, HUHN, { hoch: 0.8, dur: 0.5 });
          },
          ende: () => huhn.position.copy(HUHN),
        });
      },
    },
    subitize: {
      mit: ({ huhn, nest }) => [huhn, nest],
      buehne(g, a, { huhn }) {
        huhn.rotation.y = 0;
        const sitzt = V(0, 0.2, 0.25);
        huhn.position.copy(sitzt);
        huhn.scale.setScalar(1.2);
        const muster = F.punkte(a.n, a.nest);
        const eier = muster.map(([x, z]) => [F.ei(), V(x * 1.35, 0.12, z * 0.95)]);
        const zeigeEier = (an) => eier.forEach(([e]) => (e.visible = an));
        let offen = false;
        const zeige = async (b, dauer) => {
          if (offen || b.vorbei) return;
          offen = true;
          await nur(
            b,
            () => (zeigeEier(true), ton.gack(), gleite(huhn, HUHN, { hoch: 1, dur: 0.5 })),
            () => ablauf.warte(dauer),
            () => gleite(huhn, sitzt, { hoch: 1, dur: 0.4 }),
            () => zeigeEier(false),
          );
          offen = false;
        };
        const b = baueBuehne(g, a, {
          ...kartenwahl(a, { karte: (p) => D.karte({ n: p.n, look: a.karten }, { w: 1.4, h: 1.3 }), w: 1.5, h: 1.4, pos: V(2.9, 0, -0.4) }), // prettier-ignore
          deko: eier,
          // Das Huhn antippen: Es steht noch einmal auf.
          tipps: [{ p: V(0, 0.8, 0), r: 1.1, tipp: () => zeige(b, a.zeigen) }],
          los: (b) => (zeigeEier(false), nur(b, () => ablauf.warte(0.7), () => zeige(b, a.zeigen))), // prettier-ignore
          async fertig() {
            offen = true;
            zeigeEier(true);
            ton.gack();
            await gleite(huhn, HUHN, { hoch: 1, dur: 0.5 });
            ton.fertig();
            await Promise.all(eier.map(([e], i) => hops(e, { mal: 2, hoch: 0.3, delay: i * 0.12 })));
          },
          ende() {
            huhn.scale.setScalar(1);
            huhn.position.copy(HUHN);
          },
        });
        return b;
      },
    },
    estimate: {
      mit: ({ huhn }) => [huhn],
      buehne(g, a, { huhn }) {
        huhn.position.set(-3.1, 0, -1.2);
        huhn.rotation.y = 0;
        const proReihe = 7;
        const eier = Array.from({ length: a.n }, (_, i) => {
          const r = Math.floor(i / proReihe);
          const e = F.ei();
          e.scale.setScalar(0.85);
          const wackelt = Math.sin(i * 12.9) * 0.09;
          return [e, V((i % proReihe) * 0.52 - 1.55 + (r % 2) * 0.2 + wackelt, 0, -1.5 + r * 0.5 + wackelt)];
        });
        const pos = V(0, 0, -0.75);
        const v = verdeckt({ haube: D.haube(4.6, 2.3), pos, zeigen: a.zeigen });
        const b = baueBuehne(g, a, {
          ...kartenwahl(a, { karte: (p) => D.zahlkarte(p.n), abstand: 2, w: 1.8, h: 2, pos: V(3.35, 0, -0.4) }), // prettier-ignore
          deko: [...eier, [v.haube, pos]],
          breite: 5.1,
          tipps: [{ p: V(0, 0.8, -0.6), r: 1.8, tipp: () => v.tipp(b) }],
          los: v.los,
          async fertig() {
            await v.weg();
            ton.fertig();
            await Promise.all(eier.map(([e], i) => hops(e, { hoch: 0.3, delay: i * 0.03 })));
          },
          ende: () => huhn.position.copy(HUHN),
        });
        return b;
      },
    },
  },
};

/** Zu viel hüpft, zu wenig leuchtet als leerer Platz auf. */
export async function zuVielZuWenig(zug, b, want, liegt, leer) {
  ton.boing();
  if (zug.off > 0)
    return Promise.all(
      zug.lying(0).slice(want).map((id) => hops(b.teile.get(id), { mal: 3, hoch: 0.4, dur: 0.35 })), // prettier-ignore
    );
  const plaetze = Array.from({ length: -zug.off }, (_, i) => {
    const o = leer();
    o.position.copy(liegt(zug.placed.size + i));
    b.g.add(o);
    return o;
  });
  plaetze.forEach((o) => wachse(o, { dur: 0.25 }));
  await Promise.all(plaetze.map((o) => hops(o, { mal: 3, hoch: 0.15, dur: 0.45 })));
  plaetze.forEach(F.weg);
}
