import { auswahl, bringen, ids, karteWaehlen, zahl, zuordnen } from './hilfen.js';

/** So viele Äpfel in die Kiste, wie die Ziffer sagt. */
export function zifferMenge({ level, eased, rng }) {
  const l = [
    { n: [1, 5], spare: 2, punkte: true },
    { n: [2, 6], spare: 2 },
    { n: [4, 10], spare: 3 },
  ][level - 1];
  return bringen(zahl(rng, l.n, eased), l.spare, { punkte: !!l.punkte || eased });
}

/** Gleich viele, anders gezeigt: jede Karte zu ihrer Kiste. */
export function gleicheMenge({ level, eased, rng }) {
  const l = [
    { n: [1, 4], links: 'wuerfel', rechts: 'aepfel' },
    { n: [1, 6], links: 'wuerfel', rechts: 'verstreut', nah: true },
    { n: [3, 8], links: 'verstreut', rechts: 'fuenfer', nah: true, mehr: 1 },
  ][level - 1];
  const alle = rng.shuffle(ids(l.n[1] - l.n[0] + 1).map((i) => l.n[0] + i));
  const mengen = [];
  if (l.nah) {
    const a = rng.int(l.n[0], l.n[1] - 1);
    mengen.push(a, a + 1);
  }
  const wie = eased ? 2 : 3;
  for (const n of alle) if (mengen.length < wie + (eased ? 0 : (l.mehr ?? 0)) && !mengen.includes(n)) mengen.push(n);
  return zuordnen(
    rng.shuffle(mengen).map((n) => ({ n, art: n })),
    rng.shuffle(mengen.slice(0, wie)).map((n) => ({ n, art: n })),
    { links: l.links, rechts: l.rechts },
  );
}

/** Genau so viel bezahlen, wie auf dem Preisschild steht. */
export function bezahlen({ level, eased, rng }) {
  const l = [
    { n: [1, 4], muenzen: [1, 1, 1, 1, 1] },
    { n: [3, 7], muenzen: [1, 1, 1, 2, 2, 2] },
    { n: [6, 10], muenzen: [1, 1, 1, 2, 2, 5] },
  ][level - 1];
  const preis = zahl(rng, l.n, eased);
  const pieces = rng.shuffle(l.muenzen).map((wert, id) => ({ id, wert, art: wert }));
  // Ein Weg, den Preis zu legen: die größten Münzen zuerst.
  const soll = {};
  let rest = preis;
  for (const wert of [5, 2, 1])
    for (const p of pieces)
      if (p.wert === wert && wert <= rest) {
        rest -= wert;
        soll[wert] = (soll[wert] ?? 0) + 1;
      }
  return {
    check: 'glocke',
    preis,
    punkte: level === 1 || eased,
    pieces,
    targets: [{ id: 0, room: pieces.length }],
    soll: [soll],
    gilt: ([liegt]) => liegt.reduce((s, p) => s + p.wert, 0) === preis,
    fits: () => true,
    guess: 0,
  };
}

/** Jedes Küken möchte einen Apfel: Wie viele bekommen keinen? */
export function unterschied({ level, eased, rng }) {
  const l = [
    { n: [3, 5], fehlt: [1, 2] },
    { n: [4, 7], fehlt: [1, 3] },
    { n: [5, 9], fehlt: [1, 4] },
  ][level - 1];
  const n = zahl(rng, l.n, eased);
  const richtig = rng.int(l.fehlt[0], Math.min(l.fehlt[1], n - 1));
  return karteWaehlen(rng, richtig, auswahl(rng, richtig, { max: 5, nah: level > 1, auch: n - richtig }), {
    n,
    aepfel: n - richtig,
    // Ab Stufe 2 liegen die Äpfel nicht mehr genau unter den Küken.
    versetzt: level > 1,
    karten: level === 3 ? 'ziffer' : 'wuerfel',
  });
}
