import * as THREE from 'three';
import { FARBE, baum, blume } from './formen.js';
import { bild, flach, papier } from './papier.js';

/** Der Hintergrund als Bühnenbild: Wiese, Teich, Wege, Schienen, dahinter Wald, Hügelketten und Himmel. */
export function kulisse(scene, { rng, teich, plaetze, gleis }) {
  scene.background = new THREE.Color(0xcfeaf5);
  scene.fog = null;

  // Der Boden aus glatten Formen, eine über der anderen.
  let ebene = 0;
  const grund = (form, farbe, wie = {}) => {
    const m = new THREE.Mesh(
      new THREE.ShapeGeometry(form, 40),
      new THREE.MeshBasicMaterial({ color: farbe, depthWrite: false, ...wie }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = -30 + ebene++;
    scene.add(m);
    return m;
  };
  // Eine weiche, etwas unregelmäßige Fläche; in der Form zeigt y nach Norden.
  const fleck = (x, z, rx, rz = rx, wild = 0.06) => {
    const n = 12;
    const punkte = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + rng.range(-wild, wild);
      return new THREE.Vector2(x + Math.cos(a) * rx * k, -z + Math.sin(a) * rz * k);
    });
    const kurve = new THREE.CatmullRomCurve3(
      punkte.map((p) => new THREE.Vector3(p.x, p.y, 0)),
      true,
    );
    return new THREE.Shape(kurve.getPoints(72).map((p) => new THREE.Vector2(p.x, p.y)));
  };
  const kreis = (r) => new THREE.Shape(new THREE.EllipseCurve(0, 0, r, r).getPoints(120));
  const ring = (r, breite) => {
    const s = kreis(r + breite / 2);
    s.holes.push(new THREE.Path(new THREE.EllipseCurve(0, 0, r - breite / 2, r - breite / 2).getPoints(120)));
    return s;
  };

  grund(kreis(120), 0x8fcb62);
  const flecken = [];
  for (let i = 0; i < 60; i++) {
    const a = rng.next() * Math.PI * 2;
    const r = Math.sqrt(rng.next()) * 50;
    flecken.push(fleck(Math.cos(a) * r, Math.sin(a) * r, rng.range(2, 5), rng.range(1.2, 3), 0.15));
  }
  grund(flecken.slice(0, 30), 0x9dd570);
  grund(flecken.slice(30), 0x83c158);

  // Wege von der Mitte zu den Orten, je als geschwungenes Band.
  const band = (b) =>
    plaetze.map((p, i) => {
      const ziel = new THREE.Vector2(p.x, -(p.z + 2.2));
      const quer = new THREE.Vector2(-ziel.y, ziel.x).normalize();
      const bogen = ziel
        .clone()
        .multiplyScalar(0.5)
        .addScaledVector(quer, i % 2 ? 0.9 : -0.9);
      const pts = new THREE.QuadraticBezierCurve(new THREE.Vector2(0, -1), bogen, ziel).getPoints(24);
      const seite = (k) =>
        pts.map((q, j) => {
          const t = pts[Math.min(j + 1, 24)].clone().sub(pts[Math.max(0, j - 1)]).normalize(); // prettier-ignore
          return q.clone().add(new THREE.Vector2(-t.y, t.x).multiplyScalar(k * (b + Math.sin(j * 1.3 + i) * 0.07)));
        });
      return new THREE.Shape([...seite(1), ...seite(-1).reverse()]);
    });
  const plaetzchen = (r) => [fleck(0, 1, r + 0.4, r), ...plaetze.map((p) => fleck(p.x, p.z + 0.3, r + 2.2, r + 1.2))];
  grund([...band(0.95), ...plaetzchen(1.75)], 0xd9c98c);
  grund([...band(0.8), ...plaetzchen(1.6)], 0xecdfae);

  const { mitte } = teich;
  grund(fleck(mitte.x, mitte.z, teich.r + 0.55, teich.r + 0.55, 0.02), 0xfff6dc);
  grund(fleck(mitte.x, mitte.z, teich.r + 0.2, teich.r + 0.2, 0.015), 0x4faed6);
  grund(fleck(mitte.x, mitte.z - 0.15, teich.r - 0.25, teich.r - 0.3, 0.03), FARBE.wasser);
  grund(fleck(mitte.x - 0.6, mitte.z - 0.9, teich.r - 1.8, teich.r - 2.2, 0.08), 0x7bcdeb);

  // Der Schienenkreis um das Tal.
  grund(ring(gleis, 1.9), 0xd8cdb4);
  const schwellen = [];
  for (let i = 0; i < 246; i++) {
    const a = (i / 246) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const ecke = (r, q) => new THREE.Vector2(c * (gleis + r) - s * q, s * (gleis + r) + c * q);
    schwellen.push(new THREE.Shape([ecke(-0.62, -0.12), ecke(0.62, -0.12), ecke(0.62, 0.12), ecke(-0.62, 0.12)]));
  }
  grund(schwellen, FARBE.stamm);
  grund([ring(gleis - 0.35, 0.1), ring(gleis + 0.35, 0.1)], 0x7d828c);

  const frei = (x, z, luft) =>
    Math.hypot(x - mitte.x, z - mitte.z) > teich.r + 0.9 &&
    Math.abs(Math.hypot(x, z) - gleis) > 1.1 &&
    plaetze.every((p) => Math.hypot(p.x - x, p.z - z) > luft);

  // Grasbüschel: ein einziges Netz, schräg gestellt wie die Figuren.
  const { geometry, material } = bild('gras', [-0.24, 0, 0.24, 0.34], (s) => {
    for (const [a, h, f] of [[-0.14, 0.2, 0x6cae48], [0.13, 0.22, 0x6cae48], [0, 0.32, 0x5da03f]])
      s.eck(f, [a * 0.5 - 0.05, 0], [a * 1.6, h], [a * 0.5 + 0.05, 0]);
  }, { rand: 0 }); // prettier-ignore
  const gras = new THREE.InstancedMesh(geometry.clone().rotateX(-0.55), material, 1000);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 1000; i++) {
    const a = rng.next() * Math.PI * 2;
    const r = Math.sqrt(rng.next()) * 46;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    gras.setMatrixAt(i, m4.makeScale(...Array(3).fill(frei(x, z, 4.4) ? rng.range(0.8, 1.5) : 0)).setPosition(x, 0, z));
  }
  gras.renderOrder = -2;
  scene.add(gras);

  // Schilf am Teich und ein paar wilde Blumen.
  for (const a of [2.6, 2.85, 3.2, 3.9, 4.3, 5.0, 5.25]) {
    const s = papier(
      bild('schilf', [-0.4, 0, 0.4, 1.5], (z) => {
        for (const [q, h] of [[-0.24, 1.0], [0.02, 1.35], [0.24, 1.1]]) {
          z.strich(0x5a9a45, 0.05, (x) => {
            x.moveTo(q * 0.4, 0);
            x.quadraticCurveTo(q * 0.5, h * 0.5, q, h);
          });
          z.kasten(0x8a5a35, q - 0.06, h - 0.2, 0.12, 0.32, 0.06);
        }
      }), // prettier-ignore
    );
    s.position.set(mitte.x + Math.cos(a) * (teich.r + 0.1), 0, mitte.z + Math.sin(a) * (teich.r + 0.1));
    s.scale.setScalar(rng.range(0.8, 1.15));
    scene.add(s);
  }
  for (let i = 0; i < 110; i++) {
    const a = rng.next() * Math.PI * 2;
    const r = Math.sqrt(rng.next()) * 37;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    if (!frei(x, z, 5) || Math.hypot(x, z) < 3) continue;
    const b = blume([0xffffff, 0xf4a6b7, FARBE.gelb][i % 3]);
    b.position.set(x, 0, z);
    b.scale.setScalar(0.7);
    scene.add(b);
  }
  // Seerosen
  for (const [x, z] of [
    [-3.6, 0.6],
    [3.3, -2.2],
    [-2.6, -3.1],
  ]) {
    const m = flach('seerose', [-0.55, -0.5, 0.75, 0.5], (s) => {
      s.ei(0x57a84f, 0, 0, 0.48);
      s.x.globalCompositeOperation = 'destination-out';
      s.eck(FARBE.weiss, [0, 0], [0.6, 0.22], [0.6, -0.12]);
      s.x.globalCompositeOperation = 'source-over';
      s.ei(0xf9c6d3, -0.12, 0.08, 0.17);
      s.ei(0xfff0b0, -0.12, 0.08, 0.07);
    }, { ebene: 1, rand: 0 }); // prettier-ignore
    m.position.set(mitte.x + x, 0.01, mitte.z + z);
    scene.add(m);
  }

  // Der Waldrand hinter den Schienen.
  for (let i = 0; i < 62; i++) {
    const a = Math.PI * 0.95 + (i / 61) * Math.PI * 1.1;
    const r = rng.range(36.2, 40);
    const b = baum();
    b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    b.scale.setScalar(rng.range(0.9, 1.5));
    scene.add(b);
  }

  // Hügelketten und Wolken, jede auf eigenem Papier: Beim Laufen verschieben sie sich gegeneinander.
  const kette = (name, z, breite, hoehe, farbe, wellen, tannen) => {
    const o = papier(
      bild(name, [-breite, 0, breite, hoehe * 1.5], (s) => {
        const y = (x) => hoehe * (0.75 + 0.28 * Math.sin(x * wellen + z) + 0.16 * Math.sin(x * wellen * 2.3 + 1));
        s.pfad(farbe, (x) => {
          x.moveTo(-breite, 0);
          for (let a = -breite; a <= breite; a += 0.5) x.lineTo(a, y(a));
          x.lineTo(breite, 0);
        });
        for (let a = -breite + 2; tannen && a < breite - 2; a += 1.7 + Math.abs(Math.sin(a * 5)) * 3) {
          const k = 0.7 + Math.abs(Math.sin(a * 3)) * 0.5;
          const f = y(a) - 0.7;
          for (const [u, w] of [[0.2, 0.55], [0.7, 0.42]]) s.eck(tannen, [a - w * k, f + u * k], [a + w * k, f + u * k], [a, f + (u + 1) * k]); // prettier-ignore
        }
      }, { px: Math.min(48, 2000 / breite), rand: 0.09, ton: 0.05, steht: true }), // prettier-ignore
    );
    o.position.set(0, 0, z);
    scene.add(o);
  };
  kette('huegel-fern', -58, 88, 9.5, 0xb4dcc0, 0.13);
  kette('huegel-mitte', -50, 76, 6.2, 0x9bd08f, 0.19, 0x74b27a);
  kette('huegel-nah', -43, 66, 3.2, 0x83c263, 0.24, 0x4f9a55);

  for (const [x, y, k] of [
    [-22, 13, 1.6],
    [-5, 15.5, 1.2],
    [11, 13.5, 1.8],
    [27, 15, 1.3],
  ]) {
    const w = papier(
      bild('wolke', [-2, 0, 2, 1.7], (s) => {
        for (const [a, b, r] of [[-1.2, 0.55, 0.5], [-0.4, 0.95, 0.7], [0.55, 0.8, 0.62], [1.3, 0.5, 0.46]]) s.ei(0xffffff, a, b, r); // prettier-ignore
        s.kasten(0xffffff, -1.5, 0.05, 3.1, 0.7, 0.35);
      }, { px: 60, ton: 0.06 }), // prettier-ignore
    );
    w.position.set(x * 1.4, y, -64);
    w.scale.setScalar(k * 1.5);
    scene.add(w);
  }
}
