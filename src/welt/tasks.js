// Startet eine Aufgabe in der Kulisse eines Ortes. In der Mini-Fassung sind es die Aufgaben für 4 bis 6 Jahre aus src/aufgaben.
import { Aufgabe } from '../spiel/aufgabe.js';
import { aufgabeFuer } from '../spiel/lernstand.js';
import { G } from './core.js';
import { LOOKS } from './lands.js';

/** Kulisse je Ort. */
const LOOK = { wood: 'wald', snow: 'schnee', desert: 'wueste', jungle: 'regenwald', play: 'spiel', garden: 'spiel', space: 'weltraum', sea: 'meer', dino: 'urzeit', aussie: 'outback', savanna: 'savanne', nepal: 'himalaya', mars: 'mars', castle: 'schloss' };
/** Startet die Fähigkeit `kind` an einem Ort. `pal` ist das Tier, das zuschaut, `gift` ein festes Geschenk. */
export function play(kind, place, done, commit, { gift = null, pal = null, wahl = aufgabeFuer(G.P, kind) } = {}) {
  return new Aufgabe(wahl, { done, commit, gift, pal, look: LOOKS[LOOK[place] || 'wald'].scene });
}
