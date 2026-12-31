import * as THREE from 'three';
import { bild, flach, male, papier, richte, schatten, gibtFrei, wendet } from './papier.js';

/** Alle Figuren und Dinge, gezeichnet und ausgeschnitten. Vorne ist +z. */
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

/**
 * Zu jeder Farbe gehört ein Muster. So lässt sich nach Farbe sortieren, auch wenn ein Kind die Farben nicht
 * unterscheiden kann: Rot hat Streifen, Gelb Punkte, Blau Sterne.
 */
export const MUSTER = { rot: 0xffffff, gelb: 0x7a3f00, blau: 0xffffff };
export function maleMuster(s, color, r) {
  const f = MUSTER[color];
  if (f == null) return;
  s.x.save();
  s.x.globalCompositeOperation = 'source-atop';
  if (color === 'rot')
    s.strich(f, r * 0.17, (x) => {
      for (let i = -3; i <= 3; i++) {
        x.moveTo(-r * 1.4, r + (i * 0.62 - 1.0) * r);
        x.lineTo(r * 1.4, r + (i * 0.62 + 1.0) * r);
      }
    });
  else
    for (let j = 0; j < 5; j++)
      for (let i = -2; i <= 2; i++) {
        const [a, b] = [(i + (j % 2) * 0.5) * r * 0.66, r * (0.3 + j * 0.42)];
        if (color === 'gelb') s.ei(f, a, b, r * 0.12);
        else {
          const zacken = Array.from({ length: 10 }, (_, k) => {
            const w = (k / 10) * Math.PI * 2 + Math.PI / 2;
            const l = r * (k % 2 ? 0.085 : 0.2);
            return [a + Math.cos(w) * l, b + Math.sin(w) * l];
          });
          s.eck(f, ...zacken);
        }
      }
  s.x.restore();
}

export const K = 0.022; // Breite der dunklen Kontur

const FOV = 26;
export const ANSICHT = {
  fov: FOV,
  nah: Math.tan((21 * Math.PI) / 180) / Math.tan((FOV * Math.PI) / 360),
  // Im Norden senkt sich der Blick, bis die Hügel und der Himmel zu sehen sind.
  welt(z) {
    const k = Math.min(1, Math.max(0, (-z - 16) / 13));
    const a = ((34 - 13 * k) * Math.PI) / 180;
    return [0, Math.sin(a), Math.cos(a)];
  },
  buehne: [0, 0.62, 0.78],
  richte,
};

export const T = FARBE.tinte;
export const dunkler = (hex, k = 0.82) => new THREE.Color(hex).multiplyScalar(k).getHex();
export const heller = (hex, k = 0.35) => new THREE.Color(hex).lerp(new THREE.Color(0xffffff), k).getHex();
export const auge = (s, x, y, r = 0.06) => {
  s.ei(T, x, y, r, r * 1.25);
  s.ei(0xffffff, x + r * 0.3, y + r * 0.45, r * 0.36);
};
export const gruppe = papier;

/** Ein Gelenk: Das Bild hängt an seinem Drehpunkt. */
const gelenk = (x, y, z, b) => {
  const g = new THREE.Group();
  g.add(b);
  g.position.set(x, y, z);
  g.userData.ruhe = { x, y, z };
  return g;
};

