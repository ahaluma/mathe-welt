import * as THREE from 'three';
import * as F from './formen.js';
import { FARBE } from './formen.js';
import { ablauf, gleite, hops, wackel, wachse, weich } from './ablauf.js';
import { ton } from './ton.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const reihe = (n, abstand) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * abstand);

/**
 * Die Spielorte. Jeder hat einen Platz im Tal und baut für eine Aufgabe seine Bühne auf.
 *
 * Station: { skill, platz, breite, zeichen, baue(g) }
 *   breite:  so weit reicht die Bühne nach links und rechts; danach richtet sich die Kamera
 *   zeichen: das Bild in der Blase am Bildrand
 *   baue:    stellt hin, was immer dort steht; gibt { regt(t), buehne(aufgabe) }
 * Bühne: { teile: Map id -> Ding, ziel(id): Mitte, liegt(id, k): Platz des k-ten Teils dort,
 *   glocke?, falsch?(zug), fertig(zug) }. Alle Orte sind relativ zur Station.
 */
export const STATIONEN = [
  {
    skill: 'sort',
    platz: V(-10.5, 0, 7),
    breite: 4.3,
    zeichen: '🧺',
    baue(g) {
      const koerbe = [-2.8, 0, 2.8].map((x) => {
        const k = F.korb();
        k.position.set(x, 0, -0.5);
        g.add(k);
        return k;
      });
      return {
        regt: (t) => koerbe.forEach((k, i) => (k.rotation.z = Math.sin(t * 6 + i) * 0.09)),
        buehne(a) {
          koerbe.forEach((k) => (k.rotation.z = 0));
          const teile = new Map();
          const heim = reihe(a.pieces.length, a.pieces.length > 3 ? 1.3 : 1.8);
          a.pieces.forEach((p, i) => setze(g, teile, p.id, F.klotz(p), V(heim[i], 0, 2.5)));
          // Über jedem Korb steht auf einem Pfosten, was hinein soll.
          a.targets.forEach((t, i) => {
            const muster = { color: 'grau', shape: 'kugel', size: 'mittel', [a.feature]: t.value };
            const m = F.klotz(muster);
            m.position.y = 1.5;
            const p = F.gruppe(F.rolle(FARBE.stamm, [0, 0.75, 0], [0.09, 1.5, 0.09]), m);
            p.position.set(koerbe[i].position.x, 0, -1.8);
            g.add(p);
            teile.set('muster' + i, p);
          });
          const mitte = (id) => koerbe[id].position.clone().add(V(0, 0.2, 0));
          return {
            teile,
            ziel: mitte,
            liegt: (id, k) => mitte(id).add(V(k ? 0.36 : -0.36, 0, 0)),
            async fertig() {
              await Promise.all(koerbe.map((k, i) => hops(k, { mal: 2, hoch: 0.4, delay: i * 0.1 })));
            },
          };
        },
      };
    },
  },
  {
    skill: 'one-to-one',
    platz: V(-10, 0, -3),
    breite: 4.1,
    zeichen: '🦆',
    baue(g) {
      const floss = F.floss();
      floss.position.set(0, 0, -1.7);
      g.add(floss);
      const wirt = F.ente();
      wirt.position.set(-2.6, 0, -1.8);
      g.add(wirt);
      return {
        regt: (t) => (wirt.position.y = Math.abs(Math.sin(t * 5)) * 0.35),
        buehne(a) {
          wirt.visible = false;
          const teile = new Map();
          const n = a.want;
          const enten = reihe(n, 1.35).map((x, i) => {
            const e = F.ente();
            e.position.set(x, 0, -4.1 + (a.look === 'verstreut' ? [0.3, -0.7, 0.1, -0.9, -0.1][i] : 0));
            g.add(e);
            wachse(e, { delay: i * 0.08 });
            teile.set('ente' + i, e);
            return e;
          });
          const heim = reihe(a.pieces.length, 0.95);
          a.pieces.forEach((p, i) => setze(g, teile, p.id, F.brot(), V(heim[i], 0, 2)));
          const glocke = stelleGlocke(g, teile, V(3, 0, 0.3));
          const liegt = (_, k) => V(((k % 4) - 1.5) * 0.7, 0.3, -1.95 + Math.floor(k / 4) * 0.5);
          // Das Floß bringt die Brote; jede Ente nimmt sich eines.
          const bringen = async (zug) => {
            const brote = zug.lying(0).map((id) => teile.get(id));
            await Promise.all(
              [floss, ...brote].map((o) => gleite(o, o.position.clone().add(V(0, 0, -1)), { dur: 0.7 })),
            );
            for (let i = 0; i < Math.min(n, brote.length); i++) {
              ton.quak();
              hops(enten[i], { hoch: 0.25, dur: 0.3 });
              await gleite(brote[i], enten[i].position.clone().add(V(0, 0.95, 0.35)), { dur: 0.3, hoch: 0.5 });
            }
            return brote;
          };
          return {
            teile,
            glocke,
            ziel: () => V(0, 0.3, -1.7),
            liegt,
            async falsch(zug) {
              const brote = await bringen(zug);
              ton.boing();
              await Promise.all([...enten.slice(brote.length), ...brote.slice(n)].map((o) => wackel(o, { dur: 1.1 })));
              await Promise.all([
                gleite(floss, V(0, 0, -1.7), { dur: 0.6 }),
                ...brote.map((b, i) => gleite(b, liegt(0, i), { dur: 0.6, hoch: 0.4 })),
              ]);
            },
            async fertig(zug) {
              const brote = await bringen(zug);
              ton.fertig();
              brote.forEach((b) => (b.visible = false));
              await Promise.all(enten.map((e, i) => hops(e, { mal: 3, delay: i * 0.07 })));
            },
            ende() {
              wirt.visible = true;
              wirt.position.y = 0;
              floss.position.set(0, 0, -1.7);
            },
          };
        },
      };
    },
  },
  {
    skill: 'count',
    platz: V(0.5, 0, -10.5),
    breite: 4,
    zeichen: '🥚',
    baue(g) {
      const huhn = F.huhn();
      huhn.position.set(0, 0, -1.9);
      const nest = F.nest();
      const stall = F.haus(0xe0b27a, 0x9c5a3c);
      stall.position.set(0, 0, -4.8);
      g.add(huhn, nest, stall);
      return {
        regt: (t) => {
          huhn.position.y = Math.abs(Math.sin(t * 5)) * 0.3;
          huhn.rotation.y = Math.sin(t * 2.5) * 0.4;
        },
        buehne(a) {
          huhn.position.y = huhn.rotation.y = 0;
          const teile = new Map();
          const zahl = a.look === 'ziffer' || a.level >= 3 ? a.want : null;
          const n = a.look === 'ziffer' ? 0 : a.want;
          schild(g, teile, V(-2.4, 0, -1.4), (x, w, h) => F.maleZahl(x, w, h, { zahl, n, look: a.look }), 1.9, 1.7);
          const proReihe = a.pieces.length > 7 ? Math.ceil(a.pieces.length / 2) : a.pieces.length;
          a.pieces.forEach((p, i) => {
            const x = reihe(proReihe, 0.85)[i % proReihe];
            setze(g, teile, p.id, F.ei(), V(x, 0, 2.1 + Math.floor(i / proReihe) * 0.8));
          });
          const glocke = stelleGlocke(g, teile, V(2.7, 0, -0.4));
          const liegt = (_, k) =>
            V(((k % 5) - 2) * 0.45, 0.12 + (k >= 10 ? 0.2 : 0), -0.3 + (Math.floor(k / 5) % 2) * 0.55);
          return {
            teile,
            glocke,
            ziel: () => V(0, 0.2, 0),
            liegt,
            async falsch(zug) {
              ton.gack();
              await wackel(huhn, { stark: 0.15 });
              ton.boing();
              if (zug.off > 0) {
                const zuViel = zug.lying(0).slice(a.want);
                await Promise.all(zuViel.map((id) => hops(teile.get(id), { mal: 3, hoch: 0.4, dur: 0.35 })));
              } else {
                // Wo noch Eier fehlen, leuchten kurz leere Plätze.
                const leer = Array.from({ length: -zug.off }, (_, i) => {
                  const e = F.ball(
                    F.mat(0xffffff, { transparent: true, opacity: 0.55 }),
                    [0, 0.27, 0],
                    [0.22, 0.28, 0.22],
                  );
                  const o = F.gruppe(e);
                  o.position.copy(liegt(0, zug.placed.size + i));
                  g.add(o);
                  return o;
                });
                await Promise.all(leer.map((o) => hops(o, { mal: 3, hoch: 0.15, dur: 0.45 })));
                leer.forEach(F.weg);
              }
            },
            async fertig() {
              ton.gack();
              await gleite(huhn, V(0, 0.45, -0.1), { hoch: 1, dur: 0.6 });
              ton.fertig();
              await wackel(huhn, { dur: 0.9, stark: 0.12 });
              await gleite(huhn, V(0, 0, -1.9), { hoch: 0.8, dur: 0.5 });
            },
          };
        },
      };
    },
  },
  {
    skill: 'number-sequence',
    platz: V(10.5, 0, -6),
    breite: 5.1,
    zeichen: '🔢',
    baue(g) {
      const { lok, regt } = gleis(g, -4.5);
      return {
        regt,
        buehne(a) {
          const teile = new Map();
          const xs = a.row.map((_, i) => -4.2 + (i + 1) * (8.4 / a.row.length));
          const zug = [lok];
          a.row.forEach((zahl, i) => {
            const luecke = a.targets.some((t) => t.at === i);
            const w = luecke ? geist() : zahlWagen(zahl, a.dots);
            w.position.set(xs[i], 0, -0.8);
            g.add(w);
            teile.set('wagen' + i, w);
            if (!luecke) zug.push(w);
          });
          const heim = reihe(a.pieces.length, 2);
          a.pieces.forEach((p, i) => setze(g, teile, p.id, zahlWagen(p.number, a.dots), V(heim[i], 0, 2.4)));
          const ziel = (id) => V(xs[a.targets[id].at], 0, -0.8);
          return {
            teile,
            ziel,
            liegt: ziel,
            async fertig(z) {
              await abfahrt([...zug, ...[...z.placed.keys()].map((id) => teile.get(id))], -1);
            },
            ende: () => lok.position.set(-4.5, 0, -0.8),
          };
        },
      };
    },
  },
  {
    skill: 'ordinal',
    platz: V(10.5, 0, 6.5),
    breite: 4.7,
    zeichen: '🎫',
    baue(g) {
      const { lok, regt } = gleis(g, -3.9);
      const haus = F.haus(0xf6d6c2, 0x3b7dd8);
      haus.position.set(3.4, 0, -4);
      g.add(haus);
      return {
        regt,
        buehne(a) {
          const teile = new Map();
          const links = a.from === 'links';
          const abstand = 7.4 / 5;
          const lx = (a.wagons * abstand) / 2 + 0.2;
          lok.position.x = links ? -lx : lx;
          lok.rotation.y = links ? -Math.PI / 2 : Math.PI / 2;
          const xs = reihe(a.wagons, abstand).map((x) => x + (links ? 0.4 : -0.4));
          const wagen = xs.map((x, i) => {
            const w = F.gruppe(quer(F.wagen()));
            w.position.set(x, 0, -0.8);
            g.add(w);
            teile.set('wagen' + i, w);
            return w;
          });
          schild(g, teile, V(-0.2, 0, -2.6), (x, w, h) => maleZug(x, w, h, a), 3, 1.7);
          const gast = F.figur({ fell: 0xb0703c, bauch: 0xe9c9a0, kleid: FARBE.gelb, ohren: 'spitz' });
          gast.scale.setScalar(0.85);
          setze(g, teile, 0, gast, V(0, 0, 2.2));
          const ziel = (id) => V(xs[id], 0.3, -0.8);
          return {
            teile,
            ziel,
            liegt: ziel,
            async fertig() {
              await abfahrt([lok, ...wagen, gast], links ? -1 : 1);
            },
            ende() {
              lok.position.set(-3.9, 0, -0.8);
              lok.rotation.y = -Math.PI / 2;
            },
          };
        },
      };
    },
  },
];

