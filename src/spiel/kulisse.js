import * as THREE from 'three';
import { FARBE, blume, weg as entferne } from './formen.js';
import { createRng } from '../core/uebernommen/random.js';
import { bild, flach, papier } from './papier.js';
import { BREITE, BRUECKEN, INSELN, inselVon, mass } from './inseln.js';

/** Farben je Landschaft: Boden, helle und dunkle Flecken, Ufer, Wegrand, Weg und Grasbüschel. */
const LANDSCHAFT = {
  heim: { boden: 0x8fcb62, hell: 0x9dd570, dunkel: 0x83c158, ufer: 0xf3e4b4 },
  wiese: { boden: 0x8fcb62, hell: 0x9dd570, dunkel: 0x83c158, ufer: 0xf3e4b4, rand: 0xd9c98c, weg: 0xecdfae, gras: 1 },
  wald: { boden: 0x6fb058, hell: 0x7dbb62, dunkel: 0x62a14e, ufer: 0xd9c08e, rand: 0xb99a68, weg: 0xd3b988, gras: 1 },
  wueste: { boden: 0xf2d48c, hell: 0xf8e0a4, dunkel: 0xe6c274, ufer: 0xfbeec6, rand: 0xd9b368, weg: 0xfdf1cd },
  schnee: { boden: 0xeef4fa, hell: 0xffffff, dunkel: 0xdbe7f3, ufer: 0xb9d6ea, rand: 0xb4c7da, weg: 0xcfdcea },
  blumen: { boden: 0xa6da78, hell: 0xb6e38b, dunkel: 0x97cd69, ufer: 0xf3e4b4, rand: 0xd9c98c, weg: 0xf4e6bd, gras: 1 },
  herbst: { boden: 0xd9b25a, hell: 0xe5c26d, dunkel: 0xc99b45, ufer: 0xf3e4b4, rand: 0xb9853c, weg: 0xf0dba6 },
};