/** Kind und Freund: Hampelfiguren, deren Gesicht zur Laufrichtung rutscht. */
export function figur({ fell, bauch, kleid, ohren }) {
  const baer = ohren === 'rund';
  const fuchs = ohren === 'spitz' || baer; // Kopf und Gesicht sind gleich gebaut, nur Ohren und Schweif nicht
  const wer = [fell, kleid, ohren].join('-');
  const bein = () =>
    bild('bein' + wer, [-0.13, -0.38, 0.17, 0.08], (s) => {
      s.kasten(fell, -0.09, -0.34, 0.18, 0.42, 0.08);
      s.ei(fuchs ? 0x5a3a2c : T, 0.03, -0.31, 0.14, 0.075);
    });
  const arm = () =>
    bild('arm' + wer, [-0.1, -0.44, 0.1, 0.08], (s) => {
      s.kasten(kleid, -0.085, -0.24, 0.17, 0.31, 0.085);
      s.ei(fuchs ? 0x5a3a2c : fell, 0, -0.32, 0.085, 0.1);
      s.kasten(kleid, -0.085, -0.25, 0.17, 0.2, 0.05);
    });
  const beinL = gelenk(-0.16, 0.38, -0.02, bein());
  const beinR = gelenk(0.16, 0.38, -0.02, bein());
  const armL = gelenk(-0.31, 0.86, 0.03, arm());
  const armR = gelenk(0.31, 0.86, 0.03, arm());
  const rumpf = bild('rumpf' + wer, [-0.4, 0.26, 0.4, 1], (s) => {
    s.pfad(kleid, (x) => {
      x.moveTo(-0.24, 0.95);
      x.bezierCurveTo(-0.36, 0.7, -0.42, 0.45, -0.34, 0.34);
      x.quadraticCurveTo(0, 0.22, 0.34, 0.34);
      x.bezierCurveTo(0.42, 0.45, 0.36, 0.7, 0.24, 0.95);
      x.closePath();
    });
    s.kasten(heller(kleid, 0.3), -0.15, 0.46, 0.3, 0.17, 0.05);
    s.ei(FARBE.gelb, -0.13, 0.78, 0.035);
    s.ei(FARBE.gelb, 0.13, 0.78, 0.035);
  });
  const kopfbild = bild('kopf' + wer, [-0.64, -0.42, 0.64, 0.84], (s) => {
    if (fuchs) {
      if (baer)
        for (const k of [-1, 1]) {
          s.ei(fell, k * 0.38, 0.36, 0.17);
          s.ei(bauch, k * 0.38, 0.36, 0.09);
        }
      else
        for (const k of [-1, 1]) {
          s.eck(fell, [k * 0.46, 0.12], [k * 0.4, 0.78], [k * 0.05, 0.38]);
          s.eck(0x5a3a2c, [k * 0.385, 0.42], [k * 0.385, 0.68], [k * 0.21, 0.45]);
        }
      s.pfad(fell, (x) => {
        x.moveTo(0, 0.44);
        x.bezierCurveTo(0.4, 0.46, 0.6, 0.15, 0.55, -0.08);
        x.bezierCurveTo(0.4, -0.32, 0.18, -0.4, 0, -0.4);
        x.bezierCurveTo(-0.18, -0.4, -0.4, -0.32, -0.55, -0.08);
        x.bezierCurveTo(-0.6, 0.15, -0.4, 0.46, 0, 0.44);
      });
    } else {
      for (const k of [-1, 1]) s.ei(fell, k * 0.5, 0.0, 0.14, 0.09, -k * 0.5);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + 0.3;
        s.ei(FARBE.weiss, Math.cos(a) * 0.32, 0.12 + Math.sin(a) * 0.32, 0.19);
      }
      s.ei(FARBE.weiss, 0, 0.14, 0.38);
      s.strich(0xe6dccb, 0.025, (x) => {
        for (const [a, b] of [[-0.25, 0.35], [0.05, 0.45], [0.27, 0.25]]) {
          x.moveTo(a + 0.08, b);
          x.arc(a, b, 0.08, 0, 4);
        }
      }); // prettier-ignore
    }
  });
  const gesicht = bild(
    'gesicht' + wer,
    [-0.42, -0.4, 0.42, 0.28],
    (s) => {
      if (fuchs)
        for (const k of [-1, 1])
          s.pfad(bauch, (x) => {
            x.moveTo(0, 0.0);
            x.bezierCurveTo(k * 0.12, 0.08, k * 0.36, 0.05, k * 0.4, -0.06);
            x.bezierCurveTo(k * 0.3, -0.24, k * 0.14, -0.36, 0, -0.36);
          });
      else s.ei(fell, 0, -0.07, 0.29, 0.31);
      if (!fuchs) for (const k of [-1, 1]) s.ei(0xffffff, k * 0.13, 0.03, 0.085, 0.1);
      auge(s, -0.17 + (fuchs ? 0 : 0.04), fuchs ? 0.09 : 0.02);
      auge(s, 0.17 - (fuchs ? 0 : 0.04), fuchs ? 0.09 : 0.02);
      s.ei(fuchs ? T : 0xe9a5a0, 0, -0.12, 0.07, 0.05);
      s.strich(fuchs ? T : 0xe9c9c0, 0.022, (x) => {
        x.moveTo(-0.09, -0.2);
        x.quadraticCurveTo(0, -0.28, 0.09, -0.2);
      });
      for (const k of [-1, 1]) s.ei('rgba(240,120,120,.4)', k * (fuchs ? 0.3 : 0.2), -0.09, 0.06, 0.045);
    },
    { rand: 0, z: 0.02 },
  );
  const kopf = gelenk(0, 1.26, 0.05, kopfbild);
  kopf.add(gesicht);
  const koerper = new THREE.Group();
  koerper.add(beinL, beinR, rumpf, armL, armR, kopf);
  let schweif = null;
  if (fuchs && !baer) {
    schweif = gelenk(
      0,
      0.45,
      -0.06,
      bild('schweif' + wer, [-0.05, -0.15, 0.85, 0.75], (s) => {
        s.pfad(fell, (x) => {
          x.moveTo(0, 0.08);
          x.bezierCurveTo(0.35, -0.25, 0.85, 0.05, 0.72, 0.7);
          x.bezierCurveTo(0.5, 0.6, 0.35, 0.4, 0, 0.08);
        });
        s.pfad(bauch, (x) => {
          x.moveTo(0.72, 0.7);
          x.bezierCurveTo(0.79, 0.52, 0.78, 0.4, 0.75, 0.3);
          x.quadraticCurveTo(0.6, 0.42, 0.48, 0.5);
          x.quadraticCurveTo(0.6, 0.65, 0.72, 0.7);
        });
      }),
    );
    koerper.add(schweif);
  }
  const g = schatten(papier(koerper), 0.55, 0.32);
  g.userData = { koerper, beinL, beinR, armL, armR, kopf, takt: 0 };
  let seite = -1;
  g.beimDrehen = (w) => {
    const x = Math.sin(w);
    const z = Math.cos(w);
    gesicht.visible = z > -0.55;
    gesicht.position.x = x * 0.17;
    gesicht.scale.x = 1 - Math.abs(x) * 0.18;
    if (Math.abs(x) > 0.15) seite = -Math.sign(x);
    for (const b of [beinL, beinR]) b.scale.x = -seite;
    if (!schweif) return;
    schweif.scale.x = seite;
    schweif.position.x = seite * 0.12;
    schweif.position.z = z < -0.55 ? 0.08 : -0.06;
  };
  return g;
}

/** Lässt Beine und Arme schwingen; `tempo` 0 heißt stehen. */
export function gehBewegung(fig, dt, tempo) {
  const u = fig.userData;
  const geht = tempo > 0.1;
  u.takt += dt * (geht ? 11 : 2.2);
  const s = geht ? Math.sin(u.takt) : 0;
  const quer = Math.abs(Math.sin(fig.rotation.y));
  u.beinL.rotation.z = s * 0.7 * quer;
  u.beinR.rotation.z = -s * 0.7 * quer;
  // Von vorn und hinten gesehen heben sich die Füße abwechselnd.
  u.beinL.position.y = u.beinL.userData.ruhe.y + Math.max(0, s) * 0.13 * (1 - quer);
  u.beinR.position.y = u.beinR.userData.ruhe.y + Math.max(0, -s) * 0.13 * (1 - quer);
  u.armL.rotation.z = -0.35 - s * 0.5;
  u.armR.rotation.z = 0.35 - s * 0.5;
  u.kopf.rotation.z = geht ? s * 0.05 : Math.sin(u.takt * 0.5) * 0.02;
  u.koerper.position.y = geht ? Math.abs(s) * 0.09 : 0;
  u.koerper.scale.y = geht ? 1 : 1 + Math.sin(u.takt) * 0.012;
}

export function ente(klein = false) {
  const f = klein ? 0xffd94a : FARBE.weiss;
  const b = bild('ente' + klein, [-0.66, -0.02, 0.76, 1.08], (s) => {
    s.pfad(f, (x) => {
      x.moveTo(-0.62, 0.52);
      x.bezierCurveTo(-0.5, 0.1, -0.3, 0, 0, 0);
      x.bezierCurveTo(0.4, 0, 0.55, 0.2, 0.42, 0.5);
      x.bezierCurveTo(0.1, 0.45, -0.2, 0.4, -0.62, 0.52);
    });
    s.kasten(f, 0.12, 0.3, 0.3, 0.45, 0.12);
    s.eck(FARBE.orange, [0.45, 0.86], [0.74, 0.74], [0.45, 0.66]);
    s.ei(f, 0.28, 0.8, 0.26);
    s.pfad(dunkler(f, klein ? 0.86 : 0.88), (x) => {
      x.moveTo(0.18, 0.36);
      x.bezierCurveTo(-0.05, 0.46, -0.3, 0.4, -0.42, 0.32);
      x.bezierCurveTo(-0.25, 0.08, 0.1, 0.06, 0.18, 0.36);
    });
    auge(s, 0.36, 0.85, 0.045);
  });
  const g = wendet(papier(b), b);
  schatten(g, 0.72, 0.34, { farbe: '30,90,130' });
  g.scale.setScalar(klein ? 0.55 : 1);
  return g;
}

