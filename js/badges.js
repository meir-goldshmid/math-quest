// Achievements. Each badge checks the saved progress; newly earned ones are announced once.
import { st, save, streak, mastered, unitDone, stageStars, stagesFor } from './store.js';

const doneUnits = units => units.filter(unitDone).length;
const threeStarUnits = units => units.filter(u => stagesFor(u).every((_, k) => stageStars(u.id, k) === 3)).length;

export const BADGES = [
  { id: 'first', em: '🚀', name: 'יוצא לדרך', desc: 'סיים שלב ראשון', test: s => Object.keys(s.stages).length >= 1 },
  { id: 'world1', em: '🌱', name: 'עולם ראשון', desc: 'סיים עולם שלם', test: (s, U) => doneUnits(U) >= 1 },
  { id: 'world5', em: '🗺️', name: 'מגלה עולמות', desc: 'סיים 5 עולמות', test: (s, U) => doneUnits(U) >= 5 },
  { id: 'world10', em: '🧭', name: 'נווט', desc: 'סיים 10 עולמות', test: (s, U) => doneUnits(U) >= 10 },
  { id: 'all', em: '🏆', name: 'אלוף המסלול', desc: 'סיים את כל העולמות במסלול', test: (s, U) => U.every(unitDone) },
  { id: 'stars', em: '🌟', name: 'כוכבן', desc: 'השג 3 כוכבים בכל שלבי עולם אחד', test: (s, U) => threeStarUnits(U) >= 1 },
  { id: 'ans100', em: '🔢', name: '100 תשובות', desc: 'ענה נכון על 100 שאלות', test: s => s.stats.right >= 100 },
  { id: 'ans500', em: '🧠', name: '500 תשובות', desc: 'ענה נכון על 500 שאלות', test: s => s.stats.right >= 500 },
  { id: 'ans2000', em: '🎓', name: 'מתמטיקאי', desc: 'ענה נכון על 2,000 שאלות', test: s => s.stats.right >= 2000 },
  { id: 'skills20', em: '🧩', name: 'שולט בחומר', desc: 'שלוט היטב ב-20 סוגי תרגילים', test: () => mastered() >= 20 },
  { id: 'typed100', em: '⌨️', name: 'מקליד', desc: 'הקלד 100 תשובות נכונות', test: s => s.stats.typed >= 100 },
  { id: 'fast', em: '⚡', name: 'ברק', desc: 'סיים תרגיל מהיר בלי טעויות ב-3 עולמות', test: s => (s.stats.fast || 0) >= 3 },
  { id: 'gates10', em: '🔓', name: 'פותח שערים', desc: 'פתח 10 שערי ספרות', test: s => (s.stats.gates || 0) >= 10 },
  { id: 'stomp50', em: '🥾', name: 'קופץ על מפלצות', desc: 'קפוץ על 50 מפלצות', test: s => (s.stats.stomps || 0) >= 50 },
  { id: 'combo4', em: '🔥', name: 'קומבו x4', desc: 'הגע לקומבו x4 בראונד Rush', test: s => (s.stats.bestCombo || 0) >= 4 },
  { id: 'diamond', em: '💎', name: 'יהלום', desc: 'קבל מדליית יהלום', test: s => (s.stats.diamonds || 0) >= 1 },
  { id: 'boss5', em: '⚔️', name: 'צייד בוסים', desc: 'נצח 5 בוסים', test: s => (s.stats.bosses || 0) >= 5 },
  { id: 'test90', em: '📝', name: 'מבחן מצוין', desc: 'קבל 90 ומעלה במבחן', test: s => Object.values(s.stages).some(x => (x.score || 0) >= 90) },
  { id: 'streak3', em: '📆', name: '3 ימים ברצף', desc: 'שחק 3 ימים ברצף', test: () => streak() >= 3 },
  { id: 'streak7', em: '📅', name: 'שבוע שלם', desc: 'שחק 7 ימים ברצף', test: () => streak() >= 7 },
  { id: 'streak30', em: '🗓️', name: 'חודש של חשבון', desc: 'שחק 30 ימים ברצף', test: () => streak() >= 30 },
  { id: 'review', em: '🔁', name: 'חוזר ולומד', desc: 'סיים 10 חזרות יומיות', test: s => (s.stats.reviews || 0) >= 10 },
  { id: 'rich', em: '💰', name: 'עשיר', desc: 'אסוף 500 מטבעות בבת אחת', test: s => s.coins >= 500 },
];

// Returns badges newly earned since the last check and remembers them.
export function checkBadges(units) {
  const s = st(); s.badges ||= [];
  const fresh = BADGES.filter(b => !s.badges.includes(b.id) && b.test(s, units));
  if (fresh.length) { s.badges.push(...fresh.map(b => b.id)); save(); }
  return fresh;
}
