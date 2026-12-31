import * as THREE from 'three';
import { FARBE, K, T, auge, dunkler, maleMuster, maleZahl, punkte, tafel } from './formen.js';
import { bild, einzelbild, flach, gibtFrei, papier, schatten } from './papier.js';
import { ablauf } from './ablauf.js';

/** Dinge, die nur in den Aufgaben vorkommen: Karten, Kacheln, Kekse, Uhren, Waagen und so weiter. */

// ---- Karten mit Mengen ----

const css = (hex) => '#' + new THREE.Color(hex).getHexString();

function maleApfel(x, a, b, r) {
  x.fillStyle = css(FARBE.rot);
  for (const d of [-0.3, 0.3]) {
    x.beginPath();
    x.ellipse(a + d * r, b, r * 0.75, r * 0.95, 0, 0, 7);
    x.fill();
  }
  x.strokeStyle = css(FARBE.stamm);
  x.lineWidth = r * 0.22;
  x.beginPath();
  x.moveTo(a, b - r * 0.7);
  x.lineTo(a + r * 0.2, b - r * 1.35);
  x.stroke();
}
function maleKeks(x, a, b, r) {
  x.fillStyle = '#d9954a';
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fill();
  x.fillStyle = '#5a3216';
  for (const [u, v] of [[-0.4, -0.3], [0.35, -0.4], [0.1, 0.15], [-0.35, 0.45], [0.5, 0.35]]) {
    x.beginPath();
    x.arc(a + u * r, b + v * r, r * 0.17, 0, 7);
    x.fill();
  } // prettier-ignore
}
function malePunkt(x, a, b, r) {
  x.fillStyle = '#d23c29';
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fill();
}
/** Eine oder zwei Hände mit ausgestreckten Fingern. */
function maleFinger(x, w, h, n) {
  const hand = (cx, wie) => {
    x.strokeStyle = x.fillStyle = '#c98a5a';
    x.lineCap = 'round';
    const b = h * 0.09;
    for (let i = 0; i < 5; i++) {
      const auf = i < wie;
      // Der Daumen steht als letzter zur Seite.
      const a = i === 4 ? -0.95 : -0.36 + i * 0.24;
      const l = i === 4 ? 0.3 : 0.42;
      const [vx, vy] = [Math.sin(a), -Math.cos(a)];
      x.lineWidth = b;
      x.beginPath();
      x.moveTo(cx + vx * h * 0.17, h * 0.66 + vy * h * 0.1);
      x.lineTo(cx + vx * h * (auf ? 0.17 + l * 0.62 : 0.2), h * 0.66 + vy * h * (auf ? 0.1 + l : 0.17));
      x.stroke();
    }
    x.beginPath();
    x.ellipse(cx, h * 0.7, h * 0.2, h * 0.19, 0, 0, 7);
    x.fill();
  };
  if (n <= 5) return hand(w / 2, n);
  hand(w * 0.3, 5);
  hand(w * 0.72, n - 5);
}

/** Malt eine Menge auf eine Karte. look: ziffer, finger, wuerfel, reihe, fuenfer, verstreut; `bild`: was gezählt wird. */
export function maleMenge(x, w, h, { n, look, bild = 'punkt', weit = 1 }) {
  if (look === 'ziffer') return maleZahl(x, w, h, { zahl: n });
  if (look === 'finger') return maleFinger(x, w, h, n);
  const wie = { punkt: malePunkt, apfel: maleApfel, keks: maleKeks }[bild];
  const pts = punkte(n, look);
  const r = Math.min(h * 0.105, w * 0.075) * (n > 12 ? 0.72 : 1);
  for (const [a, b] of pts)
    wie(x, w / 2 + a * w * 0.44 * weit, h / 2 + b * h * (look === 'verstreut' || pts.length > 10 ? 0.36 : 0.42), r);
}

const steht = (t, h, b = 0.6) => {
  t.position.y = h / 2;
  return schatten(papier(t), b, 0.22);
};
/** Eine Karte, die am Boden steht. */
export const karte = (menge, { w = 1.3, h = 1.2 } = {}) =>
  steht(
    tafel((x, b, hh) => maleMenge(x, b, hh, menge), { w, h }),
    h,
    w * 0.55,
  );
/** Eine Karte mit einem frei gemalten Bild. */
export const bildkarte = (male, { w = 1.3, h = 1.2 } = {}) => steht(tafel(male, { w, h }), h, w * 0.55);

/** Der leere Platz, an den eine Karte gehört. */
export const rahmen = (w = 1.4, h = 1.3) =>
  papier(
    bild(`rahmen${w}-${h}`, [-w / 2, 0, w / 2, h], (s) => {
      s.kasten('rgba(255,255,255,.7)', -w / 2 + 0.02, 0.02, w - 0.04, h - 0.04, 0.12);
      s.x.setLineDash([0.13, 0.11]);
      s.strich(T, 0.055, (x) => x.roundRect(-w / 2 + 0.05, 0.05, w - 0.1, h - 0.1, 0.12));
    }, { rand: 0, z: -0.15, ton: 0 }), // prettier-ignore
  );

/** Die Karte für „oben mehr“, „gleich viele“, „unten mehr“: Küken und Äpfel auf einer Wippe. */
export const wippenkarte = (dir) =>
  bildkarte(
    (x, w, h) => {
      const k = dir * 0.28;
      x.strokeStyle = css(FARBE.stamm);
      x.lineWidth = h * 0.06;
      x.beginPath();
      x.moveTo(w * 0.14, h * (0.62 - k * 0.7));
      x.lineTo(w * 0.86, h * (0.62 + k * 0.7));
      x.stroke();
      x.fillStyle = css(T);
      x.beginPath();
      x.moveTo(w / 2, h * 0.63);
      x.lineTo(w * 0.4, h * 0.88);
      x.lineTo(w * 0.6, h * 0.88);
      x.fill();
      // Links das Küken, rechts der Apfel: Unten ist, wovon es mehr gibt.
      const y = h * (0.45 - k * 0.6);
      x.fillStyle = '#f2b90f';
      x.beginPath();
      x.arc(w * 0.22, y, h * 0.12, 0, 7);
      x.arc(w * 0.27, y - h * 0.13, h * 0.08, 0, 7);
      x.fill();
      x.fillStyle = css(FARBE.orange);
      x.beginPath();
      x.moveTo(w * 0.33, y - h * 0.17);
      x.lineTo(w * 0.39, y - h * 0.13);
      x.lineTo(w * 0.33, y - h * 0.09);
      x.fill();
      maleApfel(x, w * 0.78, h * (0.46 + k * 0.6), h * 0.12);
    },
    { w: 1.6, h: 1.3 },
  );

// ---- Backen ----

export const keks = () =>
  schatten(
    papier(
      bild('keks', [-0.27, 0, 0.27, 0.54], (s) => {
        s.ei(0xd9954a, 0, 0.27, 0.27);
        s.ei(0xe8ac62, -0.03, 0.3, 0.2);
        for (const [a, b] of [[-0.12, 0.36], [0.1, 0.38], [0.02, 0.24], [-0.1, 0.14], [0.14, 0.17]]) s.ei(0x5a3216, a, b, 0.04); // prettier-ignore
      }, { kontur: K }), // prettier-ignore
    ),
    0.3,
    0.16,
  );

