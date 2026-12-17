// The three tracks, aligned with the Israeli math curriculum (משרד החינוך).
import { UNITS_KIDS } from './units_kids.js';
import { UNITS_MIDDLE } from './units_middle.js';
import { ALGEBRA } from './units_ninth_algebra.js';
import { FUNCTIONS } from './units_ninth_functions.js';
import { GEOMETRY, DATA } from './units_ninth_geometry.js';
import { UNITS_TEEN } from './units_teen.js';

// Ninth grade is organised in chapters, and everything is open: pick whatever is being taught at school this week.
export const CHAPTERS = [
  { id: 'fn', em: '📈', name: 'פונקציות', units: FUNCTIONS },
  { id: 'alg', em: '🧮', name: 'אלגברה', units: ALGEBRA },
  { id: 'geo', em: '📐', name: 'גאומטריה', units: GEOMETRY },
  { id: 'data', em: '🎲', name: 'הסתברות וסטטיסטיקה', units: DATA },
];

export const TRACKS = {
  kids: { id: 'kids', em: '🧒', name: 'יסודי', ages: 'גילאי 8–10', grades: 'כיתות ג׳–ה׳', blurb: 'לוח הכפל, חילוק, מספרים גדולים, שברים, עשרוניים, שטח ובעיות מילוליות', units: UNITS_KIDS },
  middle: { id: 'middle', em: '🧑‍🎓', name: 'חטיבה', ages: 'גילאי 11–13', grades: 'כיתות ו׳–ח׳', blurb: 'אחוזים, יחס, מספרים מכוונים, אלגברה, משוואות, פונקציה קווית, גאומטריה והסתברות', units: UNITS_MIDDLE },
  ninth: { id: 'ninth', em: '✨', name: 'כיתה ט׳', ages: 'גילאי 14–15', grades: 'כיתה ט׳', blurb: 'פונקציות וגרפים, פרבולה, אלגברה, משוואות, דמיון וחפיפה, הסתברות – הכול פתוח מההתחלה', units: CHAPTERS.flatMap(c => c.units) },
  teen: { id: 'teen', em: '🎓', name: 'תיכון ובגרות', ages: 'גילאי 15–16', grades: 'כיתות י׳–י״א', blurb: 'משוואה ריבועית, פרבולה, סדרות, טריגונומטריה, אנליטית, נגזרות ואינטגרלים', units: UNITS_TEEN },
};
for (const t of Object.values(TRACKS)) t.units.forEach(u => { u.track = t.id; });
export const unitsFor = track => (TRACKS[track] || TRACKS.kids).units;
export const allUnits = () => Object.values(TRACKS).flatMap(t => t.units);
// a problem's review key is "unitId:genId"
export function genByKey(key) {
  const [uid, gid] = key.split(':');
  const u = allUnits().find(x => x.id === uid);
  return u && { unit: u, gen: u.gens.find(g => g.id === gid) };
}
