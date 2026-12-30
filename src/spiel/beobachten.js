import { VORWISSEN } from '../core/vorwissen.js';
import skills from '../data/skills.json';
import { AUFGABEN } from '../aufgaben/aufgaben.js';
import { isClean } from '../core/uebernommen/learner.js';
import { kindVon } from './lernstand.js';

/** Was der Elternbereich (src/welt/parents.js) über den Lernstand eines Kindes zeigt. */
const HILFE = ['', 'Hand', 'Glühwürmchen half', 'fast gelöst'];
const uhr = (t) =>
  new Date(t).toLocaleString('de-DE', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

const el = (tag, text, more = {}) => Object.assign(document.createElement(tag), { textContent: text ?? '', ...more });

/** Was das Spiel dem Kind zutraut. */
export function einschaetzung(P) {
  const kind = kindVon(P);
  const { vorwissen } = kind;
  const erkannt = el(
    'p',
    vorwissen
      ? `Das Spiel lernt das Kind noch kennen (${vorwissen.seen.length} von höchstens ${VORWISSEN.max} Aufgaben).`
      : 'Das Vorwissen ist erkannt. Die Stufen passen sich weiter an.',
  );
  // Nach zwei, drei Aufgaben wäre jede Aussage über die übrigen Fähigkeiten geraten.
  if (vorwissen && vorwissen.seen.length < VORWISSEN.min) return [erkannt];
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
  return [erkannt, stufen];
}

/** Die letzten Aufgaben. */
export function protokoll(k) {
  if (!k.log.length) return [el('p', 'Noch keine Aufgabe gespielt.')];
  const t = el('table');
  const zeile = (tag, zellen) => {
    const tr = el('tr');
    tr.append(...zellen.map((z) => el(tag, z)));
    return tr;
  };
  t.append(zeile('th', ['Zeit', 'Aufgabe', 'Stufe', 'Ergebnis', 'Dauer']));
  for (const r of k.log.slice().reverse()) {
    const wie = !r.solved
      ? 'abgebrochen'
      : isClean(r)
        ? 'sofort richtig'
        : [r.mistakes && `${r.mistakes} Fehler`, HILFE[r.maxHelp]].filter(Boolean).join(', ');
    t.append(zeile('td', [uhr(r.at), skills[r.skill].name, String(r.difficulty), wie, `${r.seconds} s`]));
  }
  const weg = k.weg.length ? [el('p', `Ohne Fehler weggegangen: ${k.weg.length}-mal`)] : [];
  const rahmen = el('div', '', { className: 'protokoll' });
  rahmen.append(t);
  return [el('h3', 'Protokoll'), rahmen, ...weg];
}
