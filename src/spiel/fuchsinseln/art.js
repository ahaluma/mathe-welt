// Bilder für Belohnungen: Fuchs mit Kleidung, Gegenstände, Häuser, Fahrzeuge. Aus Fuchsinseln (js/art.js), nur gekürzt.
import { FLEET } from './fleet.js';
import { RARE_ART, finer } from './lux.js';
const INK = '#24405a',
  DARK = '#2b2233';
export const SCARF = ['#2a9df4', '#e8435a', '#35b36b', '#ffc21a', '#b06be0'];
const g = (x, y, s, c, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${c}</g>`;
const shade = (rx, ry = rx / 4) => `<ellipse cy="2" rx="${rx}" ry="${ry}" fill="#0b3550" opacity=".18"/>`;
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
    : m === 'oh'
      ? `<ellipse cy="${y + 4}" rx="${w * 0.55}" ry="${w * 0.65}" fill="${DARK}"/>`
      : m === 'sad'
        ? `<path d="M${-w} ${y + 8} Q0 ${y - 3} ${w} ${y + 8}" fill="none" stroke="${DARK}" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="M${-w} ${y} Q0 ${y + w} ${w} ${y}" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>`;
const petals = (c, r = 8, q = 7) =>
  [0, 72, 144, 216, 288]
    .map(
      (a) =>
        `<circle cx="${Math.sin((a * Math.PI) / 180) * r}" cy="${-Math.cos((a * Math.PI) / 180) * r}" r="${q}" fill="${c}"/>`,
    )
    .join('') + `<circle r="${q * 0.75}" fill="${c === '#ffd23f' ? '#ff914d' : '#ffd23f'}"/>`;
const flower = (c) => `<path d="M0 0V-20" stroke="#2f8a4e" stroke-width="4"/>${g(0, -26, 1, petals(c))}`;
const HAT = {
  crown: `<path d="M-26 0L-30 -30L-14 -14L0 -36L14 -14L30 -30L26 0Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cy="-10" r="5" fill="#e8435a"/>`,
  party: `<path d="M-20 0L0 -52L20 0Z" fill="#ff6b9d"/><path d="M-14 -16L10 -24M-18 -4L16 -12" stroke="#fff" stroke-width="5"/><circle cy="-52" r="8" fill="#ffd23f"/>`,
  straw: `<ellipse rx="46" ry="11" fill="#e9c46a"/><path d="M-24 -2Q-24 -32 0 -32T24 -2Z" fill="#f2d58a"/><path d="M-24 -4Q0 4 24 -4V-12Q0 -4 -24 -12Z" fill="#e8435a"/>`,
  beanie: `<path d="M-32 0Q-32 -36 0 -36T32 0Z" fill="#35b36b"/><rect x="-34" y="-8" width="68" height="13" rx="6" fill="#fff"/><circle cy="-38" r="10" fill="#fff"/>`,
  wreath: [-28, -14, 0, 14, 28]
    .map((x, i) =>
      g(x, -2 - (28 - Math.abs(x)) * 0.25, 0.8, petals(['#ff8fb1', '#ffd23f', '#c99cff', '#fff', '#ff914d'][i])),
    )
    .join(''),
};
Object.assign(HAT, {
  cap: `<path d="M-36 8Q-34 -26 0 -26T36 8Z" fill="#e8435a"/><path d="M0 -26V8" stroke="#c22f48" stroke-width="3"/><path d="M6 4Q56 -6 66 10Q42 17 6 14Z" fill="#c22f48"/><circle cy="-26" r="5" fill="#fff"/>`,
  wool: `<path d="M-37 12Q-36 -30 0 -30T37 12Z" fill="#3f8efc"/><path d="M-20 -20V8M0 -28V8M20 -20V8" stroke="#2f74d8" stroke-width="4"/><rect x="-40" y="4" width="80" height="14" rx="7" fill="#fff"/><circle cy="-32" r="11" fill="#fff"/>`,
  helmet: `<path d="M-41 14Q-42 -32 0 -32T41 14Z" fill="#7ed957"/><path d="M-24 6Q-24 -20 -12 -24M0 6V-26M24 6Q24 -20 12 -24" stroke="#24405a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-43 14H43" stroke="#35b36b" stroke-width="8" stroke-linecap="round"/>`,
});
export const HATS = Object.keys(HAT);
/** Weitere Kleidung, gezeichnet um die Stelle, an der sie sitzt. */
const lens = (c, o) =>
  `<path d="M-4 0H4M-30 -2L-42 -6M30 -2L42 -6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><g fill="${c}" fill-opacity="${o}" stroke="${INK}" stroke-width="4">`;
