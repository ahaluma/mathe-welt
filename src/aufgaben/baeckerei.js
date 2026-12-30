import { auswahl, bringen, ids, karteWaehlen, zahl } from './hilfen.js';

/** Auf dem Blech liegen schon Kekse: So viele dazulegen, bis es so viele sind wie auf dem Schild. */
export function ergaenzen({ level, eased, rng }) {
  const l = [
    { n: [2, 4], schon: 2, look: 'reihe', spare: 2 },
    { n: [3, 6], schon: 4, look: 'wuerfel', spare: 2 },
    { n: [5, 10], schon: 7, look: 'fuenfer', spare: 3 },
    { n: [10, 10], schon: 9, look: 'fuenfer', spare: 3 },
  ][level - 1];
  const summe = zahl(rng, l.n, eased);
  const schon = rng.int(1, Math.min(l.schon, summe - 1));
  return bringen(summe - schon, l.spare, { summe, schon, look: l.look });
}

/** Die Schachtel hat fünf oder zehn Plätze: Welche Tüte macht sie genau voll? */
const freunde =
  (ganz) =>
  ({ level, eased, rng }) => {
    const l = [
      { fehlt: [1, ganz === 5 ? 4 : 5], nah: false },
      { fehlt: [1, ganz - 1], nah: true, deckel: true },
      { fehlt: [1, ganz - 1], nah: true, ziffer: true },
    ][level - 1];
    const richtig = zahl(rng, l.fehlt, eased && level === 1);
    return karteWaehlen(rng, richtig, auswahl(rng, richtig, { max: ganz - 1, nah: l.nah }), {
      ganz,
      schon: ganz - richtig,
      // Auf Stufe 2 geht der Deckel zu, auf Stufe 3 steht nur noch eine Ziffer darauf.
      deckel: !!(l.deckel || l.ziffer),
      ziffer: !!l.ziffer,
      zeigen: l.ziffer && !eased ? 0 : eased ? 3.3 : 2.5,
    });
  };
export const fuenferFreunde = freunde(5);
export const zehnerFreunde = freunde(10);

/** Alle Kekse so verteilen, dass jeder gleich viele bekommt. */
export function teilen({ level, eased, rng }) {
  const [teller, jeder] = [[2, [1, 2]], [2, [2, 4]], [3, [2, 3]]][level - 1]; // prettier-ignore
  const je = zahl(rng, jeder, eased);
  const n = teller * je;
  return {
    check: 'glocke',
    pieces: ids(n).map((id) => ({ id })),
    targets: ids(teller).map((id) => ({ id, room: n })),
    soll: ids(teller).map(() => ({ '': je })),
    fits: () => true,
    guess: 0,
  };
}

/** Beide Zwillinge bekommen gleich viele Kekse: Wie viele sind es zusammen? */
export function verdoppeln({ level, eased, rng }) {
  const halb = zahl(rng, [[1, 3], [2, 4], [3, 5]][level - 1], eased); // prettier-ignore
  const richtig = 2 * halb;
  return karteWaehlen(rng, richtig, auswahl(rng, richtig, { nah: level > 1, auch: halb }), {
    halb,
    karten: level === 3 ? 'ziffer' : 'fuenfer',
    // Auf Stufe 3 liegt der zweite Teller unter einer Haube.
    haube: level === 3,
  });
}

/** Der Vogel hat Kekse geholt: Wie viele sind noch unter der Haube? */
export function wegnehmen({ level, eased, rng }) {
  const n = zahl(rng, [[3, 5], [4, 6], [6, 10]][level - 1], eased); // prettier-ignore
  const weg = rng.int(1, Math.min(level === 1 ? 2 : 4, n - 1));
  const richtig = n - weg;
  return karteWaehlen(rng, richtig, auswahl(rng, richtig, { nah: level > 1, auch: weg }), {
    n,
    weg,
    haube: level > 1,
    karten: level === 3 ? 'ziffer' : 'wuerfel',
  });
}

/** Stangen mit fünf Brötchen und einzelne: genau so viele, wie das Schild zeigt. */
export function stangen({ level, eased, rng }) {
  const l = [
    { n: [6, 7], punkte: true },
    { n: [6, 10], punkte: false },
    { n: [3, 10], punkte: false },
  ][level - 1];
  const n = rng.int(l.n[0], eased ? Math.max(l.n[0], l.n[1] - 2) : l.n[1]);
  const pieces = [5, 5, 1, 1, 1, 1].map((wert, id) => ({ id, wert, art: wert }));
  return {
    check: 'glocke',
    n,
    punkte: l.punkte || eased,
    pieces,
    targets: [{ id: 0, room: 6 }],
    soll: [{ 5: Math.floor(n / 5), 1: n % 5 }],
    gilt: ([liegt]) => liegt.reduce((s, p) => s + p.wert, 0) === n,
    fits: () => true,
    guess: 0,
  };
}

/** Kekse auf zwei Teller: Stufe 1 nach den Schildern, Stufe 2 beliebig, danach beide Teile und das Ganze. */
export function zerlegen({ level, eased, rng }) {
  const summe =
    level === 1 ? null : zahl(rng, [[4, 6], [5, 8], [10, 10]][level - 2], eased); // prettier-ignore
  const a = level === 1 ? rng.int(1, eased ? 2 : 3) : rng.int(1, summe - 1);
  const b = level === 1 ? rng.int(1, eased ? 2 : 3) : summe - a;
  const n = a + b;
  return {
    check: 'glocke',
    summe,
    // Ab Stufe 3 zeigt nur noch ein Teller seine Zahl; der andere Teil ergibt sich.
    teile: level === 1 ? [a, b] : level === 2 ? [null, null] : rng.next() < 0.5 ? [a, null] : [null, b],
    ziffer: level >= 3 && !eased,
    pieces: ids(n + (level === 4 ? 1 : 3)).map((id) => ({ id })),
    targets: [0, 1].map((id) => ({ id, room: 10 })),
    soll: [{ '': a }, { '': b }],
    gilt: ([x, y]) =>
      level === 2 ? x.length > 0 && y.length > 0 && x.length + y.length === n : x.length === a && y.length === b,
    fits: () => true,
    guess: 0,
  };
}
