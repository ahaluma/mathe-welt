import * as THREE from 'three';
import { eintrag, fuchsEintrag, loadFox, loadItem } from './fuchsinseln/art.js';
import { G, frame } from './fuchsinseln/core.js';
import { WEAR, grown, quality } from './fuchsinseln/gifts.js';
import { boatOf, drawBoat, hutOf } from './fuchsinseln/stars.js';
import { gerastert, ladeBild } from './kunst.js';
import { BRUECKEN } from './inseln.js';
import { flach, kunstbild, papier } from './papier.js';
import { hops, wackel } from './ablauf.js';
import * as F from './formen.js';

/**
 * Sterne, Geschenke, Häuser und Fahrzeuge wie in Fuchsinseln. Die Regeln und die Seiten (Sternenhimmel, Hafen,
 * Häuser, Kleiderschrank) stehen fast wörtlich in fuchsinseln/; hier steht, was sie mit der 2.5D-Welt verbindet.
 */
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- Bilder, die erst da sein müssen, wenn das Kind sie verdient hat ----

export const fuchsName = ({ scarf, hat, eyes, neck, feet }) => ['fuchs', scarf, hat, eyes, neck, feet].join();
export async function ladeFuchs(look) {
  const name = fuchsName(look);
  await Promise.all(['smile', 'joy'].map((m) => ladeBild(`${name}-${m}`, fuchsEintrag(m, look))));
  return name;
}

export const stufe = (stand, k) => quality(grown(stand, k));
export const dingName = (k, q) => `ding-${k}-${q}`;
export const kennt = (k) =>
  Boolean(gerastert(dingName(k, 0)) ?? gerastert(dingName(k, 1)) ?? gerastert(dingName(k, 2)));
export const ladeDing = (k, q) => ladeBild(dingName(k, q), eintrag(k, q));
export const ladeHaus = (i) => ladeBild('haus-' + i, eintrag('house' + i));

/** Alles, was dieser Spielstand gleich beim Start zeigt. */
export const ladeStand = (stand) =>
  Promise.all([
    ladeFuchs(stand.look),
    ladeHaus(hutOf(stand)),
    ladeSchiff(stand),
    ladeBild('truhe', eintrag('chest')),
    ladeBild('truhe-offen', eintrag('chestOpen')),
    ...Object.keys(stand.bag).map((k) => WEAR[k] || ladeDing(k, stufe(stand, k))),
  ]);
const ladeSchiff = (stand) => Promise.all([loadItem(boatOf(stand).k), loadFox(stand.look)]);

// ---- Die Seiten über der Welt ----

/** Die Leinwand über der Welt: Auf ihr laufen die Szenen aus fuchsinseln/core.js. */
export class Seiten {
  constructor(leinwand, stand) {
    this.leinwand = leinwand;
    this.ctx = leinwand.getContext('2d');
    Object.assign(G, { P: stand, scene: null, wipe: null });
    let finger = null;
    const an = (art, tu) => leinwand.addEventListener(art, tu);
    an('pointerdown', (e) => {
      if (finger !== null || G.wipe) return;
      finger = e.pointerId;
      G.scene?.onDown(e.clientX, e.clientY);
    });
    an('pointermove', (e) => e.pointerId === finger && G.scene?.onMove(e.clientX, e.clientY));
    for (const art of ['pointerup', 'pointercancel'])
      an(art, (e) => {
        if (e.pointerId !== finger) return;
        finger = null;
        G.scene?.onUp(e.clientX, e.clientY);
      });
    this.groesse();
  }

  groesse() {
    const d = Math.min(2, window.devicePixelRatio || 1);
    const rand = getComputedStyle(document.getElementById('rand'));
    Object.assign(G, { W: Math.max(280, window.innerWidth), H: Math.max(280, window.innerHeight) });
    for (const [k, seite] of Object.entries({ top: 'Top', right: 'Right', bottom: 'Bottom', left: 'Left' }))
      G[k] = parseFloat(rand['padding' + seite]) || 0;
    this.leinwand.width = Math.round(G.W * d);
    this.leinwand.height = Math.round(G.H * d);
    this.ctx.setTransform(this.leinwand.width / G.W, 0, 0, this.leinwand.height / G.H, 0, 0);
  }

  /** Eine ganze Seite liegt über der Welt: Dann muss die Welt nicht gezeichnet werden. */
  get deckt() {
    return Boolean(G.scene?.draw) && !G.wipe;
  }

  tick(dt, zeichne) {
    const offen = Boolean(G.scene || G.wipe);
    this.leinwand.hidden = !offen;
    if (offen) frame(zeichne ? this.ctx : null, dt);
  }
}

// ---- Der Steg mit dem Fahrzeug ----

