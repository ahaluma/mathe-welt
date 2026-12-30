import { ids, zuordnen } from './hilfen.js';

/** Vier Blumen, die sich in Form und Farbe unterscheiden. */
export const BLUMEN = ['tulpe', 'sonne', 'stern', 'glocke'];
export const TIERE = ['biene', 'schnecke', 'kaefer', 'falter'];

const folge = (einheit, arten, laenge) => {
  const buchstaben = [...new Set(einheit)];
  return ids(laenge).map((i) => arten[buchstaben.indexOf(einheit[i % einheit.length])]);
};

/** Das Beet geht weiter: Welche Blume kommt als Nächste? */
export function weiter({ level, eased, rng }) {
  const l = [
    { einheiten: ['AB'], laenge: 6, fehlt: 1, wahl: 2 },
    { einheiten: ['AB', 'AAB', 'ABB'], laenge: 7, fehlt: 2, wahl: 3 },
    { einheiten: ['ABC', 'AABB'], laenge: 8, fehlt: 2, wahl: 3 },
  ][level - 1];
  const arten = rng.shuffle(BLUMEN);
  const einheit = rng.pick(l.einheiten);
  const reihe = folge(einheit, arten, l.laenge);
  const fehlt = eased ? 1 : l.fehlt;
  const luecken = ids(fehlt).map((i) => l.laenge - fehlt + i);
  const brauche = luecken.map((i) => reihe[i]);
  // Falsche Blumen aus dem Muster selbst: Dann zählt die Reihenfolge.
  const andere = arten.filter((a) => !brauche.includes(a)).sort((a, b) => reihe.includes(b) - reihe.includes(a));
  const teile = [...brauche, ...andere.slice(0, Math.max(1, l.wahl - fehlt))];
  return zuordnen(rng.shuffle(teile).map((art) => ({ art })), luecken.map((at) => ({ at, art: reihe[at] })), { reihe }); // prettier-ignore
}

const wiederholt = (reihe, n) => new Set(reihe).size > 1 && reihe.every((a, i) => i < n || a === reihe[i - n]);

/** Eine Blume steht falsch: Eine neue darauf pflanzen, sodass das Muster wieder stimmt. */
export function fehler({ level, eased, rng }) {
  const l = [
    { einheiten: ['AB'], mal: 3 },
    { einheiten: ['AAB', 'ABB'], mal: 3 },
    { einheiten: ['ABC', 'AABB'], mal: 2 },
  ][level - 1];
  const arten = rng.shuffle(BLUMEN);
  const einheit = rng.pick(l.einheiten);
  const n = einheit.length;
  const reihe = folge(einheit, arten, n * l.mal);
  const falsch = rng.int(n, eased ? Math.min(reihe.length, 2 * n) - 1 : reihe.length - 1);
  const muster = [...new Set(reihe)];
  reihe[falsch] = rng.pick(muster.filter((a) => a !== reihe[falsch]));
  const teile = rng.shuffle([...muster, arten.find((a) => !muster.includes(a))]);
  return {
    check: 'stueck',
    reihe,
    needs: 1,
    pieces: teile.map((art, id) => ({ id, art })),
    targets: reihe.map((_, at) => ({ id: at, at, room: 1 })),
    // Jede Blume, die das ganze Beet wieder regelmäßig macht, ist richtig.
    fits: (p, t) => p.art !== reihe[t.at] && wiederholt(reihe.with(t.at, p.art), n),
    guess: 1 / (teile.length * reihe.length),
  };
}

/** Unten das gleiche Beet pflanzen wie oben. */
export function abbilden({ level, eased, rng }) {
  const l = [
    { einheiten: ['AB'], laenge: 3 },
    { einheiten: ['ABB', 'AAB'], laenge: 5 },
    { einheiten: ['ABC', 'AABB'], laenge: 6 },
  ][level - 1];
  const reihe = folge(rng.pick(l.einheiten), rng.shuffle(BLUMEN), l.laenge - (eased && level > 1 ? 1 : 0));
  return zuordnen(rng.shuffle(reihe).map((art) => ({ art })), reihe.map((art, at) => ({ at, art })), { reihe }); // prettier-ignore
}

/** Zu jeder Blume gehört ein Tier: Das Muster der Blumen in Tieren weiterlegen. */
export function uebertragen({ level, eased, rng }) {
  const l = [
    { einheiten: ['AB'], laenge: 5, fehlt: 2 },
    { einheiten: ['AAB', 'ABB'], laenge: 6, fehlt: 3 },
    { einheiten: ['ABC', 'AABB'], laenge: 7, fehlt: 3 },
  ][level - 1];
  const blumen = rng.shuffle(BLUMEN);
  const tiere = rng.shuffle(TIERE);
  const reihe = folge(rng.pick(l.einheiten), blumen, l.laenge);
  const zu = (b) => tiere[blumen.indexOf(b)];
  const fehlt = l.fehlt - (eased ? 1 : 0);
  const luecken = ids(fehlt).map((i) => l.laenge - fehlt + i);
  const brauche = luecken.map((i) => zu(reihe[i]));
  // Ein Tier zu viel, damit das letzte nicht von selbst feststeht; nur leichter ohne, wenn schon zwei zur Wahl stehen.
  const andere = [...new Set(reihe)].map(zu).filter((t) => new Set(brauche).size > 1 || t !== brauche[0]);
  const mehr = eased && new Set(brauche).size > 1 ? [] : [rng.pick(andere)];
  return zuordnen(
    rng.shuffle([...brauche, ...mehr]).map((art) => ({ art })),
    luecken.map((at) => ({ at, art: zu(reihe[at]) })),
    { reihe, tiere: reihe.map(zu) },
  );
}
