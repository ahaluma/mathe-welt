import { svg, svgAus } from './kunst.js';
import { fuchsEintrag } from './fuchsinseln/art.js';
import { eingezogen } from './freunde.js';
import * as speicher from './speicher.js';

const SCHAL = ['blauem', 'rotem', 'grünem'];

/** Das Startbild: drei Füchse auf ihren Inseln, jeder mit eigenem Spielstand. `los(i)` nach dem Antippen. */
export function zeigeStartbild(box, los) {
  const el = (tag, className, html = '') => Object.assign(document.createElement(tag), { className, innerHTML: html });
  const himmel = el('div', 'himmel');
  himmel.append(
    el('i', 'sonne'),
    el('i', 'wolke eins', svg('wolke')),
    el('i', 'wolke zwei', svg('wolke')),
    el('i', 'ballon', svg('ballon')),
    el('i', 'meer'),
    el('i', 'boot', svg('boot')),
  );
  const titel = el('h1', '');
  titel.append('Fuchsinseln', Object.assign(el('small', ''), { textContent: 'mini' }));
  const reihe = el('div', 'fuechse');
  speicher.plaetze().forEach((p, i) => {
    const b = el('button', 'fuchs');
    b.type = 'button';
    b.setAttribute('aria-label', p.name || `Fuchs mit ${SCHAL[i]} Halstuch`);
    const tiere = el('span', 'tiere', eingezogen(p.gewachsen).slice(0, 3).map((t) => svg(t + '-smile')).join('')); // prettier-ignore
    b.append(el('span', 'insel', svg('insel')), el('span', 'figur', svgAus(fuchsEintrag('smile', p.look))), tiere);
    if (p.name) b.append(Object.assign(el('span', 'name'), { textContent: p.name }));
    b.onclick = () => {
      if (box.classList.contains('geht')) return;
      box.classList.add('geht');
      b.querySelector('.figur').innerHTML = svgAus(fuchsEintrag('joy', p.look));
      b.classList.add('froh');
      los(i);
    };
    reihe.append(b);
  });
  // Wer zögert, sieht eine Hand, die auf den ersten Fuchs tippt.
  reihe.firstChild.append(el('span', 'zeig', svg('hand')));
  box.classList.remove('geht');
  box.replaceChildren(himmel, titel, reihe);
  box.hidden = false;
}
