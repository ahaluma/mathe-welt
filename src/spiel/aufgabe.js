import * as THREE from 'three';
import { neueAufgabe } from '../aufgaben/aufgaben.js';
import { Spielzug } from '../aufgaben/zug.js';
import { HELP } from '../core/uebernommen/help.js';
import { createRng } from '../core/uebernommen/random.js';
import { drawFox, spr } from '../welt/art.js';
import { G, Scene, burst, earn, reward } from '../welt/core.js';
import { trail } from '../welt/next.js';
import { save, store } from '../welt/store.js';
import { ablauf, gleite, hops, wackel } from './ablauf.js';
import * as F from './formen.js';
import { melde } from './lernstand.js';
import { STATIONEN, ortVon } from './stationen.js';
import { setzeTon, ton, tonAn } from './ton.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TIPP = 12; // Pixel: weniger Bewegung ist ein Tipp, kein Ziehen
const HORIZONT = V(0, 0, -6.6); // hier endet die Wiese hinter der Bühne

/** Ein Zeichner für alle Aufgaben. Er malt neben der Seite, und die Szene legt sein Bild über die Kulisse des Ortes. */
let zeichner = null;
function maler() {
  zeichner ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  return zeichner;
}

/**
 * Eine Aufgabe für 4- bis 6-Jährige als Szene der Inselwelt. Die Aufgabe selbst kommt aus src/aufgaben, ihre
 * Bühne aus orte/, die Kulisse von dem Ort, an dem das Kind gerade ist. Links schaut der Fuchs zu, rechts
 * das Tier, dem geholfen wird, sonst das Glühwürmchen.
 *   done(ergebnis | null): zurück in die Welt; commit(ergebnis): was sich dort ändert
 * Zustände: 'aufgabe', 'szene' (etwas läuft ab, Tippen wirkt nicht) und 'fertig'
 */
export class Aufgabe extends Scene {
  constructor(wahl, { done, commit, gift, pal, look, rng = createRng(Math.floor(Math.random() * 2 ** 31)) }) {
    super();
    Object.assign(this, { done, commit, geschenk: gift, pal, look });
    const aufgabe = neueAufgabe(wahl, rng);
    this.zug = new Spielzug(aufgabe, { onHelp: (stufe) => (this.hilfeWartet = stufe) });
    this.station = STATIONEN.find((s) => s.id === ortVon[aufgabe.skill]);
    this.raum = new THREE.Scene();
    this.kamera = new THREE.PerspectiveCamera(F.ANSICHT.fov, 1, 0.1, 160);
    this.g = new THREE.Group();
    this.raum.add(this.g);
    const da = this.station.baue(this.g);
    const spiel = this.station.spiele[aufgabe.skill];
    const bleibt = spiel.mit?.(da) ?? [];
    for (const o of da.weicht) o.visible = bleibt.includes(o);
    this.buehne = spiel.buehne(this.g, aufgabe, da);
    this.buehne.breite ??= this.station.breite;
    this.zustand = 'aufgabe';
    this.halt = this.gewaehlt = this.hilfeWartet = this.hand = null;
    this.mood = 'smile';
    this.jubel = 0;
    setzeTon(store.sound);
    this.#richteKamera();
  }

  buttons() {
    return this.zustand === 'fertig' || this.gone ? [] : [this.corner('bHome', () => this.leave())];
  }

  /** Das Kind geht mitten aus einer Aufgabe weg. Das zählt nur, wenn schon etwas schiefging. */
  leave() {
    if (this.gone) return;
    const r = this.zug.result();
    if (r.mistakes || r.maxHelp >= HELP.TRY) melde(G.P, r);
    else G.P.weg = [...G.P.weg, { skill: r.skill, sekunden: r.seconds, at: Date.now() }].slice(-50);
    save();
    this.#ende();
    this.done(null);
  }

