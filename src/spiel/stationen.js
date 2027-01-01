import * as F from './formen.js';
import * as D from './dinge.js';
import { INSELN } from './inseln.js';
import { bahnsteig, depot, quer } from './orte/bahnhof.js';
import { aufTeller, baeckerei, baer, einReihig, zelle } from './orte/baeckerei.js';
import { V, hoch, reihe } from './orte/buehne.js';
import { garten } from './orte/garten.js';
import { markt } from './orte/markt.js';
import { werkstatt } from './orte/werkstatt.js';
import { koerbe, nest, teich } from './orte/wiese.js';

/**
 * Die Plätze der Welt. An einem Platz werden mehrere Aufgabenarten gespielt, die zusammenpassen: am Nest
 * alles mit Eiern, am Gleis alles mit Zügen. Zu sehen ist dort immer nur eine. Welche, sagt der Lernstand.
 * Ein Platz: { id, insel, platz, zeichen, aufgaben: { [Fähigkeit]: { gruppe, breite, baue(g), spiel } } }
 *   zeichen: das Bild in der Blase am Bildrand
 *   gruppe:  Fähigkeiten, die nacheinander dazukommen (core/leiter.js); auch das Geschenk richtet sich danach
 *   breite:  so weit reicht die Bühne nach links und rechts; danach richtet sich die Kamera
 *   baue:    stellt hin, was zu dieser Aufgabe gehört, und gibt { heil, offen, ... } zurück:
 *            `heil` ist zu sehen, solange es nichts zu tun gibt (die Brücke liegt über dem Bach),
 *            `offen`, wenn die Aufgabe wartet (das Brett ist gebrochen). Der Rest ist für die Bühne.
 *   spiel:   { mit?(da), buehne(g, aufgabe, da) }; nur was in `mit` steht, bleibt während der Aufgabe stehen
 * Gibt es nichts zu tun, sieht der Platz aus wie bei seiner ersten Aufgabe.
 */
const ORTE = {
  teich: { insel: 'wiese', bei: [-4, -0.5], zeichen: '🦆' },
  nest: { insel: 'wiese', bei: [6, -6.5], zeichen: '🥚' },
  futter: { insel: 'wiese', bei: [-3.5, 8], zeichen: '🌾' },
  bruecke: { insel: 'wald', bei: [-5.6, -4.4], zeichen: '🌉' },
  waage: { insel: 'wald', bei: [5.6, -4.4], zeichen: '⚖️' },
  baustelle: { insel: 'wald', bei: [0, 4], zeichen: '🧱' },
  koerbe: { insel: 'wueste', bei: [0, 4], zeichen: '🧺' },
  marktstand: { insel: 'wueste', bei: [0, -4.4], zeichen: '🍎' },
  gleis: { insel: 'schnee', bei: [0, -4.5], zeichen: '🚂' },
  bahnhof: { insel: 'schnee', bei: [0, 5], zeichen: '🕒' },
  blech: { insel: 'herbst', bei: [0, -4.4], zeichen: '🍪' },
  baeren: { insel: 'herbst', bei: [0, 4], zeichen: '🐻' },
  beet: { insel: 'blumen', bei: [0, -4.4], zeichen: '🌷' },
  schmetterling: { insel: 'blumen', bei: [0, 4], zeichen: '🦋' },
};
export const STATIONEN = Object.entries(ORTE).map(([id, { insel, bei, zeichen }]) => ({
  id,
  insel,
  platz: INSELN[insel].mitte.clone().add(V(bei[0], 0, bei[1])),
  zeichen,
  aufgaben: {},
}));
/** Der Platz mit diesem Namen oder der, an dem diese Fähigkeit gespielt wird. */
export const platzVon = (id) => STATIONEN.find((s) => s.id === id || s.aufgaben[id]);

const mal = (o, k) => (o.scale.setScalar(k), o);
const neig = (o, w) => ((o.rotation.z = w), o);
const viele = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** `stellt(s)`: s(obj, x, z, y) stellt etwas hin. */
function aufgabe(ort, id, gruppe, spiel, breite, stellt) {
  const baue = (g) =>
    stellt((obj, x = 0, z = 0, y = 0) => {
      obj.position.set(x, y, z);
      g.add(obj);
      return obj;
    });
  platzVon(ort).aufgaben[id] = { gruppe, breite, baue, spiel };
}

