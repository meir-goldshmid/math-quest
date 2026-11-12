// The three tracks, aligned with the Israeli math curriculum (משרד החינוך).
import { UNITS_KIDS } from './units_kids.js';
import { UNITS_MIDDLE } from './units_middle.js';
import { UNITS_TEEN } from './units_teen.js';

export const TRACKS = {
  kids: { id: 'kids', em: '🧒', name: 'יסודי', ages: 'גילאי 8–10', grades: 'כיתות ג׳–ה׳', blurb: 'לוח הכפל, חילוק, מספרים גדולים, שברים, עשרוניים, שטח ובעיות מילוליות', units: UNITS_KIDS },
  middle: { id: 'middle', em: '🧑‍🎓', name: 'חטיבה', ages: 'גילאי 11–13', grades: 'כיתות ו׳–ח׳', blurb: 'אחוזים, יחס, מספרים מכוונים, אלגברה, משוואות, פונקציה קווית, גאומטריה והסתברות', units: UNITS_MIDDLE },
  teen: { id: 'teen', em: '🎓', name: 'תיכון ובגרות', ages: 'גילאי 14–16', grades: 'כיתות ט׳–י״א', blurb: 'משוואה ריבועית, פרבולה, סדרות, טריגונומטריה, אנליטית, נגזרות ואינטגרלים', units: UNITS_TEEN },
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
