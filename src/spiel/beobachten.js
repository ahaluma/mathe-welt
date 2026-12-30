import { VORWISSEN } from '../core/vorwissen.js';
import skills from '../data/skills.json';
import { AUFGABEN } from '../aufgaben/aufgaben.js';
import { isClean } from '../core/uebernommen/learner.js';
import * as speicher from './speicher.js';

const HILFE = ['', 'Hand', 'Freund half', 'fast gelöst'];
const uhr = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

/** Die Seite für Erwachsene: was jedes Kind gespielt hat und was das Spiel daraus schließt. */
export function zeigeBeobachtung(box, spiel) {
  const el = (tag, text, more = {}) => Object.assign(document.createElement(tag), { textContent: text ?? '', ...more });
  const inhalt = el('div', '', { className: 'blatt' });
  const zu = el('button', 'Zurück zum Spiel', { type: 'button', onclick: () => (box.hidden = true) });
  const naechstes = el('button', 'Nächstes Kind, neues Tal', { type: 'button', className: 'leise' });
  naechstes.onclick = () => {
    // Zweimal tippen statt eines Fensters, das nachfragt.
    if (naechstes.dataset.sicher) spiel.neuesKind();
    naechstes.dataset.sicher = '1';
    naechstes.textContent = 'Wirklich neu anfangen? Nochmal tippen';
  };
  const kopf = el('div', '', { className: 'knoepfe' });
  kopf.append(zu, naechstes);
  inhalt.append(el('h1', 'Beobachtung'), kopf);

  const erkannt = el('p');
  const { vorwissen } = spiel.kind;
  erkannt.textContent = vorwissen
    ? `Das Spiel lernt das Kind noch kennen (${vorwissen.seen.length} von höchstens ${VORWISSEN.max} Aufgaben).`
    : 'Das Vorwissen ist erkannt. Die Stufen passen sich weiter an.';
  const stufen = el('ul');
  for (const id of Object.keys(AUFGABEN)) {
    const st = spiel.kind.learner.skills[id];
    const wert = vorwissen
      ? `kann vermutlich Stufe ${vorwissen.levelFor(id)}`
      : st.done
        ? 'alles gelernt'
        : st.level > 1
          ? `sicher bis Stufe ${st.level - 1}`
          : 'noch nichts sicher';
    stufen.append(
      el('li', `${skills[id].name}: spielt Stufe ${spiel.kind.leiter.stufe(id)} von ${skills[id].maxLevel}, ${wert}`),
    );
  }
  inhalt.append(erkannt, stufen);

  for (const k of speicher.kinder().reverse()) {
    inhalt.append(el('h2', `Kind ${k.nummer}, ${new Date(k.seit).toLocaleDateString('de-DE')}`));
    if (!k.gespielt.length) inhalt.append(el('p', 'Noch keine Aufgabe gespielt.'));
    else {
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
      inhalt.append(t);
    }
    if (k.weg?.length) inhalt.append(el('p', `Ohne Fehler weggegangen: ${k.weg.length}-mal`));
  }
  box.replaceChildren(inhalt);
  box.hidden = false;
}