// ---- Wiese: Hühner, Enten und Küken ----

aufgabe('nest', 'count', 'count', nest.count, 4, (s) => {
  const [nestchen, huhn, brutet] = [s(F.nest()), s(F.huhn(), 0, -1.9), s(F.huhn(), 0, -0.1, 0.45)];
  return { huhn, nest: nestchen, heil: [nestchen, brutet], offen: [nestchen, huhn], regt: [huhn] };
});
aufgabe('nest', 'subitize', 'count', nest.subitize, 4, (s) => {
  const [nestchen, huhn, sitzt] = [s(F.nest()), s(F.huhn(), 0, -1.9), s(F.huhn(), 0, 0.25, 0.2)];
  const eier = [-0.5, 0, 0.5].map((x) => s(F.ei(), x, 0.1, 0.15));
  return { huhn, nest: nestchen, heil: [nestchen, sitzt], offen: [nestchen, huhn, ...eier], regt: [huhn] };
});
aufgabe('nest', 'estimate', 'count', nest.estimate, 4.6, (s) => {
  const huhn = s(F.huhn(), -3.1, -1.2);
  const [zu, halb] = [s(D.haube(4.6, 2.3), 0, -0.75), s(neig(D.haube(4.6, 2.3), 0.16), 0.3, -0.75, 0.5)];
  const eier = [-1.5, -1, -0.5].map((x, i) => s(F.ei(), x, 0.1 + (i % 2) * 0.2));
  return { huhn, heil: [huhn, zu], offen: [huhn, halb, ...eier], regt: [halb] };
});
aufgabe('teich', 'one-to-one', 'one-to-one', teich['one-to-one'], 4.1, (s) => {
  const [floss, wirt] = [s(F.floss(), 0, -1.7), s(F.ente(), -2.6, -1.8)];
  const wartet = [0.4, 2].map((x) => s(F.ente(), x, -4.2));
  return { floss, heil: [floss], offen: [floss, wirt, ...wartet], regt: [wirt, ...wartet] };
});
aufgabe('futter', 'compare-sets', 'sort', koerbe['compare-sets'], 4.3, (s) => {
  const huehner = [0.62, 1.25].map((k, i) => s(mal(F.huhn(), k), i * 3 - 1.5, -2));
  const koerner = [-1.5, 1.5].map((x, i) => s(D.teller(i ? 1.1 : 0.7), x, -0.5));
  const futter = [1, 4].flatMap((n, i) => viele(n, (k) => s(F.apfel(), (i ? 1.5 : -1.5) + ((k % 2) - (n > 1) / 2) * 0.6, -0.7 + Math.floor(k / 2) * 0.45, 0.25))); // prettier-ignore
  return { heil: [...huehner, ...koerner, ...futter], offen: [...huehner, ...koerner], regt: huehner };
});
aufgabe('futter', 'conserve', 'sort', koerbe.conserve, 4.8, (s) => {
  const kueken = viele(4, (i) => s(F.kueken(), -2.2 + i * 0.72, -2.2));
  const aepfel = viele(4, (i) => s(mal(F.apfel(), 1.35), -2.2 + i * 0.72, -0.9, 0.25));
  const verstreut = viele(4, (i) => s(mal(F.apfel(), 1.35), -3 + i * 1.3, -0.7 + (i % 2) * 0.7, 0.25));
  return { heil: [...kueken, ...aepfel], offen: [...kueken, ...verstreut], regt: kueken };
});
aufgabe('futter', 'difference', 'markt', markt.difference, 4.8, (s) => {
  const kueken = viele(4, (i) => s(mal(F.kueken(), 1.35), -2.3 + i * 0.95, -1.6));
  const aepfel = viele(4, (i) => s(mal(F.apfel(), 1.35), -2.3 + i * 0.95, -0.9, 0.25));
  return { heil: [...kueken, ...aepfel], offen: [...kueken, ...aepfel.slice(0, 2)], regt: kueken.slice(2) };
});

