import { FARBE, maleMuster, maleZahl } from './formen.js';

/** Gemalte Schilder, die eine Aufgabe erklären. */

/** Das Schild am Bahnsteig: ein kleiner Zug mit dem gesuchten Wagen, oder die Lok und eine Ziffer. */
export function maleZug(x, w, h, { wagons, place, from, sign }) {
  const links = from === 'links';
  const lok = (cx, cy, s) => {
    x.fillStyle = '#e4513d';
    const r = links ? 1 : -1;
    x.fillRect(cx - s * 0.5, cy - s * 0.1, s, s * 0.45);
    x.fillRect(cx + (r > 0 ? 0 : -s * 0.5), cy - s * 0.5, s * 0.5, s * 0.5);
    x.fillRect(cx - r * s * 0.32 - s * 0.08, cy - s * 0.4, s * 0.16, s * 0.35);
    raeder(cx, cy, s);
  };
  const raeder = (cx, cy, s) => {
    x.fillStyle = '#2f2a3a';
    for (const d of [-0.28, 0.28]) {
      x.beginPath();
      x.arc(cx + d * s, cy + s * 0.42, s * 0.13, 0, 7);
      x.fill();
    }
  };
  if (sign === 'zug') {
    const s = w / (wagons + 2);
    const at = (i) => w / 2 + (i - wagons / 2) * s * 1.12 * (links ? 1 : -1);
    lok(at(0), h * 0.6, s);
    for (let i = 1; i <= wagons; i++) {
      x.fillStyle = '#3b7dd8';
      x.fillRect(at(i) - s * 0.45, h * 0.6, s * 0.9, s * 0.35);
      raeder(at(i), h * 0.6, s);
      if (i !== place) continue;
      x.fillStyle = '#f7c331';
      x.beginPath();
      x.arc(at(i), h * 0.6 - s * 0.28, s * 0.3, 0, 7);
      x.fill();
      x.fillStyle = '#e4513d';
      x.beginPath();
      x.moveTo(at(i) - s * 0.28, h * 0.12);
      x.lineTo(at(i) + s * 0.28, h * 0.12);
      x.lineTo(at(i), h * 0.27);
      x.fill();
    }
    return;
  }
  lok(links ? w * 0.22 : w * 0.78, h * 0.5, w * 0.25);
  x.save();
  x.translate(links ? w * 0.42 : 0, 0);
  maleZahl(x, w * 0.58, h, { zahl: place, n: place });
  x.restore();
}

/** Der Bauplan: dieselben Kacheln klein, wie sie liegen sollen. */
export function malePlan(x, w, h, { targets, zeilen, spalten }) {
  const s = Math.min((w * 0.9) / spalten, (h * 0.86) / zeilen);
  const css = (hex) => '#' + hex.toString(16).padStart(6, '0');
  targets.forEach(({ farbe, form }, i) => {
    const cx = w / 2 + ((i % spalten) - (spalten - 1) / 2) * s;
    const cy = h / 2 + (Math.floor(i / spalten) - (zeilen - 1) / 2) * s;
    const r = s * 0.4;
    // Jede Kachel auf ihrem eigenen Blatt, damit das Muster nicht über den Rand läuft.
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(s);
    const k = c.getContext('2d');
    k.setTransform(1, 0, 0, -1, s / 2, s / 2 + r);
    const fuelle = (f) => {
      k.fillStyle = css(f);
      k.fill();
    };
    k.beginPath();
    if (form === 'kreis') k.arc(0, r, r, 0, 7);
    else if (form === 'quadrat') k.rect(-r * 0.9, r * 0.1, r * 1.8, r * 1.8);
    else {
      k.moveTo(0, r * 2);
      k.lineTo(r * 1.08, r * 0.15);
      k.lineTo(-r * 1.08, r * 0.15);
    }
    fuelle(FARBE[farbe]);
    const stift = {
      x: k,
      ei(f, a, b, rr) {
        k.beginPath();
        k.arc(a, b, rr, 0, 7);
        fuelle(f);
      },
      eck(f, ...p) {
        k.beginPath();
        p.forEach(([a, b], j) => (j ? k.lineTo(a, b) : k.moveTo(a, b)));
        fuelle(f);
      },
      strich(f, b, d) {
        k.beginPath();
        d(k);
        k.strokeStyle = css(f);
        k.lineWidth = b;
        k.stroke();
      },
    };
    maleMuster(stift, farbe, r);
    x.drawImage(c, cx - s / 2, cy - s / 2);
  });
}
