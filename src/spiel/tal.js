import * as THREE from 'three';
import * as F from './formen.js';
import { FARBE } from './formen.js';
import { createRng } from '../core/uebernommen/random.js';
import { gleite, hops, wackel, wachse } from './ablauf.js';
import { ton } from './ton.js';
import { STATIONEN } from './stationen.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const RAND = 17.6; // so weit vom Mittelpunkt kann man laufen
export const TEICH = { mitte: V(-10, 0, -8.8), r: 4.9 };
const GLEIS = 20.4;
const BLUMEN = [0xf4a6b7, 0xffffff, 0xf7c331, 0xb58be0, 0xe4513d, 0x7cc4f0];
/** Höchstens so viel wächst je Ort. Danach bleibt das Tal, wie es ist. */
const MAX = { sort: 40, 'one-to-one': 8, count: 10, 'number-sequence': 5, ordinal: 5 };

/** Das Tal: Landschaft, Dinge zum Anstupsen und alles, was durch die Hilfe des Kindes dazukommt. */
export class Tal {
  constructor(scene) {
    this.scene = scene;
    this.spielzeuge = []; // { obj, tipp() }: was beim Antippen etwas tut
    this.hindernisse = [{ ...TEICH, r: TEICH.r + 0.3 }];
    this.gewachsen = {};
    this.enten = [];
    this.kueken = [];
    this.zug = { winkel: 0, wagen: [], faehrt: false };
    this.#landschaft();
    this.#ring();
    this.stationen = STATIONEN.map((s) => {
      const g = new THREE.Group();
      g.position.copy(s.platz);
      scene.add(g);
      return { ...s, g, ...s.baue(g) };
    });
  }

  #landschaft() {
    const { scene } = this;
    const rng = createRng(11);
    const fest = new THREE.Group();
    const boden = new THREE.Mesh(new THREE.CircleGeometry(90, 48), F.mat(FARBE.wiese));
    boden.rotation.x = -Math.PI / 2;
    boden.receiveShadow = true;
    scene.add(boden);