function setze(g, teile, id, obj, heim) {
  obj.position.copy(heim);
  obj.userData.heim = heim.clone();
  g.add(obj);
  teile.set(id, obj);
  wachse(obj, { delay: 0.15 + Math.random() * 0.3 });
}

function stelleGlocke(g, teile, pos) {
  const o = F.glocke();
  o.position.copy(pos);
  g.add(o);
  teile.set('glocke', o);
  wachse(o);
  return o;
}

function schild(g, teile, pos, male, w, h) {
  const t = F.tafel(male, { w, h });
  t.position.set(0, 1.35 + h / 2, 0.08);
  t.rotation.x = -0.25;
  const o = F.gruppe(F.rolle(FARBE.stamm, [0, 0.75, 0], [0.09, 1.5, 0.09]), t);
  o.position.copy(pos);
  g.add(o);
  teile.set('schild', o);
  wachse(o);
}

/** Dreht ein Fahrzeug quer, mit der Nase nach links. */
const quer = (o) => {
  o.rotation.y = -Math.PI / 2;
  return o;
};

function gleis(g, x) {
  const fest = F.gruppe();
  for (const z of [-1.15, -0.45]) fest.add(F.kasten(0x8a8f98, [0, 0.05, z], [11, 0.07, 0.08]));
  for (let i = -5; i <= 5; i++) fest.add(F.kasten(FARBE.stamm, [i, 0.02, -0.8], [0.22, 0.05, 1.2]));
  g.add(F.verschmelze(fest));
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
  t.rotation.x = -0.3;
  return F.gruppe(quer(F.wagen()), t);
}

