/**
 * Die Bilder aus Fuchsinseln (ahaluma/fuchsinseln, js/art.js), so weit die Mini-Fassung sie braucht. Es sind
 * kleine SVG-Bausteine: Der Fußpunkt liegt bei (0, 0), y zeigt nach unten. Im Spiel stehen sie als Papier in der
 * Welt (`kunstbild` in papier.js), auf Startbild und Knöpfen als gewöhnliches SVG.
 */
const INK = '#24405a';
const DARK = '#2b2233';
/** Halstücher der drei Füchse, je Spielplatz eines. */
export const SCHAL = ['#2a9df4', '#e8435a', '#35b36b'];

const g = (x, y, s, c, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${c}</g>`;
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
const petals = (c, r = 8, q = 7) =>
  [0, 72, 144, 216, 288]
    .map((a) => (a * Math.PI) / 180)
    .map((a) => `<circle cx="${Math.sin(a) * r}" cy="${-Math.cos(a) * r}" r="${q}" fill="${c}"/>`)
    .join('') + `<circle r="${q * 0.75}" fill="${c === '#ffd23f' ? '#ff914d' : '#ffd23f'}"/>`;
const flower = (c) => `<path d="M0 0V-20" stroke="#2f8a4e" stroke-width="4"/>${g(0, -26, 1, petals(c))}`;
const tree = (c, more = '') =>
  `<path d="M-8 2 Q-5 -30 -7 -50 L7 -50 Q5 -30 9 2Z" fill="#8a5a3b"/><circle cx="-22" cy="-62" r="28" fill="${c}"/><circle cx="22" cy="-60" r="27" fill="${c}"/><circle cy="-88" r="34" fill="${c}"/><circle cx="-10" cy="-96" r="15" fill="#fff" opacity=".2"/>${more}`;
const fir = (c, snow = '') =>
  `<rect x="-6" y="-18" width="12" height="20" fill="#7a4e33"/><path d="M0 -110 L26 -62 H-26Z M0 -84 L33 -36 H-33Z M0 -58 L40 -10 H-40Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>${snow}`;
const apples = [[-30, -58], [-8, -68], [26, -52], [14, -92], [-16, -100]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#e8435a"/><circle cx="${x - 2}" cy="${y - 2}" r="1.8" fill="#fff" opacity=".7"/>`)
  .join(''); // prettier-ignore

// ---- Der Fuchs und die Tiere ----

const fox = (m, scarf) =>
  `<path d="M-18 -18 C-75 -10 -88 -62 -62 -84 C-60 -58 -40 -48 -16 -42Z" fill="#f07f2e"/><path d="M-62 -84 C-82 -68 -80 -46 -68 -34 C-62 -46 -58 -58 -62 -84Z" fill="#fff6e6"/>
<rect x="-19" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/><rect x="7" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/>
<ellipse cy="-36" rx="27" ry="30" fill="#f58a35"/><ellipse cx="4" cy="-31" rx="16" ry="21" fill="#fff6e6"/>
<path d="M-32 -118 L-34 -148 L-10 -130Z M32 -118 L34 -148 L10 -130Z" fill="#f07f2e" stroke="#f07f2e" stroke-width="8" stroke-linejoin="round"/><path d="M-27 -124 L-29 -138 L-17 -130Z M27 -124 L29 -138 L17 -130Z" fill="#6b3a22"/>
<ellipse cy="-94" rx="43" ry="37" fill="#f58a35"/><path d="M-41 -86 C-28 -92 -10 -84 0 -74 C10 -84 28 -92 41 -86 C36 -62 18 -56 0 -56 C-18 -56 -36 -62 -41 -86Z" fill="#fff6e6"/>
${eyes(17, -97, 6.5)}<ellipse cy="-79" rx="6" ry="4.5" fill="${DARK}"/>${mouth(m, -71)}
<path d="M-29 -60 Q0 -46 29 -60 L27 -49 Q0 -36 -27 -49Z" fill="${scarf}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="${scarf}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="#000" opacity=".15"/>`;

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

// ---- Runde Knöpfe und kleine Landschaften, die zu den Inseln zeigen ----

const btn = (c, d) => `<circle cy="3" r="45" fill="#0b3550" opacity=".22"/><circle r="45" fill="${c}"/>${d}`;
const ring = '<circle r="41.5" fill="none" stroke="#fff" stroke-width="7"/>';
const place = (sky, ground, d) =>
  btn(sky, `<path d="M-43 12Q0 -2 43 12A45 45 0 0 1 -43 12Z" fill="${ground}"/>${d}`) + ring;
const line = `fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"`;
const knopf = (d) => [100, 104, 50, 50, d];
const SNOWCAPS = `<path d="M0 -112L17 -80Q8 -86 0 -79Q-8 -86 -17 -80Z M-20 -58Q-10 -64 0 -56Q10 -64 20 -58L26 -46Q12 -52 0 -44Q-12 -52 -26 -46Z M-24 -31Q-12 -38 0 -29Q12 -38 24 -31L32 -18Q14 -25 0 -16Q-14 -25 -32 -18Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`;
const HEART = 'M0 22C-34 -2 -26 -26 -11 -24C-4 -24 0 -16 0 -12C0 -16 4 -24 11 -24C26 -26 34 -2 0 22Z';
const TRAIN = `<rect x="-54" y="-40" width="74" height="28" rx="8" fill="#e8435a"/><rect x="8" y="-74" width="44" height="62" rx="8" fill="#3f8efc"/><rect x="18" y="-64" width="24" height="22" rx="5" fill="#fff4dc"/><rect x="2" y="-82" width="56" height="12" rx="6" fill="#ffd23f"/><path d="M-42 -40V-60H-24V-40Z" fill="${INK}"/>${[-38, -8, 32].map((x) => `<circle cx="${x}" cy="-9" r="12" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>`).join('')}`;
const CACTUS = `<path d="M0 -6V-84M0 -34H-24V-58M0 -46H24V-72" fill="none" stroke="#2f8f5b" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 -14V-82M4 -20V-78M-24 -44V-56M24 -54V-70" stroke="#7fd09a" stroke-width="3" stroke-linecap="round"/><circle cy="-96" r="7" fill="#ff7fa8"/><circle cx="24" cy="-84" r="5" fill="#ffd23f"/>`;
const BASKET = `<path d="M-46 -52Q0 -120 46 -52" fill="none" stroke="#8a5a3b" stroke-width="8"/><path d="M-60 -54H60L46 0H-46Z" fill="#d9a05b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-55 -36H55M-50 -18H50" stroke="#b57d3e" stroke-width="5"/>`;

/** Name: [Breite, Höhe, Fußpunkt x, Fußpunkt y, Zeichnung] */
export const KUNST = {
  baum: [112, 136, 56, 126, tree('#3fa564')],
  apfelbaum: [112, 136, 56, 126, tree('#5fbf6d', apples)],
  'herbst-0': [112, 136, 56, 126, tree('#f0823c')],
  'herbst-1': [112, 136, 56, 126, tree('#f0a23c')],
  'herbst-2': [112, 136, 56, 126, tree('#e2604a')],
  tanne: [100, 130, 50, 120, fir('#2c8a63')],
  schneetanne: [100, 130, 50, 120, fir('#4f9a92', SNOWCAPS)],
  kaktus: [90, 120, 45, 110, CACTUS],
  palme: [150, 170, 75, 164, `<path d="M-6 2Q8 -50 -4 -100L8 -102Q22 -50 10 2Z" fill="#a5774b"/>${[-70, -25, 25, 70, 115, -115].map((a) => `<path d="M0 0Q18 -40 6 -62Q-16 -40 0 0" fill="${Math.abs(a) > 80 ? '#2f9158' : '#46b06a'}" transform="translate(2,-100) rotate(${a})"/>`).join('')}`],
  pilz: [90, 82, 45, 76, `<path d="M-12 0Q-8 -30 -10 -36H10Q8 -30 12 0Z" fill="#fff1d6"/><path d="M-38 -32Q-34 -72 0 -72T38 -32Z" fill="#e8435a"/><circle cx="-16" cy="-48" r="7" fill="#fff"/><circle cx="8" cy="-58" r="8" fill="#fff"/><circle cx="22" cy="-42" r="5" fill="#fff"/>`],
  schneemann: [80, 100, 40, 94, `<circle cy="-24" r="28" fill="#fff"/><circle cy="-66" r="21" fill="#fff"/><circle cy="-24" r="28" fill="none" stroke="#cfe3ee" stroke-width="3"/><circle cy="-66" r="21" fill="none" stroke="#cfe3ee" stroke-width="3"/>${eyes(8, -70, 3.5)}<path d="M0 -64L20 -60L0 -58Z" fill="#ff914d"/><path d="M-18 -50Q0 -42 18 -50" stroke="#e8435a" stroke-width="8" stroke-linecap="round" fill="none"/>`],
  laterne: [80, 120, 40, 114, `<path d="M0 0V-60" stroke="${INK}" stroke-width="6"/><circle cy="-74" r="34" fill="#ffe66b" opacity=".35"/><rect x="-14" y="-92" width="28" height="34" rx="8" fill="#ffd23f" stroke="${INK}" stroke-width="4"/>`],
  fahne: [90, 120, 12, 114, `<path d="M0 0V-104" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M3 -102Q22 -112 38 -102T70 -102V-66Q54 -58 38 -66T3 -66Z" fill="#3f8efc"/>${g(36, -84, 1, petals('#ffffff', 7, 5))}`],
  zelt: [140, 116, 70, 110, `<path d="M-64 0L0 -86L64 0Z" fill="#ff914d"/><path d="M-22 0L0 -86L22 0Z" fill="#fff1d6"/><path d="M-10 0L0 -50L10 0Z" fill="${INK}"/><path d="M0 -86V-104L18 -97L0 -90" fill="#e8435a" stroke="${INK}" stroke-width="3"/>`],
  bank: [110, 74, 55, 68, `<path d="M-38 0V-24M38 0V-24" stroke="${INK}" stroke-width="7"/><rect x="-48" y="-32" width="96" height="11" rx="5" fill="#a5673f"/><rect x="-48" y="-62" width="96" height="10" rx="5" fill="#a5673f"/><rect x="-48" y="-48" width="96" height="10" rx="5" fill="#b9784c"/>`],
  kuerbis: [90, 80, 45, 74, `<ellipse cx="-16" cy="-26" rx="22" ry="26" fill="#f08a24"/><ellipse cx="16" cy="-26" rx="22" ry="26" fill="#f08a24"/><ellipse cy="-26" rx="19" ry="27" fill="#ffa040"/><path d="M0 -52Q2 -66 12 -66" stroke="#2f8a4e" stroke-width="7" fill="none" stroke-linecap="round"/>`],
  torte: [100, 104, 50, 98, `<rect x="-44" y="-34" width="88" height="34" rx="9" fill="#ffb8cd"/><rect x="-30" y="-62" width="60" height="32" rx="9" fill="#fff1d6"/><path d="M-44 -26Q-33 -12 -22 -26T0 -26T22 -26T44 -26V-34H-44Z" fill="#fff"/><path d="M-30 -54Q-20 -42 -10 -54T10 -54T30 -54V-62H-30Z" fill="#ff6b9d"/>${[-16, 0, 16].map((x) => `<path d="M${x} -62V-78" stroke="#3f8efc" stroke-width="6"/><ellipse cx="${x}" cy="-85" rx="4" ry="7" fill="#ffc21a"/>`).join('')}`],
  vogelhaus: [96, 134, 48, 128, `<path d="M0 0V-56" stroke="#8a5a3b" stroke-width="10"/><path d="M-28 -52V-92L0 -114L28 -92V-52Z" fill="#7ed957"/><path d="M-38 -86L0 -118L38 -86" stroke="#e8435a" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-80" r="10" fill="${INK}"/><path d="M0 -62H16" stroke="#8a5a3b" stroke-width="6" stroke-linecap="round"/>`],
  muehle: [70, 110, 35, 104, `<path d="M-24 0L-14 -78H14L24 0Z" fill="#fff1d6"/><path d="M-18 -76L0 -98L18 -76Z" fill="#3f8efc"/><rect x="-8" y="-22" width="16" height="22" rx="7" fill="#8a5a3b"/>`],
  fluegel: [120, 120, 60, 60, `${[0, 90, 180, 270].map((a) => `<path d="M-3 0L-11 -48H11L3 0Z" fill="#e8435a" stroke="#fff" stroke-width="3" transform="rotate(${a + 20})"/>`).join('')}<circle r="6" fill="${INK}"/>`],
  herz: [60, 56, 30, 30, `<path d="${HEART}" fill="#ff5b7f"/>`],
  gluehwurm: [130, 130, 65, 65, `<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff7b0"/><stop offset=".35" stop-color="#ffe66b" stop-opacity=".7"/><stop offset="1" stop-color="#ffe66b" stop-opacity="0"/></radialGradient></defs><circle r="60" fill="url(#glow)"/><ellipse cx="-13" cy="-12" rx="14" ry="8" fill="#fff" opacity=".85" transform="rotate(30 -13 -12)"/><ellipse cx="13" cy="-12" rx="14" ry="8" fill="#fff" opacity=".85" transform="rotate(-30 13 -12)"/><circle r="13" fill="#ffd23f"/><circle cx="-4" cy="-2" r="2.2" fill="${DARK}"/><circle cx="5" cy="-2" r="2.2" fill="${DARK}"/>`],
  // Startbild
  wolke: [160, 90, 80, 60, `<g fill="#fff" opacity=".92"><ellipse rx="70" ry="24"/><circle cx="-25" cy="-16" r="26"/><circle cx="14" cy="-24" r="32"/><circle cx="44" cy="-8" r="20"/></g>`],
  boot: [140, 130, 70, 104, `<path d="M0 -4V-94" stroke="${INK}" stroke-width="6"/><path d="M8 -92Q62 -58 8 -18Z" fill="#fff"/><path d="M-8 -80Q-40 -50 -8 -22Z" fill="#ffd23f"/><path d="M-60 -8H60L40 22H-40Z" fill="#a5673f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`],
  ballon: [110, 170, 55, 164, `<path d="M0 -158 C54 -158 58 -98 22 -70 H-22 C-58 -98 -54 -158 0 -158Z" fill="#ff6b5e"/><path d="M0 -158 C22 -150 24 -98 9 -70 H-9 C-24 -98 -22 -150 0 -158Z" fill="#ffd23f"/><path d="M-19 -70L-14 -38M19 -70L14 -38" stroke="${INK}" stroke-width="3"/><rect x="-19" y="-40" width="38" height="28" rx="7" fill="#a5673f" stroke="${INK}" stroke-width="4"/>`],
  insel: [180, 92, 90, 34, `<ellipse cy="22" rx="84" ry="31" fill="#fff" opacity=".3"/><ellipse cy="14" rx="71" ry="26" fill="#a0744b"/><ellipse cy="4" rx="71" ry="26" fill="#f6dfa8"/><ellipse cy="1" rx="60" ry="20" fill="#86d17a"/><ellipse cy="2" rx="38" ry="8" fill="#0b3550" opacity=".18"/>`],
  hand: [110, 130, 40, 14, `<path d="M-10 0 C-10 -14 10 -14 10 0 L10 34 L36 40 C48 43 50 52 47 64 L40 92 C38 100 32 104 24 104 L0 104 C-8 104 -13 100 -18 92 L-36 62 C-42 50 -28 44 -20 52 L-10 62Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`],
  // Knöpfe
  kZurueck: knopf(btn('#fffaf0', `<path d="M8 -20L-14 0L8 20" ${line}/>`)),
  kFertig: knopf(btn('#7ed957', `<path d="M-20 2L-6 17L21 -14" ${line}/>`)),
  kTasche: knopf(btn('#ffd23f', `<path d="M-22 -8H22L18 24H-18Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-11 -8Q-11 -26 0 -26T11 -8" ${line}/>${g(0, 8, 0.8, petals('#ff8fb1', 8, 6))}`)),
  kEltern: knopf(btn('#fffaf0', `<g transform="scale(2.3) translate(-11.6 -12)" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="6" r="3.5"/><circle cx="17.5" cy="10" r="2.5"/><path d="M2 21v-4q0-5 6-5 4 0 5.500 3M13.500 21v-2q0-4 4-4t4 4v2"/></g>`)),
  kTon: knopf(btn('#fffaf0', `<path d="M-20 -7H-10L3 -19V19L-10 7H-20Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M12 -9Q18 0 12 9M20 -17Q31 0 20 17" ${line}/>`)),
  kStumm: knopf(btn('#e4e4e4', `<path d="M-20 -7H-10L3 -19V19L-10 7H-20Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M13 -8L27 8M27 -8L13 8" ${line}/>`)),
  // Zeichen der Orte
  oHeim: knopf(btn('#86d17a', g(0, 24, 0.38, `<path d="M-56 0V-62H56V0Z" fill="#fff1d6"/><path d="M-72 -58L0 -124L72 -58Z" fill="#ff6b5e" stroke="#ff6b5e" stroke-width="10" stroke-linejoin="round"/><rect x="-15" y="-40" width="30" height="40" rx="13" fill="#a5673f"/>`)) + ring),
  oKoerbe: knopf(place('#bfe8f5', '#7ccf6d', g(0, 26, 0.42, BASKET))),
  oTeich: knopf(btn('#5cc8e8', `<ellipse cy="26" rx="32" ry="10" fill="#3fa564"/>${g(0, 28, 0.44, pet('frog', 'smile'))}`) + ring),
  oNest: knopf(place('#bfe8f5', '#7ccf6d', `${g(0, 24, 0.44, pet('chick', 'smile'))}<path d="M-30 18Q0 34 30 18Q24 34 0 34T-30 18Z" fill="#b98a4e"/>`)),
  oZug: knopf(place('#7fb2e8', '#e3eff8', g(2, 24, 0.5, TRAIN))),
  oBahnsteig: knopf(place('#7fb2e8', '#e3eff8', g(-13, 26, 0.34, fir('#4f9a92', SNOWCAPS)) + g(15, 26, 0.36, `<path d="M-46 0V-52H46V0Z" fill="#fff1d6"/><path d="M-60 -50L0 -100L60 -50Z" fill="#3f8efc" stroke="#3f8efc" stroke-width="10" stroke-linejoin="round"/><rect x="-13" y="-36" width="26" height="36" rx="11" fill="#a5673f"/>`))),
  oWald: knopf(place('#bfe8f5', '#5fbb74', g(-17, 22, 0.46, fir('#2c8a63')) + g(18, 22, 0.4, fir('#3a9c72')) + g(2, 32, 0.52, fir('#2c8a63')))),
  oGarten: knopf(place('#bfe8f5', '#7ccf6d', g(-20, 24, 0.8, flower('#ff8fb1')) + g(20, 24, 0.8, flower('#c99cff')) + g(0, 32, 1.05, flower('#ffd23f')))),
  oHerbst: knopf(place('#ffe3c2', '#e3b95f', g(-15, 24, 0.42, tree('#f0823c')) + g(16, 26, 0.38, tree('#f0a23c')))),
  oWueste: knopf(place('#ffe3b0', '#efbd6b', `<circle cx="22" cy="-18" r="9" fill="#ff914d"/>${g(-4, 28, 0.52, CACTUS)}`)),
}; // prettier-ignore
for (const m of ['smile', 'joy']) {
  SCHAL.forEach((c, i) => (KUNST[`fuchs${i}-${m}`] = [150, 164, 86, 158, fox(m, c)]));
  for (const t of TIERE) KUNST[`${t}-${m}`] = [184, 168, 92, 156, pet(t, m)];
}

const svgText = ([w, h, ax, ay, d], groesse = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-ax} ${-ay} ${w} ${h}"${groesse}>${d}</svg>`;

/** Das Bild als SVG für die Seite. */
export const svg = (name) => svgText(KUNST[name], ' aria-hidden="true"');

const FEIN = 2.5; // Pixel je Einheit der Zeichnung
const fertig = new Map();
/** Rastert alles, was in der Welt steht. Das muss vor dem ersten `kunstbild` geschehen sein. */
export function ladeKunst() {
  const namen = Object.keys(KUNST).filter((n) => !/^[ko][A-Z]/.test(n));
  return Promise.all(
    namen.map(async (name) => {
      const [w, h] = KUNST[name];
      const [b, t] = [Math.round(w * FEIN), Math.round(h * FEIN)];
      const i = new Image();
      i.src = 'data:image/svg+xml,' + encodeURIComponent(svgText(KUNST[name], ` width="${b}" height="${t}"`));
      await i.decode();
      const c = document.createElement('canvas');
      Object.assign(c, { width: b, height: t });
      c.getContext('2d').drawImage(i, 0, 0, b, t);
      fertig.set(name, c);
    }),
  );
}
export const gerastert = (name) => fertig.get(name);
