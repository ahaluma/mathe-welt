/** Der Spielstand im Browser: das Kind, das gerade spielt, und die Protokolle der früheren. */
import { uebernimm } from './kiste.js';

const KEY = 'mathe-welt.v1';

const neu = (nummer) => ({
  nummer,
  seed: Math.floor(Math.random() * 2 ** 31),
  kind: null,
  sterne: 0,
  kiste: {}, // was das Kind besitzt: Ding -> Güte 1 bis 3
  insel: [], // was davon auf der Heimatinsel steht: { k, x, z }
  heim: 0, // wie weit die Heimatinsel schon gewachsen ist
  gespielt: [],
  weg: [],
  seit: Date.now(),
});

function lies() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.jetzt && Array.isArray(s.frueher)) return s;
  } catch {
    // Kein Speicher oder unlesbar: ein neuer Anfang.
  }
  return { jetzt: neu(1), frueher: [] };
}

let alles = null;

export const lade = () => uebernimm((alles ??= lies()).jetzt);
export const kinder = () => [...alles.frueher, alles.jetzt];

export function sichere() {
  try {
    localStorage.setItem(KEY, JSON.stringify(alles));
  } catch {
    // Dann gilt der Stand nur, bis die Seite geschlossen wird.
  }
}

/** Das nächste Kind beginnt neu; vom vorigen bleibt nur, was es gespielt hat. */
export function neuesKind() {
  const { nummer, gespielt, weg, seit } = alles.jetzt;
  alles.frueher.push({ nummer, gespielt, weg, seit });
  alles.jetzt = neu(nummer + 1);
  sichere();
}