function geist() {
  const m = F.mat(0xffffff, { transparent: true, opacity: 0.4 });
  const o = F.gruppe(F.kasten(m, [0, 0.45, 0], [1.05, 0.7, 0.9]));
  o.children[0].castShadow = false;
  return o;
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

/** Das Schild am Bahnsteig: ein kleiner Zug mit dem gesuchten Wagen, oder die Lok und eine Ziffer. */
function maleZug(x, w, h, { wagons, place, from, sign }) {
  const links = from === 'links';
  const lok = (cx, cy, s) => {
    x.fillStyle = '#e4513d';
    const r = links ? 1 : -1;
    x.fillRect(cx - s * 0.5, cy - s * 0.1, s, s * 0.45);
    x.fillRect(cx + (r > 0 ? 0 : -s * 0.5), cy - s * 0.5, s * 0.5, s * 0.5);
    x.fillRect(cx - r * s * 0.32 - s * 0.08, cy - s * 0.4, s * 0.16, s * 0.35);
    raeder(cx, cy, s);
  };
  const raeder = (cx, cy, s) => {
    x.fillStyle = '#2f2a3a';
    for (const d of [-0.28, 0.28]) {
      x.beginPath();
      x.arc(cx + d * s, cy + s * 0.42, s * 0.13, 0, 7);
      x.fill();
    }
  };
  if (sign === 'zug') {
    const s = w / (wagons + 2);
    const at = (i) => w / 2 + (i - wagons / 2) * s * 1.12 * (links ? 1 : -1);
    lok(at(0), h * 0.6, s);
    for (let i = 1; i <= wagons; i++) {
      x.fillStyle = '#3b7dd8';
      x.fillRect(at(i) - s * 0.45, h * 0.6, s * 0.9, s * 0.35);
      raeder(at(i), h * 0.6, s);
      if (i !== place) continue;
      x.fillStyle = '#f7c331';
      x.beginPath();
      x.arc(at(i), h * 0.6 - s * 0.28, s * 0.3, 0, 7);
      x.fill();
      x.fillStyle = '#e4513d';
      x.beginPath();
      x.moveTo(at(i) - s * 0.28, h * 0.12);
      x.lineTo(at(i) + s * 0.28, h * 0.12);
      x.lineTo(at(i), h * 0.27);
      x.fill();
    }
    return;
  }
  lok(links ? w * 0.22 : w * 0.78, h * 0.5, w * 0.25);
  x.save();
  x.translate(links ? w * 0.42 : 0, 0);
  F.maleZahl(x, w * 0.58, h, { zahl: place, n: place });
  x.restore();
}