  #ende() {
    this.gone = true;
    this.buehne.ende();
  }

  // ---- Kamera ----

  #richteKamera() {
    if (this.W === G.W && this.H === G.H) return;
    Object.assign(this, { W: G.W, H: G.H, kulisse: null });
    const { kamera } = this;
    kamera.aspect = G.W / G.H;
    kamera.updateProjectionMatrix();
    const halb = Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) * kamera.aspect;
    const d = Math.max(10.5 * F.ANSICHT.nah, (this.buehne.breite + 0.4) / halb);
    const blick = V(0, 0.5, -0.4);
    kamera.position.copy(blick).add(V(...F.ANSICHT.buehne).multiplyScalar(d));
    kamera.lookAt(blick);
    kamera.updateMatrixWorld(true);
  }

  /** Wo ein Punkt der Bühne auf dem Bildschirm liegt, in Pixeln. */
  aufSchirm(p) {
    const v = p.clone().project(this.kamera);
    return { x: ((v.x + 1) / 2) * G.W, y: ((1 - v.y) / 2) * G.H };
  }

  /** Wie viele Pixel eine Einheit an diesem Ort groß ist. */
  #pixel(p) {
    return G.H / (2 * this.kamera.position.distanceTo(p) * Math.tan(THREE.MathUtils.degToRad(this.kamera.fov / 2)));
  }

  #aufEbene(x, y, hoehe) {
    const strahl = new THREE.Raycaster();
    strahl.setFromCamera(new THREE.Vector2((x / G.W) * 2 - 1, 1 - (y / G.H) * 2), this.kamera);
    return strahl.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -hoehe), V(0, 0, 0));
  }

  /** Das nächste Ding am Finger: liste von { p: Punkt, r: Radius in Einheiten, ... }. */
  #getroffen(x, y, liste, mindestens = 34) {
    let best = null;
    for (const e of liste) {
      const s = this.aufSchirm(e.p);
      const d = Math.hypot(s.x - x, s.y - y);
      if (d <= Math.max(mindestens, e.r * this.#pixel(e.p)) && (!best || d < best.d)) best = { ...e, d };
    }
    return best;
  }

  // ---- Finger ----

  down(x, y) {
    tonAn();
    this.finger = { x, y, weit: false };
    if (this.zustand === 'aufgabe') this.#fass(x, y);
  }

  move(x, y) {
    const { finger } = this;
    if (!finger) return;
    if (Math.hypot(x - finger.x, y - finger.y) > TIPP) finger.weit = true;
    if (finger.weit && this.zustand === 'aufgabe') this.#ziehe(x, y);
  }

  up(x, y) {
    const { finger } = this;
    this.finger = null;
    if (finger && this.zustand === 'aufgabe') this.#lassLos(x, y, finger.weit);
  }

  #teile() {
    return this.zug.aufgabe.pieces.map(({ id }) => ({ id, obj: this.buehne.teile.get(id) }));
  }

  #ziele() {
    return this.zug.aufgabe.targets.map(({ id }) => ({ id, p: this.buehne.ziel(id).add(V(0, 0.35, 0)), r: 1.15 }));
  }

  #fass(x, y) {
    const { zug, buehne } = this;
    const frei = zug.aufgabe.check === 'glocke';
    const dinge = this.#teile()
      .filter(({ id }) => frei || !zug.placed.has(id))
      .map(({ id, obj }) => ({
        id,
        obj,
        p: obj.position.clone().add(V(0, obj.userData.mitte ?? 0.35, 0)),
        r: obj.userData.r ?? 0.65,
      }));
    if (buehne.glocke) dinge.push({ glocke: true, p: buehne.glocke.position.clone().add(V(0, 1.35, 0.2)), r: 0.9 });
    // Erst ein Teil antippen, dann das Ziel: So geht es auch ohne Ziehen. Ist eins gewählt, zählt das Ziel mit, und was dort liegt, ist nicht im Weg.
    const wahl = this.gewaehlt;
    const mitZiel = () => [
      ...dinge.filter((d) => !zug.placed.has(d.id)),
      ...this.#ziele().map((z) => ({ ...z, ziel: true })),
    ];
    const nah = this.#getroffen(x, y, wahl == null ? dinge : mitZiel());
    if (nah?.ziel) return this.#lege(wahl, nah.id);
    if (nah?.glocke) return this.#laeute();
    if (nah) {
      zug.help.activity();
      this.halt = { id: nah.id, obj: nah.obj, lagSchon: zug.placed.has(nah.id) };
      ton.nimm();
      return;
    }
    // Manches zeigt beim Antippen noch einmal, was darunter ist oder wie es klingt.
    const tipp = this.#getroffen(x, y, buehne.tipps);
    if (!tipp) return;
    zug.help.activity();
    tipp.tipp();
  }

  #ziehe(x, y) {
    if (!this.halt) return;
    this.#waehle(null);
    const p = this.#aufEbene(x, y, 0.7);
    if (!p) return;
    this.halt.zieht = true;
    this.halt.obj.position.copy(p);
    this.zug.help.activity();
  }

  #lassLos(x, y, weit) {
    const h = this.halt;
    this.halt = null;
    if (!h) return;
    const ziele = this.#ziele();
    if (h.zieht) {
      const auf = this.#getroffen(x, y, ziele.map((z) => ({ ...z, r: 1.7 })), 44); // prettier-ignore
      if (auf) this.#lege(h.id, auf.id);
      else this.#zurueck(h.id);
      return;
    }
    if (weit) return;
    if (h.lagSchon) this.#zurueck(h.id);
    else if (ziele.length === 1) this.#lege(h.id, ziele[0].id);
    else this.#waehle(this.gewaehlt === h.id ? null : h.id);
  }

  #heimhoehe(id) {
    return this.buehne.teile.get(id).userData.heim.y;
  }

  #waehle(id) {
    if (this.gewaehlt != null && this.gewaehlt !== id)
      this.buehne.teile.get(this.gewaehlt).position.y = this.#heimhoehe(this.gewaehlt);
    this.gewaehlt = id;
  }

  // ---- Legen und Prüfen ----

  #zurueck(id) {
    this.zug.takeBack(id);
    const obj = this.buehne.teile.get(id);
    ton.leg();
    this.#ordne();
    return gleite(obj, obj.userData.heim, { hoch: 0.5, dur: 0.3 });
  }

  /** Rückt zusammen, was schon liegt, wenn dazwischen etwas weggenommen wurde. */
  #ordne() {
    for (const { id } of this.zug.aufgabe.targets)
      this.zug.lying(id).forEach((teil, k) => {
        const obj = this.buehne.teile.get(teil);
        const platz = this.buehne.liegt(id, k, teil);
        if (obj.position.distanceTo(platz) > 0.05) gleite(obj, platz, { dur: 0.25, hoch: 0.2 });
      });
  }

  async #lege(id, ziel) {
    this.#waehle(null);
    const obj = this.buehne.teile.get(id);
    this.zug.placed.delete(id);
    const k = this.zug.lying(ziel).length;
    const wie = this.zug.put(id, ziel);
    if (wie === 'voll') return this.#zurueck(id);
    if (wie === 'liegt') {
      ton.leg();
      this.#ordne();
      return gleite(obj, this.buehne.liegt(ziel, k, id), { hoch: 0.5, dur: 0.3 });
    }
    if (wie === 'falsch') {
      this.zustand = 'szene';
      this.mood = 'oh';
      await gleite(obj, this.buehne.ziel(ziel).setY(0.9), { dur: 0.2 });
      ton.boing();
      await gleite(obj, obj.userData.heim, { hoch: 1.4, dur: 0.55 });
      await wackel(obj);
      return this.#weiter();
    }
    if (wie === 'fertig') this.zustand = 'szene';
    ton.passt();
    await gleite(obj, this.buehne.liegt(ziel, k, id), { hoch: 0.4, dur: 0.3 });
    if (wie === 'fertig') await this.#geschafft();
  }

  #weiter() {
    this.zustand = 'aufgabe';
    this.mood = 'smile';
  }

  async #laeute() {
    this.zustand = 'szene';
    this.halt = null;
    ton.glocke();
    wackel(this.buehne.glocke.userData.schelle, { stark: 0.5 });
    await ablauf.warte(0.45);
    if (this.zug.ring() === 'fertig') return this.#geschafft();
    this.mood = 'oh';
    await this.buehne.falsch(this.zug);
    this.#weiter();
  }

  async #geschafft() {
    if (this.gone) return;
    this.zustand = 'fertig';
    this.mood = 'joy';
    this.hand = null;
    const { P } = G;
    // Stern und Geschenk sind gespeichert, bevor der Jubel beginnt: So geht nichts verloren, wenn die Seite zugeht.
    const ergebnis = this.zug.result();
    melde(P, ergebnis);
    trail(P, ergebnis.skill);
    // In der Welt wird daraus eine bunte Brücke; alle anderen Hindernisse brauchen nur zu wissen, dass sie offen sind.
    this.commit?.([3, 5, 4]);
    save();
    const geschenk = await earn(this.geschenk);
    await this.buehne.fertig(this.zug);
    const f = this.#fuchs();
    burst(f.x, f.y - 60, 24);
    await this.wait(700);
    await reward(this, geschenk);
    this.#ende();
    this.done(ergebnis);
  }

  // ---- Hilfe: erst zeigen wo, dann ein Schritt vom Glühwürmchen, dann alles bis auf den letzten ----

  async #hilf(stufe) {
    const { zug } = this;
    if (stufe === HELP.HINT) return this.#zeigeWo();
    this.zustand = 'szene';
    this.jubel = 0.8;
    ton.hops();
    const offen = () => zug.needed - zug.placed.size;
    let schritte = stufe === HELP.TRY ? 1 : 20;
    while (schritte-- > 0) {
      const s = zug.next();
      if (!s || s.ring || (offen() <= 1 && s.back == null)) break;
      if (s.back != null) await this.#zurueck(s.back);
      else {
        const k = zug.lying(s.target).length;
        zug.put(s.piece, s.target);
        ton.leg();
        await gleite(this.buehne.teile.get(s.piece), this.buehne.liegt(s.target, k, s.piece), { hoch: 0.8, dur: 0.45 });
      }
    }
    this.zustand = 'aufgabe';
    // Den letzten Schritt macht das Kind: Er blinkt.
    const s = zug.next();
    if (s?.ring) return wackel(this.buehne.glocke, { dur: 1.2, stark: 0.15 });
    if (offen() > 1) return this.#zeigeWo();
    const obj = this.buehne.teile.get(s?.piece ?? s?.back);
    if (!obj) return;
    // Gibt es nur ein Teil und viele Ziele, hüpft das richtige Ziel.
    const ziel = this.#einTeil() && this.buehne.zielding(s.target);
    hops(ziel || obj, { mal: 3, hoch: 0.35 });
  }

  /** Ein einziges Teil und mehrere Ziele, wie beim Einsteigen: Hier wird das Ziel gewählt. */
  #einTeil() {
    const { pieces, targets } = this.zug.aufgabe;
    return pieces.length === 1 && targets.length > 1;
  }

  /** Die Hand zeigt den Weg von den Teilen zum Ziel, nie welches Teil oder wie viele. */
  async #zeigeWo() {
    const { zug, buehne } = this;
    const frei = this.#teile().filter(({ id }) => !zug.placed.has(id));
    const punkte = [];
    if (frei.length) punkte.push(frei[Math.floor(frei.length / 2)].obj.userData.heim.clone());
    for (const z of this.#ziele()) if (this.#einTeil() || punkte.length < 4) punkte.push(z.p);
    if (buehne.glocke && zug.placed.size) punkte.push(buehne.glocke.position.clone().add(V(0, 1.2, 0)));
    // Ein einzelner Weg wird zweimal gezeigt.
    if (punkte.length === 2) punkte.push(...punkte);
    for (let i = 0; i < punkte.length; i++) {
      const von = punkte[Math.max(0, i - 1)];
      await ablauf.lauf(i ? 1 : 0.4, (k) => (this.hand = this.aufSchirm(von.clone().lerp(punkte[i], k))));
      if (this.gone || this.halt || this.zustand === 'fertig') break;
    }
    this.hand = null;
  }

  // ---- In jedem Bild ----

  update(dt) {
    this.#richteKamera();
    ablauf.tick(dt);
    this.jubel = Math.max(0, this.jubel - dt);
    if (this.zustand !== 'aufgabe' || this.gone || G.wipe) return;
    if (!this.halt) this.zug.help.tick(dt * 1000);
    if (this.gewaehlt != null)
      this.buehne.teile.get(this.gewaehlt).position.y =
        this.#heimhoehe(this.gewaehlt) + 0.3 + Math.abs(Math.sin(G.T * 5)) * 0.2;
    if (this.hilfeWartet != null && !this.halt) {
      const stufe = this.hilfeWartet;
      this.hilfeWartet = null;
      this.#waehle(null);
      this.#hilf(stufe);
    }
  }

  /**
   * Der Fuchs steht links neben der Bühne, etwas weiter vorn als eine Lok. Im Hochformat ist daneben kein
   * Platz, davor aber viel: Dort steht er groß vor den Teilen. px: so viele Pixel hat eine Einheit für ihn.
   */
  #fuchs() {
    if (G.H > G.W * 1.15) {
      const px = Math.min(G.W / 5.2, G.H / 10);
      const unten = this.aufSchirm(V(0, 0, 3.4)).y;
      return { x: G.W * 0.26, y: Math.min(G.H - G.bottom - 24, unten + px * 2.7), px };
    }
    const vorn = V(-this.buehne.breite - 0.7, 0, 1.9);
    const px = this.#pixel(vorn.clone().setX(0));
    const p = this.aufSchirm(vorn);
    return { x: Math.max(p.x, 0.95 * px), y: p.y, px };
  }

  draw(ctx) {
    this.kulisse ??= male(this.look, this.aufSchirm(HORIZONT).y, devicePixelRatio);
    ctx.drawImage(this.kulisse, 0, 0, G.W, G.H);
    const r = maler();
    const fein = Math.min(devicePixelRatio || 1, 1.75);
    if (r.getPixelRatio() !== fein) r.setPixelRatio(fein);
    const [w, h] = [Math.round(G.W), Math.round(G.H)];
    if (r.breit !== w || r.hoch !== h) (r.setSize(w, h, false), Object.assign(r, { breit: w, hoch: h }));
    F.ANSICHT.richte(this.kamera);
    r.render(this.raum, this.kamera);
    ctx.drawImage(r.domElement, 0, 0, G.W, G.H);
    this.#zuschauer(ctx);
    if (this.hand) spr(ctx, 'hand', this.hand.x, this.hand.y, 0.8);
  }

  /** Der Fuchs links, das Tier oder das Glühwürmchen rechts; bei einer gelösten Aufgabe hüpfen alle. */
  #zuschauer(ctx) {
    const a = this.#fuchs();
    const { px } = a;
    const froh = this.zustand === 'fertig';
    const hoch = (froh ? Math.abs(Math.sin(G.T * 7)) * 0.45 : 0) * px;
    const atem = { sy: 1 + Math.sin(G.T * 3) * 0.015 };
    const b = { x: G.W - a.x, y: a.y };
    for (const p of this.pal ? [a, b] : [a]) {
      ctx.fillStyle = 'rgba(11,53,80,.18)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 0.55 * px, 0.2 * px, 0, 0, 7);
      ctx.fill();
    }
    drawFox(ctx, G.P.look, this.mood, a.x, a.y - hoch, 0.0125 * px, atem);
    if (this.pal) spr(ctx, `${this.pal}-${froh ? 'joy' : 'smile'}`, b.x, b.y - hoch, 0.0105 * px, atem);
    const fliegt = Math.sin(G.T * 2.3) * 0.12 + (this.jubel ? Math.abs(Math.sin(this.jubel * 8)) * 0.5 : 0);
    spr(ctx, 'fly', b.x, b.y - ((this.pal ? 2 : 1.3) + fliegt) * px, 0.013 * px);
  }
}

