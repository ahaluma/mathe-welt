import { Spiel } from './spiel/spiel.js';
import { sternenhimmel, zehnertafel } from './spiel/sterne.js';
import { zeigeBeobachtung } from './spiel/beobachten.js';

const $ = (id) => document.getElementById(id);
const blasen = new Map();

let lage = '';
const ui = {
  /** Welche Knöpfe zu sehen sind; `uebrig`: so viele Dinge liegen in der Kiste. */
  lage({ daheim, zustand, uebrig, sterne, weit }) {
    const neu = [daheim, zustand, uebrig, sterne, weit].join();
    if (neu === lage) return;
    lage = neu;
    const frei = zustand === 'welt';
    $('zur-insel').hidden = !(frei && !daheim);
    $('kiste').hidden = $('weit').hidden = !(frei && daheim);
    $('weit').classList.toggle('an', weit);
    $('weit').setAttribute('aria-label', weit ? 'Wieder nah heran' : 'Die ganze Insel ansehen');
    $('sterne').hidden = !(frei && sterne);
    $('sterne').querySelector('.zahl').textContent = sterne;
    $('fertig').hidden = $('ablage').hidden = zustand !== 'schmuecken';
    for (const id of ['zur-insel', 'kiste']) {
      const z = $(id).querySelector('.zahl');
      z.textContent = uebrig;
      z.hidden = uebrig < 1;
    }
  },
  /** Die Zehnertafel mit dem neuen Stern; null räumt sie weg. */
  stern(n) {
    $('tafel').hidden = !n;
    if (n) $('tafel').replaceChildren(zehnertafel(((n - 1) % 10) + 1, true));
  },
  /** Ein Paket zum Antippen. */
  paket(an) {
    $('paket').hidden = !an;
  },
  /** Das Geschenk erscheint groß und fliegt in die Kiste; `alt` zeigt daneben, wie es vorher war. */
  geschenk(bild, alt) {
    const g = $('geschenk');
    g.querySelector('.neu').src = bild;
    g.classList.toggle('besser', Boolean(alt));
    if (alt) g.querySelector('.alt').src = alt;
    g.hidden = false;
    g.classList.remove('fliegt');
    void g.offsetWidth; // damit die Bewegung wieder von vorn beginnt
    g.classList.add('fliegt');
    g.onanimationend = (e) => e.target === g && (g.hidden = true);
  },
  kistenhoehe: () => $('ablage').offsetHeight,
  kiste(liste) {
    const da = $('ablage');
    const weit = da.scrollLeft;
    // Knöpfe bleiben dieselben, solange ein Finger ein Ding herauszieht.
    for (const b of [...da.children]) if (!liste.some((t) => t.k === b.dataset.k)) b.hidden = true;
    for (const { k, bild } of liste) {
      let b = da.querySelector(`[data-k="${k}"]`);
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.dataset.k = k;
        b.setAttribute('aria-label', 'Aufstellen');
        b.append(Object.assign(new Image(), { src: bild, alt: '', draggable: false }));
        zieheHeraus(b, k);
        da.append(b);
      }
      b.hidden = false;
      b.firstChild.src = bild;
    }
    da.scrollLeft = weit;
  },
  aufgabe(an) {
    $('zurueck').hidden = !an;
    if (an) $('geschenk').hidden = true; // sonst verdeckt es die nächste Aufgabe
  },
  hand(p) {
    $('hand').hidden = !p;
    if (p) $('hand').style.transform = `translate(${p.x}px, ${p.y}px)`;
  },
  blasen(liste) {
    for (const [id, b] of blasen) if (!liste.some((o) => o.id === id && !o.drin)) b.hidden = true;
    for (const o of liste) {
      if (o.drin) continue;
      let b = blasen.get(o.id);
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.className = 'blase';
        b.innerHTML = '<i></i><span></span>';
        b.querySelector('span').textContent = o.zeichen;
        b.setAttribute('aria-label', 'Dorthin laufen');
        b.onclick = () => spiel.geheZu(o.id);
        blasen.set(o.id, b);
        document.body.append(b);
      }
      b.hidden = false;
      b.style.transform = `translate(${o.x - 38}px, ${o.y - 38}px)`;
      b.querySelector('i').style.transform = `rotate(${o.winkel}rad)`;
    }
  },
};

/** Antippen stellt das Ding auf, nach oben ziehen trägt es am Finger auf die Insel; seitwärts rollt die Kiste. */
function zieheHeraus(b, k) {
  let finger = null;
  b.addEventListener('pointerdown', (e) => {
    if (finger) return;
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY, zieht: false };
    b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger?.id) return;
    if (finger.zieht) return spiel.zieheDing(e.clientX, e.clientY);
    const [dx, dy] = [e.clientX - finger.x, e.clientY - finger.y];
    if (dy > -14 && Math.hypot(dx, dy) > 14) finger.rollt = true;
    if (dy > -14 || Math.abs(dx) > -dy * 2) return;
    finger.zieht = true;
    spiel.nimmAusKiste(k, e.clientX, e.clientY);
  });
  const los = (e) => {
    if (e.pointerId !== finger?.id) return;
    const { zieht, rollt } = finger;
    finger = null;
    if (zieht) spiel.lassDing(e.clientY);
    else if (e.type === 'pointerup' && !rollt) spiel.stelleAuf(k);
  };
  b.addEventListener('pointerup', los);
  b.addEventListener('pointercancel', los);
  // Mit der Tastatur geht es auch.
  b.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && spiel.stelleAuf(k));
}

let spiel = null;
try {
  spiel = new Spiel($('welt'), ui);
} catch (e) {
  console.error(e);
  $('geht-nicht').hidden = false;
}

if (spiel) {
  $('zurueck').onclick = () => spiel.verlasse();
  $('zur-insel').onclick = () => spiel.geheHeim();
  $('kiste').onclick = () => spiel.schmuecke(true);
  $('weit').onclick = () => spiel.schaueWeit();
  $('paket').onclick = () => spiel.packeAus?.();
  $('sterne').onclick = () => {
    $('himmel').replaceChildren(...sternenhimmel(spiel.stand.sterne));
    $('himmel').hidden = false;
    $('himmel').focus({ preventScroll: true });
  };
  $('himmel').onclick = $('himmel').onkeydown = () => ($('himmel').hidden = true);
  $('fertig').onclick = () => spiel.schmuecke(false);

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
    if ($('beobachtung').hidden && $('himmel').hidden) spiel.tick(dt);
    requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
  window.__spiel = spiel; // für die Browser-Tests
}
