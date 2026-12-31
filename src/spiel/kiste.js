import { createRng } from '../core/uebernommen/random.js';

/**
 * Sterne, Geschenke und die Kiste des Kindes. Jede gelöste Aufgabe ist ein Stern, egal wie viele Versuche
 * sie brauchte. Jeder fünfte Stern bringt ein Geschenk: ein neues Ding, oder eines wird schöner.
 * Jedes Ding gibt es genau einmal; seine Güte steigt von 1 über 2 (mit Blumen) bis 3 (prächtig).
 * Sterne und Dinge gehen nie verloren. Nach der Idee aus ahaluma/fuchsinseln.
 */
export const JE = 5;
export const GUETE = 3;
const ERST = 5; // so viele neue Dinge gibt es, bevor abwechselnd auch welche schöner werden

/** Die Dinge, nach dem Spielplatz, zu dem sie passen. */
export const DINGE_VON = {
  sort: ['blumen', 'baum', 'pilz'],
  'one-to-one': ['ente'],
  count: ['kueken'],
  'number-sequence': ['lok', 'wagen'],
  ordinal: ['haus-rot', 'haus-blau', 'haus-gruen'],
  werkstatt: ['zaun', 'vogelhaus', 'bank', 'windrad'],
  garten: ['tulpe', 'sonne', 'stern', 'glocke'],
  baeckerei: ['torte', 'laterne'],
  markt: ['kuerbis', 'fahne', 'zelt'],
};
const ALLE = Object.values(DINGE_VON).flat();

/** Bei so vielen Sternen wird die Heimatinsel größer und das Haus des Fuchses schöner. */
const HEIM = [0, 10, 25, 50, 100];
export const heimStufe = (sterne) => HEIM.filter((n) => sterne >= n).length - 1;

/** Legt ein Geschenk in die Kiste: { k, q, vorher }. Sind alle Dinge prächtig, null. */
export function schenke(kiste, platz, rng) {
  const da = ALLE.filter((k) => kiste[k]);
  const neu = ALLE.filter((k) => !kiste[k]);
  const besser = da.filter((k) => kiste[k] < GUETE);
  const schritte = da.reduce((n, k) => n + kiste[k], 0);
  const wird = besser.length && (!neu.length || (da.length >= ERST && schritte % 2 === 1));
  const wenig = Math.min(...besser.map((k) => kiste[k]));
  const wahl = wird ? besser.filter((k) => kiste[k] === wenig) : neu;
  if (!wahl.length) return null;
  // Am liebsten etwas, das zum Ort der Aufgabe passt.
  const hier = wahl.filter((k) => DINGE_VON[platz]?.includes(k));
  const k = rng.pick(hier.length ? hier : wahl);
  const vorher = kiste[k] ?? 0;
  kiste[k] = vorher + 1;
  return { k, q: kiste[k], vorher };
}

/** Eine Aufgabe ist gelöst: ein Stern, und bei jedem fünften gibt es das Geschenk zurück. */
export function belohne(stand, platz, rng) {
  stand.sterne += 1;
  return stand.sterne % JE ? null : schenke(stand.kiste, platz, rng);
}

/** Was in der Kiste liegt, weil es nicht auf der Insel steht: [[Ding, Güte], ...]. */
export const inDerKiste = (kiste, steht) =>
  ALLE.filter((k) => kiste[k] && !steht.some((s) => s.k === k)).map((k) => [k, kiste[k]]);

/**
 * Bringt ältere Spielstände auf den neuen Stand. Früher brachte jede Aufgabe ein Ding, auch mehrmals
 * dasselbe. Jede alte Aufgabe wird ein Stern, jedes doppelte Ding ein Geschenk: neu oder schöner.
 */
export function uebernimm(stand) {
  if (stand.kiste) return stand;
  stand.kiste = {};
  stand.sterne = 0;
  let doppelt = 0;
  for (const [platz, n] of Object.entries(stand.gewachsen ?? {})) {
    const reihe = DINGE_VON[platz] ?? [];
    for (const k of reihe.slice(0, n)) stand.kiste[k] = 1;
    stand.sterne += n;
    doppelt += Math.max(0, n - reihe.length);
  }
  const rng = createRng(stand.seed ?? 1);
  while (doppelt-- > 0 && schenke(stand.kiste, null, rng));
  const schon = new Set();
  stand.insel = (stand.insel ?? []).filter(({ k }) => stand.kiste[k] && !schon.has(k) && schon.add(k));
  stand.heim = heimStufe(stand.sterne);
  return stand;
}
