import * as THREE from 'three';
import * as F from '../formen.js';
import * as D from '../dinge.js';
import { ablauf, gleite, hops, wachse, wackel } from '../ablauf.js';
import { ton } from '../ton.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const reihe = (n, abstand) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * abstand);
/** So hoch muss ein Ding im Raum schweben, damit es auf dem Bild um `h` höher steht (die Bühne wird schräg von oben gesehen). */
export const hoch = (h) => h / 0.78;

/** Plätze vorn, wo die Teile auf das Kind warten; ab `proReihe` in zwei Reihen. */
export function vorn(n, abstand, { z = 2.2, proReihe = 7, tief = 0.8 } = {}) {
  const erste = n > proReihe ? Math.ceil(n / 2) : n;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / erste);
    return V(reihe(Math.min(erste, n - r * erste), abstand)[i % erste], 0, z + r * tief);
  });
}

/**
 * Baut die Bühne einer Aufgabe.
 *   teile: für jedes Teil der Aufgabe { obj, heim, gross? } (gross: Karten, die weiter zu greifen sind)
 *   ziele: für jedes Ziel { pos, obj?, liegt?(k) }: Mitte, das Ding dort und wo das k-te Teil zu liegen kommt
 *   deko:  [[obj, Ort], ...] was sonst noch dasteht
 *   glocke: Ort der Glocke bei Aufgaben, die das Kind selbst beendet
 *   tipps: [{ p, r, tipp }] was beim Antippen noch etwas zeigt
 *   bleibt(zug, b): was nach der Aufgabe an diesem Platz stehen bleibt; ohne sie sieht er wieder aus wie vorher
 *   los(b), ende(b): am Anfang und beim Abräumen; falsch(zug, b), fertig(zug, b): wenn es anders sein soll als üblich
 */
export function baueBuehne(g, a, { teile, ziele, deko = [], glocke = null, tipps = [], breite, los, ende, ...eigen }) {
  const dinge = new Map();
  const setze = (id, obj, ort, delay = 0) => {
    obj.position.copy(ort);
    g.add(obj);
    dinge.set(id, obj);
    wachse(obj, { delay });
    return obj;
  };
  deko.forEach(([obj, ort], i) => setze('deko' + i, obj, ort));
  ziele.forEach((z, i) => z.obj && setze('ziel' + a.targets[i].id, z.obj, z.pos));
  teile.forEach(({ obj, heim, gross }, i) => {
    obj.userData.heim = heim.clone();
    if (gross) Object.assign(obj.userData, { r: 0.95, mitte: 0.7 });
    setze(a.pieces[i].id, obj, heim, 0.15 + Math.random() * 0.3);
  });
  const an = (id) => ziele[a.targets.findIndex((t) => t.id === id)];
  const b = {
    g,
    teile: dinge,
    breite,
    tipps,
    glocke: glocke && setze('glocke', F.glocke(), glocke),
    ziel: (id) => (an(id).mitte ?? an(id).pos).clone(),
    zielding: (id) => an(id).obj ?? null,
    liegt: (id, k, teil) =>
      an(id).liegt
        ? an(id).liegt(k, teil)
        : an(id)
            .pos.clone()
            .add(V(0, 0, 0.08)),
    lege: (obj, ort) => setze('mehr' + dinge.size, obj, ort),
    vorbei: false,
    async falsch(zug) {
      if (eigen.falsch) return eigen.falsch(zug, b);
      ton.boing();
      const wer = [...zug.placed.keys()].map((id) => dinge.get(id));
      const wo = ziele.map((z) => z.obj).filter(Boolean);
      await Promise.all((wer.length ? wer : wo).map((o) => wackel(o, { dur: 0.9, stark: 0.18 })));
    },
    async fertig(zug) {
      if (eigen.fertig) await eigen.fertig(zug, b);
      else {
        ton.fertig();
        await Promise.all([...zug.placed.keys()].map((id, i) => hops(dinge.get(id), { mal: 2, hoch: 0.35, delay: i * 0.08 }))); // prettier-ignore
      }
    },
    bleibt: eigen.bleibt ? (zug) => eigen.bleibt(zug, b) : null,
    ende() {
      b.vorbei = true;
      ende?.(b);
    },
  };
  los?.(b);
  return b;
}

/** Die Teile, die das Kind hingelegt hat. */
export const gelegt = (zug, b) => [...zug.placed.keys()].map((id) => b.teile.get(id));
/** Die Dinge an allen Zielen. */
export const zielobjekte = (a, b) => a.targets.map((t) => b.zielding(t.id)).filter(Boolean);

/** Läuft ab, solange die Bühne steht; danach ist Schluss, ohne dass noch etwas umherfliegt. */
export const nur = async (b, ...schritte) => {
  for (const s of schritte) {
    if (b.vorbei) return;
    await s();
  }
};

/** Ein Schild auf einem Pfosten. */
export function schild(male, w = 1.9, h = 1.7) {
  const t = F.tafel(male, { w, h });
  t.position.set(0, 1.35 + h / 2, 0.08);
  return F.gruppe(F.pfosten(), t);
}
export const zahlenschild = ({ zahl = null, n = 0, look = 'reihe' }, w, h) =>
  schild((x, b, hh) => F.maleZahl(x, b, hh, { zahl, n, look }), w, h);

/** Der übliche Aufbau, wenn aus mehreren Karten eine gewählt wird: vorn die Karten, rechts der leere Platz. */
export function kartenwahl(a, { karte, abstand = 1.8, w = 1.4, h = 1.3, pos = V(3.2, 0, 0) }) {
  const plaetze = vorn(a.pieces.length, abstand, { z: 2.5 });
  return {
    teile: a.pieces.map((p, i) => ({ obj: karte(p), heim: plaetze[i], gross: true })),
    ziele: [{ pos, obj: D.rahmen(w, h) }],
  };
}

/** Eine Haube, die das Verdeckte kurz zeigt; antippen zeigt es noch einmal. */
export function verdeckt({ haube, pos, zeigen, immer = true }) {
  let offen = false;
  const zeige = async (b, dauer) => {
    if (offen || b.vorbei) return;
    offen = true;
    await nur(
      b,
      () => gleite(haube, pos.clone().setY(5.5), { dur: 0.5 }),
      () => ablauf.warte(dauer),
      () => gleite(haube, pos, { dur: 0.35 }),
      () => ton.leg(),
    );
    offen = false;
  };
  return {
    haube,
    los: async (b) => {
      if (zeigen) await nur(b, () => ablauf.warte(0.7), () => zeige(b, zeigen)); // prettier-ignore
    },
    tipp: (b) => (immer ? zeige(b, Math.max(zeigen, 1.5)) : wackel(haube)),
    weg: () => gleite(haube, pos.clone().setY(6), { dur: 0.5 }),
  };
}