/** Vom Steg aus fährt das Kind einmal um seine Insel. */
export const STEG = V(0.7, 0, 5.9);
const LIEGT = V(2.6, 0, 8.1);
const BAHN = { rx: 11.7, rz: 9.3 };
const EINHEIT = 0.0155; // so groß ist ein Punkt der Zeichnung in der Welt
const FELD = { w: 430, h: 400, x: 215, y: 350, px: 1.5 };
/** Hier liegen Brücken über der Bahn: Darüber hüpft jedes Fahrzeug. */
const HUERDEN = BRUECKEN.filter((b) => b.inseln[0] === 'heim').map(({ enden: [a, b] }) => {
  let best = null;
  for (let t = 0; t <= 1; t += 0.02) {
    const p = a.clone().lerp(b, t);
    const d = Math.abs(Math.hypot(p.x / BAHN.rx, p.z / BAHN.rz) - 1);
    if (!best || d < best.d) best = { p, d };
  }
  return best.p;
});

export class Hafen {
  constructor(scene, stand) {
    this.stand = stand;
    const steg = flach('steg', [-0.75, -1.5, 0.75, 1.5], (s) => {
      for (let i = 0; i < 8; i++) s.kasten(i % 2 ? 0xb98050 : 0xc98a55, -0.7, -1.48 + i * 0.37, 1.4, 0.34, 0.06);
    }, { ebene: 6 }); // prettier-ignore
    steg.position.set(STEG.x, 0.02, STEG.z + 1.7);
    const c = document.createElement('canvas');
    Object.assign(c, { width: FELD.w * FELD.px, height: FELD.h * FELD.px });
    this.ctx = c.getContext('2d');
    this.ctx.scale(FELD.px, FELD.px);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const form = new THREE.PlaneGeometry(FELD.w * EINHEIT, FELD.h * EINHEIT);
    form.translate((FELD.w / 2 - FELD.x) * EINHEIT, (FELD.y - FELD.h / 2) * EINHEIT, 0);
    this.bild = new THREE.Mesh(form, new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.05 }));
    this.boot = papier(this.bild);
    this.boot.position.copy(LIEGT);
    scene.add(steg, this.boot);
    this.male();
  }

  /** Zeichnet das Fahrzeug; mit `mood` sitzt der Fuchs darin. */
  male(wie = {}) {
    this.ctx.clearRect(0, 0, FELD.w, FELD.h);
    drawBoat(this.ctx, boatOf(this.stand), FELD.x, FELD.y, 1.15, { look: this.stand.look, ...wie });
    this.bild.material.map.needsUpdate = true;
  }

  async neu() {
    await ladeSchiff(this.stand);
    this.male();
  }

  /** Stellt das Fahrzeug auf der Runde dorthin, wo es nach dem Anteil `k` (0 bis 1) ist. */
  fahre(k, zeit) {
    const a = Math.PI / 2 - 0.22 - k * Math.PI * 2;
    const p = V(Math.cos(a) * BAHN.rx, 0, Math.sin(a) * BAHN.rz);
    const nah = Math.min(...HUERDEN.map((h) => h.distanceTo(p)));
    p.y = 1.3 * Math.exp(-((nah / 1.7) ** 2)) + Math.sin(zeit * 3) * 0.04;
    // Ganz am Anfang und am Ende gleitet es vom Steg auf die Bahn.
    const rand = Math.min(1, k * 25, (1 - k) * 25);
    this.boot.position.lerpVectors(LIEGT, p, rand);
    const f = Math.sin(a) > 0 ? 1 : -1;
    this.male({ mood: 'joy', T: zeit, up: Math.min(1, k * 12, (1 - k) * 12), f });
    return this.boot.position;
  }

  zurueck() {
    this.boot.position.copy(LIEGT);
    this.male();
  }
}

// ---- Schatztruhen ----

/** Ein paar Truhen stehen auf den Inseln. Jede geht genau einmal auf. */
export const TRUHEN = [
  { id: 'wald', p: V(-17.6, 0, -18.4) },
  { id: 'schnee', p: V(36.2, 0, -8.6), gift: 'igloo' },
  { id: 'herbst', p: V(-5.2, 0, 19), gift: 'treehouse' },
  { id: 'wueste', p: V(5.6, 0, -18.4) },
  { id: 'blumen', p: V(5.4, 0, 19.2) },
];

export class Truhen {
  constructor(scene, tal, stand) {
    this.alle = TRUHEN.map(({ id, p, gift }) => {
      const zu = kunstbild('truhe', 0.014);
      const auf = kunstbild('truhe-offen', 0.014);
      const obj = papier(zu, auf);
      obj.position.copy(p);
      scene.add(obj);
      tal.hindernisse.push({ mitte: p, r: 0.8 });
      const t = { id, gift, obj, hoehe: 0.5, zeige: (offen) => ((zu.visible = !offen), (auf.visible = offen)) };
      t.zeige(Boolean(stand.chests[id]));
      t.tipp = () => wackel(obj);
      t.truhe = true;
      tal.spielzeuge.push(t);
      return t;
    });
  }
}

export const freuen = (...figuren) =>
  figuren.forEach((f, i) => (F.freut(f, true), hops(f, { mal: 3, delay: i * 0.1 })));