/** Der Hintergrund als Bühnenbild: Meer, Inseln mit Wegen, Brücken, Schienendamm, dahinter Hügel und Himmel. */
export function kulisse(scene, { rng, teich, bach, plaetze, gleis }) {
  scene.background = new THREE.Color(0xcfeaf5);
  scene.fog = null;

  // Der Boden aus glatten Formen, eine über der anderen.
  let ebene = 0;
  // Die Heimatinsel liegt in einer eigenen Gruppe, weil sie wächst: `heim` baut sie auf denselben Ebenen neu.
  const grund = (form, farbe, { wo = scene, lage = ebene++ } = {}) => {
    const m = new THREE.Mesh(
      new THREE.ShapeGeometry(form, 40),
      new THREE.MeshBasicMaterial({ color: farbe, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = -90 + lage;
    m.userData.eigen = wo !== scene;
    wo.add(m);
    return m;
  };
  // Eine weiche, etwas unregelmäßige Fläche; in der Form zeigt y nach Norden.
  const fleck = (x, z, rx, rz = rx, wild = 0.06, zufall = rng) => {
    const n = 12;
    const punkte = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + zufall.range(-wild, wild);
      return new THREE.Vector3(x + Math.cos(a) * rx * k, -z + Math.sin(a) * rz * k, 0);
    });
    return new THREE.Shape(
      new THREE.CatmullRomCurve3(punkte, true).getPoints(72).map((p) => new THREE.Vector2(p.x, p.y)),
    );
  };
  const kreis = (r) => new THREE.Shape(new THREE.EllipseCurve(0, 0, r, r).getPoints(160));
  const ring = (r, breite) => {
    const s = kreis(r + breite / 2);
    s.holes.push(new THREE.Path(new THREE.EllipseCurve(0, 0, r - breite / 2, r - breite / 2).getPoints(160)));
    return s;
  };
  // Der Umriss einer Insel, `weit` über ihren Rand hinaus.
  const namen = Object.keys(INSELN).filter((n) => n !== 'heim');
  const umriss = (weit, dz = 0, welche = namen) =>
    welche.map((n, i) => {
      const { mitte, rx, rz } = INSELN[n];
      const pts = Array.from({ length: 96 }, (_, j) => {
        const a = (j / 96) * Math.PI * 2;
        const k = 1 + 0.012 * (Math.sin(a * 3 + i) + Math.sin(a * 5 + i * 2));
        return new THREE.Vector2(mitte.x + Math.cos(a) * (rx + weit) * k, -(mitte.z + dz) + Math.sin(a) * (rz + weit) * k); // prettier-ignore
      });
      return new THREE.Shape(pts);
    });

  grund(kreis(210), 0x4faed6);
  grund([...umriss(2.6, 0.3), ring(gleis, 5.4)], 0x62bbdf);
  grund([...umriss(1.5, 0.3), ring(gleis, 3.9)], 0x8ad4ec);
  const [ufer, boden] = [umriss(0.75, 0.12), umriss(0.15)];
  const unten = ebene;
  grund(umriss(0.8, 0.5), 0xc9b27c);
  namen.forEach((n, i) => grund(ufer[i], LANDSCHAFT[n].ufer));
  namen.forEach((n, i) => {
    const { mitte, rx, rz } = INSELN[n];
    const { boden: farbe, hell, dunkel } = LANDSCHAFT[n];
    grund(boden[i], farbe);
    const flecken = Array.from({ length: Math.round((rx * rz) / 9) }, () => {
      const a = rng.next() * Math.PI * 2;
      const r = Math.sqrt(rng.next()) * 0.76;
      return fleck(mitte.x + Math.cos(a) * r * rx, mitte.z + Math.sin(a) * r * rz, rng.range(1, 2), rng.range(0.6, 1.4), 0.15); // prettier-ignore
    });
    grund(flecken.filter((_, k) => k % 2), hell); // prettier-ignore
    grund(flecken.filter((_, k) => !(k % 2)), dunkel); // prettier-ignore
  });

  // Wege von den Brücken zu den Spielorten jeder Insel, je als geschwungenes Band.
  const band = (von, nach, b, i) => {
    const [p, q] = [new THREE.Vector2(von.x, -von.z), new THREE.Vector2(nach.x, -nach.z)];
    const quer = q.clone().sub(p);
    quer.set(-quer.y, quer.x).normalize();
    const mitte = p.clone().lerp(q, 0.5).addScaledVector(quer, i % 2 ? 0.9 : -0.9); // prettier-ignore
    const pts = new THREE.QuadraticBezierCurve(p, mitte, q).getPoints(24);
    const seite = (k) =>
      pts.map((r, j) => {
        const t = pts[Math.min(j + 1, 24)].clone().sub(pts[Math.max(0, j - 1)]).normalize(); // prettier-ignore
        return r.clone().add(new THREE.Vector2(-t.y, t.x).multiplyScalar(k * (b + Math.sin(j * 1.3 + i) * 0.07)));
      });
    return new THREE.Shape([...seite(1), ...seite(-1).reverse()]);
  };
  for (const n of namen) {
    const { rand, weg } = LANDSCHAFT[n];
    if (!weg) continue;
    const hier = plaetze.filter((p) => inselVon(p) === n);
    const enden = BRUECKEN.flatMap((b) => b.enden.filter((_, i) => b.inseln[i] === n));
    const strecken = enden.map((e) => [e, hier.reduce((a, b) => (a.distanceTo(e) < b.distanceTo(e) ? a : b))]);
    // Jeder Platz hängt am nächsten, der schon am Wegenetz liegt.
    const netz = [hier[0]];
    for (const offen = new Set(hier.slice(1)); offen.size;) {
      const [p, q] = [...offen]
        .flatMap((a) => netz.map((b) => [a, b]))
        .reduce((a, b) => (a[0].distanceTo(a[1]) <= b[0].distanceTo(b[1]) ? a : b));
      strecken.push([q, p]);
      netz.push(p);
      offen.delete(p);
    }
    for (const [b, r, farbe] of [[0.95, 1.75, rand], [0.8, 1.6, weg]]) // prettier-ignore
      grund([...strecken.map(([p, q], i) => band(p, q, b, i)), ...hier.map((p) => fleck(p.x, p.z + 0.3, r + 1.9, r + 0.7, 0.02))], farbe); // prettier-ignore
  }

  const { mitte } = teich;
  grund(fleck(mitte.x, mitte.z, teich.r + 0.55, teich.r + 0.55, 0.02), 0xfff6dc);
  grund(fleck(mitte.x, mitte.z, teich.r + 0.2, teich.r + 0.2, 0.015), 0x4faed6);
  grund(fleck(mitte.x, mitte.z - 0.15, teich.r - 0.25, teich.r - 0.3, 0.03), FARBE.wasser);
  grund(fleck(mitte.x - 0.6, mitte.z - 0.9, teich.r - 1.8, teich.r - 2.2, 0.08), 0x7bcdeb);

  // Der Bach kommt vom Nordufer und endet hinter der Brücke in einer Mulde.
  const nord = INSELN.wald.mitte.z - INSELN.wald.rz - 0.6;
  const lauf = (b, unten) => {
    const seite = (k) =>
      Array.from({ length: 25 }, (_, i) => {
        const z = nord + ((bach.z + unten - nord) * i) / 24;
        const gerade = Math.min(1, Math.abs(z - bach.z) / 4); // an der Brücke fließt er gerade
        return new THREE.Vector2(bach.x + k * b + Math.sin(z * 1.1) * 0.35 * gerade, -z);
      });
    const bogen = Array.from({ length: 9 }, (_, i) => {
      const a = ((i + 1) / 10) * Math.PI;
      return new THREE.Vector2(bach.x + Math.cos(a) * b, -(bach.z + unten) - Math.sin(a) * b * 0.6);
    });
    return new THREE.Shape([...seite(1), ...bogen, ...seite(-1).reverse()]);
  };
  grund(lauf(1.45, 0.45), 0xfff6dc);
  grund(lauf(1.2, 0.4), 0x4faed6);
  grund(lauf(0.95, 0.3), FARBE.wasser);

  // Der Schienendamm rund um alle Inseln.
  grund(ring(gleis, 2.9), 0xc9b27c);
  grund(ring(gleis, 2.5), 0xe5d8b8);
  const balken = (x, y, cos, sin, l, b) => {
    const ecke = (r, q) => new THREE.Vector2(x + cos * r - sin * q, y + sin * r + cos * q);
    return new THREE.Shape([ecke(-l, -b), ecke(l, -b), ecke(l, b), ecke(-l, b)]);
  };
  const schwellen = Array.from({ length: 346 }, (_, i) => {
    const a = (i / 346) * Math.PI * 2;
    return balken(Math.cos(a) * gleis, Math.sin(a) * gleis, Math.cos(a), Math.sin(a), 0.62, 0.12);
  });
  grund(schwellen, FARBE.stamm);
  grund([ring(gleis - 0.35, 0.1), ring(gleis + 0.35, 0.1)], 0x7d828c);

  // Brücken: Schatten auf dem Wasser, Bretter, an beiden Seiten ein Geländer mit Pfosten.
  const pfosten = () =>
    papier(
      bild('brueckenpfosten', [-0.14, 0, 0.14, 0.95], (s) => {
        s.kasten(0x8a5a35, -0.1, 0, 0.2, 0.8, 0.04);
        s.ei(0xe4513d, 0, 0.82, 0.13);
      }),
    );
  const steg = ebene;
  ebene += 5;
  const baueBruecken = (welche, wo) => {
    const [schatten, traeger, bretter, fugen, laeufe] = [[], [], [], [], []];
    for (const { enden: [a, b] } of welche) {
    const [dx, dy] = [b.x - a.x, -(b.z - a.z)];
    const lang = Math.hypot(dx, dy);
    const [c, s] = [dx / lang, dy / lang];
    const [mx, my] = [(a.x + b.x) / 2, -(a.z + b.z) / 2];
    schatten.push(balken(mx, my - 0.45, c, s, lang / 2 - 0.6, BREITE));
    traeger.push(balken(mx, my, c, s, lang / 2, BREITE + 0.1));
    bretter.push(balken(mx, my, c, s, lang / 2 - 0.08, BREITE - 0.05));
    const n = Math.round(lang / 0.5);
    for (let i = 1; i < n; i++) {
      const k = (i / n - 0.5) * lang;
      fugen.push(balken(mx + c * k, my + s * k, c, s, 0.035, BREITE - 0.05));
    }
    for (const q of [-1, 1]) {
      const [x, y] = [mx - s * q * BREITE, my + c * q * BREITE];
      laeufe.push(balken(x, y, c, s, lang / 2, 0.09));
      const m = Math.max(1, Math.round(lang / 3));
      for (let i = 0; i <= m; i++) {
        const k = (i / m - 0.5) * lang;
        const p = pfosten();
        p.position.set(x + c * k, 0, -(y + s * k));
        wo.add(p);
      }
    }
  } // prettier-ignore
    grund(schatten, 0x3a8fb8, { wo, lage: steg + 0 });
    grund(traeger, 0x8a5a35, { wo, lage: steg + 1 });
    grund(bretter, 0xdcae78, { wo, lage: steg + 2 });
    grund(fugen, 0xa8743c, { wo, lage: steg + 3 });
    grund(laeufe, 0x8a5a35, { wo, lage: steg + 4 });
  };
  baueBruecken(
    BRUECKEN.filter((b) => b.inseln[0] !== 'heim'),
    scene,
  );

  // Kleine Wellen auf dem Meer.
  for (let i = 0; i < 130; i++) {
    const a = rng.next() * Math.PI * 2;
    const r = 8 + Math.sqrt(rng.next()) * 62;
    const p = new THREE.Vector3(Math.cos(a) * r, 0.01, Math.sin(a) * r);
    if (Math.abs(r - gleis) < 3.5 || mass('heim', p) < 1.9 || namen.some((n) => mass(n, p) < 1.3)) continue;
    const w = flach('welle', [-0.9, -0.2, 0.9, 0.2], (s) =>
      s.strich(0xe4f6fd, 0.09, (c) => {
        c.moveTo(-0.8, 0);
        c.quadraticCurveTo(-0.4, 0.2, 0, 0);
        c.quadraticCurveTo(0.4, -0.2, 0.8, 0);
      }), { rand: 0 }); // prettier-ignore
    w.position.copy(p);
    scene.add(w);
  }

  const frei = (p, luft) =>
    Math.hypot(p.x - mitte.x, p.z - mitte.z) > teich.r + 0.9 &&
    (Math.abs(p.x - bach.x) > 1.9 || p.z > bach.z + 2) &&
    plaetze.every((q) => q.distanceTo(p) > luft) &&
    BRUECKEN.every((b) => b.enden.every((e) => e.distanceTo(p) > 1.8));
  const irgendwo = (n) => {
    const { mitte: m, rx, rz } = INSELN[n];
    const a = rng.next() * Math.PI * 2;
    const r = Math.sqrt(rng.next()) * 0.95;
    return new THREE.Vector3(m.x + Math.cos(a) * r * rx, 0, m.z + Math.sin(a) * r * rz);
  };

  // Grasbüschel: ein einziges Netz, schräg gestellt wie die Figuren.
  const { geometry, material } = bild('gras', [-0.24, 0, 0.24, 0.34], (s) => {
    for (const [a, h, f] of [[-0.14, 0.2, 0x5fa03f], [0.13, 0.22, 0x5fa03f], [0, 0.32, 0x4f9136]])
      s.eck(f, [a * 0.5 - 0.05, 0], [a * 1.6, h], [a * 0.5 + 0.05, 0]);
  }, { rand: 0 }); // prettier-ignore
  const gruen = namen.filter((n) => LANDSCHAFT[n].gras);
  const gras = new THREE.InstancedMesh(geometry.clone().rotateX(-0.55), material, 330);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 330; i++) {
    const p = irgendwo(gruen[i % gruen.length]);
    gras.setMatrixAt(i, m4.makeScale(...Array(3).fill(frei(p, 4.4) ? rng.range(0.8, 1.5) : 0)).setPosition(p));
  }
  gras.renderOrder = -2;
  gras.frustumCulled = false;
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
  const wild = (n, anzahl, luft, k) => {
    for (let i = 0; i < anzahl; i++) {
      const p = irgendwo(n);
      if (!frei(p, luft)) continue;
      const b = blume([0xffffff, 0xf4a6b7, FARBE.gelb, 0xb58be0][i % (n === 'blumen' ? 4 : 3)]);
      b.position.copy(p);
      b.scale.setScalar(k);
      scene.add(b);
    }
  };
  wild('wiese', 34, 5, 0.7);
  wild('blumen', 110, 4.6, 0.95);
  // Im Herbst liegt Laub.
  const laub = [0xe4713d, 0xb5562a, 0xf7c331];
  laub.forEach((farbe) => grund(Array.from({ length: 34 }, () => irgendwo('herbst')).filter((p) => frei(p, 3.6)).map((p) => fleck(p.x, p.z, 0.2, 0.13, 0.25)), farbe)); // prettier-ignore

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
  kette('huegel-fern', -82, 130, 11.5, 0xb4dcc0, 0.13);
  kette('huegel-mitte', -73, 114, 7.2, 0x9bd08f, 0.19, 0x74b27a);
  kette('huegel-nah', -65, 100, 3.8, 0x83c263, 0.24, 0x4f9a55);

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
    w.position.set(x * 1.4, y + 2.5, -88);
    w.scale.setScalar(k * 1.5);
    scene.add(w);
  }

  /** Baut die Heimatinsel mit ihren Brücken in der heutigen Größe; `boden` ist nur die Insel selbst. */
  let alt = null;
  const heim = () => {
    if (alt) entferne(alt);
    alt = new THREE.Group();
    const boden = new THREE.Group();
    alt.add(boden);
    const { mitte, rx, rz } = INSELN.heim;
    const farben = LANDSCHAFT.heim;
    const lege = (form, farbe, lage) => grund(form, farbe, { wo: boden, lage });
    lege(umriss(2.6, 0.3, ['heim']), 0x62bbdf, 1.1);
    lege(umriss(1.5, 0.3, ['heim']), 0x8ad4ec, 2.1);
    lege(umriss(0.8, 0.5, ['heim']), 0xc9b27c, unten + 0.1);
    lege(umriss(0.75, 0.12, ['heim']), farben.ufer, unten + 0.2);
    lege(umriss(0.15, 0, ['heim']), farben.boden, unten + 0.3);
    const wuerfel = createRng(5);
    const flecken = Array.from({ length: Math.round((rx * rz) / 7) }, () => {
      const a = wuerfel.next() * Math.PI * 2;
      const r = Math.sqrt(wuerfel.next()) * 0.76;
      return fleck(mitte.x + Math.cos(a) * r * rx, mitte.z + Math.sin(a) * r * rz, wuerfel.range(1, 2), wuerfel.range(0.6, 1.4), 0.15, wuerfel); // prettier-ignore
    });
    lege(flecken.filter((_, i) => i % 2), farben.hell, unten + 0.4); // prettier-ignore
    lege(flecken.filter((_, i) => !(i % 2)), farben.dunkel, unten + 0.5); // prettier-ignore
    baueBruecken(
      BRUECKEN.filter((b) => b.inseln[0] === 'heim'),
      alt,
    );
    scene.add(alt);
    return boden;
  };
  heim();
  return { heim };
}