const flachesDing = (m) => {
  const g = new THREE.Group();
  g.add(m);
  return g;
};
/** Ein Blech oder eine Schachtel, flach am Boden. `felder`: so viele Plätze, in Reihen zu fünf. */
export const blech = (felder = 0, b = 4.4, t = 2) =>
  flachesDing(
    flach(`blech${felder}-${b}-${t}`, [-b / 2, -t / 2, b / 2, t / 2], (s) => {
      s.kasten(felder ? 0xc99560 : 0x8d93a1, -b / 2, -t / 2, b, t, 0.2);
      s.kasten(felder ? 0xf3dfb8 : 0xb9bfca, -b / 2 + 0.12, -t / 2 + 0.12, b - 0.24, t - 0.24, 0.14);
      for (let i = 0; i < felder; i++) {
        const [x, y] = [((i % 5) - 2) * 0.82, felder > 5 ? 0.42 - Math.floor(i / 5) * 0.84 : 0];
        s.ei('rgba(47,42,58,.55)', x, y, 0.36);
        s.ei(0xe6c994, x, y, 0.33);
      }
    }, { ebene: 6, kontur: K }), // prettier-ignore
  );
/** Eine Zahl oben, darunter ebenso viele Punkte in Fünferreihen. */
export const zahlkarte = (n) =>
  bildkarte(
    (x, w, h) => {
      maleZahl(x, w, h * 0.5, { zahl: n });
      const r = h * 0.045;
      for (let i = 0; i < n; i++)
        malePunkt(x, w / 2 + ((i % 5) - 2) * w * 0.15, h * (0.54 + Math.floor(i / 5) * 0.115), r);
    },
    { w: 1.7, h: 1.9 },
  );
export const teller = (r = 1.25) =>
  flachesDing(
    flach('teller' + r, [-r, -r * 0.8, r, r * 0.8], (s) => {
      s.ei(0x3b7dd8, 0, 0, r, r * 0.8);
      s.ei(0xffffff, 0, 0, r * 0.92, r * 0.73);
      s.ei(0xe3e9f2, 0, 0, r * 0.68, r * 0.53);
    }, { ebene: 6, kontur: K }), // prettier-ignore
  );

/** Eine Haube, unter der etwas verschwindet. */
export const haube = (b = 4.6, h = 1.9) =>
  schatten(
    papier(
      bild(`haube${b}-${h}`, [-b * 0.53, -0.62, b * 0.53, h * 1.06 + 0.1], (s) => {
        s.kasten(0xb8862b, -0.2, h * 0.975 - 0.2, 0.4, 0.3, 0.12);
        s.pfad(0x5f79b8, (x) => {
          x.moveTo(-b / 2, -0.45);
          x.bezierCurveTo(-b * 0.54, h * 1.3, b * 0.54, h * 1.3, b / 2, -0.45);
          x.quadraticCurveTo(0, -0.75, -b / 2, -0.45);
        });
        s.strich(0x8fa5d8, 0.12, (x) => {
          x.moveTo(-b * 0.42, h * 0.2);
          x.quadraticCurveTo(-b * 0.38, h * 0.62, -b * 0.18, h * 0.8);
        });
        s.strich(0xf7c331, 0.1, (x) => {
          x.moveTo(-b / 2 + 0.05, -0.36);
          x.quadraticCurveTo(0, -0.66, b / 2 - 0.05, -0.36);
        });
      }, { tiefe: 1.1, kontur: K }), // prettier-ignore
    ),
    b * 0.5,
    0.6,
  );

const broetchenbild = (s, x) => {
  s.ei(0xd9954a, x, 0.24, 0.25, 0.23);
  s.strich(0xf8dfae, 0.05, (c) => {
    c.moveTo(x - 0.1, 0.3);
    c.lineTo(x + 0.1, 0.34);
  });
};
/** Eine Stange aus fünf Brötchen oder ein einzelnes. */
export const stange = (wert) => {
  const b = wert * 0.23 + 0.03;
  return schatten(
    papier(
      bild('stange' + wert, [-b, 0, b, 0.48], (s) => {
        for (let i = 0; i < wert; i++) broetchenbild(s, (i - (wert - 1) / 2) * 0.46);
      }, { kontur: K }), // prettier-ignore
    ),
    b * 1.05,
    0.18,
  );
};

// ---- Markt ----

