import { Spiel } from './spiel/spiel.js';
import { zeigeBeobachtung } from './spiel/beobachten.js';

const $ = (id) => document.getElementById(id);
const blasen = new Map();

const ui = {
  aufgabe: (an) => ($('zurueck').hidden = !an),
  hand(p) {
    $('hand').hidden = !p;
    if (p) $('hand').style.transform = `translate(${p.x}px, ${p.y}px)`;
  },
  blasen(liste) {
    for (const [skill, b] of blasen) if (!liste.some((o) => o.skill === skill && !o.drin)) b.hidden = true;
    for (const o of liste) {
      if (o.drin) continue;
      let b = blasen.get(o.skill);
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.className = 'blase';
        b.innerHTML = '<i></i><span></span>';
        b.querySelector('span').textContent = o.zeichen;
        b.setAttribute('aria-label', 'Dorthin laufen');
        b.onclick = () => spiel.geheZu(o.skill);
        blasen.set(o.skill, b);
        document.body.append(b);
      }
      b.hidden = false;
      b.style.transform = `translate(${o.x - 38}px, ${o.y - 38}px)`;
      b.querySelector('i').style.transform = `rotate(${o.winkel}rad)`;
    }
  },
};

let spiel = null;
try {
  spiel = new Spiel($('welt'), ui);
} catch (e) {
  console.error(e);
  $('geht-nicht').hidden = false;
}

if (spiel) {
  $('zurueck').onclick = () => spiel.verlasse();

  // Die Beobachtungsseite öffnet sich erst nach zwei Sekunden Drücken, damit kein Kind hineingerät.
  let halten = 0;
  const knopf = $('erwachsene');
  const los = () => (clearTimeout(halten), knopf.classList.remove('haelt'));
  knopf.addEventListener('pointerdown', () => {
    knopf.classList.add('haelt');
    halten = setTimeout(() => (los(), zeigeBeobachtung($('beobachtung'), spiel)), 2000);
  });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) knopf.addEventListener(e, los);
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  let vorher = performance.now();
  const bild = (jetzt) => {
    const dt = Math.min(0.1, (jetzt - vorher) / 1000);
    vorher = jetzt;
    if ($('beobachtung').hidden) spiel.tick(dt);
    requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
  window.__spiel = spiel; // für die Browser-Tests
}
