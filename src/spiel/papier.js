import * as THREE from 'three';

/**
 * Papiertheater: Jede Figur ist ein gezeichneter Ausschnitt, der im Tal steht und immer zur Kamera zeigt.
 * Weil alle Ausschnitte parallel stehen, verdecken sie einander richtig und schneiden sich nie.
 */
const PX = 150; // Pixel je Einheit
export const KONTUR = '#2f2a3a'; // um alles, was das Kind anfassen kann: hebt es von jedem Boden ab
const RAND = 0.045; // heller Papierrand um jeden Ausschnitt
const zurKamera = new THREE.Quaternion();

const auge = new THREE.Vector3();
const blick = new THREE.Vector3();
let helden = [];

/** In jedem Bild: Alle Ausschnitte zeigen zur Kamera, und was vor Kind oder Freund steht, wird durchsichtig. */
export function richte(kamera, ...figuren) {
  zurKamera.copy(kamera.quaternion);
  auge.copy(kamera.position);
  kamera.getWorldDirection(blick);
  helden = figuren;
}

const blass = new Map();
/** Lässt das Bild eines Dings blass werden, solange Kind oder Freund dahinter stehen. */
export function gibtFrei(g, b, breite, hoehe) {
  const voll = b.material;
  if (!blass.has(voll)) {
    const m = voll.clone();
    m.opacity = 0.4;
    blass.set(voll, m);
  }
  g.beimDrehen = () => {
    const [x, , z] = g.matrixWorld.elements.slice(12, 15);
    const k = g.scale.x;
    const verdeckt = helden.some((h) => z > h.z && z - h.z < hoehe * k && Math.abs(x - h.x) < breite * k);
    b.material = verdeckt ? blass.get(voll) : voll;
  };
  return g;
}
export const css = (hex) => '#' + new THREE.Color(hex).getHexString();

const q = new THREE.Quaternion();
const p = new THREE.Vector3();
const ort = new THREE.Vector3();
const s = new THREE.Vector3();
const Z = new THREE.Vector3(0, 0, 1);

/**
 * Ein stehender Ausschnitt aus einem oder mehreren Bildern. `position` ist der Fußpunkt, `rotation.z` kippt ihn,
 * `rotation.y` ist die Blickrichtung: Sie dreht nicht das Papier, sondern geht an `beimDrehen(winkel)`.
 * Steckt ein Ausschnitt in einem anderen, gelten seine Maße auf dessen Papier.
 */
export class Papier extends THREE.Group {
  istPapier = true;
  drehung = 0;

  /** Vorder- und Rückwand rücken auf dem Sehstrahl auseinander: Von jeder Seite passen sie genau aufeinander. */
  #schiebe(m, tiefe) {
    const e = m.matrixWorld.elements;
    const weit = ort.setFromMatrixPosition(this.matrixWorld).sub(auge).dot(blick);
    const k = 1 - tiefe / weit;
    for (let i = 0; i < 12; i++) e[i] *= k;
    e[12] = auge.x + (e[12] - auge.x) * k;
    e[13] = auge.y + (e[13] - auge.y) * k;
    e[14] = auge.z + (e[14] - auge.z) * k;
  }

  updateMatrixWorld() {
    const aussen = this.parent;
    this.drehung = (aussen?.drehung ?? 0) + this.rotation.y;
    q.setFromAxisAngle(Z, this.rotation.z);
    if (aussen?.istPapier)
      this.matrixWorld.multiplyMatrices(aussen.matrixWorld, this.matrix.compose(this.position, q, this.scale)); // prettier-ignore
    else {
      p.copy(this.position);
      s.copy(this.scale);
      if (aussen) {
        p.applyMatrix4(aussen.matrixWorld);
        s.multiplyScalar(aussen.matrixWorld.getMaxScaleOnAxis());
      }
      this.matrixWorld.compose(p, q.premultiply(zurKamera), s);
    }
    this.beimDrehen?.(this.drehung);
    for (const c of this.children) {
      if (c !== this.schatten) {
        c.updateMatrixWorld(true);
        if (c.userData.tiefe) this.#schiebe(c, c.userData.tiefe);
      } else if ((c.visible = !aussen?.istPapier)) {
        // Der Schatten bleibt am Boden, auch wenn die Figur hüpft.
        const k = 1 / (1 + Math.max(0, p.y) * 0.25);
        c.matrixWorld.compose(p.setY(0.01), q.identity(), s.multiplyScalar(k));
      }
    }
  }
}

export const papier = (...teile) => {
  const g = new Papier();
  if (teile.length) g.add(...teile);
  return g;
};

// ---- Bilder ----

/** Zeichenhilfen in Einheiten; y zeigt nach oben, (0, 0) ist der Fußpunkt. */
function stift(x) {
  const fuelle = (farbe) => {
    x.fillStyle = typeof farbe === 'number' ? css(farbe) : farbe;
    x.fill();
  };
  return {
    x,
    ei(farbe, mx, my, rx, ry = rx, dreh = 0) {
      x.beginPath();
      x.ellipse(mx, my, rx, ry, dreh, 0, 7);
      fuelle(farbe);
    },
    eck(farbe, ...punkte) {
      x.beginPath();
      punkte.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.closePath();
      fuelle(farbe);
    },
    kasten(farbe, l, u, b, h, r = 0.05) {
      x.beginPath();
      x.roundRect(l, u, b, h, r);
      fuelle(farbe);
    },
    pfad(farbe, d) {
      x.beginPath();
      d(x);
      fuelle(farbe);
    },
    strich(farbe, breite, d) {
      x.beginPath();
      d(x);
      x.strokeStyle = typeof farbe === 'number' ? css(farbe) : farbe;
      x.lineWidth = breite;
      x.lineCap = x.lineJoin = 'round';
      x.stroke();
    },
  };
}