// ---- Wald: bauen ----

aufgabe('bruecke', 'length', 'werkstatt', werkstatt.length, 4.7, (s) => {
  const ganz = s(D.brett(3.4), 0, -0.9, 0.05);
  const kaputt = [-1, 1].map((k) => s(neig(D.brett(1.15), k * -0.35), k * 1.35, -0.9, 0.05));
  const kueken = s(mal(F.kueken(), 1.5), -2.9, -0.75);
  kueken.rotation.y = Math.PI / 2;
  return { heil: [ganz], offen: [...kaputt, kueken], regt: [kueken], bach: true };
});
aufgabe('baustelle', 'order-size', 'werkstatt', werkstatt['order-size'], 4.7, (s) => {
  const stufen = viele(5, (i) => s(D.stufe(i + 1, true), (i - 2) * 0.98, -0.9));
  const kueken = s(mal(F.kueken(), 1.3), -3.1, -0.7);
  return { heil: stufen, offen: [stufen[0], stufen[2], stufen[4], kueken], regt: [kueken] };
});
const mauer = ['kreis', 'quadrat', 'dreieck'];
aufgabe('baustelle', 'shapes', 'werkstatt', werkstatt.shapes, 4.7, (s) => {
  const xs = reihe(3, 1.66);
  const waende = mauer.map((form, i) => s(D.lochstein({ form, gross: true }), xs[i], -0.6));
  const steine = mauer.map((form, i) =>
    s(
      D.stein({ form, gross: true, farbe: ['rot', 'blau', 'gelb'][i], dreh: 0 }),
      xs[i],
      -0.5,
      hoch(D.LOCHMITTE - 0.58),
    ),
  );
  const liegt = s(D.stein({ form: 'kreis', gross: true, farbe: 'rot', dreh: 0 }), -1.4, 1);
  return { heil: [...waende, ...steine], offen: [...waende, liegt], regt: [liegt] };
});
aufgabe('baustelle', 'solids', 'werkstatt', werkstatt.solids, 4.7, (s) => {
  const klotz = (color, shape) => F.klotz({ color, shape, size: 'mittel' });
  const fest = [s(D.rampe(), -2, -0.8), s(D.turm(), 2.3, -0.8)];
  const oben = s(klotz('blau', 'wuerfel'), 2.3, -0.75, hoch(1.4));
  const unten = s(klotz('rot', 'kugel'), 0.6, 0.5);
  const lose = [s(klotz('blau', 'wuerfel'), 0.9, 1.2), s(klotz('rot', 'kugel'), -0.6, 1.3)];
  return { heil: [...fest, oben, unten], offen: [...fest, ...lose], regt: lose };
});
aufgabe('waage', 'weight', 'werkstatt', werkstatt.weight, 4.7, (s) => {
  const waage = s(D.waage({ links: 'feder', rechts: 'stein', schwerer: 1 }), 0, -2.1);
  const sockel = [0, 2].map((r, i) => s(D.sockel('gewicht', r), i * 2.2 - 1.1, -0.1));
  const drauf = ['feder', 'kuerbis'].map((d, i) => s(D.ding(d), i * 2.2 - 1.1, -0.08, hoch(D.sockelhoehe(i * 2))));
  const lose = ['kuerbis', 'feder'].map((d, i) => s(D.ding(d), i * 1.6 - 0.8, 1.3));
  return { heil: [waage, ...sockel, ...drauf], offen: [waage, ...sockel, ...lose], regt: lose };
});
aufgabe('waage', 'capacity', 'werkstatt', werkstatt.capacity, 4.7, (s) => {
  const sockel = [0, 2].map((r, i) => s(D.sockel('tropfen', r), i * 2.2 - 1.1, -0.8));
  const glas = (i) => D.gefaess({ b: 0.9, h: [0.6, 1.5][i], becher: 0 });
  const drauf = [0, 1].map((i) => s(glas(i), i * 2.2 - 1.1, -0.78, hoch(D.sockelhoehe(i * 2))));
  const lose = [1, 0].map((i, k) => s(glas(i), k * 1.6 - 0.8, 0.9));
  return { heil: [...sockel, ...drauf], offen: [...sockel, ...lose], regt: lose };
});

