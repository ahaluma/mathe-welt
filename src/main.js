import { Spiel } from './spiel/spiel.js';
import { zeigeBeobachtung } from './spiel/beobachten.js';
import { zeigeStartbild } from './spiel/startbild.js';
import { ladeKunst, svg } from './spiel/kunst.js';
import { setzeTon, tonAn } from './spiel/ton.js';
import { ladeStand } from './spiel/belohnung.js';
import * as speicher from './spiel/speicher.js';

const $ = (id) => document.getElementById(id);
const blasen = new Map();

let lage = '';
const ui = {
  /** Welche Knöpfe zu sehen sind; `uebrig`: so viele Dinge stecken in der Tasche; `neues`: Haus oder Boot wartet. */
  lage(daheim, zustand, uebrig, sterne, neues) {
    const neu = [daheim, zustand, uebrig, sterne, neues].join();
    if (neu === lage) return;
    lage = neu;
    const frei = zustand === 'welt';
    $('zur-insel').hidden = !(frei && !daheim);
    $('tasche').hidden = $('schrank').hidden = $('zum-start').hidden = !(frei && daheim);
    $('sterne').hidden = !frei;
    $('sterne').querySelector('b').textContent = sterne;
    $('zur-insel').querySelector('.neu').hidden = !neues;
    $('fertig').hidden = $('ablage').hidden = zustand !== 'schmuecken';
    for (const id of ['zur-insel', 'tasche']) {
      const z = $(id).querySelector('.zahl');
      z.textContent = uebrig;
      z.hidden = uebrig < 1;
    }
  },
  taschenhoehe: () => $('ablage').offsetHeight,
  tasche(liste) {
    const da = $('ablage');
    const weit = da.scrollLeft;
    // Knöpfe bleiben dieselben, solange ein Finger ein Ding herauszieht.
    for (const b of [...da.children]) if (!liste.some((t) => t.k === b.dataset.k)) b.hidden = true;
    for (const { k, n, bild } of liste) {
      let b = da.querySelector(`[data-k="${k}"]`);
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.dataset.k = k;
        b.setAttribute('aria-label', 'Aufstellen');
        b.append(Object.assign(new Image(), { alt: '', draggable: false }));
        b.append(Object.assign(document.createElement('span'), { className: 'zahl' }));
        zieheHeraus(b, k);
        da.append(b);
      }
      b.hidden = false;
      if (b.firstChild.src !== bild) b.firstChild.src = bild; // ein Geschenk wird mit der Zeit schöner
      b.querySelector('.zahl').textContent = n;
      b.querySelector('.zahl').hidden = n < 2;
    }
    da.scrollLeft = weit;
  },
  aufgabe(an) {
    $('zurueck').hidden = !an;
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
        b.innerHTML = `<i></i><span>${svg(o.zeichen)}</span>`;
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

/** Antippen stellt das Ding auf, nach oben ziehen trägt es am Finger auf die Insel; seitwärts rollt die Tasche. */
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
    spiel.nimmAusTasche(k, e.clientX, e.clientY);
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
const gehtNicht = (e) => {
  console.error(e);
  $('geht-nicht').hidden = false;
};

/** Der Fuchs auf Platz `i` geht auf seine Insel. */
function los(i) {
  tonAn();
  speicher.waehle(i);
  // Erst nach dem nächsten Bild, damit der Fuchs noch hüpft, bevor die Welt gebaut wird.
  setTimeout(async () => {
    try {
      await ladeStand(speicher.lade());
      spiel = new Spiel($('welt'), ui);
    } catch (e) {
      return gehtNicht(e);
    } finally {
      $('start').hidden = $('erwachsene').hidden = $('ton').hidden = true;
    }
    let vorher = performance.now();
    const bild = (jetzt) => {
      const dt = Math.min(0.1, (jetzt - vorher) / 1000);
      vorher = jetzt;
      spiel.tick(dt);
      requestAnimationFrame(bild);
    };
    requestAnimationFrame(bild);
    window.__spiel = spiel; // für die Browser-Tests
  }, 350);
}

$('zurueck').onclick = () => spiel.verlasse();
$('zur-insel').onclick = () => spiel.geheHeim();
$('tasche').onclick = () => spiel.schmuecke(true);
$('schrank').onclick = () => spiel.zeigeSchrank();
$('sterne').onclick = () => spiel.zeigeSterne();
$('fertig').onclick = () => spiel.schmuecke(false);
$('zum-start').onclick = () => window.location.reload(); // gespeichert ist schon alles
for (const b of document.querySelectorAll('[data-bild]')) b.insertAdjacentHTML('afterbegin', svg(b.dataset.bild));

const zeigeTon = () => {
  setzeTon(speicher.ton());
  $('ton').innerHTML = svg(speicher.ton() ? 'kTon' : 'kStumm');
};
$('ton').onclick = () => {
  speicher.setzeTon(!speicher.ton());
  zeigeTon();
};
zeigeTon();

// Die Seite für Erwachsene öffnet sich erst nach zwei Sekunden Drücken, damit kein Kind hineingerät.
let halten = 0;
const knopf = $('erwachsene');
const lass = () => (clearTimeout(halten), knopf.classList.remove('haelt'));
const startbild = () => zeigeStartbild($('start'), los);
knopf.addEventListener('pointerdown', () => {
  knopf.classList.add('haelt');
  halten = setTimeout(() => (lass(), zeigeBeobachtung($('beobachtung'), startbild)), 2000);
});
for (const e of ['pointerup', 'pointerleave', 'pointercancel']) knopf.addEventListener(e, lass);
document.addEventListener('contextmenu', (e) => e.preventDefault());

ladeKunst().then(startbild, gehtNicht);
