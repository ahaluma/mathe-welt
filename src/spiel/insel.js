import * as THREE from 'three';
import * as F from './formen.js';
import * as D from './dinge.js';
import { DAHEIM } from './freunde.js';
import { INSELN, mass } from './inseln.js';
import { hops, wackel, wachse } from './ablauf.js';
import { ton } from './ton.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const INSEL = INSELN.heim;
/** Von hier schauen Kind und Freund beim Aufstellen zu. */
export const ECKE = V(-6.6, 0, 2.2);
const HAUS = V(0, 0, -4.3);

const skaliert = (o, k) => (o.scale.setScalar(k), o);
const strauss = () => {
  const farben = [0xff8fb1, 0xffffff, 0xffd23f, 0xc99cff, 0xe8435a];
  const g = new THREE.Group();
  farben.forEach((f, i) => {
    const b = F.blume(f);
    b.position.set([-0.45, 0.45, 0, -0.35, 0.4][i], 0, [-0.25, -0.2, 0, 0.3, 0.32][i]);
    g.add(b);
  });
  return g;
};
/** Fahrzeuge stehen quer, damit man sie von der Seite sieht. */
const quer = (o) => {
  o.rotation.y = -Math.PI / 2;
  return o;
};
const haus = (wand, dach) => skaliert(F.haus(wand, dach), 0.8);

/** Alles, was man aufstellen kann: wie es aussieht, wie hoch seine Mitte liegt und was es beim Antippen tut. */
export const DINGE = {
  blumen: { bau: strauss, h: 0.4 },
  baum: { bau: () => skaliert(F.baum(true), 0.8), h: 1.6, tipp: () => ton.raschel() },
  pilz: { bau: () => F.pilz(), h: 0.6, tipp: (o) => (ton.hops(), hops(o, { hoch: 0.5 })) },
  ente: { bau: () => F.ente(), h: 0.5, tipp: (o) => (ton.quak(), hops(o, { mal: 2, hoch: 0.5 })) },
  kueken: { bau: () => skaliert(F.kueken(), 1.2), h: 0.4, tipp: (o) => (ton.piep(), hops(o, { mal: 3, hoch: 0.4 })) },
  lok: { bau: () => quer(F.lok()), h: 0.6, tipp: () => ton.tuut() },
  wagen: { bau: () => quer(F.wagen(F.FARBE.blau)), h: 0.5, tipp: () => ton.tschuff() },
  'haus-rot': { bau: () => haus(0xfff1d6, 0xff6b5e), h: 1.4, tipp: () => ton.glocke() },
  'haus-blau': { bau: () => haus(0xffe3c2, 0x3f8efc), h: 1.4, tipp: () => ton.glocke() },
  'haus-gruen': { bau: () => haus(0xfff8e6, 0x35b36b), h: 1.4, tipp: () => ton.glocke() },
  zaun: { bau: D.zaun, h: 0.5 },
  vogelhaus: { bau: D.vogelhaus, h: 1.1, tipp: () => ton.piep() },
  bank: { bau: D.bank, h: 0.5 },
  windrad: { bau: D.windrad, h: 1.2, tipp: (o) => D.dreheWindrad(o) },
  tulpe: { bau: () => skaliert(D.pflanze('tulpe'), 1.25), h: 0.6 },
  sonne: { bau: () => skaliert(D.pflanze('sonne'), 1.25), h: 0.6 },
  stern: { bau: () => skaliert(D.pflanze('stern'), 1.25), h: 0.6 },
  glocke: { bau: () => skaliert(D.pflanze('glocke'), 1.25), h: 0.6, tipp: () => ton.glocke() },
  torte: { bau: D.torte, h: 0.7 },
  laterne: { bau: D.laterne, h: 1.1 },
  kuerbis: { bau: D.kuerbis, h: 0.4 },
  fahne: { bau: D.fahne, h: 1.2 },
  zelt: { bau: D.zelt, h: 0.8 },
};

/** Die Hauptinsel: gehört dem Kind, hier stellt es auf, was es verdient hat. */
export class Insel {
  constructor(scene) {
    this.scene = scene;
    this.steht = []; // { k, obj }
    // Hier wohnt der Fuchs.
    this.haus = F.haus();
    this.haus.position.copy(HAUS);
    scene.add(this.haus);
  }

  /** Hält einen Punkt auf der Wiese der Insel. */
  static begehbar(p) {
    const d = mass('heim', p);
    if (d > 0.94)
      p.sub(INSEL.mitte)
        .multiplyScalar(0.94 / d)
        .add(INSEL.mitte);
    p.y = 0;
    return p;
  }

  /** Stellt ein Ding hin und gibt den Eintrag zurück. */
  stelle(k, p, zeigen = true) {
    const obj = DINGE[k].bau();
    obj.position.copy(Insel.begehbar(p.clone()));
    this.scene.add(obj);
    const e = { k, obj };
    this.steht.push(e);
    if (zeigen) wachse(obj, { dur: 0.4 });
    return e;
  }

  nimmWeg(e) {
    this.steht.splice(this.steht.indexOf(e), 1);
    F.weg(e.obj);
  }

  /** Ein Platz, an dem noch nichts steht, von der Mitte nach außen; ist alles voll, der luftigste. */
  freierPlatz(k) {
    // Häuser und Bäume brauchen mehr Luft, damit sie nichts verdecken.
    const breit = (d) => (DINGE[d].h >= 1.4 ? 1.7 : 0.95);
    let best = null;
    for (let i = 0; i < 90; i++) {
      const a = i * 2.4;
      const r = Math.sqrt(i / 90) * 0.88;
      const p = INSEL.mitte.clone().add(V(Math.cos(a) * r * INSEL.rx, 0, 0.8 + Math.sin(a) * r * INSEL.rz * 0.85));
      const luft = Math.min(
        p.distanceTo(HAUS) - 1.7,
        p.distanceTo(ECKE) - 0.95,
        // Wo ein Tierfreund wohnt oder noch einziehen wird, bleibt Platz.
        ...DAHEIM.map((q) => q.distanceTo(p) - 0.9),
        ...this.steht.map((e) => e.obj.position.distanceTo(p) - breit(e.k)),
      );
      if (luft > breit(k)) return p;
      if (!best || luft > best.luft) best = { p, luft };
    }
    return best.p;
  }

  tippe({ k, obj }) {
    const { tipp } = DINGE[k];
    if (tipp) tipp(obj);
    else ton.leg();
    if (!tipp || tipp.length === 0) wackel(obj, { stark: 0.12 });
  }

  /** Zum Speichern: Orte von der Inselmitte aus. */
  toJSON() {
    const rund = (x) => Math.round(x * 100) / 100;
    return this.steht.map(({ k, obj }) => ({
      k,
      x: rund(obj.position.x - INSEL.mitte.x),
      z: rund(obj.position.z - INSEL.mitte.z),
    }));
  }

  lade(liste) {
    for (const { k, x, z } of liste) if (DINGE[k]) this.stelle(k, INSEL.mitte.clone().add(V(x, 0, z)), false);
  }
}
