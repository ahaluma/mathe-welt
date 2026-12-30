import { auswahl, bringen, ids, karteWaehlen, zahl, zuordnen } from './hilfen.js';

export const COLORS = ['rot', 'gelb', 'blau'];
export const SHAPES = ['kugel', 'wuerfel', 'kegel'];
export const SIZES = ['klein', 'mittel', 'gross'];

/** Klötze in den passenden Korb: nach Farbe, Form oder Größe. */
export function sortieren({ level, eased, rng }) {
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
export function jederEinBrot({ level, eased, rng }) {
  const want = zahl(rng, [[2, 3], [3, 5], [4, 5]][level - 1], eased); // prettier-ignore
  // Ab Stufe 3 schwimmen die Enten durcheinander statt in einer Reihe.
  return bringen(want, 2, { look: level >= 3 ? 'verstreut' : 'reihe' });
}

/** So viele Eier ins Nest, wie das Huhn zeigt. */
export function eierZaehlen({ level, eased, rng }) {
  const l = [
    { n: [1, 3], look: 'reihe', spare: 2 },
    { n: [2, 5], look: 'wuerfel', spare: 2 },
    { n: [4, 6], look: 'wuerfel', spare: 3 },
    { n: [6, 10], look: 'fuenfer', spare: 3 },
    { n: [6, 10], look: 'ziffer', spare: 3 },
  ][level - 1];
  return bringen(zahl(rng, l.n, eased), l.spare, { look: l.look });
}

/** Das Huhn steht kurz auf: Wie viele Eier liegen im Nest? */
export function kurzGesehen({ level, eased, rng }) {
  const l = [
    { n: [1, 3], nah: false, zeigen: 2.5, karten: 'wuerfel', nest: 'reihe' },
    { n: [1, 4], nah: true, zeigen: 2, karten: 'wuerfel', nest: 'verstreut' },
    { n: [2, 5], nah: true, zeigen: 1.5, karten: 'finger', nest: 'verstreut' },
  ][level - 1];
  const n = rng.int(l.n[0], eased ? l.n[1] - 1 : l.n[1]);
  return karteWaehlen(rng, n, auswahl(rng, n, { max: 5, nah: l.nah }), {
    n,
    nest: l.nest,
    karten: l.karten,
    zeigen: l.zeigen + (eased ? 0.8 : 0),
  });
}

/** Viele Eier, kurz zu sehen: Welche Karte ist am nächsten dran? */
export function schaetzen({ level, eased, rng }) {
  const zahlen = [[5, 10], [5, 10, 15], [5, 10, 15, 20]][level - 1]; // prettier-ignore
  const richtig = rng.pick(zahlen);
  const n = Math.max(3, richtig + rng.int(eased ? -1 : -2, eased ? 1 : 2));
  return karteWaehlen(rng, richtig, zahlen, { n, zeigen: eased ? 3.5 : 2.5 });
}

/** Die Schale mit den meisten Äpfeln dem größten Tier, die mit den wenigsten dem kleinsten. */
export function mehrOderWeniger({ level, eased, rng }) {
  const l = [
    { wie: 2, n: [1, 5], abstand: [2, 4], look: 'wuerfel' },
    { wie: 2, n: [2, 7], abstand: [1, 1], look: 'reihe' },
    { wie: 3, n: [2, 9], abstand: [1, 3], look: 'verstreut' },
  ][level - 1];
  let mengen;
  do {
    mengen = [rng.int(l.n[0], l.n[1])];
    while (mengen.length < l.wie)
      mengen.push(mengen.at(-1) + rng.int(eased ? l.abstand[1] : l.abstand[0], l.abstand[1]));
  } while (mengen.at(-1) > l.n[1]);
  // In der Reihe liegen die wenigeren oft weiter auseinander: Lang ist nicht mehr.
  const trick = l.look === 'reihe' && rng.next() < 0.7;
  const teile = mengen.map((n, art) => ({ art, n, look: l.look, weit: trick && art === 0 }));
  return zuordnen(
    rng.shuffle(teile),
    mengen.map((_, art) => ({ art })),
  );
}

/** Zwei gleiche Reihen, eine wird auseinandergezogen, manchmal kommt etwas weg: Sind es noch gleich viele? */
export function bleibtGleich({ level, eased, rng }) {
  const n = zahl(rng, [[3, 4], [4, 6], [5, 7]][level - 1], eased); // prettier-ignore
  // Die Waage auf der Karte: 0 gleich viele, -1 oben mehr, 1 unten mehr.
  const richtig = rng.next() < 0.5 ? 0 : level === 1 ? -1 : rng.pick([-1, 1]);
  return karteWaehlen(rng, richtig, level === 1 ? [0, -1] : [-1, 0, 1], {
    oben: richtig === 1 ? n - 1 : n,
    unten: richtig === -1 ? n - 1 : n,
    // Gezogen wird die Reihe, bei der das Bild in die Irre führt.
    weit: richtig === 1 ? 'oben' : richtig === -1 ? 'unten' : rng.pick(['oben', 'unten']),
  });
}

/** Aus welchem Glas kommt am ehesten die Farbe, die das Schild zeigt? */
export function welchesGlas({ level, rng }) {
  const [a, b, c] = rng.shuffle(COLORS);
  const glas = (x, y, z = 0) => [...Array(x).fill(a), ...Array(y).fill(b), ...Array(z).fill(c)];
  const glaeser =
    level === 1
      ? [glas(5, 0), glas(0, 3, 2)]
      : level === 2
        ? [glas(5, 1), glas(1, 5)]
        : // Gleich viele Kugeln der Farbe, aber verschieden viele andere: Es kommt auf den Anteil an.
          rng.pick([
            [glas(3, 1), glas(3, 4), glas(1, 3)],
            [glas(4, 2), glas(4, 5), glas(2, 4)],
            [glas(2, 1), glas(3, 5), glas(1, 4)],
          ]);
  const gemischt = rng.shuffle(glaeser.map((kugeln, i) => ({ n: i, kugeln: rng.shuffle(kugeln) })));
  return karteWaehlen(
    rng,
    0,
    gemischt.map((g) => g.n),
    {
      farbe: a,
      glaeser: gemischt.map((g) => g.kugeln),
    },
  );
}