export const muenze = (wert) => {
  const r = { 1: 0.32, 2: 0.42, 5: 0.52 }[wert];
  const t = tafelRund(r, (x, m) => {
    x.fillStyle = '#4a2c05';
    x.font = `bold ${m * 0.95}px "Trebuchet MS", sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(String(wert), 0, -m * 0.17);
    for (let i = 0; i < wert; i++) {
      x.beginPath();
      x.arc((i - (wert - 1) / 2) * m * 0.27, m * 0.55, m * 0.1, 0, 7);
      x.fill();
    }
  }, wert); // prettier-ignore
  return schatten(papier(t), r * 1.1, 0.2);
};
function tafelRund(r, male, wert) {
  return bild('muenze' + wert, [-r, 0, r, 2 * r], (s) => {
    s.ei(wert === 1 ? 0xc77a3c : 0xe0a820, 0, r, r);
    s.ei(wert === 1 ? 0xe09a5c : 0xf7cf57, 0, r, r * 0.82);
    s.x.save();
    s.x.translate(0, r);
    s.x.scale(1, -1);
    male(s.x, r);
    s.x.restore();
  }, { kontur: K, px: 220 }); // prettier-ignore
}

// ---- Werkstatt ----

const umriss = (form, r) => (x) => {
  if (form === 'kreis') x.ellipse(0, r, r, r, 0, 0, 7);
  else if (form === 'quadrat') x.rect(-r * 0.9, r * 0.1, r * 1.8, r * 1.8);
  else if (form === 'rechteck') x.rect(-r * 1.15, r * 0.45, r * 2.3, r * 1.1);
  else {
    x.moveTo(0, r * 2);
    x.lineTo(r * 1.08, r * 0.15);
    x.lineTo(-r * 1.08, r * 0.15);
    x.closePath();
  }
};
const gedreht = (s, r, w, fn) => {
  s.x.save();
  s.x.translate(0, r);
  s.x.rotate(w);
  s.x.translate(0, -r);
  fn();
  s.x.restore();
};
const STEIN = { true: 0.58, false: 0.36 };
/** Ein flacher Stein in einer Form; der Fußpunkt ist unten, die Mitte liegt auf Höhe `r`. */
export function stein({ form, gross, farbe, dreh }) {
  const r = STEIN[gross];
  const l = r * 1.35;
  return schatten(
    papier(
      einzelbild([-l, r - l, l, r + l], (s) => {
        gedreht(s, r, dreh, () => {
          s.pfad(FARBE[farbe], umriss(form, r));
          maleMuster(s, farbe, r);
        });
      }, { kontur: K }), // prettier-ignore
    ),
    r * 1.1,
    0.2,
  );
}
export const LOCHMITTE = 0.85;
/** Ein Mauerstück mit einem Loch. */
export const lochstein = ({ form, gross }) =>
  papier(
    bild('loch' + form + gross, [-0.82, 0, 0.82, 1.7], (s) => {
      s.kasten(0xb9b2a6, -0.82, 0, 1.64, 1.7, 0.06);
      s.strich(0x9b9488, 0.03, (x) => {
        for (const y of [0.42, 0.85, 1.28]) {
          x.moveTo(-0.8, y);
          x.lineTo(0.8, y);
        }
      });
      const r = STEIN[gross] * 1.06;
      s.x.save();
      s.x.translate(0, LOCHMITTE - r);
      s.pfad(0x3a3346, umriss(form, r));
      s.x.restore();
    }), // prettier-ignore
  );
/** Der Schatten eines Körpers auf einem Schild. */
export const schattenkarte = (form) =>
  bildkarte(
    (x, w, h) => {
      const r = h * 0.3;
      x.save();
      x.translate(w / 2, h / 2 + r);
      x.scale(1, -1);
      x.fillStyle = css(T);
      x.beginPath();
      umriss(form, r)(x);
      x.fill();
      x.restore();
    },
    { w: 1.5, h: 1.5 },
  );

export const STUFE = 0.3; // Höhe je Längeneinheit einer Treppenstufe
export const stufe = (laenge, zaehlbar) =>
  schatten(
    papier(
      bild('stufe' + laenge + zaehlbar, [-0.4, 0, 0.4, laenge * STUFE], (s) => {
        s.kasten(0xc99560, -0.4, 0, 0.8, laenge * STUFE, 0.05);
        s.kasten(0xe0b27e, -0.4, laenge * STUFE - 0.1, 0.8, 0.1, 0.04);
        if (zaehlbar)
          s.strich(0x7d5530, 0.03, (x) => {
            for (let i = 1; i < laenge; i++) {
              x.moveTo(-0.4, i * STUFE);
              x.lineTo(0.4, i * STUFE);
            }
          });
      }, { kontur: K }), // prettier-ignore
    ),
    0.5,
    0.24,
  );

/** Eine Kachel. form: quadrat, kreis, dreieck oder schräg (`lehnt` -1 nach links, 1 nach rechts). */
export function kachel({ farbe, form = 'quadrat', lehnt = 0 }) {
  const r = 0.46;
  return schatten(
    papier(
      bild(['kachel', farbe, form, lehnt].join('-'), [-0.62, 0, 0.62, 0.94], (s) => {
        if (lehnt) {
          const v = lehnt * 0.2;
          s.eck(FARBE[farbe], [-0.4 - v, 0.02], [0.4 - v, 0.02], [0.4 + v, 0.92], [-0.4 + v, 0.92]);
        } else s.pfad(FARBE[farbe], umriss(form, r));
        maleMuster(s, farbe, r);
      }, { kontur: K }), // prettier-ignore
    ),
    0.5,
    0.2,
  );
}

export const brett = (laenge) => {
  const b = laenge / 2;
  return schatten(
    papier(
      einzelbild([-b, 0, b, 0.34], (s) => {
        s.kasten(0xc99560, -b, 0, laenge, 0.34, 0.06);
        s.kasten(0xe0b27e, -b, 0.22, laenge, 0.12, 0.05);
        for (const k of [-1, 1]) s.ei(0x7d5530, k * (b - 0.14), 0.11, 0.035);
      }, { kontur: K }), // prettier-ignore
    ),
    b * 1.02,
    0.16,
  );
};
/** Ein Bach, der von hinten nach vorn fließt; ein Bild für alle Breiten. */
export const bach = (breit) => {
  const m = flach('bach', [-1, -1.7, 1, 1.7], (s) => {
    s.kasten(0x4faed6, -1, -1.7, 2, 3.4, 0.2);
    s.strich(0xbfe9f8, 0.05, (x) => {
      for (const [a, y] of [[-0.5, 1.1], [0.3, 0.4], [-0.4, -0.4], [0.4, -1.1]]) {
        x.moveTo(a - 0.3, y);
        x.quadraticCurveTo(a - 0.15, y + 0.14, a, y);
        x.quadraticCurveTo(a + 0.15, y - 0.14, a + 0.3, y);
      }
    });
  }, { ebene: 6 });
  m.scale.x = breit / 2;
  return flachesDing(m);
}; // prettier-ignore
export const fels = () =>
  schatten(
    papier(
      bild('fels', [-0.3, 0, 0.3, 0.85], (s) => {
        s.pfad(0x8f8a94, (x) => {
          x.moveTo(-0.3, 0);
          x.bezierCurveTo(-0.32, 0.5, -0.15, 0.85, 0.05, 0.85);
          x.bezierCurveTo(0.25, 0.8, 0.32, 0.4, 0.3, 0);
        });
      }, { kontur: K }), // prettier-ignore
    ),
    0.4,
    0.2,
  );

/** Der Schmetterling hinter den Kacheln. */
export const schmetterling = (zeilen) => {
  const h = zeilen * 1.12 + 0.5;
  return papier(
    bild('schmetterling' + zeilen, [-3.1, 0, 3.1, h + 0.7], (s) => {
      for (const k of [-1, 1]) {
        s.pfad(0xf4c6d8, (x) => {
          x.moveTo(0, 0.25);
          x.bezierCurveTo(k * 1.4, -0.15, k * 3.1, 0, k * 2.95, h * 0.5);
          x.bezierCurveTo(k * 3.2, h * 1.15, k * 1.4, h * 1.1, 0, h * 0.8);
        });
        s.strich(T, 0.06, (x) => {
          x.moveTo(0, h);
          x.quadraticCurveTo(k * 0.15, h + 0.5, k * 0.5, h + 0.55);
        });
        s.ei(T, k * 0.5, h + 0.55, 0.08);
      }
      s.kasten(0x6b4a7a, -0.17, 0.1, 0.34, h, 0.17);
      auge(s, -0.07, h - 0.05, 0.045);
      auge(s, 0.08, h - 0.05, 0.045);
    }, { tiefe: -0.6 }), // prettier-ignore
  );
};

const DING = {
  feder: (s) => {
    s.pfad(0x7cc4f0, (x) => {
      x.moveTo(-0.3, 0.05);
      x.bezierCurveTo(-0.3, 0.6, 0.1, 0.95, 0.35, 0.95);
      x.bezierCurveTo(0.35, 0.5, 0.1, 0.15, -0.3, 0.05);
    });
    s.strich(0x2c5c86, 0.035, (x) => {
      x.moveTo(-0.38, 0.0);
      x.quadraticCurveTo(0, 0.4, 0.28, 0.85);
    });
  },
  ballon: (s) => {
    s.strich(T, 0.025, (x) => {
      x.moveTo(0, 0.35);
      x.quadraticCurveTo(0.1, 0.2, 0, 0);
    });
    s.ei(0xb06fd0, 0, 0.66, 0.3, 0.35);
    s.ei(0xd9b0ea, -0.1, 0.8, 0.07, 0.1);
  },
  apfel: (s) => {
    s.ei(FARBE.rot, -0.09, 0.27, 0.24, 0.27);
    s.ei(FARBE.rot, 0.09, 0.27, 0.24, 0.27);
    s.strich(FARBE.stamm, 0.05, (x) => {
      x.moveTo(0, 0.48);
      x.lineTo(0.05, 0.68);
    });
    s.ei(FARBE.wald, 0.17, 0.62, 0.12, 0.06, 0.4);
  },
  kuerbis: (s) => {
    for (const a of [-0.28, 0.28, -0.14, 0.14, 0]) s.ei(a ? 0xe07b1f : 0xf28c28, a, 0.36, 0.22, 0.34);
    s.kasten(FARBE.wald, -0.05, 0.66, 0.1, 0.2, 0.03);
  },
  stein: (s) => {
    s.pfad(0x8f8a94, (x) => {
      x.moveTo(-0.5, 0);
      x.bezierCurveTo(-0.55, 0.45, -0.25, 0.75, 0.1, 0.72);
      x.bezierCurveTo(0.45, 0.68, 0.55, 0.3, 0.5, 0);
    });
    s.ei(0xb7b2bb, -0.12, 0.5, 0.14, 0.07, 0.3);
  },
};
const paket = (farbe, zeichen) => (s) => {
  s.kasten(0xd8a866, -0.42, 0, 0.84, 0.74, 0.05);
  s.kasten(farbe, -0.08, 0, 0.16, 0.74, 0);
  zeichen(s);
};
DING['paket-a'] = paket(FARBE.rot, (s) => s.ei(0xffffff, 0, 0.38, 0.2));
DING['paket-b'] = paket(FARBE.blau, (s) => s.kasten(0xffffff, -0.18, 0.2, 0.36, 0.36, 0));
DING['paket-c'] = paket(0x2f7a3a, (s) => s.eck(0xffffff, [-0.22, 0.2], [0.22, 0.2], [0, 0.6]));
const dingbild = (name) => bild('ding-' + name, [-0.56, 0, 0.56, 1.02], (s) => DING[name](s), { kontur: K });
export const ding = (name) => schatten(papier(dingbild(name)), 0.5, 0.22);

/** Eine Balkenwaage; `schwerer`: -1 links, 1 rechts. */
export function waage({ links, rechts, schwerer }) {
  const balken = papier(
    bild('waagbalken', [-1.25, -0.07, 1.25, 0.07], (s) => s.kasten(FARBE.stamm, -1.25, -0.07, 2.5, 0.14, 0.07)),
  );
  balken.position.set(0, 1.75, 0.04);
  balken.rotation.z = -schwerer * 0.24;
  const g = papier(
    bild('waagfuss', [-0.55, 0, 0.55, 1.85], (s) => {
      s.kasten(FARBE.stamm, -0.08, 0, 0.16, 1.8, 0.05);
      s.kasten(dunkler(FARBE.stamm), -0.55, 0, 1.1, 0.16, 0.06);
      s.ei(FARBE.gelb, 0, 1.75, 0.1);
    }),
    balken,
  );
  for (const [k, name] of [[-1, links], [1, rechts]]) {
    const schale = papier(
      bild('waagschale', [-0.6, 0, 0.6, 1.0], (s) => {
        s.strich(T, 0.025, (x) => {
          x.moveTo(-0.52, 0.12);
          x.lineTo(0, 1);
          x.lineTo(0.52, 0.12);
        });
        s.pfad(0xd8a83a, (x) => {
          x.moveTo(-0.6, 0.14);
          x.quadraticCurveTo(0, -0.16, 0.6, 0.14);
        });
      }, { rand: 0.02 }), // prettier-ignore
      dingbild(name),
    );
    schale.children[1].scale.setScalar(0.72);
    schale.children[1].position.set(0, 0.1, 0.03);
    schale.position.set(k * 1.15, 0.78 - k * schwerer * 0.28, 0.08);
    g.add(schale);
  } // prettier-ignore
  return schatten(g, 1.1, 0.35);
}

/** Ein Sockel, der sagt, was hierher gehört: `wie` Gewichte oder Tropfen, dazu wird der Sockel höher. */
export const sockel = (was, rang) =>
  papier(
    bild('sockel' + was + rang, [-0.75, 0, 0.75, 0.62 + rang * 0.22], (s) => {
      const h = 0.62 + rang * 0.22;
      s.kasten(0xe9dcc0, -0.75, 0, 1.5, h, 0.08);
      s.kasten(0xc99560, -0.75, h - 0.12, 1.5, 0.12, 0.05);
      const r = 0.13 + rang * 0.055;
      if (was === 'gewicht') {
        s.eck(T, [-r * 1.3, 0.08], [r * 1.3, 0.08], [r * 0.85, 0.08 + r * 1.7], [-r * 0.85, 0.08 + r * 1.7]);
        s.strich(T, r * 0.3, (x) => x.arc(0, 0.08 + r * 1.9, r * 0.35, 0, 7));
      } else
        s.pfad(0x2f7fb8, (x) => {
          x.moveTo(0, 0.08 + r * 3);
          x.bezierCurveTo(r * 0.5, 0.08 + r * 1.9, r, 0.08 + r * 1.5, r, 0.08 + r);
          x.arc(0, 0.08 + r, r, 0, Math.PI, true);
          x.bezierCurveTo(-r, 0.08 + r * 1.5, -r * 0.5, 0.08 + r * 1.9, 0, 0.08 + r * 3);
        });
    }, { kontur: K }), // prettier-ignore
  );
export const sockelhoehe = (rang) => 0.62 + rang * 0.22;

/** Ein volles Gefäß; `becher`: So viele Becher passen hinein. */
export function gefaess({ b, h, becher }) {
  return schatten(
    papier(
      bild(['gefaess', b, h, becher].join('-'), [-b / 2 - 0.05, 0, b / 2 + 0.05, h + 0.1], (s) => {
        s.kasten('rgba(235,246,252,.95)', -b / 2 - 0.05, 0, b + 0.1, h + 0.1, 0.1);
        s.kasten(0x4fa9dc, -b / 2, 0.05, b, h - 0.12, 0.07);
        s.ei(0xa5dcf5, 0, h - 0.08, b / 2, Math.min(0.09, b * 0.12));
        for (let i = 0; i < becher; i++) {
          const y = 0.12 + (i % 4) * 0.24;
          s.eck(0xffffff, [-0.09, y], [0.09, y], [0.13, y + 0.18], [-0.13, y + 0.18]);
        }
      }, { kontur: K }), // prettier-ignore
    ),
    b * 0.6,
    0.2,
  );
}

export const rampe = () =>
  schatten(
    papier(
      bild('rampe', [-1.6, 0, 1.6, 1.5], (s) => {
        s.eck(0xc99560, [-1.6, 0], [-1.6, 1.4], [-1.1, 1.4], [1.6, 0.05], [1.6, 0]);
        s.strich(0x7d5530, 0.07, (x) => {
          x.moveTo(-1.1, 1.4);
          x.lineTo(1.5, 0.1);
        });
        s.strich(0xffffff, 0.08, (x) => {
          x.moveTo(-0.5, 0.75);
          x.lineTo(0.4, 0.3);
          x.moveTo(0.12, 0.62);
          x.lineTo(0.4, 0.3);
          x.lineTo(0.0, 0.2);
        });
      }, { kontur: K }), // prettier-ignore
    ),
    1.6,
    0.4,
  );
export const turm = () =>
  schatten(
    papier(
      bild('turm', [-0.85, 0, 0.85, 1.4], (s) => {
        s.kasten(0xb9b2a6, -0.7, 0, 1.4, 1.28, 0.03);
        s.kasten(0x8f8a94, -0.85, 1.2, 1.7, 0.2, 0.04);
        s.strich(0x8f8a94, 0.035, (x) => {
          for (const [i, y] of [0.3, 0.6, 0.9].entries()) {
            x.moveTo(-0.7, y);
            x.lineTo(0.7, y);
            for (const a of i % 2 ? [-0.35, 0.35] : [0]) {
              x.moveTo(a, y);
              x.lineTo(a, y + 0.3);
            }
          }
        });
      }, { kontur: K }), // prettier-ignore
    ),
    1,
    0.35,
  );

// ---- Garten ----

const PFLANZE = {
  tulpe: (s) => {
    s.pfad(0xe4513d, (x) => {
      x.moveTo(-0.24, 1.05);
      x.lineTo(-0.1, 0.9);
      x.lineTo(0, 1.1);
      x.lineTo(0.1, 0.9);
      x.lineTo(0.24, 1.05);
      x.bezierCurveTo(0.32, 0.6, 0.12, 0.55, 0, 0.55);
      x.bezierCurveTo(-0.12, 0.55, -0.32, 0.6, -0.24, 1.05);
    });
  },
  sonne: (s) => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      s.ei(FARBE.gelb, Math.cos(a) * 0.22, 0.8 + Math.sin(a) * 0.22, 0.1);
    }
    s.ei(0x6b3f1a, 0, 0.8, 0.16);
  },
  stern: (s) => {
    const p = Array.from({ length: 10 }, (_, k) => {
      const w = (k / 10) * Math.PI * 2 + Math.PI / 2;
      const l = k % 2 ? 0.14 : 0.34;
      return [Math.cos(w) * l, 0.8 + Math.sin(w) * l];
    });
    s.eck(0x2f62c4, ...p);
    s.ei(0xffffff, 0, 0.8, 0.08);
  },
  glocke: (s) => {
    for (const [a, y] of [[-0.18, 0.62], [0.18, 0.62], [0, 0.88]])
      s.pfad(0xffffff, (x) => {
        x.moveTo(a, y + 0.22);
        x.bezierCurveTo(a + 0.2, y + 0.2, a + 0.1, y, a + 0.2, y - 0.06);
        x.lineTo(a - 0.2, y - 0.06);
        x.bezierCurveTo(a - 0.1, y, a - 0.2, y + 0.2, a, y + 0.22);
      });
    s.strich(0x7c6aa8, 0.03, (x) => {
      for (const [a, y] of [[-0.18, 0.62], [0.18, 0.62], [0, 0.88]]) {
        x.moveTo(a - 0.18, y - 0.05);
        x.lineTo(a + 0.18, y - 0.05);
      }
    });
  },
}; // prettier-ignore
export const pflanze = (art) =>
  schatten(
    papier(
      bild('pflanze-' + art, [-0.36, 0, 0.36, 1.16], (s) => {
        s.strich(0x2f7a3a, 0.06, (x) => {
          x.moveTo(0, 0.04);
          x.lineTo(0, 0.65);
        });
        s.ei(0x3f8f45, -0.13, 0.25, 0.15, 0.06, -0.6);
        s.ei(0x3f8f45, 0.13, 0.32, 0.15, 0.06, 0.6);
        PFLANZE[art](s);
      }, { kontur: K }), // prettier-ignore
    ),
    0.34,
    0.18,
  );
/** Ein Stück Beet, auf dem eine Blume steht oder stehen soll. */
export const beet = (n, abstand) => {
  const b = n * abstand + 0.2;
  return flachesDing(
    flach(`beet${b.toFixed(2)}`, [-b / 2, -0.45, b / 2, 0.45], (s) => {
      s.kasten(0x7a4e2e, -b / 2, -0.45, b, 0.9, 0.25);
      s.kasten(0x8f6038, -b / 2 + 0.08, -0.34, b - 0.16, 0.68, 0.2);
    }, { ebene: 6 }), // prettier-ignore
  );
};
const TIER = {
  biene: (s) => {
    s.ei(0xdff1fa, -0.08, 0.62, 0.14, 0.2, 0.3);
    s.ei(0xdff1fa, 0.14, 0.62, 0.14, 0.2, -0.3);
    s.ei(FARBE.gelb, 0, 0.34, 0.36, 0.25);
    for (const a of [-0.18, 0.02]) s.kasten(T, a, 0.12, 0.1, 0.44, 0.04);
    auge(s, 0.24, 0.4, 0.045);
  },
  schnecke: (s) => {
    s.kasten(0xe3b98a, -0.4, 0, 0.8, 0.2, 0.1);
    s.kasten(0xe3b98a, 0.22, 0.05, 0.18, 0.45, 0.09);
    s.ei(0x9a5b8f, -0.06, 0.38, 0.28);
    s.strich(0x5f2f57, 0.045, (x) => {
      x.arc(-0.06, 0.38, 0.17, 0, 4.5);
      x.moveTo(0.03, 0.38);
      x.arc(-0.06, 0.38, 0.08, 0, 4);
    });
    s.ei(T, 0.32, 0.42, 0.035);
  },
  kaefer: (s) => {
    s.ei(T, 0.26, 0.24, 0.16);
    s.pfad(FARBE.rot, (x) => {
      x.moveTo(-0.38, 0.06);
      x.bezierCurveTo(-0.38, 0.62, 0.26, 0.62, 0.26, 0.06);
    });
    for (const [a, b] of [[-0.2, 0.22], [0.0, 0.36], [0.1, 0.16]]) s.ei(T, a, b, 0.06);
    s.ei(0xffffff, 0.3, 0.3, 0.035);
  },
  falter: (s) => {
    for (const k of [-1, 1]) {
      s.ei(0x3b7dd8, k * 0.2, 0.52, 0.2, 0.22, k * 0.4);
      s.ei(0x7cb0f0, k * 0.16, 0.22, 0.14, 0.16);
      s.ei(0xffffff, k * 0.21, 0.54, 0.07);
    }
    s.kasten(T, -0.045, 0.1, 0.09, 0.62, 0.045);
  },
}; // prettier-ignore
export const tier = (art) =>
  schatten(papier(bild('tier-' + art, [-0.44, 0, 0.44, 0.84], (s) => TIER[art](s), { kontur: K })), 0.4, 0.2);

// ---- Bahnhof ----

export const FACH = 1.45;
/** Ein Schließfach mit seiner Ziffer. */
export const fach = (n) => {
  const t = tafel((x, w, h) => maleZahl(x, w, h, { zahl: n }), { w: 0.95, h: 0.8 });
  t.position.set(0, 1.42, 0.02);
  return papier(
    bild('fach', [-FACH / 2, 0, FACH / 2, 2], (s) => {
      s.kasten(0x5b8f8a, -FACH / 2, 0, FACH, 2, 0.06);
      s.kasten(0x3a3346, -0.52, 0.12, 1.04, 0.84, 0.05);
    }, { kontur: K }), // prettier-ignore
    t,
  );
};
/** Der Koffer trägt dieselbe Ziffer in einer anderen Schrift. */
export const koffer = (n) => {
  const t = tafel(
    (x, w, h) => {
      x.fillStyle = '#2f2a3a';
      x.font = `${h * 0.85}px Georgia, "Times New Roman", serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(String(n), w / 2, h * 0.54);
    },
    { w: 0.72, h: 0.6 },
  );
  t.position.set(0, 0.42, 0.02);
  return schatten(
    papier(
      bild('koffer', [-0.6, 0, 0.6, 1.0], (s) => {
        s.strich(0x5a3216, 0.09, (x) => {
          x.moveTo(-0.2, 0.78);
          x.lineTo(-0.2, 0.93);
          x.lineTo(0.2, 0.93);
          x.lineTo(0.2, 0.78);
        });
        s.kasten(0xb5533c, -0.6, 0, 1.2, 0.8, 0.1);
        for (const a of [-0.5, 0.4]) s.kasten(0x7a3324, a, 0, 0.1, 0.8, 0.02);
      }, { kontur: K }), // prettier-ignore
      t,
    ),
    0.65,
    0.24,
  );
};
/** Eine Uhr mit vollen Stunden. */
export const uhr = (stunde, ziffern) =>
  bildkarte(
    (x, w, h) => {
      const r = h * 0.44;
      x.translate(w / 2, h / 2);
      x.fillStyle = '#ffffff';
      x.strokeStyle = '#2f2a3a';
      x.lineWidth = h * 0.03;
      x.beginPath();
      x.arc(0, 0, r, 0, 7);
      x.fill();
      x.stroke();
      x.fillStyle = '#2f2a3a';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `bold ${h * 0.12}px "Trebuchet MS", sans-serif`;
      for (let i = 1; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const [u, v] = [Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8];
        if (ziffern) x.fillText(String(i), u, v);
        else {
          x.beginPath();
          x.arc(u, v, h * (i % 3 ? 0.015 : 0.03), 0, 7);
          x.fill();
        }
      }
      const zeiger = (a, l, b, farbe) => {
        x.strokeStyle = farbe;
        x.lineWidth = b;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(Math.sin(a) * l, -Math.cos(a) * l);
        x.stroke();
      };
      zeiger(0, r * 0.68, h * 0.025, '#2f2a3a');
      zeiger((stunde / 12) * Math.PI * 2, r * 0.48, h * 0.06, '#c8321f');
      x.setTransform(1, 0, 0, 1, 0, 0);
    },
    { w: 1.9, h: 1.9 },
  );

