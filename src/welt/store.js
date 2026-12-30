import skills from '../data/skills.json';
import { ausAltem } from '../spiel/uebernahme.js';
import { cleanLook, noPets, unique } from './gifts.js';
import { cleanNext } from './next.js';
// Spielstand: drei Plätze, nur auf diesem Gerät.
const KEY = 'mathe-welt.v2', OLD = 'mathe-welt.v1';
const newSkill = () => ({ solved: 0, clean: 0 });
/** seed, kind: Lernmodell (spiel/lernstand.js), log und weg: Protokoll für Erwachsene. Alles andere gehört zur Inselwelt. */
export const fresh = i => ({ name: '', seed: Math.floor(Math.random() * 2 ** 31), kind: null, log: [], weg: [], look: cleanLook({}, i), skills: Object.fromEntries(Object.keys(skills).map(k => [k, newSkill()])), jobs: {}, trail: [], at: null, asked: {}, bridges: {}, made: {}, broken: null, lastBroken: null, brokeAt: 0, beds: {}, chests: {}, guests: {}, friends: [], hearts: {}, met: {}, wish: {}, space: {}, sea: {}, mars: {}, castle: {}, coaster: null, bag: { rocket: 1 }, pad: false, home: [], gifts: 0, grown: {}, grew: false, since: 0, boats: 1, boat: 0, house: 0, hut: null, pos: null, map: 5, played: false });
export const store = { sound: true, slots: [fresh(0), fresh(1), fresh(2)] };
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
function clean(raw, i) {
  const f = fresh(i); if (!isObj(raw)) return f;
  for (const k of Object.keys(f)) if (raw[k] !== undefined && (Array.isArray(f[k]) ? Array.isArray(raw[k]) : isObj(f[k]) ? isObj(raw[k]) : true)) f[k] = raw[k];
  f.skills = Object.fromEntries(Object.keys(skills).map(k => { const s = { ...newSkill(), ...(isObj(f.skills[k]) ? { solved: f.skills[k].solved, clean: f.skills[k].clean } : {}) }; for (const q in s) if (!Number.isInteger(s[q]) || s[q] < 0) s[q] = 0; return [k, s]; }));
  f.name = typeof f.name === 'string' ? f.name.slice(0, 14) : ''; if (!isObj(f.kind)) f.kind = null; if (!Number.isInteger(f.seed)) f.seed = fresh(i).seed;
  f.log = f.log.filter(r => isObj(r) && skills[r.skill]).slice(-300); f.weg = f.weg.filter(isObj).slice(-50);
  if (raw.map !== 5) { f.pos = null; f.broken = null; f.map = 5; }
  if (!f.bridges[f.broken]) f.broken = null; if (!Number.isFinite(f.brokeAt)) f.brokeAt = 0;
  f.bag.rocket ||= 1; f.pad = f.pad === true; // Die Rakete gehört wie das erste Boot von Anfang an dazu.
  f.home = f.home.filter(h => isObj(h) && typeof h.k === 'string' && Number.isFinite(h.x) && Number.isFinite(h.y)).map(({ k, x, y }) => ({ k, x, y })); noPets(f); unique(f); // `t`, der Moment des letzten Antippens, gilt nur bis zum Neustart.
  const whole = (v, a, b) => Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : a; f.boats = whole(f.boats, 1, 16); f.boat = whole(f.boat, 0, f.boats - 1); f.house = whole(f.house, 0, 5); f.hut = Number.isInteger(f.hut) && f.hut >= 0 && f.hut < f.house ? f.hut : null;
  for (const k in f.grown) { f.grown[k] = whole(f.grown[k], 1, 10); if (!f.bag[k] || f.grown[k] < 2) delete f.grown[k]; } f.since = whole(f.since, 0, 10); f.grew = !!f.grew;
  for (const [at, parts] of [['space', ['seen', 'panel', 'tower']], ['sea', ['seen', 'door', 'crane']], ['mars', ['seen', 'rover', 'dome', 'dish']], ['castle', ['seen', 'spring', 'lamp', 'chime']]]) f[at] = Object.fromEntries(parts.filter(k => Number.isInteger(f[at][k]) && f[at][k] >= 0).map(k => [k, f[at][k]]));
  if (!Number.isInteger(f.coaster) || f.coaster < 0) f.coaster = null;
  cleanNext(f); f.look = cleanLook(f.look, i); return f;
}
export function apply(raw) { if (!isObj(raw) || !Array.isArray(raw.slots)) return false; store.sound = raw.sound !== false; store.slots = [0, 1, 2].map(i => clean(raw.slots[i], i)); return true; }
/** Ein Gast, wenn Eltern selbst spielen. Er steht in keinem Platz und wird deshalb nie gespeichert. */
export const guest = () => ({ ...fresh(0), played: true });
/** Ein Platz ist belegt, sobald jemand gespielt oder ein Profil angelegt hat. */
export const taken = s => s.played || !!s.name;
/** Ohne neuen Spielstand zählt der aus der früheren Welt. Er bleibt daneben unverändert liegen. */
export function load() { try { const now = JSON.parse(localStorage.getItem(KEY)); apply(now || ausAltem(JSON.parse(localStorage.getItem(OLD)), Object.keys(skills))); } catch { /* ohne Speicher spielt es sich trotzdem */ } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* siehe oben */ } }
