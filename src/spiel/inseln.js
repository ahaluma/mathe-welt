import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Die Welt als Inseln: in der Mitte die Heimatinsel des Kindes, darum sechs Landschaften.
 * Jede Insel ist ein Oval: `mitte`, Halbachsen `rx` und `rz`.
 */
export const INSELN = {
  heim: { mitte: V(0, 0, 0), rx: 9.2, rz: 6.6 },
  wiese: { mitte: V(-30, 0, 0), rx: 14.5, rz: 17 },
  wald: { mitte: V(-16.5, 0, -30), rx: 14, rz: 13.5 },
  wueste: { mitte: V(16.5, 0, -30), rx: 14, rz: 13.5 },
  schnee: { mitte: V(30, 0, 0), rx: 14.5, rz: 17 },
  blumen: { mitte: V(16.5, 0, 30), rx: 14, rz: 13.5 },
  herbst: { mitte: V(-16.5, 0, 33.5), rx: 14, rz: 17 },
};
/** So weit ist der Schienenring von der Mitte weg. */
export const GLEIS = 57;

/**
 * Brücken: zwei Inseln und wo die Brücke auf jeder ankommt. Von der Heimatinsel aus und einmal außen herum.
 * Der letzte Steg führt vom Bahnhof zum Zug.
 */
export const BRUECKEN = [
  ['heim', 'wiese', -8.2, 0, -17, 0],
  ['heim', 'schnee', 8.2, 0, 17, 0],
  ['heim', 'wald', -4.5, -4.8, -11, -19.2],
  ['heim', 'wueste', 4.5, -4.8, 11, -19.2],
  ['heim', 'herbst', -4.5, 4.8, -11, 19.4],
  ['heim', 'blumen', 4.5, 4.8, 11, 19.2],
  ['wiese', 'wald', -24, -13.6, -22.5, -19.6],
  ['wald', 'wueste', -4, -30, 4, -30],
  ['wueste', 'schnee', 22.5, -19.6, 24, -13.6],
  ['schnee', 'blumen', 24, 13.6, 22.5, 19.6],
  ['blumen', 'herbst', 4, 31, -4, 31],
  ['herbst', 'wiese', -22.5, 19.8, -24, 13.6],
  ['schnee', null, 43, 0, GLEIS - 2, 0],
].map(([a, b, x1, z1, x2, z2]) => ({ inseln: [a, b], enden: [V(x1, 0, z1), V(x2, 0, z2)] }));

/** Die Heimatinsel wächst in Stufen, und ihre Brücken rücken mit. Alle anderen Inseln bleiben, wie sie sind. */
const klein = { rx: INSELN.heim.rx, rz: INSELN.heim.rz };
const anfang = BRUECKEN.map((b) => b.enden[0].clone());
export const HEIMSTUFEN = 5;
export function wachseHeim(stufe) {
  const { heim } = INSELN;
  heim.rx = klein.rx + stufe * 0.75;
  heim.rz = klein.rz + stufe * 0.55;
  BRUECKEN.forEach((b, i) => {
    if (b.inseln[0] === 'heim')
      b.enden[0].set((anfang[i].x * heim.rx) / klein.rx, 0, (anfang[i].z * heim.rz) / klein.rz);
  });
}
export const BREITE = 1.15; // halbe Breite einer Brücke

const LAND = 0.955; // so weit nach außen kann man auf einer Insel gehen

/** 0 in der Mitte einer Insel, 1 am Rand. */
export const mass = (name, p) => {
  const { mitte, rx, rz } = INSELN[name];
  return Math.hypot((p.x - mitte.x) / rx, (p.z - mitte.z) / rz);
};

/** Der nächste Punkt auf der Mittellinie einer Brücke und wie weit er weg ist. */
function aufBruecke({ enden: [a, b] }, p) {
  const ab = b.clone().sub(a);
  const t = Math.min(1, Math.max(0, p.clone().setY(0).sub(a).dot(ab) / ab.lengthSq()));
  const q = a.clone().addScaledVector(ab, t);
  return { q, d: Math.hypot(p.x - q.x, p.z - q.z) };
}

/** Auf welcher Insel ein Punkt liegt; auf einer Brücke oder im Wasser null. */
export const inselVon = (p) => Object.keys(INSELN).find((n) => mass(n, p) <= 1) ?? null;

/** Hält einen Punkt an Land: auf den Inseln und Brücken. Wer ins Wasser zeigt, kommt ans nächste Ufer. */
export function anLand(p) {
  p.y = 0;
  const namen = Object.keys(INSELN);
  if (namen.some((n) => mass(n, p) <= LAND)) return p;
  const orte = namen.map((n) => {
    const { mitte } = INSELN[n];
    return p.clone().sub(mitte).multiplyScalar(LAND / mass(n, p)).add(mitte); // prettier-ignore
  });
  for (const b of BRUECKEN) {
    const { q, d } = aufBruecke(b, p);
    if (d <= BREITE - 0.35) return p;
    orte.push(
      q.add(
        p
          .clone()
          .sub(q)
          .multiplyScalar((BREITE - 0.35) / d),
      ),
    );
  }
  return p.copy(orte.reduce((a, b) => (a.distanceToSquared(p) <= b.distanceToSquared(p) ? a : b)));
}

/** Der kürzeste Weg über die Brücken: die Punkte, zu denen man der Reihe nach geht, am Ende das Ziel. */
export function wegNach(von, nach) {
  const wo = (p) => {
    const insel = inselVon(p);
    if (insel) return { insel };
    return { bruecke: BRUECKEN.reduce((a, b) => (aufBruecke(a, p).d <= aufBruecke(b, p).d ? a : b)) };
  };
  const [s, z] = [wo(von), wo(nach)];
  if (s.insel === z.insel && s.bruecke === z.bruecke) return [nach.clone()];
  const knoten = [
    { p: von, ...s, kosten: 0, vor: null },
    ...BRUECKEN.flatMap((b) => b.enden.map((p, i) => ({ p, insel: b.inseln[i], bruecke: b, kosten: Infinity }))),
    { p: nach, ...z, kosten: Infinity },
  ];
  const ziel = knoten.at(-1);
  const verbunden = (a, b) => (a.insel && a.insel === b.insel) || (a.bruecke && a.bruecke === b.bruecke);
  const offen = new Set(knoten);
  while (offen.size) {
    const k = [...offen].reduce((a, b) => (a.kosten <= b.kosten ? a : b));
    if (k === ziel) break;
    offen.delete(k);
    for (const n of offen) {
      const kosten = k.kosten + k.p.distanceTo(n.p);
      if (verbunden(k, n) && kosten < n.kosten) Object.assign(n, { kosten, vor: k });
    }
  }
  const punkte = [];
  for (let k = ziel; k.vor; k = k.vor) punkte.unshift(k.p.clone());
  return punkte;
}