let korn;
function koernung() {
  if (korn) return korn;
  korn = document.createElement('canvas');
  korn.width = korn.height = 128;
  const x = korn.getContext('2d');
  for (let i = 0; i < 2200; i++) {
    x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(60,40,30,.05)';
    x.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 3, 1 + Math.random() * 1.5);
  }
  return korn;
}

/** Zeichnet auf Papier: Farbe, leichter Schatten nach unten, Körnung und ein heller Schnittrand. */
export function male([l, u, r, o], draw, { rand = RAND, px = PX, ton = 0.13, steht = false, kontur = 0 } = {}) {
  const luft = rand + kontur + 2 / px;
  const c = document.createElement('canvas');
  c.width = Math.ceil((r - l + 2 * luft) * px);
  c.height = Math.ceil((o - u + 2 * luft) * px);
  const x = c.getContext('2d');
  x.save();
  x.setTransform(px, 0, 0, -px, (luft - l) * px, (o + luft) * px);
  draw(stift(x));
  x.restore();
  x.globalCompositeOperation = 'source-atop';
  const licht = x.createLinearGradient(0, 0, c.width * 0.35, c.height);
  licht.addColorStop(0, `rgba(255,255,255,${ton})`);
  licht.addColorStop(0.45, 'rgba(255,255,255,0)');
  licht.addColorStop(1, `rgba(60,30,70,${ton})`);
  x.fillStyle = licht;
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = x.createPattern(koernung(), 'repeat');
  x.fillRect(0, 0, c.width, c.height);
  let bild = c;
  if (rand) {
    const form = document.createElement('canvas');
    form.width = c.width;
    form.height = c.height;
    const f = form.getContext('2d');
    // Erst eine dunkle Kontur, wenn gewünscht, darauf der helle Rand.
    for (const [weit, farbe] of [
      [rand + kontur, KONTUR],
      [rand, '#fffdf6'],
    ].slice(kontur ? 0 : 1)) {
      const umriss = document.createElement('canvas');
      umriss.width = c.width;
      umriss.height = c.height;
      const g = umriss.getContext('2d');
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        g.drawImage(c, Math.cos(a) * weit * px, Math.sin(a) * weit * px);
      }
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = farbe;
      g.fillRect(0, 0, c.width, c.height);
      f.drawImage(umriss, 0, 0);
    }
    f.drawImage(c, 0, 0);
    // Was am Boden steht wie eine Hügelkette, braucht unten keinen Rand.
    if (steht) f.clearRect(0, Math.floor(c.height - luft * px) - 1, c.width, c.height);
    bild = form;
  }
  const map = new THREE.CanvasTexture(bild);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const geometry = new THREE.PlaneGeometry(c.width / px, c.height / px);
  geometry.translate((l + r) / 2, (u + o) / 2, 0);
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, fog: false }); // prettier-ignore
  return { geometry, material };
}

const fertig = new Map();

/** Ein Bild, das es unter diesem Namen nur einmal im Speicher gibt. `feld`: links, unten, rechts, oben. */
export function bild(name, feld, draw, { z = 0, tiefe = 0, ...wie } = {}) {
  if (!fertig.has(name)) fertig.set(name, male(feld, draw, wie));
  const { geometry, material } = fertig.get(name);
  const m = new THREE.Mesh(geometry, material);
  m.position.z = z;
  m.userData.tiefe = tiefe;
  return m;
}

/** Ein Bild, das es nur für dieses eine Ding gibt und das mit ihm freigegeben wird (`weg` in formen.js). */
export function einzelbild(feld, draw, { tiefe = 0, ...wie } = {}) {
  const { geometry, material } = male(feld, draw, wie);
  const m = new THREE.Mesh(geometry, material);
  Object.assign(m.userData, { tiefe, eigen: true });
  return m;
}

/** Etwas Flaches am Boden. Es verdeckt nie, was darauf steht. */
export function flach(name, feld, draw, { ebene = 0, ...wie } = {}) {
  const m = bild('flach-' + name, feld, draw, wie);
  m.material.depthWrite = false;
  m.renderOrder = -10 + ebene;
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 0.01, 0);
  return m;
}

/** Ein weicher runder Schatten unter einer Figur. */
export function schatten(g, breite, tiefe = breite * 0.6, { farbe = '40,60,40', mitte = 0 } = {}) {
  const m = flach('schatten' + farbe, [-1, -1, 1, 1], ({ x }) => {
    const v = x.createRadialGradient(0, 0, 0.35, 0, 0, 1);
    v.addColorStop(0, `rgba(${farbe},.34)`);
    v.addColorStop(1, `rgba(${farbe},0)`);
    x.fillStyle = v;
    x.fillRect(-1, -1, 2, 2);
  }, { ebene: 8, rand: 0, px: 48, ton: 0 }); // prettier-ignore
  m.material.alphaTest = 0;
  // Die Maße stecken in der Form, weil der Schatten seine Lage in jedem Bild neu bekommt.
  m.geometry = m.geometry
    .clone()
    .rotateX(-Math.PI / 2)
    .scale(breite, 1, tiefe)
    .translate(0, 0, mitte);
  g.add(m);
  g.schatten = m;
  return g;
}

/** Spiegelt die Bilder, wenn die Figur nach links schaut. Gezeichnet ist sie nach rechts. */
export function wendet(g, ...bilder) {
  let seite = 1;
  g.beimDrehen = (w) => {
    const x = Math.sin(w);
    if (Math.abs(x) > 0.15) seite = Math.sign(x);
    for (const b of bilder) b.scale.x = seite;
  };
  return g;
}
