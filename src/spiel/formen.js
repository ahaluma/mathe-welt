import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Alle Figuren und Dinge, aus einfachen Formen gebaut. Vorne ist +z. */
export const FARBE = {
  rot: 0xe4513d,
  gelb: 0xf7c331,
  blau: 0x3b7dd8,
  wiese: 0x8ecb5a,
  wald: 0x4f9d4a,
  stamm: 0x9a6a43,
  holz: 0xc99560,
  wasser: 0x5bbbe0,
  weiss: 0xfffaf0,
  tinte: 0x2f2a3a,
  orange: 0xf28c28,
  rosa: 0xf4a6b7,
  stein: 0xb9b2a6,
  sand: 0xecd59b,
  grau: 0xa9a6b0,
};

/** Wie die Kamera auf diese Figuren schaut. `nah` gleicht aus, dass ein kleiner Bildwinkel mehr Abstand braucht. */
export const ANSICHT = {
  fov: 42,
  nah: 1,
  schatten: true,
  welt: () => [0, 9.2, 11.5],
  buehne: [0, 0.66, 0.75],
  richte() {},
};

const mats = new Map();
export function mat(color, more = {}) {
  const key = color + JSON.stringify(more);
  if (!mats.has(key)) mats.set(key, new THREE.MeshLambertMaterial({ color, ...more }));
  return mats.get(key);
}

const geos = new Map();
const geo = (key, make) => geos.get(key) ?? geos.set(key, make()).get(key);

