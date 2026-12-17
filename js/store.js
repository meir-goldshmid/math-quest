// Players, progress, settings and spaced repetition. Each player is one JSON blob in localStorage.
// (Same design as English Quest's store, with its own keys so the two games never clash.)
const BASE = 'math-quest-v1', PKEY = 'math-quest-profiles';

// Kids: platformer runs. Middle / teen: timed "Rush" rounds with a combo meter (the platformer is an optional arcade bonus).
export const STAGES_KIDS = [
  { id: 'learn', em: '📘', name: 'לומדים' },
  { id: 'run1', em: '🏃', name: 'ריצה: בוחרים תשובה' },
  { id: 'drill', em: '⚡', name: 'תרגיל מהיר' },
  { id: 'run2', em: '🔢', name: 'ריצה: שערי ספרות' },
  { id: 'story', em: '📜', name: 'בעיות מילוליות' },
  { id: 'boss', em: '👑', name: 'קרב בוס' },
];
export const STAGES_TEST = [
  { id: 'learn', em: '📘', name: 'הסבר ודוגמאות' },
  { id: 'rush1', em: '⚡', name: 'Rush: בחירה מהירה' },
  { id: 'drill', em: '✏️', name: 'תרגול' },
  { id: 'rush2', em: '🔥', name: 'Rush: הקלדה' },
  { id: 'story', em: '📜', name: 'בעיות מילוליות' },
  { id: 'test', em: '📝', name: 'מבחן' },
  { id: 'boss', em: '💀', name: 'Boss Rush' },
];
// Ninth grade: calm practice first, the clock only later, and the school-style test as the finish line. All open from the start.
export const STAGES_NINTH = [
  { id: 'learn', em: '📘', name: 'הסבר ודוגמאות', sub: 'כמה כרטיסים ושלוש שאלות' },
  { id: 'drill', em: '✏️', name: 'תרגול רגוע', sub: 'בלי שעון, עם דרך פתרון מלאה' },
  { id: 'story', em: '🕵️', name: 'בעיות מילוליות', sub: 'חמש בעיות מהחיים' },
  { id: 'rush1', em: '⚡', name: 'Rush', sub: 'בחירה מהירה וקומבו' },
  { id: 'boss', em: '💀', name: 'Boss Rush', sub: 'שלושה לבבות מול הבוס' },
  { id: 'test', em: '📝', name: 'מבחן', sub: 'ציון עד 100, בלי עזרה' },
];
export const isOpen = u => u?.track === 'ninth';
export const stagesFor = u => (isOpen(u) ? STAGES_NINTH : u && u.track !== 'kids' ? STAGES_TEST : STAGES_KIDS);

const DEF = () => ({
  v: 1, name: '', track: 'kids', coins: 0, points: 0,   // points: lifetime Rush points (the rank)
  look: { hoodie: '#22c55e', cap: '#2463eb', hat: 'cap', extra: '' },
  owned: ['hoodie:#22c55e', 'cap:#2463eb', 'hat:cap'],
  stages: {},       // 'unitId:stageIdx' -> { stars, at, score? }
  items: {},        // 'unitId:genId' -> { b: box 0..5, due: ms, r: right, w: wrong }
  days: {},         // 'YYYY-MM-DD' -> { xp, sec }
  stats: { answers: 0, right: 0, typed: 0, fast: 0 },
  badges: [],
  settings: { voice: true, music: true, sfx: true, unlockAll: false, timer: true },
});

// ---- players
function readProfiles() {
  let P = null;
  try { P = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { }
  return P && Array.isArray(P.list) ? P : { list: [], cur: null };
}
let P = readProfiles();
const keyFor = id => `${BASE}:${id}`;
function writeProfiles() { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { } }
export const profiles = () => P.list;
export const currentProfile = () => P.list.find(p => p.id === P.cur) || null;
export function addProfile(name, track) {
  const id = 'p' + Date.now().toString(36);
  P.list.push({ id, name, track }); P.cur = id; writeProfiles();
  S = Object.assign(DEF(), { name, track }); save();
  return id;
}
export function switchProfile(id) { if (P.list.some(p => p.id === id)) { P.cur = id; writeProfiles(); S = null; load(); } }
export function removeProfile(id) {
  P.list = P.list.filter(p => p.id !== id); try { localStorage.removeItem(keyFor(id)); } catch (e) { }
  P.cur = P.list[0]?.id || null; writeProfiles(); S = null; load();
}
function syncProfile() { const p = currentProfile(); if (p && S) { p.name = S.name; p.track = S.track; writeProfiles(); } }

let S;
export function load() {
  const p = currentProfile();
  if (!p) { S = DEF(); return S; }
  try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(keyFor(p.id)) || '{}')); } catch (e) { S = DEF(); }
  S.settings = Object.assign(DEF().settings, S.settings);
  S.stats = Object.assign(DEF().stats, S.stats);
  S.track ||= p.track || 'kids'; S.name ||= p.name;
  return S;
}
export const st = () => S || load();
export function save() {
  const p = currentProfile(); if (!p) return;
  try { localStorage.setItem(keyFor(p.id), JSON.stringify(S)); } catch (e) { /* private mode – progress lives for this visit */ }
  syncProfile();
}

