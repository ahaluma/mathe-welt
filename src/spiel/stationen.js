import { bahnsteig, depot } from './orte/bahnhof.js';
import { baeckerei } from './orte/baeckerei.js';
import { garten } from './orte/garten.js';
import { markt } from './orte/markt.js';
import { werkstatt } from './orte/werkstatt.js';
import { koerbe, nest, teich } from './orte/wiese.js';

/**
 * Die Spielorte im Tal. Ein Ort: { id, waechst, platz, breite, zeichen, baue(g), spiele }
 *   waechst: was hier nach jeder Hilfe dazukommt (tal.js)
 *   breite:  so weit reicht die Bühne nach links und rechts; danach richtet sich die Kamera
 *   zeichen: das Bild in der Blase am Bildrand (kunst.js)
 *   baue:    stellt hin, was immer dort steht; gibt { regt(t), weicht: [...], ... } zurück
 *   spiele:  je Fähigkeit { mit?(da), buehne(g, aufgabe, da) }; was in `weicht` steht und nicht in `mit`,
 *            geht während der Aufgabe aus dem Weg
 */
export const STATIONEN = [koerbe, teich, nest, depot, bahnsteig, werkstatt, garten, baeckerei, markt];

export const ortVon = Object.fromEntries(STATIONEN.flatMap((s) => Object.keys(s.spiele).map((skill) => [skill, s.id])));