export function teil(geometry, color, [x, y, z] = [0, 0, 0], scale = 1) {
  const m = new THREE.Mesh(geometry, typeof color === 'object' ? color : mat(color));
  m.position.set(x, y, z);
  if (Array.isArray(scale)) m.scale.set(...scale);
  else m.scale.setScalar(scale);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export const ball = (color, pos, scale) =>
  teil(
    geo('ball', () => new THREE.SphereGeometry(1, 20, 14)),
    color,
    pos,
    scale,
  );
export const kasten = (color, pos, scale) =>
  teil(
    geo('kasten', () => new THREE.BoxGeometry(1, 1, 1)),
    color,
    pos,
    scale,
  );
export const rolle = (color, pos, scale) =>
  teil(
    geo('rolle', () => new THREE.CylinderGeometry(1, 1, 1, 20)),
    color,
    pos,
    scale,
  );
export const kegel = (color, pos, scale) =>
  teil(
    geo('kegel', () => new THREE.ConeGeometry(1, 1, 20)),
    color,
    pos,
    scale,
  );
export const reif = (color, pos, scale, tube = 0.12) =>
  teil(
    geo('reif' + tube, () => new THREE.TorusGeometry(1, tube, 8, 28)),
    color,
    pos,
    scale,
  );

export const gruppe = (...parts) => {
  const g = new THREE.Group();
  if (parts.length) g.add(...parts);
  return g;
};

const augen = (x, y, z, r = 0.045) => [ball(FARBE.tinte, [-x, y, z], r), ball(FARBE.tinte, [x, y, z], r)];

/** Kind und Freund: gleich groß, auf zwei Beinen. */
export function figur({ fell, bauch, kleid, ohren }) {
  const beinL = rolle(fell, [-0.16, 0.16, 0], [0.1, 0.32, 0.1]);
  const beinR = rolle(fell, [0.16, 0.16, 0], [0.1, 0.32, 0.1]);
  const armL = rolle(fell, [-0.4, 0.62, 0.02], [0.075, 0.42, 0.075]);
  const armR = rolle(fell, [0.4, 0.62, 0.02], [0.075, 0.42, 0.075]);
  armL.rotation.z = -0.5;
  armR.rotation.z = 0.5;
  const kopf = gruppe(
    ball(fell, [0, 0, 0], [0.43, 0.39, 0.4]),
    ball(bauch, [0, -0.1, 0.27], [0.2, 0.15, 0.17]),
    ball(FARBE.tinte, [0, -0.03, 0.44], [0.055, 0.045, 0.04]),
    ...augen(0.16, 0.06, 0.36, 0.052),
  );
  kopf.position.y = 1.2;
  if (ohren === 'spitz')
    for (const s of [-1, 1]) {
      const o = kegel(fell, [s * 0.26, 0.37, 0], [0.15, 0.32, 0.1]);
      o.rotation.z = -s * 0.25;
      kopf.add(o);
    }
  else {
    // Ein Schaf: Wolle auf dem Kopf, Ohren zur Seite.
    for (const [x, y, z] of [
      [0, 0.34, 0.08],
      [-0.2, 0.3, 0.02],
      [0.2, 0.3, 0.02],
      [0, 0.28, -0.2],
      [-0.26, 0.16, -0.2],
      [0.26, 0.16, -0.2],
    ])
      kopf.add(ball(FARBE.weiss, [x, y, z], 0.19));
    for (const s of [-1, 1]) kopf.add(ball(fell, [s * 0.47, 0.02, 0], [0.15, 0.08, 0.1]));
  }
  const rumpf = ball(kleid, [0, 0.6, 0], [0.34, 0.38, 0.29]);
  const koerper = gruppe(beinL, beinR, rumpf, armL, armR, kopf);
  if (ohren === 'spitz') {
    const schweif = ball(fell, [0, 0.42, -0.4], [0.13, 0.13, 0.32]);
    schweif.rotation.x = 0.5;
    koerper.add(schweif);
  }
  const g = gruppe(koerper);
  g.userData = { koerper, beinL, beinR, armL, armR, kopf, takt: 0 };
  return g;
}

/** Lässt Beine und Arme schwingen; `tempo` 0 heißt stehen. */
export function gehBewegung(fig, dt, tempo) {
  const u = fig.userData;
  u.takt += dt * (tempo > 0.1 ? 11 : 2.2);
  const s = tempo > 0.1 ? Math.sin(u.takt) * 0.75 : 0;
  u.beinL.rotation.x = s;
  u.beinR.rotation.x = -s;
  u.armL.rotation.x = -s;
  u.armR.rotation.x = s;
  u.koerper.position.y = tempo > 0.1 ? Math.abs(Math.sin(u.takt)) * 0.09 : 0;
  u.koerper.scale.y = tempo > 0.1 ? 1 : 1 + Math.sin(u.takt) * 0.012;
}

export function ente(klein = false) {
  const farbe = klein ? 0xffd94a : FARBE.weiss;
  const g = gruppe(
    ball(farbe, [0, 0.24, 0], [0.34, 0.25, 0.46]),
    ball(farbe, [0, 0.66, 0.3], 0.23),
    kegel(farbe, [0, 0.38, -0.46], [0.14, 0.3, 0.1]),
    ball(FARBE.orange, [0, 0.62, 0.54], [0.12, 0.045, 0.14]),
    ...augen(0.11, 0.73, 0.48, 0.035),
  );
  g.scale.setScalar(klein ? 0.55 : 1);
  return g;
}

export function huhn() {
  const g = gruppe(
    ball(0xf3e3cf, [0, 0.62, 0], [0.55, 0.52, 0.66]),
    ball(0xf3e3cf, [0, 1.25, 0.36], 0.32),
    kegel(FARBE.gelb, [0, 1.2, 0.76], [0.08, 0.22, 0.08]),
    ball(FARBE.rot, [0, 1.6, 0.36], [0.07, 0.14, 0.2]),
    ball(FARBE.rot, [0, 1.0, 0.64], [0.06, 0.12, 0.06]),
    ball(0xd9b48f, [-0.5, 0.66, -0.05], [0.14, 0.3, 0.42]),
    ball(0xd9b48f, [0.5, 0.66, -0.05], [0.14, 0.3, 0.42]),
    ...augen(0.15, 1.32, 0.62, 0.045),
  );
  g.children[2].rotation.x = Math.PI / 2;
  return g;
}

export function kueken() {
  const g = gruppe(
    ball(0xffd94a, [0, 0.2, 0], [0.2, 0.19, 0.22]),
    ball(0xffd94a, [0, 0.42, 0.08], 0.15),
    kegel(FARBE.orange, [0, 0.41, 0.26], [0.04, 0.1, 0.04]),
    ...augen(0.06, 0.46, 0.2, 0.022),
  );
  g.children[2].rotation.x = Math.PI / 2;
  return g;
}

export const ei = () => gruppe(ball(0xfff3df, [0, 0.27, 0], [0.22, 0.28, 0.22]));

export const leeresEi = () =>
  gruppe(ball(mat(0xffffff, { transparent: true, opacity: 0.55 }), [0, 0.27, 0], [0.22, 0.28, 0.22]));

export const apfel = () => ball(FARBE.rot, [0, 0, 0], 0.17);
export const pfosten = () => rolle(FARBE.stamm, [0, 0.75, 0], [0.09, 1.5, 0.09]);

export function brot() {
  const g = gruppe(ball(0xd99a4e, [0, 0.16, 0], [0.3, 0.17, 0.2]));
  for (const x of [-0.12, 0, 0.12]) g.add(kasten(0xf5d9a0, [x, 0.31, 0], [0.035, 0.03, 0.2]));
  return g;
}

/** Ein Klotz zum Sortieren. */
export function klotz({ color, shape, size }) {
  const s = { klein: 0.24, mittel: 0.36, gross: 0.52 }[size];
  const c = FARBE[color];
  if (shape === 'wuerfel') return gruppe(kasten(c, [0, s * 0.85, 0], s * 1.7));
  if (shape === 'kegel') return gruppe(kegel(c, [0, s, 0], [s * 1.05, s * 2, s * 1.05]));
  return gruppe(ball(c, [0, s, 0], s));
}

export function korb() {
  const wand = teil(
    geo('korb', () => new THREE.CylinderGeometry(0.98, 0.74, 0.6, 22, 1, true)),
    mat(FARBE.holz, { side: THREE.DoubleSide }),
    [0, 0.3, 0],
  );
  const rand = reif(0xa97746, [0, 0.6, 0], 0.98, 0.07);
  rand.rotation.x = Math.PI / 2;
  return gruppe(wand, rolle(0xa97746, [0, 0.05, 0], [0.76, 0.08, 0.76]), rand);
}

export function nest() {
  const g = gruppe(rolle(0xb98a4e, [0, 0.08, 0], [1.25, 0.16, 1.0]));
  for (let i = 0; i < 3; i++) {
    const r = reif(i % 2 ? 0xc9a05c : 0xb98a4e, [0, 0.16 + i * 0.1, 0], [1.25 + i * 0.05, 1.0 + i * 0.05, 1], 0.11);
    r.rotation.x = Math.PI / 2;
    g.add(r);
  }
  return g;
}

export function floss() {
  const g = gruppe();
  for (let i = -2; i <= 2; i++) {
    const r = rolle(i % 2 ? 0xb98050 : FARBE.holz, [0, 0.12, i * 0.38], [0.2, 3.1, 0.2]);
    r.rotation.z = Math.PI / 2;
    g.add(r);
  }
  return g;
}

export function glocke() {
  const g = gruppe(
    rolle(FARBE.stamm, [0, 0.9, -0.1], [0.08, 1.8, 0.08]),
    kasten(FARBE.stamm, [0, 1.8, 0.12], [0.12, 0.12, 0.62]),
  );
  const schelle = gruppe(
    ball(FARBE.gelb, [0, -0.22, 0], [0.27, 0.28, 0.27]),
    rolle(FARBE.gelb, [0, -0.42, 0], [0.36, 0.12, 0.36]),
    ball(FARBE.tinte, [0, -0.54, 0], 0.09),
  );
  schelle.position.set(0, 1.72, 0.32);
  g.add(schelle);
  g.userData.schelle = schelle;
  return g;
}

export function lok() {
  const g = gruppe(
    kasten(FARBE.rot, [0, 0.62, -0.42], [0.86, 1.0, 0.66]),
    kasten(0x8f2d20, [0, 1.18, -0.42], [1.0, 0.12, 0.82]),
    kasten(0xcfe9f5, [0, 0.86, -0.07], [0.56, 0.32, 0.04]),
    rolle(FARBE.tinte, [0, 1.06, 0.5], [0.13, 0.46, 0.13]),
    rolle(FARBE.gelb, [0, 1.3, 0.5], [0.19, 0.08, 0.19]),
  );
  const kessel = rolle(FARBE.rot, [0, 0.55, 0.32], [0.38, 0.9, 0.38]);
  kessel.rotation.x = Math.PI / 2;
  g.add(kessel, ball(FARBE.gelb, [0, 0.55, 0.78], 0.16));
  raeder(g);
  return g;
}

export function wagen(color = FARBE.blau) {
  const g = gruppe(
    kasten(color, [0, 0.36, 0], [0.9, 0.16, 1.1]),
    kasten(color, [-0.42, 0.6, 0], [0.08, 0.4, 1.1]),
    kasten(color, [0.42, 0.6, 0], [0.08, 0.4, 1.1]),
    kasten(color, [0, 0.6, -0.52], [0.9, 0.4, 0.08]),
    kasten(color, [0, 0.6, 0.52], [0.9, 0.4, 0.08]),
  );
  raeder(g);
  return g;
}

/** Die Lücke im Zahlenzug. */
export function geist() {
  const m = mat(0xffffff, { transparent: true, opacity: 0.4 });
  const o = gruppe(kasten(m, [0, 0.45, 0], [1.05, 0.7, 0.9]));
  o.children[0].castShadow = false;
  return o;
}

/** Ein gerades Gleis von links nach rechts. */
export function schienen() {
  const fest = gruppe();
  for (const z of [-1.15, -0.45]) fest.add(kasten(0x8a8f98, [0, 0.05, z], [11, 0.07, 0.08]));
  for (let i = -5; i <= 5; i++) fest.add(kasten(FARBE.stamm, [i, 0.02, -0.8], [0.22, 0.05, 1.2]));
  return verschmelze(fest);
}

function raeder(g) {
  for (const x of [-0.42, 0.42])
    for (const z of [-0.34, 0.34]) {
      const r = rolle(FARBE.tinte, [x, 0.18, z], [0.18, 0.1, 0.18]);
      r.rotation.z = Math.PI / 2;
      g.add(r);
    }
}

export function baum(apfel = false) {
  const krone = gruppe(
    ball(FARBE.wald, [0, 0, 0], [1.05, 0.95, 1.05]),
    ball(0x5cae52, [0.55, 0.35, 0.25], 0.62),
    ball(0x459040, [-0.55, 0.25, -0.1], 0.66),
  );
  krone.position.y = 2.25;
  if (apfel)
    for (const [x, y, z] of [
      [0.5, -0.1, 0.95],
      [-0.45, 0.25, 0.85],
      [0.05, 0.6, 0.85],
      [-0.85, -0.2, 0.55],
    ])
      krone.add(ball(FARBE.rot, [x, y, z], 0.14));
  const g = gruppe(rolle(FARBE.stamm, [0, 0.8, 0], [0.2, 1.7, 0.2]), krone);
  g.userData.krone = krone;
  return g;
}

export function pilz() {
  const hut = ball(FARBE.rot, [0, 0.62, 0], [0.75, 0.42, 0.75]);
  const g = gruppe(rolle(FARBE.weiss, [0, 0.3, 0], [0.24, 0.6, 0.24]), hut);
  for (const [x, y, z] of [
    [0, 1.02, 0.1],
    [0.42, 0.86, 0.25],
    [-0.38, 0.88, 0.3],
    [0.1, 0.85, 0.58],
  ])
    g.add(ball(FARBE.weiss, [x, y, z], [0.12, 0.05, 0.12]));
  return g;
}

export function blume(color) {
  const g = gruppe(rolle(FARBE.wald, [0, 0.2, 0], [0.03, 0.4, 0.03]), ball(FARBE.gelb, [0, 0.44, 0], 0.09));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(ball(color, [Math.cos(a) * 0.14, 0.43, Math.sin(a) * 0.14], [0.09, 0.05, 0.09]));
  }
  return g;
}