export const today = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
export function addXp(n) { const d = S.days[today()] ||= { xp: 0, sec: 0 }; d.xp += n; save(); }
export function addTime(sec) { if (!currentProfile()) return; const d = S.days[today()] ||= { xp: 0, sec: 0 }; d.sec += sec; save(); }
export function streak() {
  let n = 0; const d = new Date();
  if (!S.days[today(d)]) d.setDate(d.getDate() - 1);          // today not played yet – streak still alive from yesterday
  while (S.days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const DAILY_GOAL = 60;

// ---- family leaderboard (all players on this device): this week's xp (Sunday–Saturday) and all-time xp
function daysOf(id) {
  if (id === P.cur && S) return S.days;
  try { return JSON.parse(localStorage.getItem(keyFor(id)) || '{}').days || {}; } catch (e) { return {}; }
}
export function weekXp(id) {
  const d = new Date(), out = []; d.setDate(d.getDate() - d.getDay());
  for (let k = 0; k < 7; k++) { out.push(today(d)); d.setDate(d.getDate() + 1); }
  const days = daysOf(id); return out.reduce((a, k) => a + (days[k]?.xp || 0), 0);
}
export function totalPoints(id) {
  if (id === P.cur && S) return S.points || 0;
  try { return JSON.parse(localStorage.getItem(keyFor(id)) || '{}').points || 0; } catch (e) { return 0; }
}
// best endless 3D run score of a player on this device
export function best3dOf(id) {
  if (id === P.cur && S) return S.best3d || 0;
  try { return JSON.parse(localStorage.getItem(keyFor(id)) || '{}').best3d || 0; } catch (e) { return 0; }
}
export function addPoints(n) { S.points = (S.points || 0) + n; save(); }
export const RANKS = [{ at: 0, em: '🥉', name: 'ארד' }, { at: 1500, em: '🥈', name: 'כסף' }, { at: 5000, em: '🥇', name: 'זהב' }, { at: 12000, em: '💠', name: 'פלטינה' }, { at: 25000, em: '💎', name: 'יהלום' }];
export const rankOf = xp => [...RANKS].reverse().find(r => xp >= r.at);

// ---- stage progress
export const stageKey = (u, i) => `${u}:${i}`;
export const stageStars = (u, i) => S.stages[stageKey(u, i)]?.stars || 0;
export const stageScore = (u, i) => S.stages[stageKey(u, i)]?.score ?? null;
export function finishStage(u, i, stars, score) {
  const k = stageKey(u, i), old = S.stages[k] || {};
  S.stages[k] = { stars: Math.max(old.stars || 0, stars), at: Date.now() };
  const best = Math.max(old.score ?? -1, score ?? -1);
  if (best >= 0) S.stages[k].score = best;
  save();
  return stars > (old.stars || 0);
}
export function unitDone(u) { return stageStars(u.id, stagesFor(u).length - 1) > 0; }
export function unitUnlocked(units, idx) { return S.settings.unlockAll || isOpen(units[idx]) || idx === 0 || unitDone(units[idx - 1]); }
export function stageUnlocked(units, idx, si) {
  return unitUnlocked(units, idx) && (S.settings.unlockAll || isOpen(units[idx]) || si === 0 || stageStars(units[idx].id, si - 1) > 0);
}
export function currentUnit(units) {
  if (isOpen(units[0])) return Math.max(0, units.findIndex(u => u.id === S.last));   // the topic opened last
  let i = 0; while (i < units.length - 1 && unitDone(units[i])) i++; return i;
}

// ---- spaced repetition (Leitner) per skill ("unitId:genId"): box 0..5, interval in days
const GAP = [0, 1, 2, 4, 8, 16];
export function grade(key, ok) {
  if (!key) return;
  const it = S.items[key] ||= { b: 0, due: 0, r: 0, w: 0 };
  if (ok) { it.r++; it.b = Math.min(5, it.b + 1); } else { it.w++; it.b = 0; }
  it.due = Date.now() + GAP[it.b] * 864e5 - 36e5;      // an hour of slack so "tomorrow" means tomorrow morning too
  S.stats.answers++; if (ok) S.stats.right++;
  save();
}
export const box = key => S.items[key]?.b ?? -1;
export const isDue = key => { const it = S.items[key]; return !!it && it.due <= Date.now(); };
export const started = u => u.gens.some(g => box(`${u.id}:${g.id}`) >= 0);
// 0..1: how well the topic's exercise types are known (3 right in a row = known)
export const mastery = u => u.gens.reduce((a, g) => a + Math.max(0, Math.min(3, box(`${u.id}:${g.id}`))), 0) / (3 * u.gens.length);
export const mastered = () => Object.values(S.items).filter(i => i.b >= 3).length;

export function reset() { const { name, track } = S; S = Object.assign(DEF(), { name, track }); save(); }
export function exportJson() { return JSON.stringify(S); }
export function importJson(txt) { const o = JSON.parse(txt); if (!o || o.v !== 1 || !o.stages) throw new Error('bad file'); S = Object.assign(DEF(), o); save(); }