// ---- Wüste: der Markt ----

aufgabe('koerbe', 'sort', 'sort', koerbe.sort, 4.3, (s) => {
  const stehen = [-2.8, 0, 2.8].map((x) => s(F.korb(), x, -0.5));
  const klotz = (i, size) => F.klotz({ color: ['rot', 'blau', 'gelb'][i], shape: 'kugel', size });
  const drin = viele(3, (i) => s(klotz(i, 'mittel'), i * 2.8 - 2.8, -0.5, 0.2));
  const lose = viele(3, (i) => s(klotz((i + 1) % 3, 'mittel'), i * 1.5 - 1.5, 1.4));
  return { koerbe: stehen, heil: [...stehen, ...drin], offen: [...stehen, ...lose], regt: lose };
});
aufgabe('marktstand', 'numeral-set', 'markt', markt['numeral-set'], 4.6, (s) => {
  const blech = s(D.blech(0, 4.4, 2.3), 0, -0.75);
  const aepfel = viele(5, (i) => s(mal(F.apfel(), 1.5), (i - 2) * 0.72, -0.8, 0.28));
  const lose = viele(3, (i) => s(mal(F.apfel(), 1.5), (i - 1) * 0.85, 1.4, 0.28));
  return { heil: [blech, ...aepfel], offen: [blech, ...lose], regt: lose };
});
aufgabe('marktstand', 'money', 'markt', markt.money, 4.6, (s) => {
  const wirt = s(F.figur({ fell: 0x6b5a55, bauch: 0x8a7670, kleid: 0x3b8f8a, ohren: 'schaf' }), 0.2, -2.6);
  const [blech, torte] = [s(D.blech(0, 4.4, 2.3), 0.2, -0.75), s(mal(D.torte(), 1.2), 0.2, -0.7)];
  const muenzen = [1, 2, 1].map((w, i) => s(D.muenze(w), i * 1.1 - 1.1, 1.3));
  return { heil: [wirt, blech, torte], offen: [wirt, blech, torte, ...muenzen], regt: [wirt, ...muenzen] };
});
aufgabe('marktstand', 'match-sets', 'markt', markt['match-sets'], 4.6, (s) => {
  const karte = (n, look) => D.karte({ n, look, bild: 'punkt' }, { w: 2, h: 1.25 });
  const oben = [2, 3].map((n, i) => s(karte(n, 'wuerfel'), i * 2.6 - 1.3, -2.15));
  const unten = [2, 3].map((n, i) => s(karte(n, 'reihe'), i * 2.6 - 1.3, 0.1));
  const leer = [0, 1].map((i) => s(D.rahmen(2.05, 1.25), i * 2.6 - 1.3, 0.1));
  return { heil: [...oben, ...unten], offen: [...oben, ...leer], regt: oben };
});
aufgabe('koerbe', 'chance', 'sort', koerbe.chance, 4.3, (s) => {
  const [korb, korb2, korb3] = viele(3, () => F.korb());
  s(korb2, 0, -0.5);
  const kugel = s(F.klotz({ color: 'rot', shape: 'kugel', size: 'klein' }), 0, -0.5, 0.35);
  const glas = s(D.glas(['rot', 'rot', 'blau', 'rot']), 2.3, -0.6);
  const zwei = s(D.glas(['blau', 'gelb', 'rot', 'blau']), -2.3, -0.6);
  return { koerbe: [korb, korb2, korb3], heil: [korb2, kugel, glas], offen: [korb2, glas, zwei], regt: [glas, zwei] };
});
aufgabe('baustelle', 'position', 'werkstatt', werkstatt.position, 4.7, (s) => {
  const farbe = ['rot', 'blau', 'blau', 'rot', 'rot', 'blau'];
  const wo = (i) => [(i % 3) * 1.25 - 1.25, -0.7, i < 3 ? hoch(1.12) : 0];
  const wand = farbe.map((f, i) => s(D.kachel({ farbe: f }), ...wo(i)));
  const luecken = [1, 2, 3].map((i) => s(D.rahmen(1.2, 1.08), ...wo(i)));
  const lose = [1, 3].map((i, k) => s(D.kachel({ farbe: farbe[i] }), k * 1.5 - 0.75, 1.2));
  return { heil: wand, offen: [wand[0], wand[4], wand[5], ...luecken, ...lose], regt: lose };
});

