import * as THREE from 'three';
import * as F from './formen.js';
import { FARBE } from './formen.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Alles im Tal, was sich nie bewegt: Boden, Teich, Wege, Hügel, Waldrand und die Schienen ringsum. */
export function kulisse(scene, { rng, teich, plaetze, gleis }) {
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
  flach(teich.r + 0.5, FARBE.sand, teich.mitte.x, teich.mitte.z, 0.01);
  flach(teich.r, FARBE.wasser, teich.mitte.x, teich.mitte.z, 0.025);
  // Helle Wege von der Mitte zu den Orten.
  for (const platz of plaetze)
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
    if (p.distanceTo(teich.mitte) < teich.r + 1 || plaetze.some((s) => s.distanceTo(p) < 4.2)) p.y = -1;
    halme.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z));
  }
  scene.add(halme);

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

  for (const r of [gleis - 0.35, gleis + 0.35]) {
    const s = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 120), F.mat(0x8a8f98));
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.07;
    scene.add(s);
  }
  const n = 128;
  const schwellen = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.05, 0.22), F.mat(FARBE.stamm), n);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    o.position.set(Math.cos(a) * gleis, 0.02, Math.sin(a) * gleis);
    o.rotation.y = -a;
    o.updateMatrix();
    schwellen.setMatrixAt(i, o.matrix);
  }
  schwellen.receiveShadow = true;
  scene.add(schwellen);
}
