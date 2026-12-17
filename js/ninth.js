// Screens of the ninth-grade track (home by chapters, rules sheet) and the look picker for all 11+ tracks.
// main.js owns the routing and passes in what these screens need.
import { CHAPTERS } from './curriculum.js';
import * as S from './store.js';
import { h, $ } from './ui.js';
import { ruleCard } from './challenges.js';

// looks for the 11+ tracks: [background, main colour, highlighter]
export const SKINS = [
  { id: 'lilac', name: 'לילך', sw: ['#f7f4fc', '#6b4bc4', '#ffe27a'] },
  { id: 'mint', name: 'מנטה', sw: ['#eef7f3', '#0b7661', '#ffcf8f'] },
  { id: 'coral', name: 'אלמוג', sw: ['#fff6f1', '#c2412d', '#ffe08a'] },
  { id: 'night', name: 'לילה', sw: ['#17172b', '#b7a2ff', '#4b4085'] },
  { id: 'neon', name: 'ניאון', sw: ['#0b1020', '#22d3ee', '#e879f9'] },
];
export const FACES = ['🦊', '🐼', '🦄', '🐬', '🦋', '🐱', '🦉', '🐧', '🌸', '🌙', '⚡', '🎧', '🎨', '🏀', '🎸', '🚀'];

const pct = u => Math.round(S.mastery(u) * 100);
const hello = () => { const t = new Date().getHours(); return t < 5 ? 'לילה טוב' : t < 12 ? 'בוקר טוב' : t < 17 ? 'צהריים טובים' : t < 21 ? 'ערב טוב' : 'לילה טוב'; };

function weekStrip() {
  const s = S.st(), names = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'], d0 = new Date(); d0.setDate(d0.getDate() - d0.getDay());
  return h('div.week-strip', { 'aria-label': 'הימים שבהם תרגלת השבוע' }, names.map((n, i) => { const d = new Date(d0); d.setDate(d0.getDate() + i); const k = S.today(d), on = (s.days[k]?.xp || 0) > 0; return h('span' + (on ? '.on' : '') + (k === S.today() ? '.today' : ''), {}, h('i', {}, on ? '✓' : ''), n); }));
}

