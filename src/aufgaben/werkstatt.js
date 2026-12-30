import { ids, zuordnen } from './hilfen.js';
import { COLORS } from './wiese.js';

/** Steine in die Löcher der Mauer. */
export function formen({ level, eased, rng }) {
  const arten = rng.shuffle(
    level === 1 ? ['kreis', 'quadrat', 'dreieck'] : ['kreis', 'quadrat', 'dreieck', 'rechteck'],
  );
  const loecher = arten.map((form) => ({ form, gross: level === 1 || rng.next() < 0.5 }));
  const stein = (l) => ({
    ...l,
    art: l.form + l.gross,
    farbe: rng.pick(COLORS),
    dreh: level === 3 && l.form !== 'kreis' ? rng.pick([-1, 1]) * rng.range(0.45, 0.75) : 0,
  });
  const steine = loecher.map(stein);
  if (level > 1 && !eased) {
    // Die richtige Form in der falschen Größe.
    const l = rng.pick(loecher);
    steine.push(stein({ form: l.form, gross: !l.gross }));
  }
  return zuordnen(
    rng.shuffle(steine),
    loecher.map((l) => ({ ...l, art: l.form + l.gross })),
  );
}

/** Die Treppe: fehlende Stufen nach der Länge einsetzen. */
export function treppe({ level, eased, rng }) {
  const l = [
    { stufen: [3, 5], erste: 1, fehlt: 2, mehr: 0 },
    { stufen: [5, 6], erste: 1, fehlt: 3, mehr: 1 },
    { stufen: [6, 7], erste: 2, fehlt: 3, mehr: 1 },
  ][level - 1];
  const stufen = rng.int(...l.stufen);
  const laengen = ids(stufen).map((i) => l.erste + i);
  const luecken = rng
    .shuffle(ids(stufen))
    .slice(0, eased ? 2 : l.fehlt)
    .sort((a, b) => a - b);
  const stehen = laengen.filter((_, i) => !luecken.includes(i));
  const teile = [...luecken.map((i) => laengen[i]), ...ids(eased ? 0 : l.mehr).map(() => rng.pick(stehen))];
  return zuordnen(
    rng.shuffle(teile).map((laenge) => ({ laenge, art: laenge })),
    luecken.map((at) => ({ at, art: laengen[at] })),
    { laengen, punkte: level < 3 },
  );
}

/** Die Kacheln so legen, wie der Bauplan zeigt. */
export function bauplan({ level, eased, rng }) {
  const [zeilen, spalten] = [[1, 3], [1, 4], [2, 3]][level - 1]; // prettier-ignore
  const farben = rng.shuffle(COLORS);
  const formen = rng.shuffle(['quadrat', 'kreis', 'dreieck']);
  const arten =
    level === 1
      ? farben.slice(0, 2).map((farbe) => ({ farbe, form: 'quadrat' }))
      : level === 2
        ? rng.next() < 0.5
          ? farben.map((farbe) => ({ farbe, form: 'quadrat' }))
          : formen.map((form) => ({ farbe: farben[0], form }))
        : farben.slice(0, 2).flatMap((farbe) => formen.slice(0, 2).map((form) => ({ farbe, form })));
  const brauche = level === 1 ? 2 : 3;
  let plan;
  do plan = ids(zeilen * spalten).map(() => rng.pick(arten));
  while (new Set(plan).size < brauche);
  const teile = [...plan];
  if (level > 1 && !eased) teile.push(arten.find((k) => !plan.includes(k)) ?? rng.pick(arten));
  const mit = (k) => ({ ...k, art: k.farbe + k.form });
  return zuordnen(rng.shuffle(teile).map(mit), plan.map(mit), { zeilen, spalten });
}

/** Ein Brett über den Bach: lang genug, und auf Stufe 3 auch nicht zu lang. */
export function brettUeberBach({ level, eased, rng }) {
  const breit = rng.range(2.1, 2.7);
  const kurz = level === 1 ? [rng.range(0.42, 0.55)] : level === 2 ? [rng.range(0.42, 0.55), rng.range(0.74, 0.82)] : [rng.range(0.74, 0.86)]; // prettier-ignore
  const bretter = [{ laenge: breit + 0.7, art: 1 }, ...kurz.map((k) => ({ laenge: breit * k, art: 0 }))];
  if (level === 3) bretter.push({ laenge: breit + 1.9, art: 2 });
  if (eased && bretter.length > 2) bretter.pop();
  // Ab Stufe 2 liegen die Bretter nicht mehr bündig: Man muss genau vergleichen.
  const teile = rng.shuffle(bretter).map((b) => ({ ...b, versatz: level === 1 ? 0 : rng.range(-0.3, 0.3) }));
  return zuordnen(teile, [{ art: 1 }], { breit, steine: level === 3 });
}

