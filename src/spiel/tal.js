import * as THREE from 'three';
import * as F from './formen.js';
import * as D from './dinge.js';
import { kulisse } from './kulisse.js';
import { createRng } from '../core/uebernommen/random.js';
import { gleite, hops, wackel, wachse } from './ablauf.js';
import { ton } from './ton.js';
import { BACH, STATIONEN, TEICH } from './stationen.js';
import { BRUECKEN, GLEIS, INSELN, anLand, mass } from './inseln.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Das Tal, also alle Inseln: Landschaft, Dinge zum Anstupsen und alles, was durch die Hilfe des Kindes kurz dazukommt. */
export class Tal {
  constructor(scene) {
    this.scene = scene;
    this.spielzeuge = []; // { obj, tipp() }: was beim Antippen etwas tut
    this.hindernisse = [{ ...TEICH, r: TEICH.r + 0.3 }];
    this.enten = [];
    this.zug = { winkel: 0, wagen: [], faehrt: false };
    this.stationen = STATIONEN.map((s) => {
      const g = new THREE.Group();
      g.position.copy(s.platz);
      scene.add(g);
      const station = { ...s, g, da: null, rest: null, bauten: {} };
      for (const [skill, { baue }] of Object.entries(s.aufgaben)) {
        const eigen = new THREE.Group();
        eigen.visible = false;
        g.add(eigen);
        station.bauten[skill] = { g: eigen, ...baue(eigen) };
      }
      this.zeige(station, 'heil');
      return station;
    });
    this.#landschaft();
    this.#ring();
  }

  /**
   * Wie ein Platz aussieht: 'heil' (nichts zu tun), 'offen' (hier wartet eine Aufgabe), 'fertig' (das Ergebnis
   * ist noch zu sehen: `rest`, oder ohne Ergebnis wieder heil) oder 'spiel' (die Bühne steht, nur `mit` bleibt).
   * `skill` sagt, welche der Aufgaben dieses Platzes; ohne Aufgabe sieht er immer gleich aus.
   */
  zeige(s, zustand, { skill = zustand === 'heil' ? Object.keys(s.aufgaben)[0] : s.skill, rest = null, mit = [] } = {}) {
    const teile = (da) => new Set([...da.heil, ...da.offen, ...(da.koerbe ?? []), da.lok, da.floss, da.huhn, da.nest]);
    if (s.rest) {
      const alt = teile(s.da);
      for (const o of s.rest) if (!alt.has(o)) F.weg(o);
    }
    s.skill = skill;
    s.da = s.bauten[skill];
    for (const b of Object.values(s.bauten)) b.g.visible = b === s.da;
    const { heil, offen } = s.da;
    const eigene = teile(s.da);
    s.rest = zustand === 'fertig' ? rest : null;
    s.zustand = zustand;
    for (const o of eigene) {
      if (!o || (rest ?? []).includes(o)) continue;
      const { position, rotation, scale } = (o.userData.grund ??= {
        position: o.position.clone(),
        rotation: o.rotation.clone(),
        scale: o.scale.clone(),
      });
      o.position.copy(position);
      o.rotation.copy(rotation);
      o.scale.copy(scale);
    }
    const sichtbar = { heil, offen, fertig: rest ?? heil, spiel: mit }[zustand];
    for (const o of eigene) if (o) o.visible = sichtbar.includes(o);
    if (s.da.floss) s.da.floss.visible = true;
  }

  /** Hier regt sich etwas: Was das Kind braucht, hüpft ein paar Mal; `t` 0 ist Ruhe. */
  rege(s, t) {
    s.da.regt.forEach((o, i) => {
      o.position.y = o.userData.grund.position.y + Math.abs(Math.sin(t * 5 + i * 0.7 * (t > 0))) * 0.3;
    });
  }

  #landschaft() {
    const { scene } = this;
    const rng = createRng(11);
    this.kulisse = kulisse(scene, {
      rng,
      teich: TEICH,
      bach: BACH,
      plaetze: STATIONEN.map((s) => s.platz),
      gleis: GLEIS,
    });

    // In der Mitte hinten steht je ein Haus, um das man herumgeht.
    const haeuser = {
      wald: () => D.laden('hammer', 0xd9c7a8, F.FARBE.blau),
      wueste: () => D.laden('apfel', 0xf3c9b8, F.FARBE.gelb),
      schnee: () => F.haus(0xf6d6c2, 0x3b7dd8),
      blumen: () => D.laden('giesskanne', 0xcfe6c4, F.FARBE.wald),
      herbst: () => D.laden('brezel', 0xf7dcae, F.FARBE.rot),
    };
    const belegt = [];
    const haus = [];
    for (const [insel, baue] of Object.entries(haeuser)) {
      const { mitte, rz } = INSELN[insel];
      const o = baue();
      o.position.copy(mitte).add(V(0, 0, 1.6 - rz * 0.94));
      scene.add(o);
      belegt.push(o.position);
      haus.push(o.position);
      this.hindernisse.push({ mitte: o.position.clone(), r: 1.7 });
    }

