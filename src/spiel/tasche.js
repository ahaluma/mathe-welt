/**
 * Was die Aufgaben für die Hauptinsel bringen: Jede gelöste Aufgabe genau ein Ding, je Spielplatz der
 * Reihe nach. Die Anzahl ergibt sich aus dem, was im Tal gewachsen ist; so geht nichts verloren, auch
 * nicht aus Spielständen, die es vor der Insel schon gab.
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

/** Das Ding für die `n`-te Hilfe (ab 1) an einem Spielplatz. */
export const verdienst = (platz, n) => VERDIENST[platz][(n - 1) % VERDIENST[platz].length];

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

/** Was noch in der Tasche steckt, weil es nicht auf der Insel steht: [[Ding, Anzahl], ...]. */
export function inDerTasche(gewachsen, steht) {
  return Object.entries(verdient(gewachsen))
    .map(([k, n]) => [k, n - steht.filter((s) => s.k === k).length])
    .filter(([, n]) => n > 0);
}