// ---- Schnee: der Bahnhof ----

/** Gleise liegen immer da; der Zug kommt und fährt. */
const wagen = (farbe) => quer(F.wagen(farbe));
const zug = (s, x) => {
  s(F.schienen(), 0, -0.75, 0.01);
  return s(quer(F.lok()), x, -0.8);
};
aufgabe('gleis', 'number-sequence', 'number-sequence', depot['number-sequence'], 5.1, (s) => {
  const lok = zug(s, -4.5);
  const reihe = viele(4, (i) => s(wagen(F.FARBE.blau), -2.5 + i * 1.7, -0.8));
  const lose = s(wagen(F.FARBE.blau), 0.8, 1.6);
  return { lok, heil: [lok, ...reihe], offen: [lok, reihe[0], reihe[1], reihe[3], lose], regt: [lok, lose] };
});
aufgabe('gleis', 'count-back', 'number-sequence', depot['count-back'], 5.1, (s) => {
  const lok = zug(s, -4.5);
  const reihe = viele(4, (i) => s(wagen(F.FARBE.wald), -2.5 + i * 1.7, -0.8));
  const lose = s(wagen(F.FARBE.wald), -0.8, 1.6);
  return { lok, heil: [lok, ...reihe], offen: [lok, reihe[0], reihe[2], reihe[3], lose], regt: [lok, lose] };
});
aufgabe('gleis', 'one-more', 'number-sequence', depot['one-more'], 5, (s) => {
  const lok = zug(s, -4.5);
  const gross = s(mal(wagen(F.FARBE.blau), 2.3), -1.6, -0.8);
  const drin = viele(3, (i) => s(mal(F.kueken(), 1.15), -2.1 + i * 0.5, -0.8, 1));
  const wartet = s(mal(F.kueken(), 1.35), 1.6, 0.2);
  return { lok, heil: [lok, gross, ...drin], offen: [lok, gross, ...drin, wartet], regt: [wartet] };
});
aufgabe('gleis', 'ordinal', 'ordinal', bahnsteig.ordinal, 4.7, (s) => {
  const lok = zug(s, -3.9);
  const reihe = viele(3, (i) => s(wagen(F.FARBE.gelb), -1.9 + i * 1.7, -0.8));
  const gast = s(
    mal(F.figur({ fell: 0xb0703c, bauch: 0xe9c9a0, kleid: F.FARBE.gelb, ohren: 'spitz' }), 0.85),
    0.4,
    1.4,
  );
  return { lok, heil: [lok, ...reihe], offen: [lok, ...reihe, gast], regt: [gast] };
});
aufgabe('bahnhof', 'numerals', 'ordinal', bahnsteig.numerals, 4.7, (s) => {
  const faecher = [1, 2, 3].map((n, i) => s(D.fach(n), i * 1.65 - 1.65, -0.8));
  const [drin, lose] = [s(D.koffer(2), 0, -0.72, 0.15), s(D.koffer(2), 0, 1.2)];
  return { heil: [...faecher, drin], offen: [...faecher, lose], regt: [lose] };
});
aufgabe('bahnhof', 'clock', 'ordinal', bahnsteig.clock, 4.7, (s) => {
  const gut = s(D.uhr(3, true), 0, -0.9);
  const schief = s(neig(D.uhr(3, true), 0.35), 0, -0.9, 0.2);
  return { heil: [gut], offen: [schief], regt: [schief] };
});
aufgabe('bahnhof', 'first-then', 'ordinal', bahnsteig['first-then'], 4.7, (s) => {
  const rahmen = viele(3, (i) => s(D.rahmen(1.7, 1.7), i * 2.1 - 2.1, -0.5));
  const bilder = viele(3, (i) => s(D.geschichte('blume', i), i * 2.1 - 2.1, -0.4));
  const lose = [2, 0].map((n, i) => s(D.geschichte('blume', n), i * 2.2 - 1.1, 1.5));
  return { heil: bilder, offen: [...rahmen, ...lose], regt: lose };
});