export function haus(wand = 0xfbe3b4, dach = FARBE.rot) {
  const d = teil(
    geo('dach', () => new THREE.CylinderGeometry(0.001, 1, 1, 4)),
    dach,
    [0, 2.35, 0],
    [1.95, 1.2, 1.95],
  );
  d.rotation.y = Math.PI / 4;
  return gruppe(
    kasten(wand, [0, 0.9, 0], [2.4, 1.8, 2]),
    d,
    kasten(0x7a4e2e, [0, 0.6, 1.01], [0.6, 1.2, 0.05]),
    kasten(0xbfe6f5, [-0.75, 1.1, 1.01], [0.46, 0.46, 0.05]),
    kasten(0xbfe6f5, [0.75, 1.1, 1.01], [0.46, 0.46, 0.05]),
  );
}

// ---- Schilder: Punkte, Ziffern und kleine Bilder auf einer Tafel ----

/** Punkte als [x, y] von -1 bis 1. */
export function punkte(n, look) {
  const W = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]] }; // prettier-ignore
  W[5] = [...W[4], [0, 0]];
  W[6] = [...W[4], [-1, 0], [1, 0]];
  if (look === 'wuerfel' && W[n]) return W[n].map(([x, y]) => [x * 0.55, y * 0.55]);
  const perRow = 5;
  const rows = Math.ceil(n / perRow);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / perRow);
    const inRow = look === 'fuenfer' ? perRow : Math.min(perRow, n);
    return [((i % perRow) - (inRow - 1) / 2) * 0.4, (row - (rows - 1) / 2) * 0.55];
  });
}