    const flach = (r, color, x, z, y) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), F.mat(color));
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      m.receiveShadow = true;
      fest.add(m);
      return m;
    };
    flach(TEICH.r + 0.5, FARBE.sand, TEICH.mitte.x, TEICH.mitte.z, 0.01);
    flach(TEICH.r, FARBE.wasser, TEICH.mitte.x, TEICH.mitte.z, 0.025);
    // Helle Wege von der Mitte zu den Orten.
    for (const { platz } of STATIONEN)
      for (let k = 0; k <= 1; k += 0.07)
        flach(
          0.75 + rng.next() * 0.25,
          0xe3d8a0,
          platz.x * k + rng.range(-0.2, 0.2),
          (platz.z + 2.5) * k,
          0.006 + k * 0.002,
        );

    // Hügel nur hinten und an den Seiten: Die Kamera schaut immer von vorn.
    for (let i = 0; i < 17; i++) {
      const a = Math.PI + (i / 16) * Math.PI;
      const r = rng.range(33, 42);
      const h = F.ball(
        [0x7dbb54, 0x6fae55, 0x92c968][i % 3],
        [Math.cos(a) * r, -2, Math.sin(a) * r],
        [rng.range(9, 13), rng.range(5, 10), rng.range(7, 10)],
      );
      h.castShadow = false;
      fest.add(h);
    }

    const halme = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.3, 4), F.mat(0x74b547), 700);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 700; i++) {
      const a = rng.next() * Math.PI * 2;
      const r = Math.sqrt(rng.next()) * 30;
      const p = V(Math.cos(a) * r, 0.12, Math.sin(a) * r);
      if (p.distanceTo(TEICH.mitte) < TEICH.r + 1 || STATIONEN.some((s) => s.platz.distanceTo(p) < 4.2)) p.y = -1;
      halme.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z));
    }
    scene.add(halme);

    const baeume = [[-15.6, 3], [-16.2, 9.5], [-2.6, 14.6], [-4.2, -14.5], [5.4, -14.2], [15.8, 0.6], [4.6, 14.6], [-3.9, -5.4], [16.6, -4.4]]; // prettier-ignore
    baeume.forEach(([x, z], i) => {
      const b = F.baum(i % 2 === 0);
      b.position.set(x, 0, z);
      b.scale.setScalar(0.85 + rng.next() * 0.35);
      scene.add(b);
      this.hindernisse.push({ mitte: V(x, 0, z), r: 0.7 });
      const tipp = () => {
        ton.raschel();
        wackel(b.userData.krone, { stark: 0.18 });
        if (i % 2 === 0) this.#apfelFaellt(b);
      };
      this.spielzeuge.push({ obj: b, hoehe: 2, tipp });
    });
    for (let i = 0; i < 34; i++) {
      const a = Math.PI * 0.95 + (i / 33) * Math.PI * 1.1;
      const r = rng.range(23.5, 28);
      const b = F.baum();
      b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      b.scale.setScalar(rng.range(0.9, 1.6));
      b.traverse((m) => (m.castShadow = false));
      fest.add(b);
    }
    scene.add(F.verschmelze(fest));

    // Pilze sind Trampoline.
    this.pilze = [V(3.4, 0, 2.2), V(5.2, 0, 0.2), V(4.6, 0, 9.6)].map((p, i) => {
      const o = F.pilz();
      o.position.copy(p);
      o.scale.setScalar(1 + i * 0.12);
      scene.add(o);
      this.spielzeuge.push({ obj: o, hoehe: 0.6, pilz: true, tipp: () => wackel(o) });
      return o;
    });

    for (let i = 0; i < 3; i++) this.#neueEnte(false, i);
  }

  #apfelFaellt(b) {
    const a = F.ball(FARBE.rot, [0, 0, 0], 0.17);
    a.position.copy(b.position).add(V(0.7, 2.2, 1));
    this.scene.add(a);
    gleite(a, V(a.position.x, 0.16, a.position.z), { dur: 0.45, ease: (t) => t * t })
      .then(() => (ton.leg(), hops(a, { mal: 2, hoch: 0.4, dur: 0.3 })))
      .then(() => gleite(a, a.position.clone().add(V(0.6, 0, 0.8)), { dur: 0.7 }))
      .then(() => gleite(a, a.position.clone().add(V(0, -0.5, 0)), { dur: 0.6, delay: 4 }))
      .then(() => a.removeFromParent());
  }

  #neueEnte(klein, i) {
    const obj = F.ente(klein);
    const e = {
      obj,
      r: klein ? 1.4 + (i % 3) * 0.6 : 2.3 + i * 0.35,
      a: i * 2.1 + (klein ? 1 : 0),
      v: 0.16 + (i % 3) * 0.05,
    };
    this.scene.add(obj);
    this.enten.push(e);
    this.spielzeuge.push({ obj, hoehe: 0.5, tipp: () => (ton.quak(), hops(obj, { mal: 2, hoch: 0.6 })) });
    return obj;
  }

  #ring() {
    for (const r of [GLEIS - 0.35, GLEIS + 0.35]) {
      const s = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 120), F.mat(0x8a8f98));
      s.rotation.x = -Math.PI / 2;
      s.position.y = 0.07;
      this.scene.add(s);
    }
    const n = 128;
    const schwellen = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.05, 0.22), F.mat(FARBE.stamm), n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      o.position.set(Math.cos(a) * GLEIS, 0.02, Math.sin(a) * GLEIS);
      o.rotation.y = -a;
      o.updateMatrix();
      schwellen.setMatrixAt(i, o.matrix);
    }
    schwellen.receiveShadow = true;
    this.scene.add(schwellen);
    this.zug.lok = F.lok();
    this.scene.add(this.zug.lok);
    this.#neuerWagen();
    this.#neuerWagen();
    this.spielzeuge.push({ obj: this.zug.lok, hoehe: 0.6, zug: true, tipp: () => ton.tuut() });
    this.stelleZug(0);
  }

  #neuerWagen() {
    const w = F.wagen([FARBE.blau, FARBE.gelb, FARBE.wald][this.zug.wagen.length % 3]);
    w.scale.setScalar(1.05);
    this.scene.add(w);
    this.zug.wagen.push(w);
    this.spielzeuge.push({ obj: w, hoehe: 0.5, zug: true, tipp: () => ton.tuut() });
    return w;
  }

  /** Stellt den Zug auf den Ring; der Winkel 0 liegt im Osten beim Bahnhof, gefahren wird gegen den Uhrzeigersinn. */
  stelleZug(winkel) {
    this.zug.winkel = winkel;
    [this.zug.lok, ...this.zug.wagen].forEach((o, i) => {
      const a = winkel + (i * 1.32) / GLEIS;
      o.position.set(Math.cos(a) * GLEIS, 0.05, Math.sin(a) * GLEIS);
      o.rotation.y = Math.PI - a;
    });
  }

  /** Lässt wachsen, was die Hilfe an diesem Ort bewirkt; gibt das Neue zurück, damit die Kamera hinschauen kann. */
  belohne(skill, zeigen = true) {
    const i = (this.gewachsen[skill] = (this.gewachsen[skill] ?? 0) + 1) - 1;
    if (i >= MAX[skill]) return null;
    let neu;
    if (skill === 'sort') {
      neu = new THREE.Group();
      for (let k = 0; k < 5; k++) {
        const n = i * 5 + k;
        const b = F.blume(BLUMEN[(i + k) % BLUMEN.length]);
        const a = n * 2.4;
        const r = 0.35 * Math.sqrt(n + 1);
        b.position.set(-4.6 + Math.cos(a) * r, 0, 5 + Math.sin(a) * r);
        neu.add(b);
      }
      neu.userData.ort = V(-4.6, 0, 5);
      this.scene.add(neu);
    } else if (skill === 'one-to-one') neu = this.#neueEnte(true, i);
    else if (skill === 'count') {
      neu = F.kueken();
      const heim = V(4.9 + (i % 5) * 0.75, 0, -12.2 + Math.floor(i / 5) * 1.1);
      neu.position.copy(heim);
      this.scene.add(neu);
      this.kueken.push({ obj: neu, heim, a: i * 1.7 });
      const k = neu;
      this.spielzeuge.push({ obj: k, hoehe: 0.3, tipp: () => (ton.piep(), hops(k, { mal: 3, hoch: 0.4, dur: 0.25 })) });
    } else if (skill === 'number-sequence') {
      neu = this.#neuerWagen();
      this.stelleZug(this.zug.winkel);
    } else {
      const [x, z] = [[15.7, -8.6], [14, -11], [11.9, -13.2], [9.4, -15.1], [6.7, -16.5]][i]; // prettier-ignore
      neu = F.haus(
        [0xfbe3b4, 0xd8ecc4, 0xf9cfc0, 0xcfe3f5, 0xf5e0f0, 0xfff1c9][i],
        [0xe4513d, 0x3b7dd8, 0x4f9d4a][i % 3],
      );
      neu.position.set(x, 0, z);
      neu.scale.setScalar(0.72);
      neu.rotation.y = -0.3;
      this.scene.add(neu);
      this.hindernisse.push({ mitte: V(x, 0, z), r: 1.3 });
    }
    if (zeigen) wachse(neu, { dur: 0.9, delay: 0.5 });
    return neu;
  }

  /** Während die Enten Brot bekommen, dürfen keine anderen mitschwimmen: Das Kind zählt sie. */
  zeigeEnten(an) {
    for (const e of this.enten) e.obj.visible = an;
  }

  tick(dt, t) {
    for (const e of this.enten) {
      e.a += dt * e.v;
      e.obj.position.x = TEICH.mitte.x + Math.cos(e.a) * e.r;
      e.obj.position.z = TEICH.mitte.z - 1.2 + Math.sin(e.a) * e.r * 0.62;
      e.obj.rotation.y = -e.a;
    }
    for (const k of this.kueken) {
      k.obj.position.x = k.heim.x + Math.sin(t * 0.6 + k.a) * 0.5;
      k.obj.position.z = k.heim.z + Math.cos(t * 0.43 + k.a) * 0.35;
      k.obj.rotation.y = Math.sin(t * 0.8 + k.a) * 1.2;
    }
  }

  /** Hält einen Punkt im Tal und außerhalb der Hindernisse. */
  begehbar(p) {
    for (const h of this.hindernisse) {
      const d = Math.hypot(p.x - h.mitte.x, p.z - h.mitte.z);
      if (d >= h.r) continue;
      const k = h.r / (d || 1);
      p.x = h.mitte.x + (p.x - h.mitte.x) * k;
      p.z = h.mitte.z + (d ? (p.z - h.mitte.z) * k : h.r);
    }
    const d = Math.hypot(p.x, p.z);
    if (d > RAND) p.multiplyScalar(RAND / d);
    p.y = 0;
    return p;
  }
}