export const pfeil = () =>
  papier(
    bild('pfeil', [-0.55, -0.4, 0.55, 0.4], (s) => {
      s.eck(0xffffff, [-0.55, 0.14], [0.05, 0.14], [0.05, 0.4], [0.55, 0], [0.05, -0.4], [0.05, -0.14], [-0.55, -0.14]);
    }, { rand: 0.01, kontur: 0.05 }), // prettier-ignore
  );

/** Vier Schritte je Geschichte, 0 bis 3. */
const GESCHICHTE = {
  blume(x, i) {
    x.fillStyle = '#7a4e2e';
    x.fillRect(20, 190, 216, 40);
    x.strokeStyle = '#2f7a3a';
    x.lineWidth = 12;
    const hoch = [0, 40, 85, 120][i];
    if (!i) {
      x.fillStyle = '#e9c48c';
      x.beginPath();
      x.ellipse(128, 208, 16, 11, 0, 0, 7);
      x.fill();
      return;
    }
    x.beginPath();
    x.moveTo(128, 190);
    x.lineTo(128, 190 - hoch);
    x.stroke();
    x.fillStyle = '#3f8f45';
    for (const k of [-1, 1]) {
      x.beginPath();
      x.ellipse(128 + k * 22, 190 - Math.min(hoch, 40), 24, 10, -k * 0.5, 0, 7);
      x.fill();
    }
    if (i === 2) {
      x.fillStyle = '#e4513d';
      x.beginPath();
      x.ellipse(128, 100, 15, 24, 0, 0, 7);
      x.fill();
    }
    if (i === 3) {
      x.fillStyle = '#e4513d';
      for (let k = 0; k < 7; k++) {
        x.beginPath();
        x.arc(128 + Math.cos(k * 0.9) * 32, 66 + Math.sin(k * 0.9) * 32, 19, 0, 7);
        x.fill();
      }
      x.fillStyle = '#f7c331';
      x.beginPath();
      x.arc(128, 66, 19, 0, 7);
      x.fill();
    }
  },
  kueken(x, i) {
    if (i < 3) {
      x.fillStyle = '#f0cfa0';
      x.strokeStyle = '#2f2a3a';
      x.lineWidth = 6;
      x.beginPath();
      if (i < 2) x.ellipse(128, 136, 62, 82, 0, 0, 7);
      else {
        x.moveTo(66, 146);
        [90, 110, 128, 148, 168, 190].forEach((a, k) => x.lineTo(a, k % 2 ? 150 : 124));
        x.bezierCurveTo(186, 230, 70, 230, 66, 146);
      }
      x.fill();
      x.stroke();
    }
    if (i === 1) {
      x.beginPath();
      [74, 96, 114, 134, 154, 182].forEach((a, k) => x.lineTo(a, k % 2 ? 138 : 114));
      x.stroke();
    }
    if (i >= 2) {
      const y = i === 2 ? 98 : 116;
      x.fillStyle = '#ffd02e';
      if (i === 3) {
        x.beginPath();
        x.ellipse(118, 176, 62, 46, 0, 0, 7);
        x.fill();
      }
      x.beginPath();
      x.arc(130, y, 42, 0, 7);
      x.fill();
      x.fillStyle = '#e0701a';
      x.beginPath();
      x.moveTo(168, y - 8);
      x.lineTo(198, y + 4);
      x.lineTo(168, y + 16);
      x.fill();
      x.fillStyle = '#2f2a3a';
      x.beginPath();
      x.arc(144, y - 10, 7, 0, 7);
      x.fill();
    }
  },
  apfel(x, i) {
    if (i < 3) {
      x.fillStyle = '#d8402c';
      x.beginPath();
      x.arc(100, 140, 58, 0, 7);
      x.arc(154, 140, 58, 0, 7);
      x.fill();
    }
    // Bissen für Bissen kommt das helle Innere zum Vorschein.
    x.fillStyle = '#fffaf0';
    const biss = (a, b, r) => {
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.fill();
    };
    if (i === 1) [[206, 104, 34], [214, 152, 34], [186, 190, 26]].forEach((b) => biss(...b)); // prettier-ignore
    if (i === 2) [[206, 104, 40], [204, 152, 44], [180, 198, 30], [50, 104, 40], [52, 152, 44], [76, 198, 30]].forEach((b) => biss(...b)); // prettier-ignore
    if (i === 3) {
      x.fillStyle = '#e9b878';
      x.beginPath();
      x.moveTo(86, 84);
      x.quadraticCurveTo(128, 140, 86, 198);
      x.lineTo(170, 198);
      x.quadraticCurveTo(128, 140, 170, 84);
      x.fill();
      x.fillStyle = '#5a3216';
      x.beginPath();
      x.ellipse(128, 142, 7, 12, 0, 0, 7);
      x.fill();
    }
    x.strokeStyle = '#7a4e2e';
    x.lineWidth = 11;
    x.beginPath();
    x.moveTo(128, 92);
    x.lineTo(140, 48);
    x.stroke();
  },
  kerze(x, i) {
    const h = [140, 100, 60, 18][i];
    x.fillStyle = '#8d93a1';
    x.fillRect(60, 212, 136, 16);
    x.fillStyle = '#4a7fd0';
    x.fillRect(96, 212 - h, 64, h);
    x.fillStyle = '#2f2a3a';
    x.fillRect(125, 198 - h, 6, 16);
    x.fillStyle = '#f28c28';
    x.beginPath();
    x.ellipse(128, 178 - h, 13, 24, 0, 0, 7);
    x.fill();
    x.fillStyle = '#ffe36e';
    x.beginPath();
    x.ellipse(128, 184 - h, 6, 13, 0, 0, 7);
    x.fill();
  },
}; // prettier-ignore
export const geschichte = (name, schritt) => bildkarte((x) => GESCHICHTE[name](x, schritt), { w: 1.6, h: 1.6 });

