import { bahnsteig, depot } from './orte/bahnhof.js';
import { baeckerei } from './orte/baeckerei.js';
import { garten } from './orte/garten.js';
import { markt } from './orte/markt.js';
import { werkstatt } from './orte/werkstatt.js';
import { koerbe, nest, teich } from './orte/wiese.js';

/**
 * Die Bühnen für die Aufgaben. Eine Station: { id, breite, baue(g), spiele }
 *   breite:  so weit reicht die Bühne nach links und rechts; danach richtet sich die Kamera
 *   baue:    stellt hin, was zur Bühne gehört, etwa Nest oder Lok; gibt { weicht: [...], ... } zurück
 *   spiele:  je Fähigkeit { mit?(da), buehne(g, aufgabe, da) }; was in `weicht` steht und nicht in `mit`,
 *            ist bei dieser Aufgabe nicht zu sehen
 *
 * Wo in der Inselwelt eine Aufgabe wartet, entscheidet src/welt/next.js. Die Station sagt nur, welche
 * Fähigkeiten aufeinander folgen: Von jeder kommt die leichteste zuerst (src/core/leiter.js).
 */
export const STATIONEN = [koerbe, teich, nest, depot, bahnsteig, werkstatt, garten, baeckerei, markt];

export const ortVon = Object.fromEntries(STATIONEN.flatMap((s) => Object.keys(s.spiele).map((skill) => [skill, s.id])));