export function homeNinth(root, { UNITS, go, avatar, statsBar, dueN }) {
  const s = S.st(), idx = u => UNITS.indexOf(u);
  const started = UNITS.find(u => u.id === s.last), cu = started || UNITS[0], i = idx(cu), stg = S.stagesFor(cu), k = stg.findIndex((_, n) => !S.stageStars(cu.id, n));
  const tile = (em, label, sub, to, cls = '') => h('button.q-tile' + cls, { onclick: () => go(to) }, h('span.q-em', {}, em), h('b', {}, label), h('small', {}, sub));

  root.append(
    h('header.home-top', {}, h('button.me', { onclick: () => go('#/players'), title: 'החלפת שחקן' }, avatar(46), h('div', {}, h('b', {}, `${hello()}, ${s.name}`), h('small', {}, 'כיתה ט׳ · החלפת שחקן'))), statsBar()),
    h('section.now', {},
      h('div.now-main', {},
        h('small', {}, started ? 'ממשיכים מאיפה שעצרנו' : 'מתחילים כאן, או בוחרים כל נושא אחר'),
        h('h1', {}, h('span.mark', {}, cu.title)),
        h('p', {}, k < 0 ? 'כל השלבים הושלמו. אפשר לשפר כוכבים או לעבור לנושא הבא.' : `השלב הבא: ${stg[k].name}`),
        h('div.row', {}, h('button.btn.primary.big', { onclick: () => go(k < 0 ? `#/unit/${i}` : `#/play/${i}/${k}`) }, started ? 'להמשיך ←' : 'להתחיל ←'), h('button.btn.soft', { onclick: () => go(`#/unit/${i}`) }, 'לכל השלבים'))),
      h('div.now-side', {}, h('b', {}, 'השבוע שלי'), weekStrip(), h('small', {}, S.streak() > 1 ? `${S.streak()} ימים ברצף, איזה יופי` : 'עשר דקות ביום עושות את ההבדל'))),
    h('nav.q-tiles', { 'aria-label': 'כלים' },
      tile('📈', 'מעבדת הפונקציות', 'מזיזים ורואים מה קורה', '#/lab', '.hl'),
      dueN ? tile('🔁', 'חזרה יומית', `${Math.min(10, dueN)} שאלות מחכות`, '#/review') : null,
      tile('📒', 'דף כללים', 'כל הנוסחאות במקום אחד', '#/rules'),
      tile('🏃‍♀️', 'ריצה תלת-ממדית', 'הפסקה עם חשבון', '#/endless'),
      tile('🎨', 'העיצוב שלי', 'צבעים ודמות', '#/style')),
    h('div.chips', { 'aria-label': 'קפיצה לפרק' }, CHAPTERS.map(c => h('button', { onclick: () => $('#ch-' + c.id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }, `${c.em} ${c.name}`))),
    ...CHAPTERS.map((c, ci) => {
      const done = c.units.filter(S.unitDone).length, best = s.exams?.[c.id];
      return h('section.chapter', { id: 'ch-' + c.id },
        h('div.ch-head', {}, h('h2', {}, h('span.mark', {}, c.name)), h('small', {}, `${done} מתוך ${c.units.length} נושאים הושלמו`), h('button.btn.soft.sm', { onclick: () => go('#/exam/' + ci) }, '📝 מבחן פרק', best != null ? ` · שיא ${best}` : '')),
        h('div.topics', {}, c.units.map(u => h('button.topic' + (S.unitDone(u) ? '.done' : ''), { onclick: () => go('#/unit/' + idx(u)) },
          h('span.t-emoji', {}, u.em), h('span.t-text', {}, h('b', {}, u.title), h('small', {}, S.unitDone(u) ? 'המבחן עבר ✓' : S.started(u) ? `שליטה ${pct(u)}%` : `${u.gens.length} סוגי תרגילים`)),
          h('span.t-bar', {}, h('i', { style: { width: pct(u) + '%' } }))))));
    }),
    h('footer.foot', {}, [['🏆 טבלת המשפחה', '#/leaders'], ['🏅 תגים', '#/badges'], ['🏫 מה לומדים בכיתה', '#/school'], ['👨‍👩‍👧 הורים', '#/parent']].map(([t, to]) => h('button', { onclick: () => go(to) }, t)), h('a', { href: 'print.html#ninth' }, '🖨️ דפי עבודה')));
}

export function rulesSheet(root, { onExit }) {
  root.append(h('div.topbar', {}, h('button.btn.round.back', { title: 'חזרה', onclick: onExit }, '→'), h('div.title', {}, '📒 דף כללים ונוסחאות')),
    h('p.note', {}, 'לוחצים על נושא כדי לפתוח אותו.'),
    ...CHAPTERS.map(c => h('section.chapter', {}, h('div.ch-head', {}, h('h2', {}, h('span.mark', {}, c.name))),
      c.units.map(u => { const d = h('details.rules-d', {}, h('summary', {}, `${u.em} ${u.title}`)); d.addEventListener('toggle', () => { if (d.open && d.children.length === 1) d.append(h('div.rules-grid', {}, u.learn.map(ruleCard))); }); return d; }))));
}

export function styleScreen(root, { onExit, skin, onChange }) {
  const s = S.st(), draw = () => {
    root.replaceChildren(h('div.topbar', {}, h('button.btn.round.back', { title: 'חזרה', onclick: onExit }, '→'), h('div.title', {}, '🎨 העיצוב שלי')),
      h('section.panel', {}, h('h2', {}, 'צבעים'), h('div.skins', {}, SKINS.map(k => h('button.skin' + (k.id === skin() ? '.on' : ''), { 'aria-pressed': k.id === skin() ? 'true' : 'false', onclick: () => { s.settings.skin = k.id; S.save(); onChange(); draw(); } },
        h('span.sk-prev', { style: { background: k.sw[0] } }, h('i', { style: { background: k.sw[1] } }), h('i', { style: { background: k.sw[2] } })), h('b', {}, k.name))))),
      h('section.panel', {}, h('h2', {}, 'הדמות שלי'), h('div.faces', {}, ['', ...FACES].map(f => h('button.face' + ((s.face || '') === f ? '.on' : ''), { 'aria-pressed': (s.face || '') === f ? 'true' : 'false', 'aria-label': f || 'ראשי תיבות של השם', onclick: () => { s.face = f; S.save(); draw(); } }, f || 'אב')))));
  };
  draw();
}
