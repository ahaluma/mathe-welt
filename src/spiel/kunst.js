const DARK = '#2b2233';

const eyes = (dx, y, r = 6) =>
  [-dx, dx]
    .map(
      (x) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${DARK}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.36}" fill="#fff"/>`,
    )
    .join('');
const mouth = (m, y, w = 9) =>
  m === 'joy'
    ? `<path d="M${-w} ${y - 2} Q0 ${y + w * 1.8} ${w} ${y - 2}Z" fill="#b8323a" stroke="${DARK}" stroke-width="2.5"/>`
    : `<path d="M${-w} ${y} Q0 ${y + w} ${w} ${y}" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>`;

// ---- Die Tiere (der Fuchs mit seiner Kleidung steht in fuchsinseln/art.js) ----

/** Farbe, Ohren und Rücken, Gesicht, Schnabel ja oder nein. */
const TIER = {
  bear: { c: '#8fb8f0', ear: (c) => `<circle cx="-38" cy="-92" r="15" fill="${c}"/><circle cx="38" cy="-92" r="15" fill="${c}"/>` },
  bunny: { c: '#f2a0b5', ear: (c) => [-1, 1].map((k) => `<ellipse cx="${k * 20}" cy="-118" rx="11" ry="34" fill="${c}" transform="rotate(${k * 8} ${k * 20} -90)"/><ellipse cx="${k * 21}" cy="-116" rx="5" ry="22" fill="#fff" opacity=".6" transform="rotate(${k * 8} ${k * 20} -90)"/>`).join('') },
  frog: { c: '#a7d58a', ear: (c) => `<circle cx="-24" cy="-94" r="17" fill="${c}"/><circle cx="24" cy="-94" r="17" fill="${c}"/>` },
  chick: { c: '#ffd966', beak: true, ear: () => `<path d="M-8 -92Q-16 -116 0 -108Q6 -122 10 -94Z" fill="#ff914d"/><ellipse cx="-56" cy="-44" rx="12" ry="22" fill="#f2c53d"/><ellipse cx="56" cy="-44" rx="12" ry="22" fill="#f2c53d"/>` },
  cat: { c: '#c9a7e8', ear: (c) => `<path d="M-46 -72L-44 -112L-14 -92ZM46 -72L44 -112L14 -92Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>` },
  mouse: { c: '#c4b8ae', ear: (c) => [-42, 42].map((x) => `<circle cx="${x}" cy="-92" r="25" fill="${c}"/><circle cx="${x}" cy="-92" r="14" fill="#f2b8c0"/>`).join('') },
  owl: { c: '#c08f63', beak: true, ear: (c) => `<path d="M-46 -74L-42 -114L-12 -92ZM46 -74L42 -114L12 -92Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-54" cy="-42" rx="13" ry="28" fill="#94683f"/><ellipse cx="54" cy="-42" rx="13" ry="28" fill="#94683f"/>`, face: '<circle cx="-18" cy="-60" r="18" fill="#fff1d6"/><circle cx="18" cy="-60" r="18" fill="#fff1d6"/>' },
  penguin: { c: '#4f6d96', beak: true, ear: () => `<ellipse cx="-56" cy="-42" rx="10" ry="27" fill="#3d587d" transform="rotate(14 -56 -42)"/><ellipse cx="56" cy="-42" rx="10" ry="27" fill="#3d587d" transform="rotate(-14 56 -42)"/><ellipse cx="-20" cy="0" rx="17" ry="7" fill="#ff914d"/><ellipse cx="20" cy="0" rx="17" ry="7" fill="#ff914d"/>`, face: '<ellipse cx="-17" cy="-56" rx="20" ry="24" fill="#fff"/><ellipse cx="17" cy="-56" rx="20" ry="24" fill="#fff"/><ellipse cy="-26" rx="38" ry="28" fill="#fff"/>' },
  seal: { c: '#a9bccd', ear: () => `<path d="M-40 -8Q-78 -14 -74 4Q-50 10 -36 2ZM40 -8Q78 -14 74 4Q50 10 36 2Z" fill="#8aa0b4"/>`, face: '<path d="M-22 -46L-44 -50M-22 -41L-44 -40M22 -46L44 -50M22 -41L44 -40" stroke="#5f7386" stroke-width="2.5" stroke-linecap="round"/><ellipse cy="-52" rx="8" ry="6" fill="#24405a"/>' },
  turtle: { c: '#9ccf7a', ear: () => `<path d="M-70 -14C-70 -108 70 -108 70 -14Z" fill="#8a6a45"/><path d="M-46 -72L-20 -54M46 -72L20 -54M0 -86V-60" stroke="#6b4f30" stroke-width="5" stroke-linecap="round"/>` },
  camel: { c: '#e3a660', ear: (c) => `<path d="M-70 -40C-72 -96 -34 -104 -22 -78C-12 -104 40 -112 62 -52Z" fill="#c88a4a"/><ellipse cx="-40" cy="-88" rx="9" ry="14" fill="${c}" transform="rotate(-30 -40 -88)"/><ellipse cx="40" cy="-88" rx="9" ry="14" fill="${c}" transform="rotate(30 40 -88)"/>` },
  monkey: { c: '#a9744f', ear: (c) => `<path d="M44 -18Q86 -20 78 -58Q70 -78 56 -64" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>${[-54, 54].map((x) => `<circle cx="${x}" cy="-62" r="17" fill="${c}"/><circle cx="${x}" cy="-62" r="9" fill="#f3cfa6"/>`).join('')}<path d="M-10 -94Q-6 -112 6 -108Q-2 -104 8 -92Z" fill="${c}"/>`, face: '<ellipse cx="-16" cy="-60" rx="19" ry="18" fill="#f3cfa6"/><ellipse cx="16" cy="-60" rx="19" ry="18" fill="#f3cfa6"/><ellipse cy="-44" rx="26" ry="17" fill="#f3cfa6"/>' },
  parrot: { c: '#ee5a4f', beak: true, ear: () => `<path d="M-14 -92Q-26 -120 -8 -118Q-6 -132 6 -120Q20 -122 12 -92Z" fill="#ffd23f"/><ellipse cx="-54" cy="-42" rx="14" ry="29" fill="#3f8efc"/><ellipse cx="54" cy="-42" rx="14" ry="29" fill="#3f8efc"/>`, face: '<ellipse cx="-18" cy="-60" rx="17" ry="16" fill="#fff"/><ellipse cx="18" cy="-60" rx="17" ry="16" fill="#fff"/>' },
}; // prettier-ignore
export const TIERE = Object.keys(TIER);
const pet = (name, m) => {
  const { c, ear, face = '', beak } = TIER[name];
  const augen = name === 'frog' ? eyes(24, -95, 8) : eyes(17, -60);
  const schnabel = beak ? '<path d="M-9 -50L0 -38L9 -50Z" fill="#ff914d"/>' : '';
  const maul = mouth(m, beak ? -34 : name === 'seal' ? -40 : -45, 10);
  return `${ear(c)}<ellipse cy="-46" rx="56" ry="50" fill="${c}"/><ellipse cy="-28" rx="34" ry="26" fill="#fff" opacity=".55"/>${face}${augen}${schnabel}${maul}<circle cx="-34" cy="-46" r="7" fill="#ff7b8b" opacity=".4"/><circle cx="34" cy="-46" r="7" fill="#ff7b8b" opacity=".4"/>`;
};