export function huhn() {
  const f = 0xf6e2c8;
  return schatten(
    papier(
      bild('huhn', [-0.72, 0, 0.72, 1.75], (s) => {
        for (const k of [-1, 1])
          s.strich(FARBE.orange, 0.06, (x) => {
            x.moveTo(k * 0.2, 0.2);
            x.lineTo(k * 0.2, 0.04);
            x.moveTo(k * 0.2 - 0.1, 0.04);
            x.lineTo(k * 0.2 + 0.1, 0.04);
          });
        for (const k of [-0.12, 0, 0.12]) s.ei(FARBE.rot, k, 1.58 - Math.abs(k) * 0.5, 0.08, 0.13);
        s.pfad(f, (x) => {
          x.moveTo(0, 1.56);
          x.bezierCurveTo(0.42, 1.56, 0.3, 1.1, 0.5, 0.85);
          x.bezierCurveTo(0.85, 0.4, 0.45, 0.14, 0, 0.14);
          x.bezierCurveTo(-0.45, 0.14, -0.85, 0.4, -0.5, 0.85);
          x.bezierCurveTo(-0.3, 1.1, -0.42, 1.56, 0, 1.56);
        });
        for (const k of [-1, 1]) s.ei(0xd9ae84, k * 0.52, 0.58, 0.14, 0.27, k * 0.3);
        s.strich(0xe3c7a4, 0.035, (x) => {
          for (const [a, b] of [[-0.18, 0.6], [0.02, 0.6], [-0.08, 0.45], [0.12, 0.45]]) {
            x.moveTo(a, b);
            x.quadraticCurveTo(a + 0.08, b - 0.1, a + 0.16, b);
          }
        }); // prettier-ignore
        s.ei(FARBE.rot, 0, 1.05, 0.07, 0.11);
        s.eck(FARBE.gelb, [-0.1, 1.23], [0.1, 1.23], [0, 1.08]);
        auge(s, -0.17, 1.32, 0.05);
        auge(s, 0.17, 1.32, 0.05);
      }),
    ),
    0.75,
    0.4,
  );
}

export function kueken() {
  const b = bild('kueken', [-0.27, 0, 0.33, 0.64], (s) => {
    s.strich(FARBE.orange, 0.03, (x) => {
      for (const a of [-0.06, 0.06]) {
        x.moveTo(a, 0.1);
        x.lineTo(a, 0.02);
      }
    });
    s.ei(0xffd94a, 0, 0.23, 0.22, 0.17);
    s.eck(0xffd94a, [-0.18, 0.2], [-0.26, 0.38], [-0.05, 0.36]);
    s.ei(0xffd94a, 0.07, 0.44, 0.16);
    s.eck(FARBE.orange, [0.2, 0.48], [0.32, 0.43], [0.2, 0.39]);
    s.ei(0xf2bd2f, -0.04, 0.23, 0.1, 0.07, 0.3);
    s.ei(T, 0.12, 0.47, 0.025);
  });
  return schatten(wendet(papier(b), b), 0.26, 0.15);
}

const eiform = (x) => {
  x.moveTo(0, 0.58);
  x.bezierCurveTo(0.16, 0.58, 0.23, 0.32, 0.23, 0.22);
  x.bezierCurveTo(0.23, 0.07, 0.12, 0, 0, 0);
  x.bezierCurveTo(-0.12, 0, -0.23, 0.07, -0.23, 0.22);
  x.bezierCurveTo(-0.23, 0.32, -0.16, 0.58, 0, 0.58);
};
export const ei = () =>
  schatten(
    papier(
      bild('ei', [-0.23, 0, 0.23, 0.58], (s) => {
        s.pfad(0xffe3bd, eiform);
        for (const [a, b] of [[-0.08, 0.38], [0.09, 0.28], [-0.04, 0.17], [0.05, 0.46]]) s.ei(0xe3b98a, a, b, 0.022); // prettier-ignore
      }, { ton: 0.22, kontur: K }), // prettier-ignore
    ),
    0.26,
    0.15,
  );
export const leeresEi = () => papier(bild('leeres-ei', [-0.23, 0, 0.23, 0.58], (s) => s.pfad('rgba(255,255,255,.75)', eiform), { rand: 0.02, kontur: K })); // prettier-ignore

export const apfel = () =>
  papier(
    bild('apfel', [-0.18, -0.17, 0.18, 0.28], (s) => {
      s.ei(FARBE.rot, -0.05, 0, 0.13, 0.16);
      s.ei(FARBE.rot, 0.05, 0, 0.13, 0.16);
      s.strich(FARBE.stamm, 0.03, (x) => {
        x.moveTo(0, 0.12);
        x.lineTo(0.03, 0.24);
      });
      s.ei(FARBE.wald, 0.1, 0.21, 0.07, 0.035, 0.4);
    }),
  );

export const pfosten = () =>
  bild('pfosten', [-0.09, 0, 0.09, 1.5], (s) => {
    s.kasten(FARBE.stamm, -0.09, 0, 0.18, 1.5, 0.03);
    s.strich(dunkler(FARBE.stamm), 0.02, (x) => {
      x.moveTo(-0.02, 0.2);
      x.lineTo(-0.02, 0.7);
      x.moveTo(0.03, 0.8);
      x.lineTo(0.03, 1.2);
    });
  });

export function brot() {
  return schatten(
    papier(
      bild('brot', [-0.34, 0, 0.34, 0.4], (s) => {
        s.pfad(0xd9954a, (x) => {
          x.moveTo(-0.3, 0.02);
          x.bezierCurveTo(-0.42, 0.24, -0.2, 0.38, 0, 0.38);
          x.bezierCurveTo(0.2, 0.38, 0.42, 0.24, 0.3, 0.02);
          x.closePath();
        });
        for (const a of [-0.15, 0.01, 0.17])
          s.strich(0xf8dfae, 0.05, (x) => {
            x.moveTo(a - 0.04, 0.18);
            x.lineTo(a + 0.03, 0.3);
          });
      }, { kontur: K }), // prettier-ignore
    ),
    0.36,
    0.18,
  );
}

