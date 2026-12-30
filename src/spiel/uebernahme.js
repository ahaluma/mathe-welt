import { LUX } from '../welt/lux.js';
import { EVERY, pick } from '../welt/gifts.js';
import { ortVon } from './stationen.js';
import { DORT } from './frueher.js';

/**
 * Bis Ende 2026 hatte mathe-welt eine eigene, kleinere Inselwelt mit eigenem Spielstand. Wer dort gespielt
 * hat, behält Namen, Sterne, Lernstand, Geschenke, Fahrzeuge, Haus und Tierfreunde. Das Aufgestellte liegt
 * in der Tasche, weil die Heimatinsel jetzt eine andere Form hat.
 */
export function ausAltem(alt, namen) {
  const plaetze = Array.isArray(alt?.plaetze) ? alt.plaetze : alt?.jetzt ? [alt.jetzt] : [];
  return { sound: alt?.ton !== false, slots: [0, 1, 2].map((i) => platz(plaetze[i], namen)) };
}

function platz(p, namen) {
  const zahlen = Object.entries(p?.gewachsen ?? {}).filter(([ort, n]) => DORT[ort] && Number.isInteger(n) && n > 0);
  if (!p || !(zahlen.length || p.gespielt?.length)) return p?.name ? { name: p.name } : null;
  const log = Array.isArray(p.gespielt) ? p.gespielt : [];
  // Jeder Stern gehört zu einer Fähigkeit. Was das gekürzte Protokoll nicht mehr weiß, zählt bei der ersten des Ortes.
  const skills = Object.fromEntries(namen.map((k) => [k, { solved: 0, clean: 0 }]));
  for (const [ort, n] of zahlen) {
    const hier = log.filter((r) => r.solved && DORT[ort].stationen.includes(ortVon[r.skill])).slice(-n);
    for (const r of hier) {
      skills[r.skill].solved++;
      if (!r.mistakes && !r.maxHelp) skills[r.skill].clean++;
    }
    skills[DORT[ort].zuerst].solved += n - hier.length;
  }
  const friends = zahlen.map(([ort]) => DORT[ort].freund);
  const bag = { ...p.bag };
  for (const [ort, n] of zahlen) {
    bag[DORT[ort].andenken] = 1;
    // Die ersten Dinge gab es je Aufgabe. Hier sind sie ein Gegenstand.
    if (!p.bag || Object.keys(p.alt ?? {}).length) DORT[ort].dinge.slice(0, n).forEach((k) => (bag[k] = 1));
  }
  const neu = { bag, grown: p.grown ?? {}, gifts: p.gifts ?? 0, since: p.since ?? 0, grew: p.grew ?? false, home: [] };
  // Vor den Geschenken gespielt: Es bekommt dazu, was die Sterne bisher gebracht hätten.
  const sterne = zahlen.reduce((a, [, n]) => a + n, 0);
  if (!p.bag) for (let i = 0; i < Math.floor(sterne / EVERY); i++) pick(neu, Object.keys(LUX));
  const { name, seed, kind, weg, boats, boat, house, hut, look } = p;
  return {
    ...ohneLeeres({ name, seed, kind, weg, boats, boat, house, hut, look }),
    map: 5,
    log,
    skills,
    friends,
    ...neu,
    hearts: Object.fromEntries(friends.map((k) => [k, 1])),
    trail: log.filter((r) => r.solved).map((r) => r.skill),
    played: true,
  };
}
const ohneLeeres = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null));