/** Name: [Breite, Höhe, Fußpunkt x, Fußpunkt y, Zeichnung] */
export const KUNST = {
  torte: [100, 104, 50, 98, `<rect x="-44" y="-34" width="88" height="34" rx="9" fill="#ffb8cd"/><rect x="-30" y="-62" width="60" height="32" rx="9" fill="#fff1d6"/><path d="M-44 -26Q-33 -12 -22 -26T0 -26T22 -26T44 -26V-34H-44Z" fill="#fff"/><path d="M-30 -54Q-20 -42 -10 -54T10 -54T30 -54V-62H-30Z" fill="#ff6b9d"/>${[-16, 0, 16].map((x) => `<path d="M${x} -62V-78" stroke="#3f8efc" stroke-width="6"/><ellipse cx="${x}" cy="-85" rx="4" ry="7" fill="#ffc21a"/>`).join('')}`],
}; // prettier-ignore
for (const m of ['smile', 'joy']) {
  for (const t of TIERE) KUNST[`${t}-${m}`] = [184, 168, 92, 156, pet(t, m)];
}

const FEIN = 2.5; // Pixel je Einheit der Zeichnung
const fertig = new Map();
async function rastere(name) {
  const [w, h, ax, ay, d] = KUNST[name];
  const [b, t] = [Math.round(w * FEIN), Math.round(h * FEIN)];
  const i = new Image();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-ax} ${-ay} ${w} ${h}" width="${b}" height="${t}">${d}</svg>`;
  i.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
  await i.decode();
  const c = document.createElement('canvas');
  Object.assign(c, { width: b, height: t });
  c.getContext('2d').drawImage(i, 0, 0, b, t);
  fertig.set(name, c);
}
/** Rastert alle Bilder. Das muss vor dem ersten `kunstbild` geschehen sein. */
export const ladeKunst = () => Promise.all(Object.keys(KUNST).map(rastere));
export const gerastert = (name) => fertig.get(name);
