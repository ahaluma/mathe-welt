import * as THREE from 'three';
import * as F from './formen.js';
import * as D from './dinge.js';
import { kulisse } from './kulisse.js';
import { createRng } from '../core/uebernommen/random.js';
import { ablauf, gleite, hops, wackel, wachse } from './ablauf.js';
import { ton } from './ton.js';
import { STATIONEN } from './stationen.js';
import { INSELN, anLand, inselVon } from './inseln.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const TEICH = { mitte: V(-31, 0, -7.8), r: 4.9 };
export const GLEIS = 43;
const BEET = V(-24.4, 0, 4.6); // hier blüht es, wenn die Körbe sortiert sind
const BLUMEN = [0xf4a6b7, 0xffffff, 0xf7c331, 0xb58be0, 0xe4513d, 0x7cc4f0];
/** Höchstens so viel kommt je Ort während eines Besuchs dazu. */
const MAX = {
  sort: 40,
  'one-to-one': 8,
  count: 10,
  'number-sequence': 5,
  ordinal: 5,
  werkstatt: 9,
  garten: 12,
  baeckerei: 9,
  markt: 9,
};

/** Das Tal, also alle Inseln: Landschaft, Dinge zum Anstupsen und alles, was durch die Hilfe des Kindes kurz dazukommt. */
export class Tal {
  constructor(scene) {
    this.scene = scene;
    this.spielzeuge = []; // { obj, tipp() }: was beim Antippen etwas tut
    this.hindernisse = [{ ...TEICH, r: TEICH.r + 0.3 }];
    this.frisch = []; // { skill, insel, obj }: was gerade dazukam und wieder geht
    this.enten = [];
    this.kueken = [];
    this.zug = { winkel: 0, wagen: [], faehrt: false };
    this.#landschaft();
    this.#ring();
    this.stationen = STATIONEN.map((s) => {
      const g = new THREE.Group();
      g.position.copy(s.platz);
      scene.add(g);
      const da = s.baue(g);
      // Um die Häuser geht man herum.
      if (da.haus) this.hindernisse.push({ mitte: s.platz.clone().add(da.haus.position), r: 1.7 });
      return { ...s, g, da };
    });
  }

  #landschaft() {
    const { scene } = this;
    const rng = createRng(11);
    this.kulisse = kulisse(scene, { rng, teich: TEICH, plaetze: STATIONEN.map((s) => s.platz), gleis: GLEIS });

    // Bäume je Landschaft, von der Inselmitte aus. Vor den Spielorten und Brücken bleibt es frei.
    const herbst = [[0xe4713d, 0xf2935c, 0xb5562a], [0xf0b232, 0xf8cc62, 0xc98a1e], [0xc9482f, 0xe06a4d, 0x96331f]]; // prettier-ignore
    const seiten = [[-8, -2.6], [7.9, -2.8], [-7.6, 3.6], [7.7, 3.4], [-3.3, -7.2], [3.4, -7.3]]; // prettier-ignore
    const wo = {
      wiese: [[-11.3, 1.6], [-9.7, -8.6], [1.8, -10.8], [-3, -11.7]],
      wald: [...seiten, [-5.4, -6.4], [5.6, -6], [0, -7.9], [-9, 0.8], [8.9, 0.6]],
      wueste: seiten,
      schnee: [[10.2, -7.8], [-10.3, -4.6], [9.8, 6.4], [-5.6, 11], [6.5, 11]],
      blumen: seiten.slice(2, 4),
      herbst: seiten,
    }; // prettier-ignore
    for (const [insel, liste] of Object.entries(wo))
      liste.forEach(([dx, dz], i) => {
        const apfel = insel === 'wiese' || insel === 'blumen';
        const b =
          {
            wald: () => (i % 3 === 1 ? F.baum(false) : F.tanne(false)),
            schnee: () => F.tanne(true),
            wueste: () => (i % 2 ? F.palme() : F.kaktus()),
            herbst: () => F.baum(false, herbst[i % 3]),
          }[insel]?.() ?? F.baum(true);
        const p = INSELN[insel].mitte.clone().add(V(dx, 0, dz));
        b.position.copy(p);
        b.scale.setScalar(0.85 + rng.next() * 0.3);
        scene.add(b);
        this.hindernisse.push({ mitte: p, r: 0.7 });
        const tipp = () => {
          ton.raschel();
          wackel(b.userData.krone, { stark: 0.18 });
          if (apfel) this.#apfelFaellt(b);
        };
        this.spielzeuge.push({ obj: b, hoehe: 2, tipp });
      });