// ---- Wiese ----

/** Ein Glas mit bunten Kugeln. */
export function glas(farben) {
  return schatten(
    papier(
      einzelbild([-0.85, 0, 0.85, 1.75], (s) => {
        s.kasten('rgba(228,242,250,.92)', -0.85, 0, 1.7, 1.6, 0.22);
        s.kasten(0xb9cdd8, -0.7, 1.52, 1.4, 0.2, 0.08);
        farben.forEach((farbe, i) => {
          const a = ((i % 3) - 1) * 0.5 + (Math.floor(i / 3) % 2) * 0.05;
          const b = 0.06 + Math.floor(i / 3) * 0.47;
          // Jede Kugel wird für sich gezeichnet, damit ihr Muster nicht auf das Glas läuft.
          const c = document.createElement('canvas');
          c.width = c.height = 96;
          const x = c.getContext('2d');
          x.setTransform(96 / 0.48, 0, 0, -96 / 0.48, 48, 96);
          const z = { ...s, x, ei: (f, u, v, r) => punktAuf(x, f, u, v, r), eck: (f, ...p) => eckAuf(x, f, p) };
          z.strich = (f, w, d) => strichAuf(x, f, w, d);
          z.ei(FARBE[farbe], 0, 0.23, 0.22);
          maleMuster(z, farbe, 0.23);
          s.x.save();
          s.x.translate(a, b);
          s.x.scale(1, -1);
          s.x.drawImage(c, -0.24, -0.48, 0.48, 0.48);
          s.x.restore();
        });
      }, { kontur: K, px: 190 }), // prettier-ignore
    ),
    0.9,
    0.3,
  );
}
const punktAuf = (x, f, u, v, r) => {
  x.fillStyle = css(f);
  x.beginPath();
  x.arc(u, v, r, 0, 7);
  x.fill();
};
const eckAuf = (x, f, p) => {
  x.fillStyle = css(f);
  x.beginPath();
  p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.fill();
};
const strichAuf = (x, f, w, d) => {
  x.beginPath();
  d(x);
  x.strokeStyle = css(f);
  x.lineWidth = w;
  x.stroke();
};

