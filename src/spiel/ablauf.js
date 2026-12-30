/** Bewegungen über die Zeit. `ablauf.tick(dt)` läuft in jedem Bild einmal. */
const running = new Set();

export const weich = (t) => t * t * (3 - 2 * t);
export const federnd = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export const ablauf = {
  tick(dt) {
    for (const a of [...running]) {
      a.t += dt;
      if (a.t < 0) continue;
      const k = Math.min(1, a.t / a.dur);
      a.step(a.ease(k), k);
      if (k === 1) {
        running.delete(a);
        a.done();
      }
    }
  },
  /** Ruft `step` von 0 bis 1 auf; das Versprechen löst sich am Ende. */
  lauf(dur, step, { delay = 0, ease = weich } = {}) {
    return new Promise((done) => running.add({ t: -delay, dur, step, ease, done }));
  },
  warte: (dur) => ablauf.lauf(dur, () => {}),
};

/** Bewegt ein Ding nach `to` (im Raum seines Elternteils), auf Wunsch im Bogen. */
export function gleite(obj, to, { dur = 0.35, hoch = 0, delay = 0, ease = weich } = {}) {
  let from = null;
  return ablauf.lauf(
    dur,
    (k, t) => {
      from ??= obj.position.clone();
      obj.position.lerpVectors(from, to, k);
      obj.position.y += Math.sin(Math.PI * t) * hoch;
    },
    { delay, ease },
  );
}

export function hops(obj, { hoch = 0.5, dur = 0.4, mal = 1, delay = 0 } = {}) {
  let y = null;
  return ablauf.lauf(
    dur * mal,
    (_, t) => {
      y ??= obj.position.y;
      obj.position.y = t === 1 ? y : y + Math.abs(Math.sin(Math.PI * mal * t)) * hoch;
    },
    { delay },
  );
}

export function wackel(obj, { dur = 0.5, stark = 0.25 } = {}) {
  const z = obj.userData.ruheZ ?? (obj.userData.ruheZ = obj.rotation.z);
  return ablauf.lauf(dur, (_, t) => {
    obj.rotation.z = z + Math.sin(t * Math.PI * 6) * stark * (1 - t);
  });
}

export function wachse(obj, { dur = 0.6, delay = 0 } = {}) {
  const s = obj.scale.clone();
  obj.scale.setScalar(0.001);
  return ablauf.lauf(dur, (k) => obj.scale.copy(s).multiplyScalar(Math.max(0.001, k)), { delay, ease: federnd });
}
