import { auswahl, ids, karteWaehlen, zahl, zuordnen } from './hilfen.js';

/** Der fehlende Wagen in der Zahlenreihe. */
export function zahlenzug({ level, eased, rng }) {
  const l = [
    { von: [1, 1], laenge: 5, fehlt: 1, wahl: 2, punkte: true, max: 5 },
    { von: [1, 1], laenge: 5, fehlt: 1, wahl: 3, punkte: false, max: 5 },
    { von: [2, 5], laenge: 6, fehlt: 2, wahl: 3, punkte: false, max: 10 },
  ][level - 1];
  const erste = rng.int(...l.von);
  return zug(rng, eased, l, ids(l.laenge).map((i) => erste + i)); // prettier-ignore
}

/** Der Zug zählt rückwärts. */
export function rueckwaerts({ level, eased, rng }) {
  const l = [
    { von: [5, 5], laenge: 5, fehlt: 1, wahl: 2, punkte: true, max: 5 },
    { von: [6, 8], laenge: 5, fehlt: 1, wahl: 3, punkte: false, max: 9 },
    { von: [10, 10], laenge: 6, fehlt: 2, wahl: 4, punkte: false, max: 10 },
  ][level - 1];
  const erste = rng.int(...l.von);
  return zug(rng, eased, l, ids(l.laenge).map((i) => erste - i)); // prettier-ignore
}

function zug(rng, eased, l, row) {
  const missing = eased ? 1 : l.fehlt;
  // Nie der erste Wagen (von ihm zählt das Kind weiter) und nie zwei nebeneinander.
  const gaps = [];
  for (const i of rng.shuffle(ids(row.length).slice(1)))
    if (gaps.length < missing && gaps.every((g) => Math.abs(g - i) > 1)) gaps.push(i);
  gaps.sort((a, b) => a - b);
  const needed = gaps.map((g) => row[g]);
  const near = [];
  for (const d of [1, -1, 2, -2, 3, -3])
    for (const n of needed) {
      const c = n + d;
      if (c >= 1 && c <= l.max && !needed.includes(c) && !near.includes(c)) near.push(c);
    }
  const numbers = rng.shuffle([...needed, ...near.slice(0, l.wahl - needed.length)]);
  return {
    check: 'stueck',
    row,
    dots: l.punkte || eased,
    pieces: numbers.map((number, id) => ({ id, number })),
    targets: gaps.map((at, id) => ({ id, at, value: row[at], room: 1 })),
    fits: (p, t) => p.number === t.value,
    guess: 1 / numbers.length,
  };
}

/** Ein Küken steigt ein oder aus: Wie viele sitzen dann im Wagen? */
export function einsMehr({ level, eased, rng }) {
  const l = [
    { n: [1, 4], plus: [1], karten: 'wuerfel' },
    { n: [2, 5], plus: [1, -1], karten: 'wuerfel' },
    { n: [4, 9], plus: [1, -1], karten: 'ziffer' },
  ][level - 1];
  const plus = rng.pick(l.plus);
  const n = zahl(rng, l.n, eased);
  const richtig = n + plus;
  // Die Zahl vorher liegt immer dabei: So viele sind es eben nicht mehr.
  return karteWaehlen(rng, richtig, auswahl(rng, richtig, { nah: true, auch: n, max: 10 }), { n, plus, karten: l.karten }); // prettier-ignore
}

/** Der Fahrgast steigt in den Wagen, den das Schild zeigt, gezählt ab der Lok. */
export function einsteigen({ level, eased, rng }) {
  const wagons = level === 1 ? 3 : 5;
  const place = rng.int(1, eased ? 3 : wagons);
  const from = level === 3 ? 'rechts' : 'links';
  return {
    check: 'stueck',
    wagons,
    place,
    from,
    sign: level === 1 ? 'zug' : 'ziffer',
    pieces: [{ id: 0 }],
    // `at` zählt die Wagen von links nach rechts, wie sie im Bild stehen.
    targets: ids(wagons).map((id) => ({ id, at: id, value: from === 'links' ? id + 1 : wagons - id, room: 1 })),
    needs: 1,
    fits: (_, t) => t.value === place,
    guess: 1 / wagons,
  };
}

/** Der Koffer kommt in das Schließfach mit derselben Ziffer; die Ziffer wird auch gesprochen. */
export function schliessfach({ level, eased, rng }) {
  const l = [
    { n: [1, 3], faecher: 3 },
    { n: [1, 5], faecher: 4, nah: true },
    { n: [1, 10], faecher: 5, nah: true, sechsNeun: true },
  ][level - 1];
  const richtig = rng.int(l.n[0], eased ? Math.max(3, l.n[1] - 2) : l.n[1]);
  const auch = l.sechsNeun && (richtig === 6 || richtig === 9) ? 15 - richtig : null;
  const zahlen = auswahl(rng, richtig, { min: l.n[0], max: l.n[1], nah: l.nah, wie: l.faecher, auch });
  return {
    check: 'stueck',
    richtig,
    pieces: [{ id: 0 }],
    targets: zahlen.map((n, id) => ({ id, n, room: 1 })),
    needs: 1,
    fits: (_, t) => t.n === richtig,
    guess: 1 / zahlen.length,
  };
}

/** Das Schild nennt die Stunde: Welche Uhr zeigt sie? Nur volle Stunden. */
export function uhr({ level, eased, rng }) {
  const richtig = rng.int(1, 12);
  const wie = level === 1 || eased ? 2 : 3;
  const um = (d) => ((richtig + d + 11) % 12) + 1;
  // Auf Stufe 1 liegen die Zeiger weit auseinander, danach dicht beieinander.
  const andere = rng.shuffle(level === 1 ? [3, 4, 5, 6, 7, 8] : [1, -1, 2, -2]).slice(0, wie - 1);
  return karteWaehlen(rng, richtig, rng.shuffle([richtig, ...andere.map(um)]), { ziffern: level < 3 });
}

export const GESCHICHTEN = ['blume', 'kueken', 'apfel', 'kerze'];

/** Bilder einer kleinen Geschichte in die richtige Reihenfolge legen. */
export function zuerstDann({ level, eased, rng }) {
  const schritte = [[0, 3], [0, 1, 3], [0, 1, 2, 3]][eased ? Math.max(0, level - 2) : level - 1]; // prettier-ignore
  return zuordnen(
    rng.shuffle(schritte).map((art) => ({ art })),
    schritte.map((art) => ({ art })),
    { geschichte: rng.pick(GESCHICHTEN) },
  );
}