    // Bäume und Pilze stehen nur, wo kein Platz, kein Weg von den Brücken und kein Wasser ist.
    // Bäume sind hoch: Vor einem Platz würden sie ihn verdecken.
    const frei = (p, luft, tief) =>
      STATIONEN.every((s) => Math.abs(p.x - s.platz.x) > tief[0] || p.z < s.platz.z - 3 || p.z > s.platz.z + tief[1]) &&
      BRUECKEN.every((b) => b.enden.every((e) => e.distanceTo(p) > 2.6)) &&
      p.distanceTo(TEICH.mitte) > TEICH.r + 1.2 &&
      (Math.abs(p.x - BACH.x) > 2.2 || p.z > BACH.z + 3 || p.z < BACH.z - 9) &&
      belegt.every((q) => q.distanceTo(p) > luft) &&
      haus.every((q) => Math.abs(q.x - p.x) > 2.4 || p.z < q.z || p.z > q.z + 5);
    const suche = (insel, n, rand, luft, tief = [insel === 'schnee' ? 5.4 : 4.7, 8]) => {
      const { mitte, rx, rz } = INSELN[insel];
      const orte = [];
      for (let i = 0; i < 900 && orte.length < n; i++) {
        const a = rng.next() * Math.PI * 2;
        const r = rng.range(...rand);
        const p = V(mitte.x + Math.cos(a) * r * rx, 0, mitte.z + Math.sin(a) * r * rz);
        if (!frei(p, luft, tief)) continue;
        orte.push(p);
        belegt.push(p);
      }
      return orte;
    };

    // Pilze sind Trampoline, auf jeder Insel einer. Der erste steht auf der Wiese.
    this.pilze = Object.keys(INSELN)
      .filter((n) => n !== 'heim')
      .flatMap((insel, i) =>
        suche(insel, 1, [0, 0.6], 2, [4.2, 5]).map((p) => {
          const o = F.pilz();
          o.position.copy(p);
          o.scale.setScalar(1 + (i % 3) * 0.12);
          scene.add(o);
          this.spielzeuge.push({ obj: o, hoehe: 0.6, pilz: true, tipp: () => wackel(o) });
          return o;
        }),
      );
    const mann = F.schneemann();
    mann.position.copy(suche('schnee', 1, [0.5, 0.8], 2)[0]);
    scene.add(mann);
    this.hindernisse.push({ mitte: mann.position.clone(), r: 0.7 });
    this.spielzeuge.push({ obj: mann, hoehe: 1, tipp: () => (ton.hops(), hops(mann, { mal: 2 })) });

    const herbst = [[0xe4713d, 0xf2935c, 0xb5562a], [0xf0b232, 0xf8cc62, 0xc98a1e], [0xc9482f, 0xe06a4d, 0x96331f]]; // prettier-ignore
    const baeume = {
      wiese: [6, () => F.baum(true)],
      wald: [14, (i) => (i % 3 === 1 ? F.baum(false) : F.tanne(false))],
      wueste: [8, (i) => (i % 2 ? F.palme() : F.kaktus())],
      schnee: [9, () => F.tanne(true)],
      blumen: [5, () => F.baum(true)],
      herbst: [9, (i) => F.baum(false, herbst[i % 3])],
    };
    for (const [insel, [n, baue]] of Object.entries(baeume))
      suche(insel, n, [0.3, 0.93], 2.3).forEach((p, i) => {
        const b = baue(i);
        b.position.copy(p);
        b.scale.setScalar(0.85 + rng.next() * 0.3);
        scene.add(b);
        this.hindernisse.push({ mitte: p, r: 0.7 });
        const tipp = () => {
          ton.raschel();
          wackel(b.userData.krone, { stark: 0.18 });
          if (insel === 'wiese' || insel === 'blumen') this.#apfelFaellt(b);
        };
        this.spielzeuge.push({ obj: b, hoehe: 2, tipp });
      });

    // Der Bach hält auf, und die Brücke auch, solange sie kaputt ist.
    const bruecke = this.stationen.find((s) => s.id === 'bruecke');
    this.hindernisse.push({ mitte: BACH.clone().add(V(0, 0, 0.5)), r: 1.3, wenn: () => bruecke.zustand === 'offen' });
    for (let z = -2.6; mass('wald', BACH.clone().add(V(0, 0, z))) < 1; z -= 1.5)
      this.hindernisse.push({ mitte: BACH.clone().add(V(0, 0, z)), r: 1.3 });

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

  /** Das Kind ist auf der Insel `hier`: Anderswo ist von früheren Aufgaben nichts mehr zu sehen. */
  raeume(hier) {
    for (const s of this.stationen) if (s.zustand === 'fertig' && s.insel !== hier) this.zeige(s, 'heil');
  }

  /** Jetzt gibt es an diesem Platz etwas zu tun. */
  oeffne(s, skill) {
    const schon = new Set(s.skill === skill ? s.da[s.zustand] : []);
    this.zeige(s, 'offen', { skill });
    for (const o of s.da.offen) if (!schon.has(o)) wachse(o, { dur: 0.4 });
  }

  /** Während die Enten Brot bekommen, dürfen keine anderen mitschwimmen: Das Kind zählt sie. */
  zeigeEnten(an) {
    for (const e of this.enten) e.obj.visible = an;
  }

  tick(dt) {
    for (const e of this.enten) {
      e.a += dt * e.v;
      e.obj.position.x = TEICH.mitte.x + Math.cos(e.a) * e.r;
      e.obj.position.z = TEICH.mitte.z - 1.2 + Math.sin(e.a) * e.r * 0.62;
      e.obj.rotation.y = -e.a;
    }
  }

  /** Hält einen Punkt an Land und außerhalb der Hindernisse. */
  begehbar(p) {
    for (const h of this.hindernisse) {
      if (h.wenn && !h.wenn()) continue;
      const d = Math.hypot(p.x - h.mitte.x, p.z - h.mitte.z);
      if (d >= h.r) continue;
      const k = h.r / (d || 1);
      p.x = h.mitte.x + (p.x - h.mitte.x) * k;
      p.z = h.mitte.z + (d ? (p.z - h.mitte.z) * k : h.r);
    }
    return anLand(p);
  }
}
