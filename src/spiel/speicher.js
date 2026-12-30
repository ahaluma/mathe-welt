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
  gespielt: [],
  weg: [],
  seit: Date.now(),
});
const leer = () => Array.from({ length: PLAETZE }, (_, i) => neu(i + 1));

/** Macht aus dem Gelesenen einen Spielstand. Vor den drei Füchsen gab es nur ein Kind: Es behält alles beim ersten. */
export function ordne(s) {
  const plaetze = leer();
  const frueher = Array.isArray(s?.frueher) ? s.frueher : [];
  if (Array.isArray(s?.plaetze)) s.plaetze.slice(0, PLAETZE).forEach((p, i) => p && Object.assign(plaetze[i], p));
  else if (s?.jetzt) Object.assign(plaetze[0], s.jetzt, { nummer: 1 });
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