/** Der zweite Flügel des Schmetterlings ist das Spiegelbild des ersten. */
export function spiegeln({ level, eased, rng }) {
  const zeilen = level === 3 ? 2 : 1;
  const farben = rng.shuffle(COLORS).slice(0, level === 1 ? 2 : 3);
  const gleich = (a, b) => a.farbe === b.farbe && a.lehnt === b.lehnt;
  let links;
  do {
    links = ids(zeilen * 2).map(() => ({ farbe: rng.pick(farben), lehnt: 0 }));
    for (const i of rng.shuffle(ids(links.length)).slice(0, level - 1)) links[i].lehnt = rng.pick([-1, 1]);
  } while (ids(zeilen).some((z) => gleich(links[z * 2], links[z * 2 + 1])));
  const mit = (k) => ({ ...k, art: k.farbe + k.lehnt });
  // Rechts liegt in jeder Zeile zuerst, was links innen liegt; schräge Kacheln lehnen andersherum.
  const spiegel = (k) => mit({ farbe: k.farbe, lehnt: -k.lehnt || 0 });
  const rechts = ids(zeilen).flatMap((z) => [spiegel(links[z * 2 + 1]), spiegel(links[z * 2])]);
  const teile = [...rechts];
  const schraeg = links.find((k) => k.lehnt);
  if (level > 1 && !eased) teile.push(mit(schraeg));
  return zuordnen(rng.shuffle(teile), rechts, { zeilen, links });
}

const DINGE = ['kuerbis', 'feder', 'stein', 'ballon', 'apfel'];
const SCHWER = { ballon: 0, feder: 1, apfel: 2, kuerbis: 3, stein: 4 };

/** Die Waage zeigt, was schwerer ist; dann kommt das Schwerste auf den Karren mit dem größten Gewicht. */
export function wiegen({ level, eased, rng }) {
  const wie = level === 1 || (level === 2 && eased) ? 2 : 3;
  // Auf Stufe 3 sehen alle Pakete gleich aus: Nur die Waagen verraten es.
  const dinge =
    level === 3
      ? rng.shuffle(['paket-a', 'paket-b', 'paket-c'])
      : rng.shuffle(DINGE).slice(0, wie).sort((a, b) => SCHWER[a] - SCHWER[b]); // prettier-ignore
  const paare = ids(wie - 1).map((i) => (rng.next() < 0.5 ? [i, i + 1] : [i + 1, i]));
  return zuordnen(
    rng.shuffle(dinge.map((ding, art) => ({ ding, art }))),
    ids(wie).map((art) => ({ art })),
    {
      waagen: rng.shuffle(paare).map(([l, r]) => ({ links: dinge[l], rechts: dinge[r], schwerer: l > r ? -1 : 1 })),
    },
  );
}

/** In welches Gefäß passt am meisten? Vom wenigsten zum meisten ordnen. */
export function fuellmenge({ level, eased, rng }) {
  // Breite und Höhe der Gefäße; die Becher davor zeigen auf Stufe 3, wie viel hineinpasst.
  const saetze = [
    [[0.9, 0.6], [0.9, 1.5]],
    [[0.55, 1.2], [0.95, 1.2], [1.45, 1.2]],
    [[0.5, 1.7], [0.95, 1.25], [1.6, 1.0]],
  ][level - 1]; // prettier-ignore
  const wahl = eased ? [saetze[0], saetze.at(-1)] : saetze;
  const teile = wahl.map(([b, h], art) => ({ b, h, art, becher: level === 3 ? [2, 3, 4][eased && art ? 2 : art] : 0 }));
  return zuordnen(
    rng.shuffle(teile),
    wahl.map((_, art) => ({ art })),
  );
}

/** Was rollt die Rampe hinunter, was bleibt auf dem Turm liegen? Auf Stufe 3: Welcher Schatten gehört dazu? */
export function koerper({ level, eased, rng }) {
  if (level === 3) {
    const alle = rng.shuffle([
      { koerper: 'kugel', art: 'kreis' },
      { koerper: 'wuerfel', art: 'quadrat' },
      { koerper: 'kegel', art: 'dreieck' },
      { koerper: 'quader', art: 'rechteck' },
    ]).slice(0, eased ? 3 : 4); // prettier-ignore
    return zuordnen(
      alle.map((k) => ({ ...k, farbe: rng.pick(COLORS) })),
      rng.shuffle(alle.map(({ art }) => ({ art, form: art }))),
    );
  }
  const wie = level === 1 || eased ? 1 : 2;
  const rollt = level === 1 ? ['kugel'] : ['kugel', 'walze'];
  const liegt = level === 1 ? ['wuerfel'] : ['wuerfel', 'quader'];
  const teile = [
    ...rollt.slice(0, wie).map((koerper) => ({ koerper, art: 'rampe' })),
    ...liegt.slice(0, wie).map((koerper) => ({ koerper, art: 'turm' })),
  ];
  return zuordnen(
    rng.shuffle(teile).map((t) => ({ ...t, farbe: rng.pick(COLORS) })),
    [{ art: 'rampe', room: wie }, { art: 'turm', room: wie }],
    { guess: wie === 1 ? 1 / 2 : 1 / 6 },
  ); // prettier-ignore
}
