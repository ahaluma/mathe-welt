/**
 * Alle Aufgaben als reine Logik, ohne Bilder. Stufen und Zahlen kommen aus slides&ice (src/data/tasks/
 * und src/data/stages.json dort), die Situationen sind neu.
 *
 * Eine Aufgabe: { skill, level, eased, check, pieces, targets, guess, ... }
 *   pieces:  was das Kind bewegt, [{ id, art?, ... }]
 *   targets: wohin, [{ id, room, ... }]
 *   check:   'stueck' = jedes Teil wird beim Ablegen geprüft; dann sagt `fits(piece, target)`, ob es passt
 *            'glocke' = das Kind läutet, wenn es fertig ist; dann zählt, was liegt:
 *              `want`: so viele Teile, oder
 *              `soll`: je Ziel, wie viele Teile welcher Art ({ art: Zahl }), und wenn mehreres richtig
 *              ist, `gilt(liegt)` mit den Teilen je Ziel; `soll` ist dann nur der Weg, den die Hilfe zeigt
 *   needs:   so viele Teile müssen liegen, wenn nicht jedes Ziel voll werden soll
 *   guess:   die Chance, sie durch Raten beim ersten Versuch zu lösen
 */
import * as wiese from './wiese.js';
import * as werkstatt from './werkstatt.js';
import * as garten from './garten.js';
import * as bahnhof from './bahnhof.js';
import * as baeckerei from './baeckerei.js';
import * as markt from './markt.js';

export { COLORS, SHAPES, SIZES } from './wiese.js';

/** Welche Aktivität welche Fähigkeit spielt. */
export const AUFGABEN = {
  sort: wiese.sortieren,
  subitize: wiese.kurzGesehen,
  'one-to-one': wiese.jederEinBrot,
  count: wiese.eierZaehlen,
  'compare-sets': wiese.mehrOderWeniger,
  conserve: wiese.bleibtGleich,
  chance: wiese.welchesGlas,
  estimate: wiese.schaetzen,
  shapes: werkstatt.formen,
  'order-size': werkstatt.treppe,
  position: werkstatt.bauplan,
  length: werkstatt.brettUeberBach,
  symmetry: werkstatt.spiegeln,
  weight: werkstatt.wiegen,
  capacity: werkstatt.fuellmenge,
  solids: werkstatt.koerper,
  pattern: garten.weiter,
  'pattern-error': garten.fehler,
  'pattern-copy': garten.abbilden,
  'pattern-transfer': garten.uebertragen,
  'number-sequence': bahnhof.zahlenzug,
  'count-back': bahnhof.rueckwaerts,
  'one-more': bahnhof.einsMehr,
  ordinal: bahnhof.einsteigen,
  numerals: bahnhof.schliessfach,
  clock: bahnhof.uhr,
  'first-then': bahnhof.zuerstDann,
  complete: baeckerei.ergaenzen,
  'five-friends': baeckerei.fuenferFreunde,
  'ten-friends': baeckerei.zehnerFreunde,
  share: baeckerei.teilen,
  double: baeckerei.verdoppeln,
  'take-away': baeckerei.wegnehmen,
  'five-frame': baeckerei.stangen,
  split: baeckerei.zerlegen,
  'numeral-set': markt.zifferMenge,
  'match-sets': markt.gleicheMenge,
  money: markt.bezahlen,
  difference: markt.unterschied,
};

export const spielbar = (skill) => skill in AUFGABEN;

export function neueAufgabe({ skill, level, eased = false }, rng) {
  return { skill, level, eased, ...AUFGABEN[skill]({ level, eased, rng }) };
}
