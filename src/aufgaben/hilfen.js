/** Kleine Helfer, die mehrere Aufgaben brauchen. */
export const ids = (n) => Array.from({ length: n }, (_, i) => i);

/** Bei „leichter“ nur die untere Hälfte der Zahlen einer Stufe. */
export const zahl = (rng, [min, max], eased) => rng.int(min, eased ? Math.max(min, Math.floor((min + max) / 2)) : max);

/** So viele Teile an einen Ort bringen, dann läuten. */
export const bringen = (want, spare, more) => ({
  check: 'glocke',
  want,
  pieces: ids(want + spare).map((id) => ({ id })),
  targets: [{ id: 0, room: want + spare }],
  fits: () => true,
  guess: 0,
  ...more,
});

/**
 * Drei Zahlen zur Wahl, eine davon richtig. `nah`: Eine Nachbarzahl ist dabei, sonst liegen die anderen
 * mindestens zwei weg, solange es geht. `auch`: eine Zahl, die zu einem typischen Denkfehler gehört.
 */
export function auswahl(rng, richtig, { min = 1, max = 10, nah = false, wie = 3, auch = null } = {}) {
  const alle = ids(max - min + 1)
    .map((i) => min + i)
    .filter((n) => n !== richtig);
  const out = [richtig];
  const nimm = (liste) => {
    const frei = liste.filter((n) => !out.includes(n));
    if (frei.length && out.length < wie) out.push(rng.pick(frei));
  };
  if (auch != null && alle.includes(auch)) nimm([auch]);
  if (nah) nimm(alle.filter((n) => Math.abs(n - richtig) === 1));
  while (out.length < Math.min(wie, alle.length + 1)) {
    const fern = alle.filter((n) => !out.includes(n) && Math.abs(n - richtig) >= 2);
    nimm(!nah && fern.length ? fern : alle);
  }
  return rng.shuffle(out);
}

/** Eine Karte aus mehreren an den einen Platz legen: Welche Zahl ist es? */
export const karteWaehlen = (rng, richtig, zahlen, more) => ({
  check: 'stueck',
  richtig,
  pieces: zahlen.map((n, id) => ({ id, n })),
  targets: [{ id: 0, room: 1 }],
  fits: (p) => p.n === richtig,
  guess: 1 / zahlen.length,
  ...more,
});

/** Jedes Teil hat genau einen Platz; `art` sagt, welches wohin gehört. Übrige Teile passen nirgends. */
export const zuordnen = (pieces, targets, more) => ({
  check: 'stueck',
  pieces: pieces.map((p, id) => ({ id, ...p })),
  targets: targets.map((t, id) => ({ id, room: 1, ...t })),
  fits: (p, t) => p.art === t.art,
  // Raten legt jedes Teil auf einen der noch freien Plätze.
  guess: targets.reduce((g, _, i) => g / Math.max(1, pieces.length - i), 1),
  ...more,
});