/** Ein Klotz zum Sortieren. Graue Muster-Klötze haben kein Muster: Bei ihnen zählt nur Form oder Größe. */
export function klotz({ color, shape, size }) {
  const r = { klein: 0.26, mittel: 0.39, gross: 0.56 }[size];
  const f = FARBE[color];
  const b = bild('klotz' + [color, shape, size], [-r * 1.2, 0, r * 1.2, r * 2.2], (s) => {
    if (shape === 'wuerfel') {
      s.kasten(f, -r, 0, r * 1.6, r * 1.6, 0.03);
      s.eck(heller(f), [-r, r * 1.6], [-r * 0.6, r * 2.05], [r, r * 2.05], [r * 0.6, r * 1.6]);
      s.eck(dunkler(f, 0.7), [r * 0.6, r * 1.6], [r, r * 2.05], [r, r * 0.45], [r * 0.6, 0]);
    } else if (shape === 'kegel') {
      s.pfad(f, (x) => {
        x.moveTo(0, r * 2.15);
        x.lineTo(r * 1.05, r * 0.28);
        x.quadraticCurveTo(0, -r * 0.25, -r * 1.05, r * 0.28);
      });
      s.pfad(dunkler(f, 0.78), (x) => {
        x.moveTo(0, r * 2.15);
        x.lineTo(r * 1.05, r * 0.28);
        x.quadraticCurveTo(r * 0.7, r * 0.07, r * 0.3, r * 0.03);
      });
    } else if (shape === 'quader') {
      s.kasten(f, -r * 1.15, 0, r * 2, r * 0.95, 0.03);
      s.eck(heller(f), [-r * 1.15, r * 0.95], [-r * 0.8, r * 1.35], [r * 1.2, r * 1.35], [r * 0.85, r * 0.95]);
      s.eck(dunkler(f, 0.7), [r * 0.85, r * 0.95], [r * 1.2, r * 1.35], [r * 1.2, r * 0.4], [r * 0.85, 0]);
    } else if (shape === 'walze') {
      // Eine liegende Walze: So sieht man, dass sie rollt.
      s.kasten(f, -r * 0.75, 0, r * 1.6, r * 1.5, 0.02);
      s.ei(f, r * 0.85, r * 0.75, r * 0.32, r * 0.75);
      s.ei(heller(f, 0.45), -r * 0.75, r * 0.75, r * 0.34, r * 0.75);
    } else {
      s.ei(f, 0, r, r);
      s.pfad(dunkler(f, 0.8), (x) => {
        x.arc(0, r, r, -2.4, 0.75);
        x.quadraticCurveTo(r * 0.35, r * 0.45, Math.cos(-2.4) * r, r + Math.sin(-2.4) * r);
      });
      s.ei(heller(f, 0.65), -r * 0.35, r * 1.4, r * 0.2, r * 0.14, 0.6);
    }
    maleMuster(s, color, r);
  }, { kontur: K }); // prettier-ignore
  return schatten(papier(b), r * 1.25, r * 0.7);
}

export const DICK = 0.55; // so weit steht die Vorderwand vor der Rückwand: Was darin liegt, steckt dazwischen

export function korb() {
  const H = 0.62;
  const wand = (x) => {
    x.moveTo(-0.98, H);
    x.lineTo(-0.76, -0.05);
    x.quadraticCurveTo(0, -0.5, 0.76, -0.05);
    x.lineTo(0.98, H);
    x.ellipse(0, H, 0.98, 0.4, 0, 0, Math.PI, true);
  };
  const hinten = bild('korb-hinten', [-1, -0.32, 1, 1.05], (s) => {
    s.pfad(0xa97746, wand);
    s.ei(0xa97746, 0, H, 0.98, 0.4);
    s.ei(0x7d5530, 0, H, 0.86, 0.3);
  }, { tiefe: -DICK, kontur: K }); // prettier-ignore
  const vorn = bild('korb-vorn', [-1, -0.32, 1, H + 0.02], (s) => {
    s.pfad(FARBE.holz, wand);
    s.x.save();
    s.x.globalCompositeOperation = 'source-atop';
    s.strich(0xa97746, 0.045, (x) => {
      for (let i = 0; i < 3; i++) {
        x.moveTo(-1, H - 0.2 - i * 0.18);
        x.quadraticCurveTo(0, H - 0.98 - i * 0.18, 1, H - 0.2 - i * 0.18);
      }
      for (let i = -4; i <= 4; i++) {
        x.moveTo(i * 0.22, H);
        x.lineTo(i * 0.17, -0.4);
      }
    });
    s.x.restore();
    s.strich(0xa97746, 0.1, (x) => x.ellipse(0, H, 0.94, 0.38, 0, 0, Math.PI, true));
  }, { tiefe: DICK, rand: 0 }); // prettier-ignore
  return schatten(papier(hinten, vorn), 1.25, 0.95);
}

export function nest() {
  const halme = (s, n, oben) => {
    for (let i = 0; i < n; i++) {
      const a = (oben ? 0 : Math.PI) + (i / (n - 1)) * Math.PI;
      const w = Math.sin(i * 7.3) * 0.12;
      s.strich([0xc9a05c, 0xb98a4e, 0xdcb873][i % 3], 0.06, (x) => {
        x.moveTo(Math.cos(a) * 1.25 - 0.2, 0.2 + Math.sin(a) * 0.7 + w);
        x.lineTo(Math.cos(a) * 1.25 + 0.2, 0.2 + Math.sin(a) * 0.7 - w);
      });
    }
  };
  const hinten = bild('nest-hinten', [-1.5, -0.65, 1.5, 1.08], (s) => {
    s.ei(0xb98a4e, 0, 0.18, 1.38, 0.82);
    s.ei(0x8f6635, 0, 0.18, 1.14, 0.62);
    halme(s, 26, true);
  }, { tiefe: -DICK }); // prettier-ignore
  const vorn = bild('nest-vorn', [-1.5, -0.72, 1.5, 0.3], (s) => {
    s.strich(0xb98a4e, 0.3, (x) => x.ellipse(0, 0.2, 1.26, 0.7, 0, 0.05, Math.PI - 0.05, true));
    halme(s, 34, false);
  }, { rand: 0, tiefe: DICK }); // prettier-ignore
  return schatten(papier(hinten, vorn), 1.6, 1.25);
}