// ---- Häuser der neuen Orte ----

const LADEN = {
  brezel: (s) =>
    s.strich(0xb8702a, 0.11, (x) => {
      x.arc(-0.17, 0.05, 0.17, 0.6, 5.6);
      x.moveTo(0.17 + 0.17 * Math.cos(2.5), 0.05 + 0.17 * Math.sin(2.5));
      x.arc(0.17, 0.05, 0.17, 2.5, 3.9 + Math.PI, false);
      x.moveTo(-0.1, -0.15);
      x.lineTo(0.12, 0.12);
      x.moveTo(0.1, -0.15);
      x.lineTo(-0.12, 0.12);
    }),
  hammer: (s) => {
    s.kasten(FARBE.stamm, -0.05, -0.3, 0.1, 0.5, 0.03);
    s.kasten(0x6d7380, -0.25, 0.12, 0.5, 0.2, 0.05);
  },
  giesskanne: (s) => {
    s.kasten(0x3b8f8a, -0.17, -0.22, 0.34, 0.36, 0.05);
    s.eck(0x3b8f8a, [0.15, -0.12], [0.36, 0.18], [0.42, 0.12], [0.15, -0.2]);
    s.strich(0x3b8f8a, 0.05, (x) => x.arc(-0.17, -0.02, 0.13, 1.4, 4.9));
  },
  apfel: (s) => {
    s.ei(FARBE.rot, -0.08, -0.02, 0.18, 0.21);
    s.ei(FARBE.rot, 0.08, -0.02, 0.18, 0.21);
    s.ei(FARBE.wald, 0.1, 0.26, 0.1, 0.05, 0.4);
  },
};
/** Ein Haus mit Markise und einem Bild darüber, das zeigt, was es hier gibt. */
export const laden = (zeichen, wand, streifen) => {
  const b = bild('laden-' + zeichen, [-1.9, 0, 1.9, 3.7], (s) => {
    s.kasten(wand, -1.6, 0, 3.2, 2.9, 0.05);
    s.eck(dunkler(wand, 0.7), [-1.85, 2.75], [-1.5, 3.25], [1.5, 3.25], [1.85, 2.75]);
    s.kasten(0x7a4e2e, -1.3, 0, 0.8, 1.45, 0.06);
    s.kasten(0xbfe6f5, -0.2, 0.55, 1.5, 0.9, 0.05);
    s.kasten(0x9a6a43, -0.3, 0.4, 1.7, 0.18, 0.04);
    for (let i = 0; i < 8; i++)
      s.eck(
        i % 2 ? 0xffffff : streifen,
        [-1.6 + i * 0.4, 2.15],
        [-1.2 + i * 0.4, 2.15],
        [-1.25 + i * 0.425, 1.55],
        [-1.7 + i * 0.425, 1.55],
      );
    s.ei(0xfffaf0, 0, 3.05, 0.6);
    s.x.save();
    s.x.translate(0, 3.05);
    LADEN[zeichen](s);
    s.x.restore();
  });
  return schatten(gibtFrei(papier(b), b, 1.9, 4), 2, 0.9, { mitte: 0.1 });
};