    // Ein Schneemann, der wackelt und hüpft.
    const mann = F.schneemann();
    mann.position.set(21.6, 0, 3.4);
    scene.add(mann);
    this.hindernisse.push({ mitte: mann.position.clone(), r: 0.7 });
    this.spielzeuge.push({ obj: mann, hoehe: 1, tipp: () => (ton.hops(), hops(mann, { mal: 2 })) });

    // Pilze sind Trampoline. Der erste steht gleich hinter der Brücke zur Wiese.
    this.pilze = [V(-17, 0, 3), V(-23.5, 0, 8.6), V(-19.6, 0, -23.4), V(-3.6, 0, -18.4), V(-5.8, 0, 27.4), V(6, 0, 27.6)].map(
      (p, i) => {
        const o = F.pilz();
        o.position.copy(p);
        o.scale.setScalar(1 + (i % 3) * 0.12);
        scene.add(o);
        this.spielzeuge.push({ obj: o, hoehe: 0.6, pilz: true, tipp: () => wackel(o) });
        return o;
      },
    ); // prettier-ignore

    for (let i = 0; i < 3; i++) this.#neueEnte(false, i);
  }

  #apfelFaellt(b) {
    const a = F.apfel();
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
    this.zug.lok = F.lok();
    this.scene.add(this.zug.lok);
    this.#neuerWagen();
    this.#neuerWagen();
    this.spielzeuge.push({ obj: this.zug.lok, hoehe: 0.6, zug: true, tipp: () => ton.tuut() });
    this.stelleZug(0);
  }

  #neuerWagen() {
    const w = F.wagen([F.FARBE.blau, F.FARBE.gelb, F.FARBE.wald][this.zug.wagen.length % 3]);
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

  /** Zeigt, was die Hilfe an diesem Ort bewirkt; gibt das Neue zurück, damit die Kamera hinschauen kann. */
  belohne(skill) {
    const i = this.frisch.filter((f) => f.skill === skill).length;
    if (i >= MAX[skill]) return null;
    let neu;
    if (skill === 'sort') {
      neu = new THREE.Group();
      for (let k = 0; k < 5; k++) {
        const n = i * 5 + k;
        const b = F.blume(BLUMEN[(i + k) % BLUMEN.length]);
        const a = n * 2.4;
        const r = 0.35 * Math.sqrt(n + 1);
        b.position.copy(BEET).add(V(Math.cos(a) * r, 0, Math.sin(a) * r));
        neu.add(b);
      }
      neu.userData.ort = BEET;
      this.scene.add(neu);
    } else if (skill === 'one-to-one') neu = this.#neueEnte(true, i);
    else if (skill === 'count') {
      neu = F.kueken();
      const heim = V(-19.8 + (i % 5) * 0.75, 0, -3.6 + Math.floor(i / 5) * 1.1);
      neu.position.copy(heim);
      this.scene.add(neu);
      this.kueken.push({ obj: neu, heim, a: i * 1.7 });
      const k = neu;
      this.spielzeuge.push({ obj: k, hoehe: 0.3, tipp: () => (ton.piep(), hops(k, { mal: 3, hoch: 0.4, dur: 0.25 })) });
    } else if (skill === 'number-sequence') {
      neu = this.#neuerWagen();
      this.stelleZug(this.zug.winkel);
    } else if (skill !== 'ordinal') {
      neu = this.#neuesAmOrt(skill, i);
    } else {
      const [x, z] = [[24, -13.4], [27, -14.6], [30, -14.9], [33, -14], [35.8, -12]][i]; // prettier-ignore
      neu = F.haus(
        [0xfbe3b4, 0xd8ecc4, 0xf9cfc0, 0xcfe3f5, 0xf5e0f0, 0xfff1c9][i],
        [0xe4513d, 0x3b7dd8, 0x4f9d4a][i % 3],
      );
      neu.position.set(x, 0, z);
      neu.scale.setScalar(0.72);
      neu.rotation.y = -0.3;
      this.scene.add(neu);
      this.hindernisse.push({ obj: neu, mitte: V(x, 0, z), r: 1.3 });
    }
    wachse(neu, { dur: 0.9, delay: 0.5 });
    this.frisch.push({ skill, insel: inselVon(STATIONEN.find((s) => s.waechst === skill).platz), obj: neu });
    return neu;
  }

  /** Das Kind ist auf der Insel `hier`: Was auf anderen dazukam, verschwindet, und die Welt ist wieder wie vorher. */
  raeume(hier) {
    const alt = this.frisch.filter((f) => f.insel !== hier);
    if (!alt.length) return;
    this.frisch = this.frisch.filter((f) => f.insel === hier);
    const weg = new Set(alt.map((f) => f.obj));
    const bleibt = (e) => !weg.has(e.obj);
    this.spielzeuge = this.spielzeuge.filter(bleibt);
    this.hindernisse = this.hindernisse.filter(bleibt);
    this.enten = this.enten.filter(bleibt);
    this.kueken = this.kueken.filter(bleibt);
    this.zug.wagen = this.zug.wagen.filter((w) => !weg.has(w));
    for (const obj of weg) {
      const teile = (obj.userData.ort ? [...obj.children] : [obj]).map((o) => [o, o.scale.clone()]);
      ablauf
        .lauf(0.5, (k) => teile.forEach(([o, s]) => o.scale.copy(s).multiplyScalar(Math.max(0.001, 1 - k))))
        .then(() => F.weg(obj));
    }
  }

  /** An den neuen Orten wächst es im Bogen hinter dem Haus und an den Seiten. */
  #neuesAmOrt(id, i) {
    const { platz } = STATIONEN.find((s) => s.id === id);
    const was = {
      werkstatt: () => (i % 2 ? D.vogelhaus() : D.zaun()),
      garten: () => D.pflanze(['tulpe', 'sonne', 'stern', 'glocke'][i % 4]),
      baeckerei: () => D.torte(),
      markt: () => D.kuerbis(),
    }[id];
    const o = was();
    // Abwechselnd links und rechts, von der Mitte nach außen.
    const seite = i % 2 ? 1 : -1;
    const k = Math.floor(i / 2);
    o.position.copy(platz).add(V(seite * (4.2 + (k % 3) * 1.25), 0, -4.4 - Math.floor(k / 3) * 1.2 + (k % 3) * 0.35));
    if (id === 'garten') o.scale.setScalar(1.25);
    this.scene.add(o);
    this.spielzeuge.push({ obj: o, hoehe: 0.6, tipp: () => (ton.piep(), wackel(o)) });
    return o;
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

  /** Hält einen Punkt an Land und außerhalb der Hindernisse. */
  begehbar(p) {
    for (const h of this.hindernisse) {
      const d = Math.hypot(p.x - h.mitte.x, p.z - h.mitte.z);
      if (d >= h.r) continue;
      const k = h.r / (d || 1);
      p.x = h.mitte.x + (p.x - h.mitte.x) * k;
      p.z = h.mitte.z + (d ? (p.z - h.mitte.z) * k : h.r);
    }
    return anLand(p);
  }
}