/** Das Floß liegt flach auf dem Wasser, damit die Brote darauf Platz haben. */
export function floss() {
  const g = new THREE.Group();
  g.add(
    flach('floss', [-1.6, -1, 1.6, 1], (s) => {
      for (let i = 0; i < 5; i++) {
        const y = -0.97 + i * 0.39;
        s.kasten(i % 2 ? 0xb98050 : FARBE.holz, -1.55, y, 3.1, 0.37, 0.17);
        s.ei(0xe6c293, 1.42, y + 0.185, 0.07, 0.13);
        s.strich(0x9a6a43, 0.02, (x) => {
          x.moveTo(-1.1 + i * 0.2, y + 0.22);
          x.lineTo(0.3 + i * 0.15, y + 0.22);
        });
      }
      for (const a of [-1.1, 1.05]) s.kasten(0xe9d9b0, a, -0.98, 0.1, 1.96, 0.03);
    }, { ebene: 9 }), // prettier-ignore
  );
  return g;
}

export function glocke() {
  const schelle = papier(
    bild('schelle', [-0.38, -0.66, 0.38, 0.06], (s) => {
      s.ei(T, 0, -0.55, 0.1);
      s.pfad(FARBE.gelb, (x) => {
        x.moveTo(0, 0.02);
        x.bezierCurveTo(0.32, 0, 0.2, -0.32, 0.37, -0.48);
        x.quadraticCurveTo(0, -0.58, -0.37, -0.48);
        x.bezierCurveTo(-0.2, -0.32, -0.32, 0, 0, 0.02);
      });
      s.strich(0xd99a1c, 0.035, (x) => {
        x.moveTo(-0.29, -0.4);
        x.quadraticCurveTo(0, -0.48, 0.29, -0.4);
      });
      s.ei(0xfff0b0, -0.12, -0.16, 0.045, 0.1, -0.2);
    }, { kontur: K }), // prettier-ignore
  );
  schelle.position.set(0.12, 1.74, 0.05);
  const g = papier(
    bild('glockenpfosten', [-0.5, 0, 0.36, 2.02], (s) => {
      s.strich(FARBE.stamm, 0.07, (x) => {
        x.moveTo(-0.4, 1.45);
        x.lineTo(-0.1, 1.84);
      });
      s.kasten(FARBE.stamm, -0.49, 0, 0.16, 2, 0.04);
      s.kasten(FARBE.stamm, -0.49, 1.77, 0.82, 0.14, 0.04);
    }),
    schelle,
  );
  g.userData.schelle = schelle;
  return schatten(g, 0.5, 0.28);
}

export const rad = (s, x, r = 0.19) => {
  s.ei(T, x, r, r);
  s.ei(0xd8d3cc, x, r, r * 0.45);
};

/** Fahrzeuge haben zwei Ansichten: von der Seite und von vorn oder hinten. */
function fahrzeug(seite, stirn) {
  const g = schatten(papier(...seite, ...stirn), 0.75, 0.4);
  let blick = 1;
  g.beimDrehen = (w) => {
    const x = Math.sin(w);
    const quer = Math.abs(x) > 0.55;
    if (quer) blick = Math.sign(x);
    for (const b of seite) {
      b.visible = quer;
      b.scale.x = blick;
    }
    for (const b of stirn) b.visible = !quer;
  };
  return g;
}

export function lok() {
  const seite = bild('lok-seite', [-0.78, 0, 0.86, 1.62], (s) => {
    s.kasten(0x8f2d20, -0.72, 0.24, 1.5, 0.16, 0.04);
    s.kasten(FARBE.rot, -0.3, 0.36, 1, 0.56, 0.2);
    s.kasten(FARBE.rot, -0.68, 0.36, 0.66, 0.92, 0.06);
    s.kasten(0xcfe9f5, -0.55, 0.78, 0.4, 0.34, 0.06);
    s.kasten(0x8f2d20, -0.77, 1.24, 0.84, 0.14, 0.06);
    s.eck(T, [0.36, 0.9], [0.32, 1.34], [0.62, 1.34], [0.58, 0.9]);
    s.kasten(FARBE.gelb, 0.27, 1.3, 0.4, 0.12, 0.05);
    s.kasten(FARBE.gelb, 0.12, 0.38, 0.07, 0.52, 0.02);
    s.ei(FARBE.gelb, 0.72, 0.68, 0.11);
    s.eck(0x8f2d20, [0.7, 0.3], [0.86, 0.06], [0.6, 0.06]);
    rad(s, -0.42, 0.24);
    rad(s, 0.1);
    rad(s, 0.48);
  });
  const stirn = bild('lok-stirn', [-0.52, 0, 0.52, 1.46], (s) => {
    for (const a of [-0.4, 0.22]) s.kasten(T, a, 0, 0.18, 0.34, 0.05);
    s.kasten(FARBE.rot, -0.42, 0.24, 0.84, 1.02, 0.08);
    s.kasten(0x8f2d20, -0.5, 1.22, 1, 0.14, 0.06);
    s.kasten(0xcfe9f5, -0.3, 0.76, 0.6, 0.34, 0.06);
    s.kasten(0x8f2d20, -0.46, 0.2, 0.92, 0.14, 0.04);
    s.ei(FARBE.gelb, -0.26, 0.5, 0.08);
    s.ei(FARBE.gelb, 0.26, 0.5, 0.08);
  });
  return fahrzeug([seite], [stirn]);
}

export function wagen(color = FARBE.blau) {
  const art = 'wagen' + color;
  const wand = (name, b, raeder) => [
    bild(art + name + '-innen', [-b, 0.3, b, 0.98], (s) => s.kasten(dunkler(color, 0.62), -b, 0.36, 2 * b, 0.6, 0.06), { z: -0.1 }), // prettier-ignore
    bild(art + name, [-b, 0, b, 0.86], (s) => {
      raeder(s);
      s.kasten(color, -b, 0.22, 2 * b, 0.6, 0.07);
      s.kasten(heller(color, 0.3), -b, 0.72, 2 * b, 0.1, 0.05);
      s.kasten(dunkler(color), -b, 0.22, 2 * b, 0.09, 0.04);
    }, { tiefe: DICK, kontur: K }), // prettier-ignore
  ];
  const seite = wand('-seite', 0.58, (s) => (rad(s, -0.33), rad(s, 0.33)));
  const stirn = wand('-stirn', 0.46, (s) => [-0.38, 0.2].forEach((a) => s.kasten(T, a, 0, 0.18, 0.34, 0.05)));
  return fahrzeug(seite, stirn);
}