// ---- Herbst: die Bäckerei ----

const kekse = (s, n, wo) => viele(n, (i) => s(D.keks(), wo(i).x, wo(i).z));
aufgabe('blech', 'complete', 'baeckerei', baeckerei.complete, 4.6, (s) => {
  const [blech, k] = [s(D.blech(0, 4.6, 2.2), 0, -0.75), kekse(s, 5, zelle)];
  const lose = viele(2, (i) => s(D.keks(), i * 0.9 - 0.45, 1.5));
  return { heil: [blech, ...k], offen: [blech, ...k.slice(0, 2), ...lose], regt: lose };
});
aufgabe('blech', 'five-friends', 'baeckerei', baeckerei['five-friends'], 4.8, (s) => {
  const [blech, k] = [s(D.blech(5, 4.6, 1.2), 0, -0.75), kekse(s, 5, einReihig)];
  return { heil: [blech, ...k], offen: [blech, ...k.slice(0, 3)], regt: k.slice(0, 3) };
});
aufgabe('blech', 'ten-friends', 'baeckerei', baeckerei['ten-friends'], 4.8, (s) => {
  const [blech, k] = [s(D.blech(10, 4.6, 2), 0, -0.75), kekse(s, 10, zelle)];
  return { heil: [blech, ...k], offen: [blech, ...k.slice(0, 6)], regt: k.slice(0, 6) };
});
aufgabe('blech', 'five-frame', 'baeckerei', baeckerei['five-frame'], 4.8, (s) => {
  const blech = s(D.blech(0, 4.6, 2.4), 0, -0.75);
  const drauf = [-1.5, -0.85].map((z) => s(D.stange(5), 0, z));
  const lose = [s(D.stange(5), -1, 1.4), s(D.stange(1), 1.2, 1.4)];
  return { heil: [blech, ...drauf], offen: [blech, ...lose], regt: lose };
});
aufgabe('baeren', 'share', 'baeckerei', baeckerei.share, 4.6, (s) => {
  const baeren = [0xe4513d, 0x3b7dd8].map((f, i) => s(baer(f), i * 2.7 - 1.35, -1.8));
  const teller = [-1.35, 1.35].map((x) => s(D.teller(1.2), x, -0.4));
  const k = [-1.35, 1.35].flatMap((x) => kekse(s, 2, aufTeller(x + 0.28, -0.1)));
  return { heil: [...baeren, ...teller, ...k], offen: [...baeren, ...teller], regt: baeren };
});
aufgabe('baeren', 'split', 'baeckerei', baeckerei.split, 4.6, (s) => {
  const teller = [-1.85, 1.85].map((x) => s(D.teller(1.35), x, -0.3));
  const k = [2, 3].flatMap((n, t) => kekse(s, n, aufTeller([-1.85, 1.85][t], -0.1)));
  const lose = viele(3, (i) => s(D.keks(), i * 0.9 - 0.9, 1.5));
  return { heil: [...teller, ...k], offen: [...teller, ...lose], regt: lose };
});
aufgabe('baeren', 'double', 'baeckerei', baeckerei.double, 4.8, (s) => {
  const baeren = [-1.4, 1.4].map((x) => s(baer(0x3b7dd8), x, -1.8));
  const teller = [-1.4, 1.4].map((x) => s(D.teller(1.2), x, -0.4));
  const k = [-1.4, 1.4].flatMap((x) => kekse(s, 3, aufTeller(x, -0.1)));
  return { heil: [...baeren, ...teller, ...k], offen: [...baeren, ...teller, ...k.slice(0, 3)], regt: baeren };
});
aufgabe('blech', 'take-away', 'baeckerei', baeckerei['take-away'], 4.8, (s) => {
  const [blech, k] = [s(D.blech(0, 4.6, 2.2), 0, -0.75), kekse(s, 5, zelle)];
  const vogel = s(mal(F.kueken(), 1.7), -3.2, 0.5);
  vogel.rotation.y = -Math.PI / 2;
  return { heil: [blech, ...k], offen: [blech, ...k, vogel], regt: [vogel] };
});

