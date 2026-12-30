/**
 * Die Aufgaben des Prototyps als reine Logik, ohne Bilder. Stufen und Zahlen kommen aus slides&ice
 * (src/data/tasks/ dort), die Situationen sind neu.
 *
 * Eine Aufgabe: { skill, level, eased, check, pieces, targets, guess, ... }
 *   pieces:  was das Kind bewegt, [{ id, ... }]
 *   targets: wohin, [{ id, ... }]
 *   check:   'stueck' = jedes Teil wird beim Ablegen geprüft; dann sagt `fits(piece, target)`, ob es passt
 *            'glocke' = das Kind läutet, wenn es fertig ist; dann zählt, ob `want` Teile liegen
 *   guess:   die Chance, sie durch Raten beim ersten Versuch zu lösen
 */
export const COLORS = ['rot', 'gelb', 'blau'];
export const SHAPES = ['kugel', 'wuerfel', 'kegel'];
export const SIZES = ['klein', 'mittel', 'gross'];

const ids = (n) => Array.from({ length: n }, (_, i) => i);

/** Früchte und Klötze in den passenden Korb: nach Farbe, Form oder Größe. */
function sortieren({ level, eased, rng }) {
  const feature = ['color', 'shape', 'size'][level - 1];
  const values = rng.shuffle({ color: COLORS, shape: SHAPES, size: SIZES }[feature]);
  const pieces = values.flatMap((v) =>
    ids(eased ? 1 : 2).map(() => ({
      color: feature === 'color' ? v : rng.pick(COLORS),
      shape: feature === 'shape' ? v : level >= 3 ? rng.pick(SHAPES) : 'kugel',
      size: feature === 'size' ? v : 'mittel',
    })),
  );
  return {
    check: 'stueck',
    feature,
    pieces: rng.shuffle(pieces).map((p, id) => ({ id, ...p })),
    targets: values.map((value, id) => ({ id, value, room: eased ? 1 : 2 })),
    fits: (p, t) => p[feature] === t.value,
    // Drei Körbe: Raten trifft jedes Teil höchstens mit 1/3.
    guess: (1 / 3) ** 2,
  };
}

/** Jeder Ente genau ein Brot auf das Floß. */
function jederEinBrot({ level, eased, rng }) {
  const [min, max] = [
    [2, 3],
    [3, 5],
    [4, 5],
  ][level - 1];
  const want = rng.int(min, eased ? Math.floor((min + max) / 2) : max);
  // Ab Stufe 3 schwimmen die Enten durcheinander statt in einer Reihe.
  return bringen(want, 2, { look: level >= 3 ? 'verstreut' : 'reihe' });
}

/** So viele Eier ins Nest, wie das Huhn zeigt. */
function eierZaehlen({ level, eased, rng }) {
  const l = [
    { min: 1, max: 3, look: 'reihe', spare: 2 },
    { min: 2, max: 5, look: 'wuerfel', spare: 2 },
    { min: 4, max: 6, look: 'wuerfel', spare: 3 },
    { min: 6, max: 10, look: 'fuenfer', spare: 3 },
    { min: 6, max: 10, look: 'ziffer', spare: 3 },
  ][level - 1];
  return bringen(rng.int(l.min, eased ? Math.floor((l.min + l.max) / 2) : l.max), l.spare, { look: l.look });
}

const bringen = (want, spare, more) => ({
  check: 'glocke',
  want,
  pieces: ids(want + spare).map((id) => ({ id })),
  targets: [{ id: 0, room: want + spare }],
  fits: () => true,
  guess: 0,
  ...more,
});

/** Der fehlende Wagen in der Zahlenreihe. */
function zahlenzug({ level, eased, rng }) {
  const l = [
    { from: [1, 1], length: 5, missing: 1, choices: 2, dots: true, top: 5 },
    { from: [1, 1], length: 5, missing: 1, choices: 3, dots: false, top: 5 },
    { from: [2, 5], length: 6, missing: 2, choices: 3, dots: false, top: 10 },
  ][level - 1];
  const first = rng.int(...l.from);
  const row = ids(l.length).map((i) => first + i);
  const missing = eased ? 1 : l.missing;
  // Nie der erste Wagen (von ihm zählt das Kind weiter) und nie zwei nebeneinander.
  const gaps = [];
  for (const i of rng.shuffle(ids(l.length).slice(1)))
    if (gaps.length < missing && gaps.every((g) => Math.abs(g - i) > 1)) gaps.push(i);
  gaps.sort((a, b) => a - b);
  const needed = gaps.map((g) => row[g]);
  const near = [];
  for (const d of [1, -1, 2, -2, 3, -3])
    for (const n of needed) {
      const c = n + d;
      if (c >= 1 && c <= l.top && !needed.includes(c) && !near.includes(c)) near.push(c);
    }
  const numbers = rng.shuffle([...needed, ...near.slice(0, l.choices - needed.length)]);
  return {
    check: 'stueck',
    row,
    dots: l.dots || eased,
    pieces: numbers.map((number, id) => ({ id, number })),
    targets: gaps.map((at, id) => ({ id, at, value: row[at], room: 1 })),
    fits: (p, t) => p.number === t.value,
    guess: 1 / numbers.length,
  };
}

/** Der Fahrgast steigt in den Wagen, den das Schild zeigt, gezählt ab der Lok. */
function einsteigen({ level, eased, rng }) {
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

/** Welche Aktivität welche Fähigkeit spielt. */
export const AUFGABEN = {
  sort: sortieren,
  'one-to-one': jederEinBrot,
  count: eierZaehlen,
  'number-sequence': zahlenzug,
  ordinal: einsteigen,
};

export const spielbar = (skill) => skill in AUFGABEN;

export function neueAufgabe({ skill, level, eased = false }, rng) {
  return { skill, level, eased, ...AUFGABEN[skill]({ level, eased, rng }) };
}