/** Die Lücke im Zahlenzug. */
export const geist = () =>
  papier(
    bild('geist', [-0.58, 0, 0.58, 0.98], (s) => {
      s.kasten('rgba(255,255,255,.7)', -0.56, 0.1, 1.12, 0.84, 0.1);
      s.x.setLineDash([0.13, 0.11]);
      s.strich(T, 0.055, (x) => x.roundRect(-0.53, 0.13, 1.06, 0.78, 0.1));
    }, { rand: 0, z: -0.15, ton: 0 }), // prettier-ignore
  );

/** Ein gerades Gleis von links nach rechts. */
export function schienen() {
  const m = flach('schienen', [-5.6, -0.7, 5.6, 0.7], (s) => {
    for (let i = -7; i <= 7; i++) s.kasten(FARBE.stamm, i * 0.75 - 0.12, -0.62, 0.24, 1.24, 0.05);
    for (const y of [-0.35, 0.35]) s.kasten(0x8a8f98, -5.5, y - 0.05, 11, 0.1, 0.03);
  }, { ebene: 5, px: 120 }); // prettier-ignore
  m.position.z = -0.75;
  return m;
}

/** `laub`: Farbe der Krone, helle Tupfen, Striche. */
export function baum(apfel = false, laub = [FARBE.wald, 0x67b558, 0x3f8540]) {
  const krone = new THREE.Group();
  krone.add(
    bild('krone' + apfel + laub[0], [-1.4, -1.1, 1.4, 1.5], (s) => {
      for (const [x, y, r] of [[-0.75, -0.25, 0.6], [0.75, -0.25, 0.6], [0, -0.35, 0.7], [-0.5, 0.45, 0.68], [0.5, 0.45, 0.68], [0, 0.8, 0.62], [0, 0.1, 0.8]]) s.ei(laub[0], x, y, r); // prettier-ignore
      for (const [x, y, r] of [[-0.55, 0.62, 0.4], [0.1, 0.95, 0.38], [-0.8, -0.05, 0.3]]) s.ei(laub[1], x, y, r); // prettier-ignore
      s.strich(laub[2], 0.045, (x) => {
        for (const [a, b] of [[0.35, 0.3], [-0.2, 0.15], [0.7, -0.2], [-0.5, -0.45], [0.15, -0.5]]) {
          x.moveTo(a - 0.14, b);
          x.quadraticCurveTo(a, b - 0.13, a + 0.14, b);
        }
      }); // prettier-ignore
      if (apfel)
        for (const [x, y] of [[0.5, 0.6], [-0.3, 0.45], [0.1, -0.1], [-0.85, -0.25], [0.8, -0.35]]) {
          s.ei(FARBE.rot, x, y, 0.14);
          s.ei(0xf7a08f, x - 0.05, y + 0.05, 0.035);
        } // prettier-ignore
    }), // prettier-ignore
  );
  krone.position.set(0, 2.15, 0.05);
  const g = papier(
    bild('stamm', [-0.34, 0, 0.34, 1.6], (s) => {
      s.pfad(FARBE.stamm, (x) => {
        x.moveTo(-0.32, 0);
        x.quadraticCurveTo(-0.14, 0.3, -0.16, 1.6);
        x.lineTo(0.16, 1.6);
        x.quadraticCurveTo(0.14, 0.3, 0.32, 0);
      });
      s.strich(dunkler(FARBE.stamm), 0.03, (x) => {
        x.moveTo(0.02, 0.35);
        x.lineTo(0.0, 0.8);
      });
    }),
    krone,
  );
  g.userData.krone = krone;
  gibtFrei(g, krone.children[0], 1.9, 4.6);
  return schatten(g, 1.3, 0.6);
}

export function tanne(schnee = false) {
  const krone = new THREE.Group();
  krone.add(
    bild('tanne' + schnee, [-1.25, 0, 1.25, 3.5], (s) => {
      for (const [y, b, h] of [[0, 1.2, 1.5], [0.85, 0.98, 1.4], [1.7, 0.75, 1.7]]) {
        s.eck(0x3c8a5c, [-b, y], [0, y + h], [b, y]);
        s.eck(0x2f7450, [0.1, y], [0, y + h], [b, y]);
        if (schnee) s.eck(0xffffff, [-b * 0.5, y + h * 0.5], [0, y + h], [b * 0.5, y + h * 0.5], [b * 0.2, y + h * 0.38], [0, y + h * 0.5], [-b * 0.2, y + h * 0.38]);
      }
    }, { kontur: K }), // prettier-ignore
  );
  krone.position.set(0, 0.6, 0.05);
  const g = papier(
    bild('tannenstamm', [-0.2, 0, 0.2, 0.9], (s) => s.kasten(FARBE.stamm, -0.17, 0, 0.34, 0.9, 0.04)),
    krone,
  );
  g.userData.krone = krone;
  gibtFrei(g, krone.children[0], 1.6, 5);
  return schatten(g, 1.1, 0.5);
}

export function kaktus() {
  const krone = new THREE.Group();
  krone.add(
    bild('kaktus', [-1, 0, 1, 2.5], (s) => {
      const f = 0x4f9d4a;
      s.kasten(f, -0.85, 0.85, 0.34, 0.85, 0.17);
      s.kasten(f, -0.85, 0.75, 0.8, 0.34, 0.17);
      s.kasten(f, 0.5, 1.05, 0.34, 0.8, 0.17);
      s.kasten(f, 0.05, 0.95, 0.79, 0.34, 0.17);
      s.kasten(f, -0.33, 0, 0.66, 2.25, 0.3);
      s.strich(0x3a7c38, 0.05, (x) => {
        for (const a of [-0.13, 0.13]) {
          x.moveTo(a, 0.2);
          x.lineTo(a, 1.95);
        }
      });
      for (const [x, y] of [[-0.16, 2.28], [0, 2.38], [0.16, 2.28]]) s.ei(0xf06a9b, x, y, 0.12);
    }, { kontur: K }), // prettier-ignore
  );
  const g = papier(krone);
  g.userData.krone = krone;
  gibtFrei(g, krone.children[0], 1.1, 3.6);
  return schatten(g, 0.7, 0.3);
}