// ---- Blumen: der Garten ----

const beetreihe = (s, arten, abstand, z) => {
  const xs = reihe(arten.length, abstand);
  return [s(D.beet(arten.length, abstand), 0, z), ...arten.map((art, i) => s(D.pflanze(art), xs[i], z))];
};
const AB = ['tulpe', 'sonne', 'tulpe', 'sonne', 'tulpe', 'sonne'];
aufgabe('beet', 'pattern', 'garten', garten.pattern, 4.7, (s) => {
  const beet = beetreihe(s, AB, 1.08, -0.6);
  const luecke = s(D.rahmen(0.95, 1.2), 2.7, -0.6);
  const lose = ['tulpe', 'sonne'].map((art, i) => s(D.pflanze(art), i * 1.5 - 0.75, 1.3));
  return { heil: beet, offen: [...beet.slice(0, -1), luecke, ...lose], regt: lose };
});
aufgabe('beet', 'pattern-error', 'garten', garten['pattern-error'], 4.7, (s) => {
  const beet = beetreihe(s, AB, 0.98, -0.6);
  const falsch = s(neig(D.pflanze('glocke'), 0.3), 0.49, -0.6);
  return { heil: beet, offen: [...beet.filter((_, i) => i !== 4), falsch], regt: [falsch] };
});
aufgabe('beet', 'pattern-copy', 'garten', garten['pattern-copy'], 4.7, (s) => {
  const arten = ['stern', 'glocke', 'stern'];
  const [hinten, vorn] = [beetreihe(s, arten, 1.2, -2.4), beetreihe(s, arten, 1.2, 0)];
  const lose = s(D.pflanze('stern'), 0, 1.4);
  return { heil: [...hinten, ...vorn], offen: [...hinten, vorn[0], lose], regt: [lose] };
});
aufgabe('beet', 'pattern-transfer', 'garten', garten['pattern-transfer'], 4.7, (s) => {
  const beet = beetreihe(s, AB.slice(0, 4), 1.15, -1.9);
  const xs = reihe(4, 1.15);
  const tiere = ['biene', 'kaefer', 'biene', 'kaefer'].map((art, i) => s(D.tier(art), xs[i], -0.1));
  return { heil: [...beet, ...tiere], offen: [...beet, ...tiere.slice(0, 2)], regt: tiere.slice(0, 2) };
});
aufgabe('schmetterling', 'symmetry', 'werkstatt', werkstatt.symmetry, 4.7, (s) => {
  const falter = s(D.schmetterling(1), 0, -0.72);
  const y = hoch(0.32);
  const fluegel = [-1.95, -0.8, 0.8, 1.95].map((x, i) => s(D.kachel({ farbe: i % 3 ? 'gelb' : 'rot' }), x, -0.7, y));
  const lose = s(D.kachel({ farbe: 'gelb' }), 0.8, 1.3);
  return { heil: [falter, ...fluegel], offen: [falter, ...fluegel.slice(0, 2), lose], regt: [lose] };
});

/** Zu welcher Gruppe eine Fähigkeit gehört: In einer Gruppe kommt zuerst das Leichteste. */
export const gruppeVon = Object.fromEntries(
  STATIONEN.flatMap((s) => Object.entries(s.aufgaben).map(([id, a]) => [id, a.gruppe])),
);
/** Wo der Teich liegt und wo der Bach fließt: dort, wo die Plätze sie brauchen. */
export const TEICH = {
  mitte: platzVon('teich')
    .platz.clone()
    .add(V(0, 0, -5.8)),
  r: 4.9,
};
export const BACH = platzVon('bruecke')
  .platz.clone()
  .add(V(0, 0, -0.9));
