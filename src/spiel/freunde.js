import * as THREE from 'three';
import * as F from './formen.js';
import { kunstbild, papier } from './papier.js';
import { ablauf, gleite, hops, wachse } from './ablauf.js';
import { ton } from './ton.js';
import { INSELN } from './inseln.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Tierfreunde: An jedem Spielort wartet ein Tier. Ist dem Ort zum ersten Mal geholfen, zieht es auf die
 * Hauptinsel. Wer schon da ist, ergibt sich aus dem, was im Tal gewachsen ist, und braucht keinen eigenen
 * Spielstand.
 */
export const FREUNDE = {
  sort: 'bunny',
  'one-to-one': 'frog',
  count: 'chick',
  'number-sequence': 'penguin',
  ordinal: 'seal',
  werkstatt: 'mouse',
  garten: 'parrot',
  baeckerei: 'monkey',
  markt: 'turtle',
};
const ORTE = Object.keys(FREUNDE);
/** Das Andenken, das der Freund beim Einzug mitbringt, wie in Fuchsinseln. */
export const ANDENKEN = {
  bunny: 'sunflower',
  frog: 'umbrella',
  chick: 'sandcastle',
  penguin: 'snowpine',
  seal: 'sled',
  mouse: 'hive',
  parrot: 'hammock',
  monkey: 'jungle',
  turtle: 'cactus',
};
/** Hier wohnt der Freund von jedem Ort, am Rand der Hauptinsel neben den Brücken. */
export const DAHEIM = [
  [-7, 1.7],
  [-5.7, 2.9],
  [-6.2, -2.7],
  [6.2, -2.7],
  [7.3, 1.5],
  [5.5, 2.7],
  [-2.7, 4.9],
  [-1.3, 5.4],
  [2.9, 4.9],
].map(([x, z]) => INSELN.heim.mitte.clone().add(V(x, 0, z)));

/** Die Tiere, die nach diesem Spielstand schon auf der Hauptinsel wohnen. */
export const eingezogen = (gewachsen) => ORTE.filter((o) => gewachsen[o] > 0).map((o) => FREUNDE[o]);

export class Freunde {
  constructor(scene, stationen) {
    this.scene = scene;
    this.alle = new Map(
      stationen.map(({ waechst, platz }) => {
        const obj = F.tier(FREUNDE[waechst]);
        obj.scale.setScalar(0.85);
        obj.position.copy(platz).add(V(-3.5, 0, 2));
        scene.add(obj);
        return [waechst, { obj, daheim: false }];
      }),
    );
  }

  lade(gewachsen) {
    for (const o of ORTE) if (gewachsen[o] > 0) this.#nachHause(o);
  }

  daheim(ort) {
    return this.alle.get(ort).daheim;
  }

  #nachHause(ort) {
    const f = this.alle.get(ort);
    f.daheim = true;
    f.obj.position.copy(DAHEIM[ORTE.indexOf(ort)]);
    f.obj.visible = true;
    F.freut(f.obj, true);
    return f.obj;
  }

  /** Zieht um: Das Tier erscheint auf der Hauptinsel und freut sich. Gibt den Ort für die Kamera zurück. */
  ziehtEin(ort) {
    const obj = this.#nachHause(ort);
    wachse(obj, { dur: 0.7, delay: 0.7 })
      .then(() => ton.fertig())
      .then(() => this.#freudig(obj, 3));
    return obj.position.clone();
  }

  #freudig(obj, mal) {
    hops(obj, { mal, hoch: 0.5 });
    for (let i = 0; i < mal; i++) {
      const herz = papier(kunstbild('herz', 0.011));
      const von = obj.position.clone().add(V((i - (mal - 1) / 2) * 0.55, 1.6, 0.1));
      herz.position.copy(von);
      herz.visible = false;
      this.scene.add(herz);
      ablauf
        .warte(0.001 + i * 0.15)
        .then(() => (herz.visible = true))
        .then(() => gleite(herz, von.clone().add(V(0, 1.3, 0)), { dur: 1 }))
        .then(() => herz.removeFromParent());
    }
  }

  /** Während an seinem Ort gespielt wird, macht das Tier Platz. */
  zeige(ort, an) {
    const f = this.alle.get(ort);
    if (!f.daheim) f.obj.visible = an;
  }

  tippe(ort) {
    ton.piep();
    this.#freudig(this.alle.get(ort).obj, 2);
  }

  tick(dt) {
    for (const { obj } of this.alle.values()) F.gehBewegung(obj, dt, 0);
  }
}
