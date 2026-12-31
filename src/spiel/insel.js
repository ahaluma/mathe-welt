import * as THREE from 'three';
import * as F from './formen.js';
import * as D from './dinge.js';
import { INSELN, mass, wachseHeim } from './inseln.js';
import { hops, wackel, wachse } from './ablauf.js';
import { bild, flach, papier } from './papier.js';
import { ton } from './ton.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const INSEL = INSELN.heim;
/** Von hier schauen Kind und Freund beim Aufstellen zu. */
export const ECKE = V(-6.6, 0, 2.2);
const HAUS = V(0, 0, -4.3);

const skaliert = (o, k) => (o.scale.setScalar(k), o);
const strauss = () => {
  const farben = [0xf4a6b7, 0xffffff, 0xf7c331, 0xb58be0, 0xe4513d];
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
  'haus-rot': { bau: () => haus(0xfbe3b4, 0xe4513d), h: 1.4, tipp: () => ton.glocke() },
  'haus-blau': { bau: () => haus(0xf9cfc0, 0x3b7dd8), h: 1.4, tipp: () => ton.glocke() },
  'haus-gruen': { bau: () => haus(0xfff1c9, 0x4f9d4a), h: 1.4, tipp: () => ton.glocke() },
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

/** So weit reicht ein Ding nach links und rechts. */
const halb = (k) => (k === 'zelt' || k === 'lok' || k === 'wagen' || DINGE[k].h >= 1.4 ? 1.35 : 0.7);

/** Baut ein Ding in seiner Güte: 1 schlicht, 2 mit Blumen und Stern, 3 auf goldenem Platz unter Lichtern. */
export function baue(k, q = 1) {
  const g = new THREE.Group();
  const innen = DINGE[k].bau();
  g.add(innen);
  g.userData.innen = innen;
  const b = halb(k);
  if (q >= 2) {
    const farben = [0xe4513d, 0xffffff, 0xf7c331, 0xb58be0];
    [[-b - 0.1, 0.2], [b + 0.1, 0.2], [-b * 0.65, 0.5], [b * 0.65, 0.5]].forEach(([x, z], i) => {
      const o = F.blume(farben[i]);
      o.position.set(x, 0, z);
      o.scale.setScalar(i < 2 ? 0.95 : 0.7);
      g.add(o);
    }); // prettier-ignore
    if (q === 2) {
      const o = papier(bild('sternstab', [-0.3, 0, 0.3, 1.5], (s) => {
        s.kasten(0x8a5a35, -0.04, 0, 0.08, 1.1, 0.03);
        F.stern(s, 0, 1.18, 0.22);
      })); // prettier-ignore
      o.position.set(b + 0.3, 0, -0.15);
      g.add(o);
    }
  }
  if (q >= 3) {
    const [w, h] = [b + 0.5, DINGE[k].h * 1.75 + 0.75];
    const platz = flach('goldplatz' + b, [-w - 0.1, -0.9, w + 0.1, 0.9], (s) => {
      s.ei(0x8a5a00, 0, 0, w + 0.05, 0.85);
      s.ei(0xffcf33, 0, 0, w, 0.8);
      s.ei(0xfff3c4, 0, 0, w - 0.16, 0.66);
    }, { ebene: 5, rand: 0 }); // prettier-ignore
    const lichter = papier(bild(`lichter${b}-${h}`, [-w - 0.3, 0, w + 0.3, h + 0.35], (s) => {
      for (const x of [-w, w]) {
        s.kasten(0x8a5a35, x - 0.05, 0, 0.1, h, 0.03);
        F.stern(s, x, h, 0.24);
      }
      const y = (t) => h - 0.1 - 0.35 * (1 - (2 * t - 1) ** 2);
      s.strich(F.T, 0.035, (x) => {
        for (let t = 0; t <= 1.001; t += 0.05) x[t ? 'lineTo' : 'moveTo'](-w + 2 * w * t, y(t));
      });
      for (let i = 1; i < 7; i++) s.ei([0xe4513d, 0xffffff, 0x3b7dd8][i % 3], -w + (2 * w * i) / 7, y(i / 7) - 0.08, 0.1);
    })); // prettier-ignore
    lichter.position.z = -0.45;
    g.add(platz, lichter);
  }
  return g;
}

/** Die Heimatinsel: gehört dem Kind, hier stellt es auf, was in seiner Kiste liegt. Nur sie wächst. */
export class Insel {
  constructor(scene) {
    this.scene = scene;
    this.steht = []; // { k, q, obj }
    this.wird(0);
  }

  /** Die Insel in dieser Stufe, mit dem Haus des Fuchses. Was hinter dem größeren Haus stünde, rückt zur Seite. */
  wird(stufe) {
    this.stufe = stufe;
    wachseHeim(stufe);
    if (this.haus) F.weg(this.haus);
    this.haus = F.heimhaus(stufe);
    this.haus.position.copy(HAUS);
    this.scene.add(this.haus);
    this.#hervor();
  }

  /** Stünde etwas hier hinter dem Haus, wo es nicht zu sehen ist? */
  verdeckt({ x, z }) {
    return Math.abs(x) < F.HEIMBREITE[this.stufe] + 0.3 && z < HAUS.z + 0.3;
  }

  #hervor() {
    for (const e of this.steht.filter((s) => this.verdeckt(s.obj.position))) {
      this.steht.splice(this.steht.indexOf(e), 1);
      e.obj.position.copy(this.freierPlatz(e.k, e.q));
      this.steht.push(e);
    }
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
  stelle(k, q, p, zeigen = true) {
    const obj = baue(k, q);
    obj.position.copy(Insel.begehbar(p.clone()));
    this.scene.add(obj);
    const e = { k, q, obj };
    this.steht.push(e);
    if (zeigen) wachse(obj, { dur: 0.4 });
    return e;
  }

  nimmWeg(e) {
    this.steht.splice(this.steht.indexOf(e), 1);
    F.weg(e.obj);
  }

  /** Steht das Ding schon da, wird es an seinem Platz schöner. */
  verschoenere(k, q) {
    const e = this.steht.find((s) => s.k === k);
    if (!e) return;
    const p = e.obj.position.clone();
    this.nimmWeg(e);
    this.stelle(k, q, p, false);
  }

  /** Ein Platz, an dem noch nichts steht, von der Mitte nach außen; ist alles voll, der luftigste. */
  freierPlatz(k, q = 1) {
    // Häuser und Bäume brauchen mehr Luft, damit sie nichts verdecken.
    const breit = (d, guete) => (halb(d) > 1 ? 1.7 : 0.95) + (guete - 1) * 0.2;
    let best = null;
    for (let i = 0; i < 90; i++) {
      const a = i * 2.4;
      const r = Math.sqrt(i / 90) * 0.88;
      const p = INSEL.mitte.clone().add(V(Math.cos(a) * r * INSEL.rx, 0, 0.8 + Math.sin(a) * r * INSEL.rz * 0.85));
      const luft = Math.min(
        p.distanceTo(HAUS) - F.HEIMBREITE[this.stufe] - 0.2,
        p.distanceTo(ECKE) - 0.95,
        ...this.steht.map((e) => e.obj.position.distanceTo(p) - breit(e.k, e.q)),
      );
      if (luft > breit(k, q)) return p;
      if (!best || luft > best.luft) best = { p, luft };
    }
    return best.p;
  }

  tippe({ k, obj: { userData } }) {
    const obj = userData.innen;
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

  lade(liste, kiste) {
    for (const { k, x, z } of liste) if (DINGE[k]) this.stelle(k, kiste[k], INSEL.mitte.clone().add(V(x, 0, z)), false);
    this.#hervor();
  }
}