export function palme() {
  const krone = new THREE.Group();
  krone.add(
    bild('palmkrone', [-1.8, -1, 1.8, 1.1], (s) => {
      for (const [x, y, f] of [[-1.7, -0.5, 0x3f8540], [1.7, -0.5, 0x3f8540], [-1.5, 0.45, FARBE.wald], [1.5, 0.45, FARBE.wald], [-0.5, 1.0, 0x67b558], [0.6, 1.0, 0x67b558]])
        s.pfad(f, (c) => {
          c.moveTo(0, 0);
          c.quadraticCurveTo(x * 0.5, y + 0.75, x, y);
          c.quadraticCurveTo(x * 0.45, y + 0.15, 0, -0.1);
        });
      for (const [x, y] of [[-0.18, -0.2], [0.18, -0.18]]) s.ei(0x8a5a35, x, y, 0.17);
    }, { kontur: K }), // prettier-ignore
  );
  krone.position.set(0.3, 2.75, 0.05);
  const g = papier(
    bild('palmstamm', [-0.35, 0, 0.55, 2.8], (s) => {
      s.strich(0xb5834f, 0.3, (x) => {
        x.moveTo(-0.1, 0.05);
        x.quadraticCurveTo(-0.1, 1.5, 0.3, 2.7);
      });
      s.strich(0x8a5a35, 0.05, (x) => {
        for (const [a, y] of [[-0.1, 0.5], [-0.07, 1], [0, 1.5], [0.12, 2]]) {
          x.moveTo(a - 0.13, y);
          x.lineTo(a + 0.13, y + 0.04);
        }
      });
    }), // prettier-ignore
    krone,
  );
  g.userData.krone = krone;
  gibtFrei(g, krone.children[0], 2, 4.6);
  return schatten(g, 1.2, 0.5);
}

export function schneemann() {
  return schatten(
    papier(
      bild('schneemann', [-0.8, 0, 0.8, 2.3], (s) => {
        s.ei(0xffffff, 0, 0.6, 0.62);
        s.ei(0xffffff, 0, 1.4, 0.44);
        s.kasten(FARBE.tinte, -0.42, 1.72, 0.84, 0.1, 0.04);
        s.kasten(FARBE.tinte, -0.27, 1.75, 0.54, 0.48, 0.05);
        s.kasten(FARBE.rot, -0.4, 0.98, 0.8, 0.17, 0.08);
        for (const x of [-0.15, 0.15]) auge(s, x, 1.48, 0.055);
        s.eck(0xf2892e, [0, 1.42], [0.36, 1.34], [0, 1.3]);
        for (const y of [0.45, 0.72]) s.ei(FARBE.tinte, 0, y, 0.06);
      }, { kontur: K }), // prettier-ignore
    ),
    0.7,
    0.3,
  );
}

export function pilz() {
  return schatten(
    papier(
      bild('pilz', [-0.85, 0, 0.85, 1.12], (s) => {
        s.pfad(FARBE.weiss, (x) => {
          x.moveTo(-0.3, 0.02);
          x.quadraticCurveTo(-0.16, 0.3, -0.2, 0.55);
          x.lineTo(0.2, 0.55);
          x.quadraticCurveTo(0.16, 0.3, 0.3, 0.02);
        });
        s.pfad(FARBE.rot, (x) => {
          x.moveTo(-0.82, 0.48);
          x.bezierCurveTo(-0.75, 1.3, 0.75, 1.3, 0.82, 0.48);
          x.quadraticCurveTo(0, 0.3, -0.82, 0.48);
        });
        for (const [x, y, r] of [[-0.42, 0.66, 0.1], [0, 0.88, 0.13], [0.45, 0.68, 0.11], [0.08, 0.55, 0.07]]) s.ei(FARBE.weiss, x, y, r, r * 0.8); // prettier-ignore
      }),
    ),
    0.8,
    0.42,
  );
}

export function blume(color) {
  return papier(
    bild('blume' + color, [-0.22, 0, 0.22, 0.72], (s) => {
      s.strich(0x3f8540, 0.04, (x) => {
        x.moveTo(0, 0);
        x.lineTo(0, 0.45);
      });
      s.ei(0x5cae52, 0.09, 0.17, 0.1, 0.04, 0.6);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        s.ei(color, Math.cos(a) * 0.12, 0.5 + Math.sin(a) * 0.12, 0.085);
      }
      s.ei(color === FARBE.gelb ? FARBE.orange : FARBE.gelb, 0, 0.5, 0.07);
    }, { rand: 0.03 }), // prettier-ignore
  );
}

const maleHaus = (s, wand, dach) => {
  s.kasten(0xb06a4a, 0.62, 2.3, 0.32, 0.85, 0.03);
  s.kasten(wand, -1.25, 0, 2.5, 1.95, 0.03);
  s.eck(dach, [-1.58, 1.8], [-0.75, 3.1], [0.75, 3.1], [1.58, 1.8]);
  s.strich(dunkler(dach), 0.04, (x) => {
    for (let r = 0; r < 3; r++)
      for (let i = -3 + (r % 2) * 0.5; i <= 2.6 - r * 0.4; i++) {
        if (Math.abs(i * 0.4 + 0.2) > 1.2 - r * 0.2) continue;
        x.moveTo(i * 0.4, 2.2 + r * 0.32);
        x.quadraticCurveTo(i * 0.4 + 0.2, 2.02 + r * 0.32, i * 0.4 + 0.4, 2.2 + r * 0.32);
      }
  });
  s.pfad(0x7a4e2e, (x) => {
    x.moveTo(-0.32, 0);
    x.lineTo(-0.32, 0.95);
    x.arc(0, 0.95, 0.32, Math.PI, 0, true);
    x.lineTo(0.32, 0);
  });
  s.ei(FARBE.gelb, 0.18, 0.6, 0.045);
  for (const k of [-0.82, 0.82]) {
    s.kasten(0xffffff, k - 0.3, 0.76, 0.6, 0.64, 0.05);
    s.kasten(0xbfe6f5, k - 0.23, 0.83, 0.46, 0.5, 0.03);
    s.kasten(0xffffff, k - 0.025, 0.8, 0.05, 0.55, 0);
    s.kasten(0xffffff, k - 0.25, 1.05, 0.5, 0.05, 0);
  }
};

export function haus(wand = 0xfbe3b4, dach = FARBE.rot) {
  const b = bild('haus' + wand + '-' + dach, [-1.6, 0, 1.6, 3.4], (s) => maleHaus(s, wand, dach));
  return schatten(gibtFrei(papier(b), b, 1.9, 4.6), 1.7, 0.8, { mitte: 0.1 });
}