/** Was an den neuen Orten nach jeder Hilfe dazukommt. */
export const zaun = () =>
  schatten(
    papier(
      bild('zaun', [-0.8, 0, 0.8, 1.05], (s) => {
        s.kasten(0xe8d3ae, -0.8, 0.28, 1.6, 0.12, 0.03);
        s.kasten(0xe8d3ae, -0.8, 0.64, 1.6, 0.12, 0.03);
        for (const a of [-0.62, -0.2, 0.22, 0.64]) s.eck(0xf6e6c8, [a - 0.12, 0], [a - 0.12, 0.88], [a, 1.02], [a + 0.12, 0.88], [a + 0.12, 0]); // prettier-ignore
      }),
    ),
    0.8,
    0.16,
  );
export const vogelhaus = () =>
  schatten(
    papier(
      bild('vogelhaus', [-0.5, 0, 0.5, 2.1], (s) => {
        s.kasten(FARBE.stamm, -0.07, 0, 0.14, 1.2, 0.03);
        s.kasten(0xf3cf8a, -0.36, 1.1, 0.72, 0.62, 0.04);
        s.eck(FARBE.blau, [-0.5, 1.68], [0, 2.1], [0.5, 1.68]);
        s.ei(0x3a3346, 0, 1.42, 0.13);
      }),
    ),
    0.4,
    0.18,
  );