/** Himmel, Hügel und Boden eines Ortes. `y`: So weit oben beginnt der Boden. */
function male(look, y, dichte) {
  const { W, H } = G;
  const d = Math.min(2, dichte || 1);
  const cv = document.createElement('canvas');
  Object.assign(cv, { width: W * d, height: H * d });
  const c = cv.getContext('2d');
  c.scale(d, d);
  y = Math.max(H * 0.1, y);
  const s = Math.max(0.6, Math.min(W, H) / 700);
  const verlauf = (a, b, [oben, unten]) => {
    const v = c.createLinearGradient(0, a, 0, b);
    v.addColorStop(0, oben);
    v.addColorStop(1, unten);
    return v;
  };
  c.fillStyle = verlauf(0, y, look.sky);
  c.fillRect(0, 0, W, y + 20);
  if (look.space)
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(255,255,255,${0.4 + (i % 4) * 0.15})`;
      c.beginPath();
      c.arc((i * 137.5) % W, (i * 83.7) % y, 1 + (i % 3) * 0.6, 0, 7);
      c.fill();
    }
  for (const [farbe, hoch, versetzt] of [[look.hills[0], 70, 0], [look.hills[1], 40, 0.17]]) {
    c.fillStyle = farbe;
    for (let i = -1; i < 4; i++) {
      c.beginPath();
      c.ellipse(W * (i / 3 + versetzt), y + 12, W * 0.24, hoch * s, 0, 0, 7);
      c.fill();
    }
  } // prettier-ignore
  c.fillStyle = look.grass;
  c.fillRect(0, y, W, H - y);
  // Vorn wird der Boden etwas dunkler. So heben sich die Teile auch von Schnee und Sand ab.
  c.fillStyle = verlauf(y, H, ['rgba(36,64,90,0)', 'rgba(36,64,90,.14)']);
  c.fillRect(0, y, W, H - y);
  [[0.05, 1], [0.17, 0.8], [0.86, 0.85], [0.96, 1.05]].forEach(([x, k], i) => spr(c, look.trees[i], W * x, y + 10 + (i % 2) * 10, k * s)); // prettier-ignore
  return cv;
}