/** Das Haus des Fuchses auf der Heimatinsel: Blumenkästen, Anbau, Turm und zuletzt Fahne, Stern und Lichter. */
export const HEIMBREITE = [1.5, 1.9, 2.7, 3, 3];
export function heimhaus(stufe) {
  const [wand, dach] = [0xfff1c9, 0xf08a3c];
  const b = bild('heimhaus' + stufe, [-3.1, 0, 3.1, 5.4], (s) => {
    const fenster = (x, y, w = 0.5) => {
      s.kasten(0xffffff, x - w / 2 - 0.06, y - 0.06, w + 0.12, w + 0.16, 0.05);
      s.kasten(0xbfe6f5, x - w / 2, y, w, w + 0.04, 0.03);
      s.kasten(0xffffff, x - 0.025, y, 0.05, w + 0.04, 0);
    };
    const kasten = (x, y) => {
      s.kasten(0x8a5a35, x - 0.34, y - 0.16, 0.68, 0.16, 0.04);
      [-0.22, 0, 0.22].forEach((d, i) => {
        s.ei(0x4f9d4a, x + d, y + 0.02, 0.11, 0.08);
        s.ei([FARBE.rot, 0xffffff, FARBE.gelb][i], x + d, y + 0.08, 0.075);
      });
    };
    if (stufe >= 2) {
      s.kasten(heller(wand, 0.4), -2.75, 0, 1.7, 1.45, 0.03);
      s.eck(0x3b7dd8, [-3, 1.32], [-2.5, 2.2], [-1, 2.2], [-1, 1.32]);
      fenster(-2.02, 0.6);
      kasten(-2.02, 0.5);
    }
    if (stufe >= 3) {
      s.kasten(dunkler(wand, 0.93), 1.05, 0, 1.5, 3.3, 0.03);
      s.eck(FARBE.rot, [0.8, 3.15], [1.8, 4.6], [2.8, 3.15]);
      fenster(1.86, 2.2);
      fenster(1.9, 0.7);
      kasten(1.86, 2.1);
    }
    maleHaus(s, wand, dach);
    if (stufe >= 1) for (const x of [-0.82, 0.82]) kasten(x, 0.74);
    if (stufe === 1)
      for (const x of [-1.55, 1.55]) {
        s.ei(0x4f9d4a, x, 0.32, 0.36, 0.34);
        [[-0.12, 0.42], [0.14, 0.3], [0, 0.56]].forEach(([d, y]) => s.ei(FARBE.rot, x + d, y, 0.07)); // prettier-ignore
      }
    if (stufe >= 4) {
      s.strich(T, 0.05, (x) => {
        x.moveTo(1.8, 4.55);
        x.lineTo(1.8, 5.3);
      });
      s.eck(FARBE.gelb, [1.83, 5.28], [2.6, 5.07], [1.83, 4.85]);
      stern(s, 0, 2.45, 0.34);
      s.strich(T, 0.03, (x) => {
        x.moveTo(-2.9, 1.3);
        x.quadraticCurveTo(-2, 0.95, -1.2, 1.72);
        x.quadraticCurveTo(0, 1.35, 1.2, 1.72);
      });
      for (const [i, [x, y]] of [
        [-2.6, 1.17],
        [-2.1, 1.14],
        [-1.6, 1.33],
        [-0.8, 1.6],
        [-0.25, 1.52],
        [0.35, 1.53],
        [0.9, 1.63],
      ].entries())
        // prettier-ignore
        s.ei([FARBE.gelb, FARBE.rot, 0xffffff][i % 3], x, y - 0.05, 0.085);
    }
  });
  const breit = HEIMBREITE[stufe];
  return schatten(gibtFrei(papier(b), b, breit, 4.6), breit * 1.05, 0.8, { mitte: 0.1 });
}

/** Ein gemalter goldener Stern mit dunklem Rand. */
export function stern(s, mx, my, r) {
  const zacken = (k) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const q = (i % 2 ? 0.48 : 1) * k;
      return [mx + Math.cos(a) * q, my + Math.sin(a) * q];
    });
  s.eck(0x8a5a00, ...zacken(r * 1.22));
  s.eck(0xffcf33, ...zacken(r));
}

/** Ein Schild mit eigenem Bild, etwa für Zahlen. */
export function tafel(draw, { w = 1.6, h = 1.2 } = {}) {
  const { geometry, material } = male([-w / 2, -h / 2, w / 2, h / 2], (s) => {
    s.kasten(FARBE.stamm, -w / 2, -h / 2, w, h, 0.1);
    s.kasten(0xfffaf0, -w / 2 + 0.07, -h / 2 + 0.07, w - 0.14, h - 0.14, 0.06);
    s.x.save();
    // `draw` rechnet wie auf einer gewöhnlichen Leinwand: y nach unten, 256 hoch.
    const k = h / 256;
    s.x.transform(k, 0, 0, -k, -w / 2, h / 2);
    draw(s.x, w / k, 256);
    s.x.restore();
  }, { ton: 0.04, rand: 0.03, kontur: K, px: 170 }); // prettier-ignore
  const m = new THREE.Mesh(geometry, material);
  m.userData.eigen = true; // gehört nur diesem Schild und wird mit ihm freigegeben
  return m;
}

/** Punkte als [x, y] von -1 bis 1. */
export function punkte(n, look) {
  const W = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]] }; // prettier-ignore
  W[5] = [...W[4], [0, 0]];
  W[6] = [...W[4], [-1, 0], [1, 0]];
  if (look === 'wuerfel' && W[n]) return W[n].map(([x, y]) => [x * 0.55, y * 0.55]);
  if (look === 'verstreut') {
    // Ein festes Durcheinander: jede Menge sieht immer gleich unordentlich aus, nichts überlappt.
    const feld = Array.from({ length: 12 }, (_, i) => [(i % 4) - 1.5, Math.floor(i / 4) - 1]);
    const wert = (i) => (((i + 1) * 7 + n * 5) * 13) % 31;
    return feld
      .map(([x, y], i) => [wert(i), [x * 0.5 + (wert(i) / 31 - 0.5) * 0.18, y * 0.62 + (wert(i + 5) / 31 - 0.5) * 0.2]])
      .sort((a, b) => a[0] - b[0])
      .slice(0, n)
      .map(([, p]) => p);
  }
  const perRow = 5;
  const rows = Math.ceil(n / perRow);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / perRow);
    const inRow = look === 'fuenfer' ? perRow : Math.min(perRow, n);
    return [((i % perRow) - (inRow - 1) / 2) * 0.4, (row - (rows - 1) / 2) * 0.55];
  });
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