const shoe = (d) => `${d}<g transform="translate(26,0)">${d}</g>`;
const ACC = {
  shades: [
    0,
    -97,
    `${lens('#24305e', 0.82)}<path d="M-31 -10H-4V2Q-6 13 -17 13T-31 2ZM31 -10H4V2Q6 13 17 13T31 2Z"/></g><path d="M-26 -5L-19 -5M9 -5L16 -5" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  ],
  glasses: [
    0,
    -97,
    `${lens('#ffffff', 0.25)}<circle cx="-17" r="14" stroke="#e8435a"/><circle cx="17" r="14" stroke="#e8435a"/></g>`,
  ],
  goggles: [
    0,
    -97,
    `<path d="M-43 -3H-38M38 -3H43" stroke="${INK}" stroke-width="8"/><path d="M-33 -15H33Q38 -15 38 -8V4Q38 15 26 15H12Q6 15 0 8Q-6 15 -12 15H-26Q-38 15 -38 4V-8Q-38 -15 -33 -15Z" fill="#bfefff" fill-opacity=".45" stroke="#ff914d" stroke-width="6" stroke-linejoin="round"/><path d="M-28 -6L-20 -6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  ],
  pearls: [
    0,
    -46,
    ['#ffd23f', '#ff6b9d', '#5cc8e8', '#7ed957', '#ffd23f', '#c99cff', '#5cc8e8', '#ff6b9d', '#ffd23f']
      .map(
        (c, i) =>
          `<circle cx="${(i - 4) * 7.4}" cy="${-8 + 16 * (1 - ((i - 4) / 4) ** 2)}" r="5.600" fill="${c}" stroke="${INK}" stroke-width="1.500"/>`,
      )
      .join(''),
  ],
  medal: [
    0,
    -46,
    `<path d="M-27 -13L0 10L27 -13" stroke="#3f8efc" stroke-width="8" fill="none" stroke-linejoin="round"/><circle cy="16" r="14" fill="#ffd23f" stroke="#e0a100" stroke-width="3"/><path d="M0 7L2.800 13L9 13.500L4 17.500L5.500 24L0 20.500L-5.500 24L-4 17.500L-9 13.500L-2.800 13Z" fill="#fff"/>`,
  ],
  bow: [
    0,
    -51,
    `<path d="M0 0L-26 -14Q-32 0 -26 14ZM0 0L26 -14Q32 0 26 14Z" fill="#b06be0" stroke="#8a46bd" stroke-width="3" stroke-linejoin="round"/><circle cx="-17" r="3" fill="#fff"/><circle cx="17" r="3" fill="#fff"/><rect x="-6" y="-7" width="12" height="14" rx="5" fill="#8a46bd"/>`,
  ],
  sneakers: [
    -13,
    0,
    shoe(
      `<path d="M-9 -11H4Q8 -4 15 -3V3H-10Z" fill="#e8435a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-11 3H16" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M0 -8L5 -5" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`,
    ),
  ],
  boots: [
    -13,
    0,
    shoe(
      `<path d="M-9 -20H7V-6Q15 -5 15 4H-10Z" fill="#ffc21a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-9 -15H7" stroke="#fff" stroke-width="3.500"/>`,
    ),
  ],
  skates: [
    -13,
    0,
    shoe(
      `<path d="M-9 -20H6V-10Q14 -9 14 -2H-10Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-10 -2H15" stroke="#3f8efc" stroke-width="4" stroke-linecap="round"/><circle cx="-6" cy="4" r="4" fill="#ff6b9d" stroke="${INK}" stroke-width="1.500"/><circle cx="10" cy="4" r="4" fill="#ff6b9d" stroke="${INK}" stroke-width="1.500"/><path d="M-2 -15H6M0 -10H7" stroke="#ff6b9d" stroke-width="2.500"/>`,
    ),
  ],
};
const put = (k) => (ACC[k] ? g(ACC[k][0], ACC[k][1], 1, ACC[k][2]) : '');

const fox = (m, { scarf, hat, eyes: seh, feet, neck }) => `${shade(38, 8)}
<path d="M-18 -18 C-75 -10 -88 -62 -62 -84 C-60 -58 -40 -48 -16 -42Z" fill="#f07f2e"/><path d="M-62 -84 C-82 -68 -80 -46 -68 -34 C-62 -46 -58 -58 -62 -84Z" fill="#fff6e6"/>
<rect x="-19" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/><rect x="7" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/>
<ellipse cy="-36" rx="27" ry="30" fill="#f58a35"/><ellipse cx="4" cy="-31" rx="16" ry="21" fill="#fff6e6"/>
<path d="M-32 -118 L-34 -148 L-10 -130Z M32 -118 L34 -148 L10 -130Z" fill="#f07f2e" stroke="#f07f2e" stroke-width="8" stroke-linejoin="round"/><path d="M-27 -124 L-29 -138 L-17 -130Z M27 -124 L29 -138 L17 -130Z" fill="#6b3a22"/>
<ellipse cy="-94" rx="43" ry="37" fill="#f58a35"/><path d="M-41 -86 C-28 -92 -10 -84 0 -74 C10 -84 28 -92 41 -86 C36 -62 18 -56 0 -56 C-18 -56 -36 -62 -41 -86Z" fill="#fff6e6"/>
${eyes(17, -97, 6.5)}<ellipse cy="-79" rx="6" ry="4.5" fill="${DARK}"/>${mouth(m, -71)}
${neck?.startsWith('scarf') ? `<path d="M-29 -60 Q0 -46 29 -60 L27 -49 Q0 -36 -27 -49Z" fill="${SCARF[scarf]}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="${SCARF[scarf]}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="#000" opacity=".15"/>` : put(neck)}${put(feet)}${put(seh)}${hat ? g(0, -126, 1, HAT[hat]) : ''}`;

// Fundstücke zum Schmücken
const DECO = {
  lantern: `${shade(18)}<path d="M0 0V-60" stroke="${INK}" stroke-width="6"/><circle cy="-74" r="34" fill="#ffe66b" opacity=".35"/><rect x="-14" y="-92" width="28" height="34" rx="8" fill="#ffd23f" stroke="${INK}" stroke-width="4"/>`,
  mushroom: `${shade(26)}<path d="M-12 0Q-8 -30 -10 -36H10Q8 -30 12 0Z" fill="#fff1d6"/><path d="M-38 -32Q-34 -72 0 -72T38 -32Z" fill="#e8435a"/><circle cx="-16" cy="-48" r="7" fill="#fff"/><circle cx="8" cy="-58" r="8" fill="#fff"/><circle cx="22" cy="-42" r="5" fill="#fff"/>`,
  sunflower: `${shade(16)}<path d="M0 0V-70" stroke="#2f8a4e" stroke-width="7"/><path d="M0 -26Q22 -44 28 -24Q12 -16 0 -26" fill="#3fa564"/>${g(0, -84, 1.9, petals('#ffc21a', 10, 8) + '<circle r="8" fill="#7a4e33"/>')}`,
  tent: `${shade(62)}<path d="M-64 0L0 -86L64 0Z" fill="#ff914d"/><path d="M-22 0L0 -86L22 0Z" fill="#fff1d6"/><path d="M-10 0L0 -50L10 0Z" fill="${INK}"/><path d="M0 -86V-104L18 -97L0 -90" fill="#e8435a" stroke="${INK}" stroke-width="3"/>`,
  windmill: `${shade(34)}<path d="M-24 0L-14 -78H14L24 0Z" fill="#fff1d6"/><path d="M-18 -76L0 -98L18 -76Z" fill="#3f8efc"/>${[0, 90, 180, 270].map((a) => `<path d="M-3 0L-11 -48H11L3 0Z" fill="#e8435a" stroke="#fff" stroke-width="3" transform="translate(0,-74) rotate(${a + 20})"/>`).join('')}<circle cy="-74" r="6" fill="${INK}"/><rect x="-8" y="-22" width="16" height="22" rx="7" fill="#8a5a3b"/>`,
  fountain: `${shade(56)}<ellipse cy="-10" rx="54" ry="20" fill="#93a7b8"/><ellipse cy="-15" rx="44" ry="14" fill="#5cc8e8"/><rect x="-7" y="-52" width="14" height="38" fill="#93a7b8"/><ellipse cy="-54" rx="24" ry="8" fill="#b9c8d4"/><path d="M0 -58Q-6 -96 -28 -56M0 -58Q6 -96 28 -56M0 -58V-86" stroke="#bfeaf5" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  snowman: `${shade(32)}<circle cy="-24" r="28" fill="#fff"/><circle cy="-66" r="21" fill="#fff"/><circle cy="-24" r="28" fill="none" stroke="#cfe3ee" stroke-width="3"/>${eyes(8, -70, 3.5)}<path d="M0 -64L20 -60L0 -58Z" fill="#ff914d"/><path d="M-18 -50Q0 -42 18 -50" stroke="#e8435a" stroke-width="8" stroke-linecap="round" fill="none"/>`,
  bench: `${shade(50)}<path d="M-38 0V-24M38 0V-24" stroke="${INK}" stroke-width="7"/><rect x="-48" y="-32" width="96" height="11" rx="5" fill="#a5673f"/><rect x="-48" y="-62" width="96" height="10" rx="5" fill="#a5673f"/><rect x="-48" y="-48" width="96" height="10" rx="5" fill="#b9784c"/>`,
  campfire: `${shade(34)}<path d="M-30 -2L30 -14M30 -2L-30 -14" stroke="#7a4e33" stroke-width="11" stroke-linecap="round"/><path d="M-20 -14Q-24 -44 -4 -66Q-2 -46 10 -54Q24 -34 18 -14Z" fill="#ff914d"/><path d="M-10 -14Q-10 -32 2 -42Q12 -28 9 -14Z" fill="#ffe66b"/>`,
  pumpkin: `${shade(38)}<ellipse cx="-16" cy="-26" rx="22" ry="26" fill="#f08a24"/><ellipse cx="16" cy="-26" rx="22" ry="26" fill="#f08a24"/><ellipse cy="-26" rx="19" ry="27" fill="#ffa040"/><path d="M0 -52Q2 -66 12 -66" stroke="#2f8a4e" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  flag: `${shade(14)}<path d="M0 0V-104" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M3 -102Q22 -112 38 -102T70 -102V-66Q54 -58 38 -66T3 -66Z" fill="#3f8efc"/>${g(36, -84, 1, petals('#fff', 7, 5))}`,
  pond: `<ellipse cy="-6" rx="70" ry="28" fill="#d9c38a"/><ellipse cy="-8" rx="60" ry="22" fill="#4fc3de"/><ellipse cx="-20" cy="-10" rx="16" ry="7" fill="#3fa564"/><ellipse cx="24" cy="-2" rx="13" ry="6" fill="#3fa564"/>${g(-20, -14, 0.7, petals('#ff8fb1'))}`,
  hive: `${shade(26)}<path d="M-26 0Q-36 -30 -18 -54Q0 -76 18 -54Q36 -30 26 0Z" fill="#f2b632"/><path d="M-30 -18H30M-28 -36H28M-16 -54H16" stroke="#c98a1c" stroke-width="5"/><ellipse cy="-9" rx="9" ry="9" fill="#5a3a1c"/>`,
  rainbow: `${['#ff6b5e', '#ff914d', '#ffd23f', '#7ed957', '#3f8efc', '#b06be0'].map((c, i) => `<path d="M${-70 + i * 9} 0A${70 - i * 9} ${70 - i * 9} 0 0 1 ${70 - i * 9} 0" fill="none" stroke="${c}" stroke-width="9.5"/>`).join('')}<g fill="#fff"><circle cx="-46" cy="-6" r="17"/><circle cx="-66" cy="-4" r="13"/><circle cx="46" cy="-6" r="17"/><circle cx="66" cy="-4" r="13"/></g>`,
  slide: `${shade(56)}<path d="M-36 0V-72M-14 0V-72M-36 -18H-14M-36 -36H-14M-36 -54H-14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-26 -74Q0 -70 14 -38T58 -6" stroke="#e8435a" stroke-width="16" fill="none" stroke-linecap="round"/>`,
  ball: `${shade(28)}<circle cy="-30" r="30" fill="#fff"/><path d="M0 -60A30 30 0 0 1 26 -15L0 -30Z" fill="#e8435a"/><path d="M26 -15A30 30 0 0 1 -26 -15L0 -30Z" fill="#3f8efc"/><path d="M-26 -15A30 30 0 0 1 0 -60V-30Z" fill="#ffd23f"/><circle cy="-30" r="7" fill="#fff"/><circle cy="-30" r="30" fill="none" stroke="${INK}" stroke-width="4"/>`,
  trampoline: `${shade(62)}<path d="M-50 0L-44 -30M50 0L44 -30M-18 4V-24M18 4V-24" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><ellipse cy="-34" rx="64" ry="20" fill="#3f8efc"/><ellipse cy="-36" rx="50" ry="13" fill="#24405a"/><path d="M-26 -40Q0 -46 26 -40" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>`,
  train: `${shade(62)}<rect x="-54" y="-40" width="74" height="28" rx="8" fill="#e8435a"/><rect x="8" y="-74" width="44" height="62" rx="8" fill="#3f8efc"/><rect x="18" y="-64" width="24" height="22" rx="5" fill="#fff4dc"/><rect x="2" y="-82" width="56" height="12" rx="6" fill="#ffd23f"/><path d="M-42 -40V-60H-24V-40Z" fill="${INK}"/><circle cx="-24" cy="-76" r="9" fill="#fff"/><circle cx="-10" cy="-88" r="12" fill="#fff"/>${[-38, -8, 32].map((x) => `<circle cx="${x}" cy="-9" r="12" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>`).join('')}`,
  cake: `${shade(46)}<rect x="-44" y="-34" width="88" height="34" rx="9" fill="#ffb8cd"/><rect x="-30" y="-62" width="60" height="32" rx="9" fill="#fff1d6"/><path d="M-44 -26Q-33 -12 -22 -26T0 -26T22 -26T44 -26V-34H-44Z" fill="#fff"/><path d="M-30 -54Q-20 -42 -10 -54T10 -54T30 -54V-62H-30Z" fill="#ff6b9d"/>${[-16, 0, 16].map((x) => `<path d="M${x} -62V-78" stroke="#3f8efc" stroke-width="6"/><ellipse cx="${x}" cy="-85" rx="4" ry="7" fill="#ffc21a"/>`).join('')}`,
  swing: `${shade(58)}<path d="M-54 0L-38 -96L-22 0M54 0L38 -96L22 0M-42 -96H42" stroke="#a5673f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-16 -94L-14 -30M16 -94L14 -30" stroke="${INK}" stroke-width="3.5"/><rect x="-22" y="-32" width="44" height="9" rx="4" fill="#e8435a"/>`,
  well: `${shade(46)}<path d="M-32 -30V-80M32 -30V-80" stroke="#8a5a3b" stroke-width="8"/><path d="M-50 -74L0 -110L50 -74Z" fill="#e8435a" stroke="#e8435a" stroke-width="6" stroke-linejoin="round"/><path d="M0 -76V-46" stroke="${INK}" stroke-width="3"/><path d="M-10 -48H10L7 -32H-7Z" fill="#ffd23f"/><path d="M-42 -34H42V-6Q0 10 -42 -6Z" fill="#93a7b8"/><ellipse cy="-34" rx="42" ry="11" fill="#5cc8e8" stroke="#b9c8d4" stroke-width="6"/><path d="M-20 -16H-4M8 -8H24M12 -20H26" stroke="#7b90a2" stroke-width="4" stroke-linecap="round"/>`,
  kite: `${shade(16)}<path d="M0 0Q-26 -20 -6 -40T8 -66" stroke="${INK}" stroke-width="3" fill="none"/><g transform="translate(10,-104) rotate(16)"><path d="M0 -44L30 0L0 42L-30 0Z" fill="#ffd23f"/><path d="M0 -44L30 0H0Z" fill="#e8435a"/><path d="M0 42L-30 0H0Z" fill="#3f8efc"/><path d="M0 -44L30 0L0 42L-30 0Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g><path d="M-14 -22L-28 -28L-24 -14ZM-14 -22L-2 -30L-2 -16Z" fill="#ff6b9d"/>`,
  pearl: `${shade(58)}<path d="M-58 -44Q-60 -112 0 -116Q60 -112 58 -44Z" fill="#ff9ec4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M0 -46V-112M-26 -46L-38 -100M26 -46L38 -100" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><circle cy="-44" r="21" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="-7" cy="-51" r="6" fill="#d9ecff"/><path d="M-60 -40Q0 -14 60 -40Q54 0 0 0Q-54 0 -60 -40Z" fill="#ff7fa8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  satellite: `${shade(40)}<path d="M0 -44V0M-18 0H18" stroke="#8a93c4" stroke-width="7" stroke-linecap="round"/><g transform="translate(0,-66) rotate(-14)"><rect x="-66" y="-14" width="40" height="28" rx="4" fill="#3f8efc" stroke="${INK}" stroke-width="4"/><rect x="26" y="-14" width="40" height="28" rx="4" fill="#3f8efc" stroke="${INK}" stroke-width="4"/><path d="M-46 -14V14M46 -14V14" stroke="#fff" stroke-width="3" opacity=".6"/><rect x="-22" y="-24" width="44" height="48" rx="12" fill="#ffd23f" stroke="${INK}" stroke-width="4"/><circle r="9" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M0 -24V-42" stroke="${INK}" stroke-width="4"/><circle cy="-45" r="6" fill="#ff6b5e"/></g>`,
  rocket: `${shade(36)}<path d="M-20 -34L-40 -4L-16 -14ZM20 -34L40 -4L16 -14Z" fill="#e8435a"/><path d="M-20 -14Q-32 -76 0 -124Q32 -76 20 -14Z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-15 -92Q-9 -110 0 -124Q9 -110 15 -92Z" fill="#e8435a"/><circle cy="-66" r="12" fill="#7fd0ee" stroke="${INK}" stroke-width="5"/><path d="M-13 -14H13L0 8Z" fill="#ffc21a"/>`,
  mailbox: `${shade(20)}<path d="M0 0V-48" stroke="#8a5a3b" stroke-width="11"/><path d="M-36 -46V-70A19 19 0 0 1 -17 -89H20A18 18 0 0 1 38 -71V-46Z" fill="#3f8efc"/><path d="M-36 -46V-70A17 19 0 0 1 -2 -70V-46Z" fill="#2f74d8"/><rect x="-28" y="-72" width="18" height="6" rx="3" fill="${INK}"/><path d="M24 -70V-104H42V-92H24" fill="#e8435a" stroke="#e8435a" stroke-width="4" stroke-linejoin="round"/>`,
  teddy: `${shade(36)}<ellipse cx="-22" cy="-7" rx="15" ry="11" fill="#a9744f"/><ellipse cx="22" cy="-7" rx="15" ry="11" fill="#a9744f"/><ellipse cy="-28" rx="27" ry="28" fill="#c08a5a"/><ellipse cy="-24" rx="15" ry="17" fill="#f0d2ab"/><ellipse cx="-28" cy="-36" rx="10" ry="16" fill="#a9744f" transform="rotate(28 -28 -36)"/><ellipse cx="28" cy="-36" rx="10" ry="16" fill="#a9744f" transform="rotate(-28 28 -36)"/><circle cx="-19" cy="-88" r="11" fill="#a9744f"/><circle cx="19" cy="-88" r="11" fill="#a9744f"/><circle cy="-70" r="25" fill="#c08a5a"/><ellipse cy="-62" rx="12" ry="9" fill="#f0d2ab"/><circle cx="-9" cy="-75" r="3.500" fill="${DARK}"/><circle cx="9" cy="-75" r="3.500" fill="${DARK}"/><ellipse cy="-66" rx="4" ry="3" fill="${DARK}"/><path d="M0 -46L-15 -54V-38ZM0 -46L15 -54V-38Z" fill="#e8435a"/>`,
  telescope: `${shade(36)}<path d="M0 -54L-28 0M0 -54L28 0M0 -54V-2" stroke="#8a5a3b" stroke-width="7" stroke-linecap="round"/><g transform="translate(0,-64) rotate(-28)"><rect x="-44" y="-9" width="34" height="18" rx="4" fill="#ffd23f"/><rect x="-14" y="-13" width="38" height="26" rx="4" fill="#6a6ab0"/><rect x="20" y="-17" width="34" height="34" rx="6" fill="#3f8efc"/><rect x="48" y="-19" width="9" height="38" rx="4" fill="${INK}"/></g>`,
  lighthouse: `${shade(38)}<path d="M-26 0L-16 -96H16L26 0Z" fill="#fff"/><path d="M-26 0L-23.500 -24H23.500L26 0ZM-21 -48L-18.500 -72H18.500L21 -48Z" fill="#e8435a"/><rect x="-22" y="-102" width="44" height="8" rx="4" fill="${INK}"/><rect x="-12" y="-122" width="24" height="21" fill="#ffe66b"/><path d="M-18 -120L0 -138L18 -120Z" fill="#e8435a"/><path d="M14 -116L62 -128V-98L14 -108ZM-14 -116L-62 -128V-98L-14 -108Z" fill="#ffe66b" opacity=".5"/><path d="M-7 0V-14A7 7 0 0 1 7 -14V0Z" fill="${INK}"/>`,
  carousel: `${shade(64)}<ellipse cy="-8" rx="62" ry="16" fill="#b06be0"/><ellipse cy="-12" rx="62" ry="15" fill="#d9b8f2"/><rect x="-6" y="-84" width="12" height="72" fill="#ffd23f"/><path d="M-40 -82V-14M40 -82V-12M-18 -80V-4M20 -80V-4" stroke="#fff" stroke-width="4"/><circle cx="-40" cy="-36" r="12" fill="#ff914d"/><circle cx="40" cy="-42" r="12" fill="#3f8efc"/><circle cx="-18" cy="-28" r="13" fill="#7ed957"/><circle cx="20" cy="-24" r="13" fill="#ff8fb1"/>${g(0, 0, 1, '<path d="M-66 -78L0 -124L66 -78Z" fill="#e8435a"/><path d="M-34 -78L0 -124L-4 -78ZM34 -78L0 -124L4 -78Z" fill="#fff4dc"/><path d="M-66 -78Q-55 -64 -44 -78T-22 -78T0 -78T22 -78T44 -78T66 -78Z" fill="#ffd23f"/>')}<circle cy="-126" r="7" fill="#ffd23f"/>`,
  umbrella: `${shade(44)}<path d="M0 0V-100" stroke="#fff1d6" stroke-width="7"/><path d="M-62 -66Q-54 -122 0 -122T62 -66Q46 -78 31 -66Q16 -78 0 -66Q-16 -78 -31 -66Q-46 -78 -62 -66Z" fill="#ff914d"/><path d="M-31 -66Q-26 -112 0 -122Q26 -112 31 -66Q16 -78 0 -66Q-16 -78 -31 -66Z" fill="#fff4dc"/><circle cy="-124" r="5" fill="${INK}"/>`,
  sandcastle: `${shade(56)}<path d="M-54 0V-46H-46V-38H-38V-46H-30V-38H-22V-46H-18V-72H-10V-64H-4V-72H4V-64H10V-72H18V-46H22V-38H30V-46H38V-38H46V-46H54V0Z" fill="#edc777"/><path d="M-54 0V-14H54V0Z" fill="#dcae58"/><path d="M-11 0V-18A11 11 0 0 1 11 -18V0Z" fill="#8a5a3b"/><path d="M0 -72V-104" stroke="${INK}" stroke-width="4"/><path d="M2 -104L26 -95L2 -86Z" fill="#e8435a"/><circle cx="-36" cy="-24" r="5" fill="#fff"/><circle cx="36" cy="-24" r="5" fill="#ff8fb1"/>`,
  birdhouse: `${shade(18)}<path d="M0 0V-56" stroke="#8a5a3b" stroke-width="10"/><path d="M-28 -52V-92L0 -114L28 -92V-52Z" fill="#7ed957"/><path d="M-38 -86L0 -118L38 -86" stroke="#e8435a" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-80" r="10" fill="${INK}"/><path d="M0 -62H16" stroke="#8a5a3b" stroke-width="6" stroke-linecap="round"/>`,
  sled: `${shade(60)}<path d="M-54 -2H44Q64 -4 60 -28" stroke="#3f8efc" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-36 -4V-24M4 -4V-24M36 -4V-24" stroke="#8a5a3b" stroke-width="6"/><rect x="-54" y="-36" width="106" height="12" rx="6" fill="#e8435a"/><path d="M-44 -30H40" stroke="#ffb0a8" stroke-width="3" stroke-linecap="round"/><path d="M52 -30Q70 -40 62 -62" stroke="${INK}" stroke-width="3" fill="none"/>`,
  hammock: `${shade(60)}<path d="M-62 0V-88M62 0V-88" stroke="#8a5a3b" stroke-width="10" stroke-linecap="round"/><path d="M-62 -76L-44 -58M62 -76L44 -58" stroke="${INK}" stroke-width="4"/><path d="M-46 -60Q0 -34 46 -60Q38 -12 0 -12T-46 -60Z" fill="#ff914d"/><path d="M-32 -53L-26 -21M-11 -48L-9 -13M11 -48L9 -13M32 -53L26 -21" stroke="#ffe27a" stroke-width="7"/>`,
  lamp: `${shade(56)}<path d="M-24 -4Q0 -16 24 -4L30 0H-30Z" fill="#e0a92a"/><path d="M-8 -12H8V-24H-8Z" fill="#e0a92a"/><path d="M-34 -48Q-62 -62 -60 -40Q-58 -24 -30 -30" stroke="#e0a92a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-38 -48Q-34 -20 2 -20Q34 -22 44 -46Q52 -60 72 -62L66 -72Q42 -72 30 -56Q0 -68 -38 -48Z" fill="#ffc93a"/><path d="M-26 -44Q-18 -30 0 -28" stroke="#fff1b8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-20 -56Q0 -78 20 -56Z" fill="#e0a92a"/><circle cy="-72" r="7" fill="#e8435a"/><path d="M70 -76Q86 -90 72 -102Q58 -114 72 -128" stroke="#c99cff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M44 -112V-98M37 -105H51" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  treehouse: `${shade(46)}<path d="M-12 2Q-6 -40 -12 -76H12Q8 -40 14 2Z" fill="#8a5a3b"/><ellipse cx="-34" cy="-112" rx="32" ry="26" fill="#2f9158"/><ellipse cx="34" cy="-112" rx="32" ry="26" fill="#2f9158"/><ellipse cy="-128" rx="38" ry="26" fill="#3fae69"/><rect x="-32" y="-106" width="64" height="40" rx="5" fill="#d99a5b"/><path d="M-42 -102L0 -136L42 -102Z" fill="#e8435a"/><path d="M-9 -66V-84A9 9 0 0 1 9 -84V-66Z" fill="#6b4226"/><path d="M-46 -64H46" stroke="#6b4226" stroke-width="7" stroke-linecap="round"/><path d="M20 -62V0M34 -62V0M20 -46H34M20 -30H34M20 -14H34" stroke="#b9784c" stroke-width="4" stroke-linecap="round"/>`,
  igloo: `${shade(58)}<path d="M-54 0C-54 -84 54 -84 54 0Z" fill="#fff" stroke="#a9cfe6" stroke-width="4"/><path d="M-48 -26H48M-34 -48H34M-24 -26V0M-34 -26V-46M0 -48V-62M-12 -26V-48M14 -26V-48M36 -26V-44" stroke="#a9cfe6" stroke-width="3.5" fill="none"/><path d="M4 0V-14C4 -42 46 -42 46 -14V0Z" fill="#e3f1fa" stroke="#a9cfe6" stroke-width="4"/><path d="M13 0V-12C13 -30 37 -30 37 -12V0Z" fill="#24405a"/>`,
  balloon: `${shade(26)}<path d="M0 -158 C54 -158 58 -98 22 -70 H-22 C-58 -98 -54 -158 0 -158Z" fill="#ff6b5e"/><path d="M0 -158 C22 -150 24 -98 9 -70 H-9 C-24 -98 -22 -150 0 -158Z" fill="#ffd23f"/><path d="M-19 -70L-14 -38M19 -70L14 -38" stroke="${INK}" stroke-width="3"/><rect x="-19" y="-40" width="38" height="28" rx="7" fill="#a5673f" stroke="${INK}" stroke-width="4"/>`,
};

const btn = (c, d) => `<circle cy="3" r="45" fill="#0b3550" opacity=".22"/><circle r="45" fill="${c}"/>${d}`;
const line = `fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"`;
const chestLow = `<rect x="-46" y="-50" width="92" height="50" rx="10" fill="#a5673f" stroke="${INK}" stroke-width="4"/>`;
const pane = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7fd0ee" stroke="#fff" stroke-width="4"/>`;
const roof = (x, y, w, h, c = '#ff6b5e') =>
  `<path d="M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`;
const wallBox = (x, w, h, c = '#fff1d6') => `<path d="M${x} 0V${-h}H${x + w}V0Z" fill="${c}"/>`;
const gate = `<rect x="-15" y="-40" width="30" height="40" rx="13" fill="#a5673f"/><circle cx="7" cy="-18" r="3" fill="#ffd23f"/>`;
const flowerBox = (x, y) =>
  `<rect x="${x - 15}" y="${y}" width="30" height="8" rx="3" fill="#a5673f"/>${[-9, 0, 9].map((d, i) => g(x + d, y - 3, 0.45, petals(['#ff8fb1', '#ffd23f', '#c99cff'][i]))).join('')}`;
const fence = (a, b) => {
  let o = `<path d="M${a} -13H${b}" stroke="#fff" stroke-width="5"/>`;
  for (let x = a; x <= b; x += 13) o += `<path d="M${x} 0V-22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
  return o;
};
const lamps = (a, y, b, z) =>
  [0, 1, 2, 3, 4, 5, 6]
    .map(
      (i) =>
        `<circle cx="${a + ((b - a) * i) / 6}" cy="${y + ((z - y) * i) / 6 + Math.sin((i / 6) * Math.PI) * 9}" r="4" fill="${['#ffd23f', '#ff8fb1', '#6fc8f2', '#7ed957'][i % 4]}"/>`,
    )
    .join('');
const pennant = (x, y, c = '#ffd23f') =>
  `<path d="M${x} ${y}V${y - 30}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M${x + 2} ${y - 30}L${x + 26} ${y - 21}L${x + 2} ${y - 12}Z" fill="${c}"/>`;
const GOLD = '#ffc933';
/** Goldenes Dach: Ziegelreihen, eine helle und eine dunkle Seite und zwei Glanzlichter. */
const goldRoof = (x, y, w, h) => {
  const at = (q) => w * (1 - q);
  let o = `${roof(x, y, w, h, GOLD)}<path d="M${x} ${y - h}L${x + w} ${y}H${x + w * 0.2}Z" fill="#eda516"/><path d="M${x} ${y - h}L${x - w} ${y}H${x - w * 0.45}Z" fill="#ffe682"/>`;
  for (const q of [0.2, 0.4, 0.6, 0.78]) {
    const n = Math.max(2, Math.round(at(q) / 9)),
      a = at(q),
      d = (a * 2) / n;
    o += `<path d="M${x - a} ${y - h * q}${`q${d / 2} ${7} ${d} 0`.repeat(n)}" fill="none" stroke="#c97f0c" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  return `${o}<path d="M${x - w - 4} ${y + 1}H${x + w + 4}" stroke="#fff0a8" stroke-width="6" stroke-linecap="round"/>${[
    [x - w * 0.42, y - h * 0.5, 1],
    [x + w * 0.3, y - h * 0.28, 0.7],
  ]
    .map(([a, b, z]) => g(a, b, z, '<path d="M0 -11Q1 -1 11 0Q1 1 0 11Q-1 1 -11 0Q-1 -1 0 -11Z" fill="#fff"/>'))
    .join('')}`;
};
const turret = (x, w, h, c) =>
  `${wallBox(x - w / 2, w, h, '#fff8e6')}<path d="M${x - w / 2} -${h * 0.5}h${w}" stroke="#ecd9b0" stroke-width="4"/>${(c === GOLD ? goldRoof : roof)(x, -h, w / 2 + 6, w * 1.15, c)}${pennant(x, -h - w * 1.15 - 2, c === '#ff6b5e' ? '#ffd23f' : '#ff6b5e')}`;
const castle = (gold) =>
  `${shade(196, 18)}${turret(-156, 58, 150, gold ? GOLD : '#b06be0')}${turret(156, 58, 150, gold ? GOLD : '#b06be0')}${pane(-156, -104, 12)}${pane(156, -104, 12)}${pane(-156, -42, 12)}${pane(156, -42, 12)}${wallBox(-130, 260, 92, '#fff1d6')}${[-126, -98, 78, 106].map((x) => `<rect x="${x}" y="-108" width="20" height="20" fill="#fff1d6"/>`).join('')}${turret(-74, 50, 176, gold ? GOLD : '#3f8efc')}${turret(74, 50, 176, gold ? GOLD : '#3f8efc')}${wallBox(-52, 104, 186, '#fff8e6')}${gold ? goldRoof(0, -184, 64, 78) : roof(0, -184, 64, 78)}${pennant(0, -264)}<path d="M-130 -90H130" stroke="#ecd9b0" stroke-width="7"/><circle cy="-142" r="25" fill="#7fd0ee" stroke="#ffd23f" stroke-width="6"/><path d="M-14 -152L-10 -134L0 -126L10 -134L14 -152L5 -146H-5Z" fill="#f58a35" stroke="#f58a35" stroke-width="3" stroke-linejoin="round"/><path d="M-26 0V-46A26 26 0 0 1 26 -46V0Z" fill="#ffd23f"/><path d="M-19 0V-44A19 19 0 0 1 19 -44V0Z" fill="#a5673f"/><path d="M0 0V-62" stroke="#7a4e33" stroke-width="3"/>${pane(74, -124, 11)}${pane(-74, -124, 11)}${pane(74, -46, 13)}${pane(-74, -46, 13)}${flowerBox(74, -28)}${flowerBox(-74, -28)}${lamps(-128, -80, -30, -80)}${lamps(30, -80, 128, -80)}`;
// Das Haus wächst mit den Sternbildern. Die Tür bleibt immer an derselben Stelle.
const HOUSE = [
  null,
  [
    250,
    170,
    125,
    156,
    `${shade(96, 14)}${fence(-112, -64)}${fence(64, 112)}${wallBox(-56, 112, 62)}${roof(0, -58, 72, 66)}<rect x="30" y="-120" width="16" height="34" fill="#c98a55"/>${gate}${pane(36, -38)}${pane(-36, -38)}${flowerBox(36, -24)}${flowerBox(-36, -24)}${lamps(-70, -52, 70, -52)}`,
  ],
  [
    310,
    210,
    125,
    190,
    `${shade(132, 15)}${fence(-112, -64)}${wallBox(50, 92, 96, '#ffe3c2')}${roof(96, -94, 58, 46, '#3f8efc')}${pane(96, -72, 12)}<rect x="66" y="-46" width="60" height="7" rx="3" fill="#a5673f"/>${[70, 82, 94, 106, 118].map((x) => `<path d="M${x} -46V-60" stroke="#a5673f" stroke-width="4"/>`).join('')}<path d="M66 -60H126" stroke="#a5673f" stroke-width="5" stroke-linecap="round"/>${pane(96, -20, 10)}${wallBox(-62, 118, 70)}${roof(-3, -66, 76, 74)}<rect x="28" y="-138" width="17" height="38" fill="#c98a55"/>${gate}${pane(36, -42, 12)}${pane(-38, -42, 12)}${flowerBox(36, -27)}${flowerBox(-38, -27)}${lamps(-76, -59, 70, -59)}`,
  ],
  [
    330,
    290,
    155,
    268,
    `${shade(142, 16)}${wallBox(-140, 68, 150, '#fff8e6')}<path d="M-140 -78h68" stroke="#ecd9b0" stroke-width="5"/>${roof(-110, -150, 38, 58, '#b06be0')}${pennant(-110, -210)}${pane(-110, -118, 12)}${pane(-110, -48, 12)}${wallBox(54, 94, 88, '#ffe3c2')}${roof(102, -86, 60, 46, '#3f8efc')}${pane(102, -52, 14)}${flowerBox(102, -34)}${wallBox(-76, 142, 134)}<path d="M-76 -70H66" stroke="#ecd9b0" stroke-width="7"/>${roof(-5, -130, 90, 80)}<rect x="32" y="-206" width="18" height="42" fill="#c98a55"/>${gate}${pane(40, -40, 13)}${pane(-44, -40, 13)}${pane(-44, -100, 13)}${pane(-5, -100, 13)}${pane(36, -100, 13)}${flowerBox(40, -24)}${flowerBox(-44, -24)}${lamps(-88, -123, 78, -123)}`,
  ],
  [420, 350, 210, 326, castle(false)],
  // Höchste Stufe: dasselbe Schloss mit goldenen Dächern.
  [440, 350, 220, 326, castle(true)],
];
// Boote: Der Fußpunkt liegt auf der Wasserlinie, der Bug zeigt nach rechts.
const HULL = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
const SHIP = {
  ...FLEET,
  motor: [
    210,
    90,
    108,
    58,
    `<rect x="-92" y="-28" width="20" height="28" rx="5" fill="${INK}"/><path d="M-84 0V18" stroke="${INK}" stroke-width="6"/><path d="M-74 -14H80Q68 22 40 22H-60Z" fill="#fff" ${HULL}/><path d="M-69 2H69Q61 12 54 14H-64Z" fill="#e8435a"/><path d="M6 -14L20 -42H32L42 -14Z" fill="#7fd0ee" ${HULL}/>`,
  ],
  steam: [
    220,
    150,
    100,
    118,
    `<path d="M-86 -8H104L82 24H-68Z" fill="#3f8efc" ${HULL}/><path d="M-80 4H94" stroke="#fff" stroke-width="5"/><rect x="-64" y="-42" width="98" height="34" rx="6" fill="#fff" ${HULL}/>${[-46, -16, 14].map((x) => `<circle cx="${x}" cy="-26" r="8" fill="#7fd0ee" stroke="${INK}" stroke-width="3"/>`).join('')}<path d="M-30 -42V-88H-4V-42Z" fill="#e8435a" ${HULL}/><path d="M-30 -72H-4" stroke="#fff" stroke-width="8"/><rect x="-35" y="-94" width="36" height="11" rx="3" fill="${INK}"/>`,
  ],
  pirate: [
    230,
    180,
    108,
    144,
    `<path d="M-32 -10V-128M16 -10V-100" stroke="#7a4e33" stroke-width="7"/><path d="M-66 -112H2Q11 -78 2 -46H-66Q-54 -78 -66 -112Z" fill="#fff" ${HULL}/><path d="M-4 -90H44Q51 -66 44 -42H-4Q5 -66 -4 -90Z" fill="#ffd23f" ${HULL}/><path d="M-32 -132l28 9l-28 9Z" fill="#e8435a"/>${g(-28, -78, 1.05, '<path d="M0 22C-34 -2 -26 -26 -11 -24C-4 -24 0 -16 0 -12C0 -16 4 -24 11 -24C26 -26 34 -2 0 22Z" fill="#ff5b7f"/>')}<path d="M-100 -40L-74 -14H72L112 -30L78 26H-66Z" fill="#8a5a3b" ${HULL}/><path d="M-84 0H92" stroke="#ffd23f" stroke-width="6"/>${[-46, -8, 30].map((x) => `<circle cx="${x}" cy="12" r="6" fill="${INK}"/>`).join('')}`,
  ],
};
const S = {
  ...SHIP,
  spark: [
    40,
    40,
    20,
    20,
    `<path d="M0 -17L5 -6L17 -5L8 4L11 16L0 10L-11 16L-8 4L-17 -5L-5 -6Z" fill="#ffd23f" stroke="#ffb300" stroke-width="2" stroke-linejoin="round"/>`,
  ],
  snowpine: [
    100,
    130,
    50,
    120,
    `${shade(26, 7)}<rect x="-6" y="-18" width="12" height="20" fill="#7a4e33"/><path d="M0 -110 L26 -62 H-26Z M0 -84 L33 -36 H-33Z M0 -58 L40 -10 H-40Z" fill="#4f9a92" stroke="#4f9a92" stroke-width="6" stroke-linejoin="round"/><path d="M0 -112L17 -80Q8 -86 0 -79Q-8 -86 -17 -80Z M-20 -58Q-10 -64 0 -56Q10 -64 20 -58L26 -46Q12 -52 0 -44Q-12 -52 -26 -46Z M-24 -31Q-12 -38 0 -29Q12 -38 24 -31L32 -18Q14 -25 0 -16Q-14 -25 -32 -18Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`,
  ],
  cactus: [
    90,
    120,
    45,
    110,
    `${shade(20, 6)}<path d="M0 -6V-84M0 -34H-24V-58M0 -46H24V-72" fill="none" stroke="#2f8f5b" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 -14V-82M4 -20V-78M-24 -44V-56M24 -54V-70" stroke="#7fd09a" stroke-width="3" stroke-linecap="round"/><circle cy="-96" r="7" fill="#ff7fa8"/><circle cx="24" cy="-84" r="5" fill="#ffd23f"/>`,
  ],
  jungle: [
    150,
    170,
    75,
    160,
    `${shade(34, 8)}<path d="M-14 2Q-4 -50 -12 -96H12Q6 -50 18 2Q8 -6 2 0Q-6 -6 -14 2Z" fill="#7a5436"/><ellipse cx="-36" cy="-96" rx="34" ry="24" fill="#1f7d4c"/><ellipse cx="36" cy="-98" rx="34" ry="24" fill="#1f7d4c"/><ellipse cy="-122" rx="46" ry="32" fill="#2c9a5d"/><ellipse cx="-14" cy="-132" rx="18" ry="10" fill="#4bb878"/><path d="M-46 -84Q-50 -60 -44 -46M44 -84Q50 -64 42 -52" stroke="#3aa564" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  ],
  fl0: [40, 48, 20, 45, flower('#ff8fb1')],
  fl1: [40, 48, 20, 45, flower('#ffd23f')],
  fl2: [40, 48, 20, 45, flower('#c99cff')],
  fl3: [40, 48, 20, 45, flower('#ff914d')],
  fl4: [40, 48, 20, 45, flower('#ffffff')],
  house: [
    180,
    160,
    90,
    150,
    `${shade(74, 14)}<path d="M-56 0V-62H56V0Z" fill="#fff1d6"/><path d="M-72 -58L0 -124L72 -58Z" fill="#ff6b5e" stroke="#ff6b5e" stroke-width="10" stroke-linejoin="round"/><rect x="30" y="-120" width="16" height="34" fill="#c98a55"/><rect x="-15" y="-40" width="30" height="40" rx="13" fill="#a5673f"/><circle cx="7" cy="-18" r="3" fill="#ffd23f"/><circle cx="36" cy="-34" r="11" fill="#7fd0ee" stroke="#fff" stroke-width="4"/><circle cx="-36" cy="-34" r="11" fill="#7fd0ee" stroke="#fff" stroke-width="4"/>`,
  ],
  boat: [
    140,
    130,
    70,
    104,
    `<path d="M0 -4V-94" stroke="${INK}" stroke-width="6"/><path d="M8 -92Q62 -58 8 -18Z" fill="#fff"/><path d="M-8 -80Q-40 -50 -8 -22Z" fill="#ffd23f"/><path d="M-60 -8H60L40 22H-40Z" fill="#a5673f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  ],
  chest: [
    110,
    100,
    55,
    88,
    `${shade(52, 9)}${chestLow}<path d="M-46 -42 Q0 -92 46 -42Z" fill="#c98a55" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="-10" y="-52" width="20" height="22" rx="4" fill="#ffd23f" stroke="${INK}" stroke-width="3"/>`,
  ],
  chestOpen: [
    110,
    120,
    55,
    108,
    `${shade(52, 9)}<path d="M-46 -48 Q0 -106 46 -48L40 -62Q0 -112 -40 -62Z" fill="#c98a55" stroke="${INK}" stroke-width="4"/><path d="M-42 -50Q0 -96 42 -50Z" fill="#5a3a24"/><ellipse cy="-50" rx="34" ry="12" fill="#ffe66b"/>${chestLow}`,
  ],
  gift: [
    120,
    130,
    60,
    112,
    `${shade(48, 9)}<rect x="-42" y="-60" width="84" height="60" rx="8" fill="#3f8efc"/><rect x="-50" y="-78" width="100" height="24" rx="8" fill="#5aa0ff"/><rect x="-9" y="-78" width="18" height="78" fill="#ffd23f"/><path d="M0 -78Q-34 -112 -36 -86Q-34 -74 0 -78Q34 -112 36 -86Q34 -74 0 -78" fill="none" stroke="#ffd23f" stroke-width="9"/>`,
  ],
  heart: [
    60,
    56,
    30,
    30,
    `<path d="M0 22C-34 -2 -26 -26 -11 -24C-4 -24 0 -16 0 -12C0 -16 4 -24 11 -24C26 -26 34 -2 0 22Z" fill="#ff5b7f"/>`,
  ],
  bBack: [100, 104, 50, 50, btn('#fffaf0', `<path d="M8 -20L-14 0L8 20" ${line}/>`)],
  bStar: [
    100,
    104,
    50,
    50,
    btn(
      '#33457f',
      `<path d="M0 -36L11 -13L36 -10L18 8L23 33L0 21L-23 33L-18 8L-36 -10L-11 -13Z" fill="#ffd23f" stroke="#ffb300" stroke-width="3" stroke-linejoin="round"/>`,
    ),
  ],
  bDress: [
    100,
    104,
    50,
    50,
    btn(
      '#c99cff',
      `<path d="M-11 -20Q0 -12 11 -20L29 -9L21 6L14 2V24H-14V2L-21 6L-29 -9Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    ),
  ],
  bNext: [100, 104, 50, 50, btn('#fffaf0', `<path d="M-8 -20L14 0L-8 20" ${line}/>`)],
};
S.giftGold = [
  ...S.gift.slice(0, 4),
  S.gift[4].replaceAll('#ffd23f', '#fff7d0').replace('#3f8efc', '#f0b429').replace('#5aa0ff', '#ffd23f'),
];
// Wenn das Kind schon alles hat, gibt es statt eines Geschenks einen Stern.
S.star = [
  170,
  180,
  85,
  164,
  `<path d="M0 -128L17 -88L60 -84L27 -56L37 -14L0 -37L-37 -14L-27 -56L-60 -84L-17 -88Z" fill="#ffd23f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${eyes(12, -68, 5)}<path d="M-9 -52Q0 -43 9 -52" stroke="${DARK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
];
HOUSE.forEach((c, i) => {
  S['house' + i] = c || S.house;
});
for (const [k, c] of Object.entries({ ...DECO, ...RARE_ART })) S[k] = [170, 180, 85, 164, c];
for (const [k, c] of Object.entries(HAT)) S[k] = k === 'cap' ? [126, 90, 45, 56, c] : [110, 90, 55, 66, c];
for (const [k, [, , c]] of Object.entries(ACC))
  S[k] =
    k === 'pearls' || k === 'medal' || k === 'bow'
      ? [110, 90, 55, 41, c]
      : /s$/.test(k) && ACC[k][1]
        ? [110, 90, 55, 45, c]
        : [70, 57, 24, 36, c];
SCARF.forEach((c, i) => {
  S['scarf' + i] = [
    110,
    90,
    55,
    50,
    `<path d="M-40 -22Q0 0 40 -22L37 2Q0 24 -37 2Z" fill="${c}"/><path d="M-28 6L-40 34L-14 30L-10 12Z" fill="${c}"/><path d="M-28 6L-40 34L-14 30L-10 12Z" opacity=".15"/>`,
  ];
});

const RES = 2,
  cache = new Map(),
  pending = new Map();
const defs =
  '<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff7b0"/><stop offset=".35" stop-color="#ffe66b" stop-opacity=".7"/><stop offset="1" stop-color="#ffe66b" stop-opacity="0"/></radialGradient></defs>';
function raster(key, [w, h, ax, ay, body]) {
  if (cache.has(key)) return Promise.resolve();
  if (pending.has(key)) return pending.get(key);
  const p = new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w * RES;
      c.height = h * RES;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cache.set(key, { c, w, h, ax, ay });
      done();
    };
    img.onerror = () => {
      console.error('Bild fehlt', key);
      done();
    };
    img.src =
      'data:image/svg+xml,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w * RES}" height="${h * RES}" viewBox="${-ax} ${-ay} ${w} ${h}">${defs}${body}</svg>`,
      );
  });
  pending.set(key, p);
  return p;
}
export const has = (k) => k in S;
/** Zeichnet einen Gegenstand in seiner Qualität. Schönere Fassungen entstehen erst, wenn sie gebraucht werden. */
export function item(ctx, k, q, x, y, s, o) {
  const key = q ? `${k}*${q}` : k;
  if (q && !cache.has(key)) {
    if (S[k]) raster(key, finer(k, S[k], q));
    spr(ctx, k, x, y, s, o);
  } else spr(ctx, key, x, y, s, o);
}
export const loadItem = (k, q) => Promise.all([raster(k, S[k]), q ? raster(`${k}*${q}`, finer(k, S[k], q)) : null]);
/** Umriss von etwas, das das Kind noch nicht hat. */
const shadow = (k, col) => {
  const i = cache.get(k);
  if (!i) return;
  const c = document.createElement('canvas');
  c.width = i.c.width;
  c.height = i.c.height;
  const x = c.getContext('2d');
  x.drawImage(i.c, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = col;
  x.fillRect(0, 0, c.width, c.height);
  cache.set(k + '-shadow', { ...i, c });
};
/** Gerastert wird immer nur, was gleich zu sehen ist: Das hält den Start kurz. */
const lade = (keys) => Promise.all(keys.map((k) => raster(k, S[k])));
const HAUSER = ['house', 'house1', 'house2', 'house3', 'house4', 'house5'];
export const loadBasis = () => lade(['spark', 'gift', 'giftGold', 'heart', 'star', 'bBack', 'bNext']);
export async function loadShips() {
  await lade(Object.keys(SHIP));
  await lade(['boat']);
  for (const k of [...Object.keys(SHIP), 'boat']) shadow(k, 'rgba(255,255,255,.75)');
}
export async function loadHouses() {
  await lade([...HAUSER, 'house0', 'fl0', 'fl1', 'fl2']);
  for (const k of HAUSER.slice(1)) shadow(k, 'rgba(255,255,255,.75)');
}
export async function loadClothes() {
  const alle = [...HATS, ...Object.keys(ACC)];
  await lade([...alle, ...SCARF.map((_, i) => 'scarf' + i)]);
  for (const k of alle) shadow(k, 'rgba(36,64,90,.2)');
}
/** Bild eines Gegenstands in seiner Qualität, wie die Einträge in kunst.js. */
export const eintrag = (k, q = 0) => (q ? finer(k, S[k], q) : S[k]);
/** Der Fuchs mit seiner Kleidung, ohne Schatten: In der Welt hat er seinen eigenen. */
export const fuchsEintrag = (m, look) => [190, 210, 95, 196, fox(m, look).replace(shade(38, 8), '')];
const FACES = ['smile', 'joy', 'oh'],
  foxKey = (m, look) => `fox-${m}-${look.scarf}-${look.hat}-${look.eyes}-${look.neck}-${look.feet}`,
  worn = [],
  shown = {};
/** Zeichnet den Fuchs mit seiner Kleidung vor. Nur die letzten acht Kombinationen bleiben im Speicher. */
export function loadFox(look) {
  const id = foxKey('smile', look),
    at = worn.findIndex((w) => foxKey('smile', w) === id);
  if (at >= 0) worn.splice(at, 1);
  worn.push({ ...look });
  if (worn.length > 8) {
    const old = worn.shift();
    for (const m of FACES) {
      cache.delete(foxKey(m, old));
      pending.delete(foxKey(m, old));
    }
  }
  return Promise.all(FACES.map((m) => raster(foxKey(m, look), [190, 210, 95, 196, fox(m, look)])));
}

/** Zeichnet ein Bild mit dem Fußpunkt bei x,y. */
export function spr(ctx, key, x, y, s = 1, { flip = 1, rot = 0, alpha = 1, sy = 1 } = {}) {
  const i = cache.get(key);
  if (!i) return;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(s * flip, s * sy);
  if (alpha < 1) ctx.globalAlpha *= alpha;
  ctx.drawImage(i.c, -i.ax, -i.ay, i.w, i.h);
  ctx.restore();
}
/** Bis neue Kleidung gezeichnet ist, bleibt der Fuchs kurz so, wie er war. */
export function drawFox(ctx, look, mood, x, y, s, o) {
  const k = foxKey(mood, look);
  if (cache.has(k)) shown[mood] = k;
  spr(ctx, cache.has(k) ? k : shown[mood], x, y, s, o);
}
/** Größe eines Bildes, oder nichts, solange es noch nicht gezeichnet ist. */
export const sizeOf = (key) => cache.get(key);
/** Zeichnet ein Bild mit seiner Mitte bei x,y. */
export function icon(ctx, key, x, y, s, o = {}) {
  const i = cache.get(key);
  if (i) spr(ctx, key, x + (i.ax - i.w / 2) * s, y + (i.ay - i.h / 2) * s, s, o);
}
export const FONT = 'ui-rounded, "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif';
export function num(ctx, t, x, y, size, color = INK, align = 'center') {
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(String(t), x, y + size * 0.04);
}
export function rr(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
