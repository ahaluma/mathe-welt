import { EVERY, cleanLook, giveItem } from './fuchsinseln/gifts.js';
import { BOATS, HOUSES, stars } from './fuchsinseln/stars.js';
import { ANDENKEN, eingezogen } from './freunde.js';
import { verdient } from './tasche.js';

/** Der Spielstand im Browser: drei Plätze, einer je Fuchs, dazu die Protokolle früherer Kinder. */
const KEY = 'mathe-welt.v1';
export const PLAETZE = 3;

const neu = (nummer) => ({
  nummer,
  name: '',
  seed: Math.floor(Math.random() * 2 ** 31),
  kind: null,
  gewachsen: {},
  insel: [], // was auf der Hauptinsel steht: { k, x, z }
  // Belohnungen wie in Fuchsinseln. Die Sterne selbst ergeben sich aus `gewachsen`.
  bag: {}, // Geschenke: Ding -> 1
  grown: {}, // wie oft ein Ding schon gewachsen ist, ab 2
  gifts: 0,
  since: 0, // Geschenke seit dem letzten goldenen Paket
  grew: false,
  boats: 1,
  boat: 0,
  house: 0,
  hut: null, // ein ausgesuchtes kleineres Haus
  chests: {},
  look: cleanLook({}, nummer - 1),
  alt: {}, // Dinge aus der Zeit vor den Sternen: Ding -> Anzahl
  gespielt: [],
  weg: [],
  seit: Date.now(),
});
const leer = () => Array.from({ length: PLAETZE }, (_, i) => neu(i + 1));

/**
 * Bis Ende 2026 gab es je Aufgabe ein Ding und keine Geschenke. Wer so gespielt hat, behält alle Dinge und
 * bekommt dazu, was die Sterne bisher gebracht hätten. Boote und Häuser warten dann von selbst.
 */
function beschenke(p) {
  p.alt = verdient(p.gewachsen);
  for (const tier of eingezogen(p.gewachsen)) p.bag[ANDENKEN[tier]] = 1;
  for (let i = 0; i < Math.floor(stars(p) / EVERY); i++) giveItem(p);
  p.look = cleanLook({}, p.nummer - 1); // angezogen hat das Kind davon noch nichts
}

const uebernimm = (platz, p, i) => {
  Object.assign(platz, p, { nummer: i + 1 });
  if (!p.bag) beschenke(platz);
  const ganz = (n, max) => (Number.isInteger(n) ? Math.min(max, Math.max(0, n)) : 0);
  platz.boats = Math.max(1, ganz(platz.boats, BOATS.length));
  platz.boat = ganz(platz.boat, platz.boats - 1);
  platz.house = ganz(platz.house, HOUSES.length - 1);
  platz.look = cleanLook(platz.look ?? {}, i);
};

/** Macht aus dem Gelesenen einen Spielstand. Vor den drei Füchsen gab es nur ein Kind: Es behält alles beim ersten. */
export function ordne(s) {
  const plaetze = leer();
  const frueher = Array.isArray(s?.frueher) ? s.frueher : [];
  if (Array.isArray(s?.plaetze)) s.plaetze.slice(0, PLAETZE).forEach((p, i) => p && uebernimm(plaetze[i], p, i));
  else if (s?.jetzt) uebernimm(plaetze[0], s.jetzt, 0);
  return { plaetze, frueher, ton: s?.ton !== false };
}

function lies() {
  try {
    return ordne(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return ordne(null); // kein Speicher oder unlesbar: ein neuer Anfang
  }
}

let alles = null;
let platz = 0;
const da = () => (alles ??= lies());

export const waehle = (i) => (platz = i);
export const lade = () => da().plaetze[platz];
export const plaetze = () => da().plaetze;
export const frueher = () => da().frueher;
export const ton = () => da().ton;

export function sichere() {
  try {
    localStorage.setItem(KEY, JSON.stringify(da()));
  } catch {
    // Dann gilt der Stand nur, bis die Seite geschlossen wird.
  }
}

export function setzeTon(an) {
  da().ton = an;
  sichere();
}

export function nenne(i, name) {
  da().plaetze[i].name = name.trim().slice(0, 14);
  sichere();
}

/** Der Fuchs beginnt neu und behält seinen Namen; vom Bisherigen bleibt nur, was gespielt wurde. */
export function neuAnfangen(i) {
  const { nummer, name, gespielt, weg, seit } = da().plaetze[i];
  if (gespielt.length) alles.frueher.push({ nummer, name, gespielt, weg, seit });
  alles.plaetze[i] = { ...neu(i + 1), name };
  sichere();
}
