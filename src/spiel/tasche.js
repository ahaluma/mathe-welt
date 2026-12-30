import { WEAR } from './fuchsinseln/gifts.js';

/**
 * Bevor es Sterne und Geschenke gab, brachte jede gelöste Aufgabe genau ein Ding, je Spielplatz der Reihe
 * nach. Die Liste bleibt, damit alte Spielstände behalten, was sie verdient haben (speicher.js).
 */
export const VERDIENST = {
  sort: ['blumen', 'baum', 'pilz'],
  'one-to-one': ['ente'],
  count: ['kueken'],
  'number-sequence': ['lok', 'wagen', 'wagen'],
  ordinal: ['haus-rot', 'haus-blau', 'haus-gruen'],
  werkstatt: ['zaun', 'vogelhaus', 'bank', 'windrad'],
  garten: ['tulpe', 'sonne', 'stern', 'glocke'],
  baeckerei: ['torte', 'laterne'],
  markt: ['kuerbis', 'fahne', 'zelt'],
};

/** Alles Verdiente: Ding -> Anzahl, in fester Reihenfolge. */
export function verdient(gewachsen) {
  const out = {};
  for (const [platz, reihe] of Object.entries(VERDIENST))
    reihe.forEach((k, i) => {
      const n = Math.floor(((gewachsen[platz] ?? 0) + reihe.length - 1 - i) / reihe.length);
      if (n > 0) out[k] = (out[k] ?? 0) + n;
    });
  return out;
}

/** Was noch in der Tasche steckt, weil es nicht auf der Insel steht: [[Ding, Anzahl], ...]. Neues zuerst. */
export function inDerTasche({ bag, alt }, steht) {
  const geschenke = Object.keys(bag)
    .filter((k) => !WEAR[k])
    .reverse(); // Kleidung hängt im Schrank
  return [...geschenke.map((k) => [k, 1]), ...Object.entries(alt)]
    .map(([k, n]) => [k, n - steht.filter((s) => s.k === k).length])
    .filter(([, n]) => n > 0);
}
