import { VORWISSEN } from '../core/vorwissen.js';
import skills from '../data/skills.json';
import { AUFGABEN } from '../aufgaben/aufgaben.js';
import { isClean } from '../core/uebernommen/learner.js';
import { kindAus } from './spiel.js';
import * as speicher from './speicher.js';

const HILFE = ['', 'Hand', 'Glühwürmchen half', 'fast gelöst'];
const uhr = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

const el = (tag, text, more = {}) => Object.assign(document.createElement(tag), { textContent: text ?? '', ...more });

/** Die Seite für Erwachsene: Namen, was jedes Kind gespielt hat und was das Spiel daraus schließt. */
export function zeigeBeobachtung(box, danach) {
  const inhalt = el('div', '', { className: 'blatt' });
  const kopf = el('div', '', { className: 'knoepfe' });
  const zu = el('button', 'Zurück zum Spiel', { type: 'button' });
  zu.onclick = () => ((box.hidden = true), danach());
  kopf.append(zu);
  inhalt.append(el('h1', 'Für Erwachsene'), kopf);
  inhalt.append(el('p', 'Jedes Kind wählt auf dem Startbild seinen eigenen Fuchs. Alles bleibt auf diesem Gerät.'));

  speicher.plaetze().forEach((p, i) => {
    const teil = el('section');
    teil.append(el('h2', `Fuchs mit ${['blauem', 'rotem', 'grünem'][i]} Halstuch`));
    const zeile = el('div', '', { className: 'knoepfe' });
    const name = el('input', '', { value: p.name, maxLength: 14, placeholder: 'Name' });
    name.setAttribute('aria-label', 'Name');
    name.oninput = () => speicher.nenne(i, name.value);
    const neu = el('button', 'Neu anfangen', { type: 'button', className: 'leise', hidden: !p.gespielt.length });
    neu.onclick = () => {
      // Zweimal tippen statt eines Fensters, das nachfragt.
      if (!neu.dataset.sicher) {
        neu.dataset.sicher = '1';
        neu.textContent = 'Insel und Fortschritt wirklich löschen? Nochmal tippen';
        return;
      }
      speicher.neuAnfangen(i);
      zeigeBeobachtung(box, danach);
    };
    zeile.append(name, neu);
    teil.append(zeile);
    if (p.gespielt.length) teil.append(...einschaetzung(kindAus(structuredClone(p))));
    teil.append(...protokoll(p));
    inhalt.append(teil);
  });
  for (const k of [...speicher.frueher()].reverse())
    inhalt.append(
      el('h2', `Früher: ${k.name || `Kind ${k.nummer}`}, ${new Date(k.seit).toLocaleDateString('de-DE')}`),
      ...protokoll(k),
    );
  box.replaceChildren(inhalt);
  box.scrollTop = 0;
  box.hidden = false;
}

function einschaetzung(kind) {
  const { vorwissen } = kind;
  const erkannt = el(
    'p',
    vorwissen
      ? `Das Spiel lernt das Kind noch kennen (${vorwissen.seen.length} von höchstens ${VORWISSEN.max} Aufgaben).`
      : 'Das Vorwissen ist erkannt. Die Stufen passen sich weiter an.',
  );
  const stufen = el('ul');
  for (const id of Object.keys(AUFGABEN)) {
    const st = kind.learner.skills[id];
    const wert = vorwissen
      ? `kann vermutlich Stufe ${vorwissen.levelFor(id)}`
      : st.done
        ? 'alles gelernt'
        : st.level > 1
          ? `sicher bis Stufe ${st.level - 1}`
          : 'noch nichts sicher';
    stufen.append(
      el('li', `${skills[id].name}: spielt Stufe ${kind.leiter.stufe(id)} von ${skills[id].maxLevel}, ${wert}`),
    );
  }
  const mehr = el('details');
  mehr.append(el('summary', 'Einschätzung je Fähigkeit'), stufen);
  return [erkannt, mehr];
}

function protokoll(k) {
  if (!k.gespielt.length) return [el('p', 'Noch keine Aufgabe gespielt.')];
  const t = el('table');
  const zeile = (tag, zellen) => {
    const tr = el('tr');
    tr.append(...zellen.map((z) => el(tag, z)));
    return tr;
  };
  t.append(zeile('th', ['Zeit', 'Aufgabe', 'Stufe', 'Ergebnis', 'Dauer']));
  for (const r of k.gespielt.slice().reverse()) {
    const wie = !r.solved
      ? 'abgebrochen'
      : isClean(r)
        ? 'sofort richtig'
        : [r.mistakes && `${r.mistakes} Fehler`, HILFE[r.maxHelp]].filter(Boolean).join(', ');
    t.append(zeile('td', [uhr(r.at), skills[r.skill].name, String(r.difficulty), wie, `${r.seconds} s`]));
  }
  const weg = k.weg?.length ? [el('p', `Ohne Fehler weggegangen: ${k.weg.length}-mal`)] : [];
  return [t, ...weg];
}