export function tafel(draw, { w = 1.6, h = 1.2, neigung = 0 } = {}) {
  const c = document.createElement('canvas');
  c.width = Math.round(256 * Math.min(2, w / h));
  c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#fffaf0';
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#9a6a43';
  x.lineWidth = 14;
  x.strokeRect(7, 7, c.width - 14, c.height - 14);
  draw(x, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.rotation.x = -neigung;
  m.userData.eigen = true; // gehört nur diesem Schild und wird mit ihm freigegeben
  return m;
}

export function maleZahl(x, w, h, { zahl = null, n = 0, look = 'reihe', farbe = '#e4513d' }) {
  const both = zahl != null && n > 0;
  if (zahl != null) {
    x.fillStyle = '#2f2a3a';
    x.font = `bold ${both ? h * 0.62 : h * 0.8}px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(String(zahl), w / 2, both ? h * 0.36 : h * 0.54);
  }
  x.fillStyle = farbe;
  for (const [px, py] of punkte(n, look)) {
    x.beginPath();
    if (both) x.arc(w / 2 + px * w * 0.42, h * 0.8 + py * h * 0.22, h * 0.055, 0, 7);
    else x.arc(w / 2 + px * w * 0.44, h / 2 + py * h * 0.42, h * 0.085, 0, 7);
    x.fill();
  }
}

/** Gibt frei, was nur dieses Ding benutzt hat. */
export function weg(obj) {
  obj.removeFromParent();
  obj.traverse((m) => {
    if (!m.userData.eigen) return;
    m.geometry.dispose();
    m.material.map?.dispose();
    m.material.dispose();
  });
}

/** Fasst alles in einer Gruppe, das sich nie bewegt, je Farbe zu einem Netz zusammen: viel schneller zu zeichnen. */
export function verschmelze(g) {
  g.updateMatrixWorld(true);
  const nachFarbe = new Map();
  g.traverse((m) => {
    if (!m.isMesh) return;
    const key = m.material.uuid + m.castShadow;
    if (!nachFarbe.has(key)) nachFarbe.set(key, { vorlage: m, teile: [] });
    nachFarbe.get(key).teile.push(m.geometry.clone().applyMatrix4(m.matrixWorld));
  });
  const out = new THREE.Group();
  for (const { vorlage, teile } of nachFarbe.values()) {
    const m = new THREE.Mesh(mergeGeometries(teile), vorlage.material);
    m.castShadow = vorlage.castShadow;
    m.receiveShadow = vorlage.receiveShadow;
    out.add(m);
  }
  return out;
}
