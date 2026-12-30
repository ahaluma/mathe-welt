/** Alle Töne, im Browser erzeugt. Erst nach dem ersten Antippen darf es klingen. */
let ctx = null;
let laut = true;

export function setzeTon(an) {
  laut = an;
  if (!an) window.speechSynthesis?.cancel();
}

export function tonAn() {
  try {
    ctx ??= new (window.AudioContext ?? window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    ctx = null; // ohne Ton geht es auch
  }
}

/** Klänge der Seiten aus Fuchsinseln (Sterne, Geschenke, Hafen, Kleiderschrank), mit MIDI-Nummern wie dort. */
const midi = (m, at, dur, vol, type = 'triangle', to = null) =>
  note(440 * 2 ** ((m - 69) / 12), { at, dur, vol: vol / 2, type, to: to && 440 * 2 ** ((to - 69) / 12) });
const LEITER = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
export const sfx = {
  tap: () => midi(76, 0, 0.12, 0.2),
  count: (i) => midi(LEITER[Math.min(i, 10)], 0, 0.28, 0.28),
  no: () => (midi(57, 0, 0.2, 0.2), midi(54, 0.16, 0.3, 0.2)),
  win: () => [60, 64, 67, 72, 76].forEach((n, i) => midi(n, i * 0.09, 0.5, 0.28)),
  gift: () => [72, 76, 79, 84, 88].forEach((n, i) => midi(n, i * 0.07, 0.6, 0.2, 'sine')),
  splash: () => midi(70, 0, 0.35, 0.25, 'sine', 50),
  boost: () => midi(40, 0, 1.5, 0.35, 'sine', 64),
  drum: () => midi(45, 0, 0.28, 0.6, 'sine', 33),
  hop: () => midi(64, 0, 0.13, 0.2, 'sine', 76),
  leaf: () => midi(96, 0, 0.12, 0.08, 'sine', 84),
};

function note(freq, { at = 0, dur = 0.15, type = 'sine', vol = 0.12, to = null } = {}) {
  if (!ctx || !laut) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

const WORTE = [
  'null',
  'eins',
  'zwei',
  'drei',
  'vier',
  'fünf',
  'sechs',
  'sieben',
  'acht',
  'neun',
  'zehn',
  'elf',
  'zwölf',
];

export const ton = {
  /** Spricht ein Zahlwort, wo das Wort selbst die Aufgabe ist. Ohne deutsche Stimme bleibt es still. */
  sage(zahl, einheit = '') {
    if (!laut) return;
    const s = window.speechSynthesis;
    const stimme = s?.getVoices().find((v) => v.lang.startsWith('de'));
    if (!stimme) return;
    s.cancel();
    const wort = einheit && zahl === 1 ? 'ein' : WORTE[zahl];
    const u = new SpeechSynthesisUtterance(`${wort} ${einheit}`.trim());
    Object.assign(u, { voice: stimme, lang: stimme.lang, rate: 0.85 });
    s.speak(u);
  },
  schritt: () => note(190, { dur: 0.05, type: 'triangle', vol: 0.035 }),
  nimm: () => note(620, { dur: 0.08, to: 840 }),
  leg: () => note(420, { dur: 0.09, type: 'triangle', to: 300 }),
  passt: () => (note(660, { dur: 0.12 }), note(880, { at: 0.08, dur: 0.18 })),
  boing: () => note(310, { dur: 0.28, type: 'triangle', to: 140, vol: 0.16 }),
  glocke: () => (note(1320, { dur: 0.5 }), note(1980, { dur: 0.3, vol: 0.04 })),
  fertig: () => [523, 659, 784, 1047].forEach((f, i) => note(f, { at: i * 0.1, dur: 0.3 })),
  quak: () => [0, 0.16].forEach((at) => note(520, { at, dur: 0.12, type: 'sawtooth', to: 330, vol: 0.06 })),
  gack: () =>
    [0, 0.12, 0.24].forEach((at, i) => note(700 + 120 * i, { at, dur: 0.09, type: 'square', to: 520, vol: 0.03 })),
  piep: () => note(1700, { dur: 0.1, to: 2300, vol: 0.06 }),
  tuut: () =>
    [392, 494].forEach(
      (f) => (
        note(f, { dur: 0.3, type: 'square', vol: 0.03 }),
        note(f, { at: 0.4, dur: 0.55, type: 'square', vol: 0.03 })
      ),
    ),
  tschuff: () => note(120, { dur: 0.09, type: 'sawtooth', to: 70, vol: 0.05 }),
  raschel: () => [0, 0.05, 0.1].forEach((at) => note(2400, { at, dur: 0.05, type: 'triangle', to: 1500, vol: 0.03 })),
  hops: () => note(260, { dur: 0.3, type: 'triangle', to: 780, vol: 0.12 }),
};
