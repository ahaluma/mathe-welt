import { dueReviews, isEased } from './uebernommen/learner.js';
import { focusSkills, openSkills } from './uebernommen/skills.js';
import { HELP } from './uebernommen/help.js';

/**
 * Was die Welt dem Kind als Nächstes anbietet (docs/konzept.md, Abschnitt 5): bis zu drei Orte, an denen
 * sich etwas regt. Das Kind wählt frei, jede Wahl passt.
 *
 * - `leicht`: etwas, das es schon kann und das wieder dran ist
 * - `passend`: eine offene Fähigkeit auf seiner Stufe
 * - `neu`: eine Fähigkeit, die es noch nie gespielt hat
 *
 * Nach zwei mühsamen Aufgaben hintereinander gibt es nichts Neues.
 */
export function offersFor(learner, skills, { day, playable = () => true } = {}) {
  const history = learner.history;
  const lately = history.slice(-3).map((r) => r.skill);
  const hard = (r) => !r.solved || r.maxHelp >= HELP.TRY || r.mistakes >= 2;
  const tired = history.length >= 2 && history.slice(-2).every(hard);

  const open = openSkills(skills, learner).filter(playable);
  const work = focusSkills(skills, learner, open, open.length);
  const fresh = (id) => !lately.includes(id);
  const at = (id) => ({ skill: id, level: learner.skills[id].level, eased: isEased(learner, id) });

  const due = dueReviews(learner, day).filter((r) => playable(r.skill));
  const learned = Object.entries(learner.skills)
    .filter(([id, st]) => st.review && playable(id) && !due.some((r) => r.skill === id))
    .sort((a, b) => a[1].review.due - b[1].review.due)
    .map(([skill, st]) => ({ skill, level: st.review.level }));
  const easy = [...due, ...learned].map((r) => ({ ...r, eased: false, review: true }));
  const played = work.filter((id) => learner.skills[id].attempts > 0);
  const never = work.filter((id) => !learner.skills[id].attempts);

  const out = [];
  const take = (role, list) => {
    const usable = list.filter((o) => !out.some((x) => x.skill === o.skill));
    const elsewhere = usable.filter((o) => !out.some((x) => skills[x.skill].place === skills[o.skill].place));
    const pool = elsewhere.length ? elsewhere : usable;
    const best = pool.find((o) => fresh(o.skill)) ?? pool[0];
    if (best) out.push({ role, ...best });
  };
  take('leicht', easy.length ? easy : work.map((id) => ({ ...at(id), eased: true })));
  take('passend', [...played, ...never].map(at));
  if (tired) take('leicht', easy);
  else take('neu', never.map(at));
  // Es bleiben immer drei Orte zur Wahl, auch wenn fast alles gelernt ist.
  while (out.length < Math.min(3, open.length)) take('leicht', [...easy, ...open.map(at)]);
  return out;
}