export const kuerbis = () => ding('kuerbis');
export const torte = () =>
  schatten(
    papier(
      bild('torte', [-0.6, 0, 0.6, 1.35], (s) => {
        s.kasten(0x9a6a43, -0.07, 0, 0.14, 0.4, 0.02);
        s.kasten(0xffffff, -0.6, 0.36, 1.2, 0.08, 0.04);
        s.kasten(0xf4a6b7, -0.48, 0.44, 0.96, 0.36, 0.06);
        s.kasten(0xfff3df, -0.33, 0.8, 0.66, 0.28, 0.06);
        for (const a of [-0.36, -0.12, 0.12, 0.36]) s.ei(0xffffff, a, 0.8, 0.09);
        s.ei(FARBE.rot, 0, 1.17, 0.1);
      }),
    ),
    0.6,
    0.2,
  );

/** Das Schild „ohne Apfel“: ein Küken, daneben ein durchgestrichener Apfel. */
export function ohneApfel() {
  const t = tafel(
    (x, w, h) => {
      x.fillStyle = '#f2b90f';
      x.beginPath();
      x.arc(w * 0.26, h * 0.6, h * 0.2, 0, 7);
      x.arc(w * 0.32, h * 0.34, h * 0.14, 0, 7);
      x.fill();
      x.fillStyle = css(FARBE.orange);
      x.beginPath();
      x.moveTo(w * 0.39, h * 0.27);
      x.lineTo(w * 0.47, h * 0.35);
      x.lineTo(w * 0.39, h * 0.43);
      x.fill();
      maleApfel(x, w * 0.72, h * 0.55, h * 0.19);
      x.strokeStyle = '#2f2a3a';
      x.lineWidth = h * 0.08;
      x.beginPath();
      x.moveTo(w * 0.55, h * 0.85);
      x.lineTo(w * 0.9, h * 0.2);
      x.stroke();
    },
    { w: 1.6, h: 1 },
  );
  t.position.set(0, 1.9, 0.08);
  return papier(
    bild('halber-pfosten', [-0.08, 0, 0.08, 1.45], (s) => s.kasten(FARBE.stamm, -0.08, 0, 0.16, 1.45, 0.03)),
    t,
  );
}

// ---- Für die Heimatinsel ----

export const bank = () =>
  schatten(
    papier(
      bild('bank', [-0.85, 0, 0.85, 1], (s) => {
        for (const a of [-0.7, 0.58]) s.kasten(0x6d7380, a, 0, 0.12, 0.9, 0.03);
        for (const y of [0.34, 0.6, 0.8]) s.kasten(0xc99560, -0.85, y, 1.7, 0.15, 0.05);
      }), // prettier-ignore
    ),
    0.85,
    0.2,
  );
export const laterne = () =>
  schatten(
    papier(
      bild('laterne', [-0.4, 0, 0.4, 2.2], (s) => {
        s.kasten(0x3a3f52, -0.06, 0, 0.12, 1.5, 0.03);
        s.kasten(0x3a3f52, -0.2, 0, 0.4, 0.12, 0.04);
        s.eck(0xffe58a, [-0.18, 1.45], [0.18, 1.45], [0.27, 1.95], [-0.27, 1.95]);
        s.eck(0x3a3f52, [-0.34, 1.95], [0.34, 1.95], [0, 2.2]);
      }), // prettier-ignore
    ),
    0.35,
    0.16,
  );
export const fahne = () =>
  schatten(
    papier(
      bild('fahne', [-0.2, 0, 1.15, 2.4], (s) => {
        s.kasten(0xe8d3ae, -0.05, 0, 0.1, 2.35, 0.04);
        s.pfad(FARBE.gelb, (x) => {
          x.moveTo(0.05, 2.25);
          x.quadraticCurveTo(0.4, 2.42, 0.65, 2.2);
          x.quadraticCurveTo(0.9, 2.05, 1.12, 2.2);
          x.lineTo(1.12, 1.55);
          x.quadraticCurveTo(0.9, 1.4, 0.65, 1.55);
          x.quadraticCurveTo(0.4, 1.75, 0.05, 1.6);
        });
        s.ei(FARBE.rot, 0.55, 1.9, 0.17);
      }), // prettier-ignore
    ),
    0.35,
    0.16,
  );
export const zelt = () =>
  schatten(
    papier(
      bild('zelt', [-1.25, 0, 1.25, 1.75], (s) => {
        s.eck(0xf2892e, [-1.2, 0], [0, 1.65], [1.2, 0]);
        s.eck(0xffc67d, [-0.8, 0], [0, 1.65], [-0.4, 0]);
        s.eck(0xffc67d, [0.8, 0], [0, 1.65], [0.4, 0]);
        s.eck(0x5a3216, [-0.32, 0], [0, 1.0], [0.32, 0]);
      }), // prettier-ignore
    ),
    1.2,
    0.4,
  );
export const windrad = () => {
  const rad = papier(
    bild('windradfluegel', [-0.75, -0.75, 0.75, 0.75], (s) => {
      [FARBE.rot, FARBE.gelb, FARBE.blau, 0xffffff].forEach((f, i) => {
        const a = (i * Math.PI) / 2;
        const d = (r, w) => [Math.cos(a + w) * r, Math.sin(a + w) * r];
        s.eck(f, [0, 0], d(0.7, 0), d(0.5, 0.75));
      });
      s.ei(T, 0, 0, 0.09);
    }), // prettier-ignore
  );
  rad.position.set(0, 1.65, 0.06);
  const g = papier(
    bild('windradstab', [-0.08, 0, 0.08, 1.7], (s) => s.kasten(0xe8d3ae, -0.06, 0, 0.12, 1.68, 0.03)),
    rad,
  );
  schatten(g, 0.35, 0.16);
  g.userData.rad = rad;
  return g;
};
export function dreheWindrad(g) {
  const von = g.userData.rad.rotation.z;
  return ablauf.lauf(1.8, (k) => (g.userData.rad.rotation.z = von - k * Math.PI * 6));
}
