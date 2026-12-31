/** Die Sterne des Kindes: Zehnertafel für die laufenden, Sternbilder für die vollen Zehner. */
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attr) => {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v);
  return e;
};
const zacken = (x, y, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.48 : r;
    return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;
  }).join(' ');
const stern = (x, y, r) => el('polygon', { points: zacken(x, y, r), fill: '#ffcf33', 'stroke-linejoin': 'round' });
const linie = (punkte) =>
  el('polyline', { points: punkte.join(' '), fill: 'none', stroke: '#fff3c4', 'stroke-width': 3, opacity: 0.8 });

/** Zwei Reihen zu fünf Plätzen. Auf dem fünften und zehnten wartet ein kleines Paket. */
export function zehnertafel(n, neu = false) {
  const svg = el('svg', { viewBox: '0 0 320 140', role: 'img', 'aria-label': `${n} von 10 Sternen` });
  svg.append(el('rect', { x: 2, y: 2, width: 316, height: 136, rx: 24, fill: '#26315e', stroke: '#fffaf0', 'stroke-width': 4 })); // prettier-ignore
  const ort = (i) => [40 + (i % 5) * 60, i < 5 ? 40 : 100];
  // Sind alle zehn da, verbinden sie sich.
  if (n === 10) svg.append(linie([0, 1, 2, 3, 4, 9, 8, 7, 6, 5].map(ort)));
  for (let i = 0; i < 10; i++) {
    const [x, y] = ort(i);
    if (i < n) {
      const s = stern(x, y, 24);
      if (neu && i === n - 1) s.setAttribute('class', 'neuer-stern');
      svg.append(s);
      continue;
    }
    svg.append(el('circle', { cx: x, cy: y, r: 20, fill: 'none', stroke: '#8f9bd0', 'stroke-width': 3, 'stroke-dasharray': '5 7' })); // prettier-ignore
    if (i % 5 < 4) continue;
    svg.append(el('rect', { x: x - 11, y: y - 7, width: 22, height: 18, rx: 2, fill: '#ef6a55' }));
    svg.append(el('path', { d: `M${x} ${y - 7}v18M${x - 11} ${y + 1}h22M${x} ${y - 7}l-7-6M${x} ${y - 7}l7-6`, stroke: '#ffcf33', 'stroke-width': 4, 'stroke-linecap': 'round' })); // prettier-ignore
  }
  return svg;
}

/** Sternbilder aus je zehn Sternen: Fisch, Haus, Boot, Blume. */
const BILDER = [
  [[10, 50], [30, 28], [58, 20], [84, 32], [100, 50], [122, 28], [122, 72], [100, 50], [84, 68], [58, 80], [30, 72], [10, 50]],
  [[30, 85], [30, 45], [20, 45], [70, 10], [120, 45], [110, 45], [110, 85], [85, 85], [85, 60], [55, 60], [30, 85]],
  [[12, 62], [35, 86], [70, 86], [105, 86], [128, 62], [70, 62], [70, 36], [70, 10], [108, 50], [70, 50], [70, 62], [12, 62]],
  [[70, 90], [70, 68], [46, 58], [40, 34], [56, 14], [84, 14], [100, 34], [94, 58], [70, 68], [70, 40], [98, 82]],
]; // prettier-ignore

/** Der laufende Zehner groß, darunter jeder volle Zehner als Sternbild. */
export function sternenhimmel(sterne) {
  const jetzt = zehnertafel(sterne % 10);
  jetzt.setAttribute('class', 'jetzt');
  const volle = Array.from({ length: Math.floor(sterne / 10) }, (_, i) => {
    const punkte = BILDER[i % BILDER.length];
    const svg = el('svg', { viewBox: '0 0 140 100', role: 'img', 'aria-label': 'Ein Sternbild aus 10 Sternen' });
    const orte = [...new Map(punkte.map((p) => [p.join(), p])).values()];
    svg.append(linie(punkte), ...orte.map(([x, y]) => stern(x, y, 8)));
    return svg;
  });
  return [jetzt, ...volle];
}
export const STERNBILDER = BILDER;
