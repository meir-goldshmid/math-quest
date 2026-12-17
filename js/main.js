// App shell: world map, units, stages (platformer for kids, Rush rounds for 11+), review, leaderboard, shop and parent area.
import { TRACKS, CHAPTERS, unitsFor, genByKey } from './curriculum.js';
import * as S from './store.js';
import { stagesFor } from './store.js';
import { h, $, shuffle, sample, toast, confetti, dialog } from './ui.js';
import { say, sfx, stop, music, stopMusic, unlockAudio } from './audio.js';
import { buildLevel, buildArena, hash } from './levels.js';
import { Game, drawHero } from './game.js';
import { runChallenge, mathEl, richEl, answerEl, choiceEl } from './challenges.js';
import { figEl } from './figures.js';
import { labScreen } from './lab.js';
import { homeNinth, rulesSheet, styleScreen, SKINS } from './ninth.js';
import { learnScreen, quiz, gradeWord } from './screens.js';
import { runRush, MEDALS, starsFor, xpFor, medalFor, comboFor } from './rush.js';
import { BADGES, checkBadges } from './badges.js';
import { maker, isWhole, options } from './mathlib.js';

const app = $('#app');
let UNITS = [], trackId = '', neon = false;
function setTrack() {
  const t = S.st().track || 'kids';
  if (t === trackId) return;
  trackId = t; UNITS = unitsFor(t); neon = t !== 'kids';
}
const unitIdx = id => UNITS.findIndex(u => u.id === id);
let game = null;

// the look of the 11+ tracks ("neon" the flag means 11+ behaviour; the look is a separate choice)
const skin = () => { const k = S.st().settings.skin; return SKINS.some(x => x.id === k) ? k : trackId === 'ninth' ? 'lilac' : 'neon'; };
function applyLook() {
  const c = document.documentElement, k = neon ? skin() : '';
  c.classList.toggle('neon', k === 'neon'); c.classList.toggle('studio', !!k && k !== 'neon');
  if (k) c.dataset.skin = k; else delete c.dataset.skin;
}
function clear(cls = '') {
  stop(); game?.destroy(); game = null;
  document.body.className = cls; applyLook(); scrollTo(0, 0);
  document.querySelectorAll('body > .modal-bg').forEach(m => m.remove());
  app.innerHTML = '';
}
function go(hash) { location.hash = hash; }

// ---------- problems
let seedN = Date.now() % 1e6;
const sig = p => p.q + p.he + (p.fig ? JSON.stringify(p.fig) : '');
export function makeItem(unit, gen) {
  // avoid the very same question twice in a row
  let p, tries = 0;
  do { p = gen.f(maker(seedN++ * 7919 + 1)); } while (seen.has(sig(p)) && ++tries < 8);
  seen.add(sig(p)); if (seen.size > 60) seen.delete(seen.values().next().value);
  const it = { p, key: `${unit.id}:${gen.id}`, word: !!gen.word, unit: unit.id, u: unit };
  if (!p.choices && p.q && !p.fig && isWhole(p.a) && String(p.a).length >= 1 && String(p.a).length <= 4) it.gate = String(p.a);
  return it;
}
const seen = new Set();
// n problems from a unit, weakest skills first, cycling through the generators
function itemsFor(unit, n, { word = null } = {}) {
  let gens = unit.gens.filter(g => word === null || !!g.word === word);
  if (!gens.length) gens = unit.gens;
  gens = shuffle(gens).sort((a, b) => S.box(`${unit.id}:${a.id}`) - S.box(`${unit.id}:${b.id}`));
  return Array.from({ length: n }, (_, i) => makeItem(unit, gens[i % gens.length]));
}
const dueKeys = () => UNITS.flatMap((u, i) => S.unitUnlocked(UNITS, i) ? u.gens.map(g => `${u.id}:${g.id}`) : []).filter(S.isDue);

// ---------- header bits
function statsBar() {
  const s = S.st(), d = s.days[S.today()]?.xp || 0;
  const pct = Math.min(100, d / S.DAILY_GOAL * 100);
  return h('div.stats', {},
    neon ? h('span.pill', { title: 'נקודות' }, '⚡ ', (s.points || 0).toLocaleString('en-US')) : h('span.pill', { title: 'מטבעות' }, '🪙 ', s.coins),
    h('span.pill', { title: 'ימים ברצף' }, '🔥 ', S.streak()),
    h('span.pill.goal', { title: 'יעד יומי', style: { '--p': pct + '%' } }, pct >= 100 ? '✅ יעד היום' : `🎯 ${Math.round(pct)}%`));
}
function heroCanvas(size = 90) {
  const cv = h('canvas.hero-cv', { width: size, height: size * 1.3 });
  drawHero(cv.getContext('2d'), size / 2, size * 1.25, { look: S.st().look, scale: size / 60 });
  return cv;
}
const initials = name => (name || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const avatar = (size = 48) => neon ? h('span.avatar' + (S.st().face ? '.face-av' : ''), { style: { '--s': size + 'px' } }, S.st().face || initials(S.st().name)) : heroCanvas(size);

// ---------- first run / new player
function trackCards(sel, onPick) {
  return h('div.tracks', {}, Object.values(TRACKS).map(t => h('button.track' + (t.id === sel ? '.on' : ''), { type: 'button', onclick: e => { e.currentTarget.parentNode.querySelectorAll('.track').forEach(x => x.classList.remove('on')); e.currentTarget.classList.add('on'); onPick(t.id); } },
    h('span.tem', {}, t.em), h('b', {}, t.name), h('span.tage', {}, t.ages + ' · ' + t.grades), h('small', {}, t.blurb), h('span.tlevel', {}, t.units.length + ' עולמות'))));
}
function welcome(adding = false) {
  neon = false; clear('sky-bg');
  let track = 'kids';
  const inp = h('input.name-in', { placeholder: 'השם שלך', maxlength: 20 });
  app.append(h('div.welcome', {},
    h('div.logo', { dir: 'ltr' }, 'Math ', h('b', {}, 'Quest')),
    heroCanvas(100),
    h('p', {}, adding ? 'שחקן חדש! מה השם ובאיזה מסלול?' : 'הרפתקה של חשבון ומתמטיקה! פותרים, רצים, אוספים ספרות – ולומדים.'),
    h('form', { onsubmit: e => { e.preventDefault(); const n = inp.value.trim(); if (!n) return inp.focus(); S.addProfile(n, track); trackId = ''; unlockAudio(); go('#/'); route(); } },
      h('label', {}, 'איך קוראים לך?'), inp,
      h('label', {}, 'באיזה מסלול? (אפשר לשנות אחר כך)'), trackCards(track, t => { track = t; }),
      h('button.btn.primary.big.wide', { type: 'submit' }, 'יוצאים לדרך! 🚀')),
    adding ? h('button.btn.soft', { onclick: () => go('#/') }, '→ חזרה') : null));
  inp.focus();
}
function players() {
  clear('map-bg');
  const cur = S.currentProfile();
  app.append(h('div.topbar', {}, h('button.btn.round.back', { onclick: () => go('#/') }, '→'), h('div.title', {}, '👥 מי משחק?')),
    h('div.players', {}, S.profiles().map(p => {
      const t = TRACKS[p.track] || TRACKS.kids;
      return h('div.player' + (cur && p.id === cur.id ? '.on' : ''), {},
        h('button.pmain', { onclick: () => { S.switchProfile(p.id); trackId = ''; go('#/'); route(); } }, h('span.tem', {}, t.em), h('b', {}, p.name), h('small', {}, t.name + ' · ' + t.ages)),
        h('button.btn.round.sm.soft', { title: 'מחיקה', onclick: async () => { if (await dialog({ icon: '🗑️', title: `למחוק את ${p.name}?`, text: 'כל ההתקדמות של השחקן תימחק.', yes: 'למחוק', no: 'ביטול', danger: true })) { S.removeProfile(p.id); trackId = ''; S.profiles().length ? players() : (location.hash = '#/', route()); } } }, '🗑️'));
    }), h('button.player.add', { onclick: () => welcome(true) }, h('span.tem', {}, '➕'), h('b', {}, 'שחקן חדש'))));
}

// ---------- family leaderboard
function leaders() {
  clear('map-bg');
  const rows = S.profiles().map(p => ({ p, week: S.weekXp(p.id), pts: S.totalPoints(p.id) })).sort((a, b) => b.week - a.week);
  const cur = S.currentProfile();
  app.append(h('div.topbar', {}, h('button.btn.round', { onclick: () => go('#/') }, '→'), h('div.title', {}, '🏆 טבלת המשפחה – השבוע')),
    h('div.leaders', {},
      rows.map((r, k) => { const rk = S.rankOf(r.pts), t = TRACKS[r.p.track] || TRACKS.kids; return h('div.leader' + (cur && r.p.id === cur.id ? '.me' : ''), {},
        h('b.lpos', {}, ['🥇', '🥈', '🥉'][k] || k + 1), h('span.avatar', { style: { '--s': '40px' } }, initials(r.p.name)),
        h('div.lname', {}, h('b', {}, r.p.name), h('small', {}, `${t.em} ${t.name} · ${rk.em} ${rk.name}`)),
        h('div.lxp', {}, h('b.lpts', {}, r.week.toLocaleString('en-US')), h('small', {}, 'XP השבוע'))); }),
      h('h3', {}, '🏃‍♂️ שיאי הריצה האינסופית'),
      [...rows].sort((x, y) => S.best3dOf(y.p.id) - S.best3dOf(x.p.id)).map((r, n) => h('div.leader' + (cur && r.p.id === cur.id ? '.me' : ''), {},
        h('b.lpos', {}, n ? n + 1 : '👑'), h('div.lname', {}, h('b', {}, r.p.name)), h('b.lpts', {}, S.best3dOf(r.p.id).toLocaleString('en-US')))),
      h('button.btn.primary.big.wide', { onclick: () => go('#/endless') }, '🏃‍♂️ לשבור את השיא!'),
      h('p.note', {}, 'נספרת הנקודות מיום ראשון עד שבת. הדרגה (ארד, כסף, זהב, פלטינה, יהלום) לפי כל הנקודות מאז ומעולם: 1,500 · 5,000 · 12,000 · 25,000.'),
      rows.length < 2 ? h('button.btn', { onclick: () => welcome(true) }, '➕ להוסיף עוד שחקן מהמשפחה') : null));
}

// ---------- what is learned at school
function schoolPage() {
  clear('map-bg');
  app.append(h('div.topbar', {}, h('button.btn.round.back', { onclick: () => go('#/') }, '→'), h('div.title', {}, '🏫 מה לומדים בכיתה?')),
    h('div.school', {},
      h('p.note', {}, 'המסלולים בנויים לפי תוכנית הלימודים במתמטיקה של משרד החינוך: יסודי (ג׳–ה׳), חטיבת ביניים (ו׳–ח׳) כיתה ט׳, ותיכון עד רמת 3–4 יחידות לבגרות. כל עולם מסומן בכיתה שבה לומדים אותו בדרך כלל.'),
      Object.values(TRACKS).map(t => h('section.grade-row' + (t.id === S.st().track ? '.mine' : ''), {},
        h('div.gr-head', {}, h('b', {}, `${t.em} ${t.name}`), h('span.band', {}, `${t.ages} · ${t.grades}`)),
        h('div.gr-body', {}, h('ul', {}, t.units.map(u => h('li', {}, `${u.em} ${u.title} – כיתה ${u.grade}`)))))),
      h('p.note', {}, 'הסדר בבית הספר יכול להשתנות מעט בין בתי ספר ותוכניות. אם משהו עוד לא נלמד בכיתה – אפשר לפתוח אותו באזור ההורים.')));
}

// ---------- world map
const SCENERY = { grass: ['🌳', '🌻', '🍄'], desert: ['🌵', '🐪', '🏜️'], snow: ['⛄', '🌲', '❄️'], cave: ['💎', '🕯️', '🪨'], sky: ['🎈', '🌈', '☁️'], castle: ['🏰', '🛡️', '🚩'] };
function home() {
  clear('map-bg home-bg');
  if (trackId === 'ninth') { homeNinth(app, { UNITS, go, avatar, statsBar, dueN: dueKeys().length }); return announceBadges(); }
  const s = S.st(), cur = S.currentUnit(UNITS), dueN = dueKeys().length, cu = UNITS[cur];
  const T = TRACKS[s.track] || TRACKS.kids;
  const starsOf = u => stagesFor(u).map((_, k) => S.stageStars(u.id, k));
  // stage dots: empty / done / perfect
  const dots = u => h('span.sdots', {}, starsOf(u).map(st => h('i' + (st === 3 ? '.gold' : st ? '.on' : ''))));

  // ---- continue card
  const cst = stagesFor(cu), nextK = Math.max(0, starsOf(cu).findIndex(x => !x));
  const hero = h('section.continue.theme-' + cu.theme, {},
    h('div.c-icon', {}, h('span', {}, cu.em)),
    h('div.c-body', {},
      h('small', {}, `עולם ${cur + 1} · כיתה ${cu.grade}`),
      h('b', {}, cu.title),
      h('span.c-next', {}, 'הבא: ', cst[nextK].em, ' ', cst[nextK].name),
      dots(cu)),
    h('button.btn.primary.big.c-play', { onclick: () => go(S.stageUnlocked(UNITS, cur, nextK) ? `#/play/${cur}/${nextK}` : '#/unit/' + cur) }, '▶ ', neon ? 'להמשיך' : 'לשחק'));

  // ---- tiles
  const tile = (em, label, onclick, extra = '') => h('button.tile-btn' + extra, { onclick }, h('span.t-em', {}, em), h('span.t-label', {}, label));
  const tiles = h('nav.tiles', {},
    dueN ? tile('🔁', `חזרה יומית · ${Math.min(dueN, 10)}`, () => go('#/review'), '.hot') : null,
    tile('🏃‍♂️', 'ריצה אינסופית 3D', () => go('#/endless'), '.run'),
    tile('🏆', 'טבלת המשפחה', () => go('#/leaders')),
    tile('🏅', `תגים ${(s.badges || []).length}/${BADGES.length}`, () => go('#/badges')),
    neon ? tile('🎨', 'העיצוב שלי', () => go('#/style')) : tile('🛒', 'חנות', () => go('#/shop')),
    tile('🖨️', 'דפי עבודה', () => { location.href = 'print.html#' + s.track; }),
    tile('🏫', 'מה לומדים בכיתה', () => go('#/school')),
    tile('👨‍👩‍👦', 'הורים', () => go('#/parent')));

  // ---- the path: icon nodes on a winding left / center / right trail
  const path = h('div.path');
  const LANE = [0, 1, 2, 1];
  UNITS.forEach((u, i) => {
    const open = S.unitUnlocked(UNITS, i), st = starsOf(u), got = st.reduce((a, b) => a + b, 0), max = st.length * 3;
    const state = !open ? '.locked' : S.unitDone(u) ? '.done' : i === cur ? '.current' : '';
    const sc = SCENERY[u.theme] || SCENERY.grass;
    path.append(h('div.node-row.lane' + LANE[i % 4], {},
      h('button.node.theme-' + u.theme + state, { onclick: () => open ? go('#/unit/' + i) : toast('🔒 קודם מסיימים את העולם הקודם'), title: u.title },
        h('span.ring', { style: { '--pct': (got / max * 100) + '%' } }, h('span.n-em', {}, open ? u.em : '🔒'), state === '.done' ? h('span.n-check', {}, '✓') : null),
        i === cur ? h('span.n-here', {}, 'כאן עכשיו') : null,
        h('span.n-card', {},
          h('span.n-num', {}, `עולם ${i + 1} · ${u.grade}`),
          h('b', {}, u.title),
          h('small', { dir: 'ltr' }, u.en),
          open ? dots(u) : null)),
      h('span.scenery', {}, sc[i % sc.length])));
  });

  const rk = S.rankOf(s.points || 0);
  app.append(
    h('header.home-top', {},
      h('button.me', { onclick: () => go('#/players'), title: 'החלפת שחקן' }, avatar(46),
        h('div', {}, h('b', {}, s.name || ''), h('small', {}, `${T.em} ${T.name}${neon ? ` · ${rk.em} ${rk.name}` : ''} · החלפת שחקן`))),
      statsBar()),
    neon && !s.seen9 ? h('section.promo', {}, h('b', {}, '✨ חדש: מסלול כיתה ט׳'), h('p', {}, 'פונקציות, פרבולה, אלגברה, גאומטריה והסתברות. כל הנושאים פתוחים, וההתקדמות כאן נשמרת.'),
      h('div.row', {}, h('button.btn.primary', { onclick: () => { s.seen9 = true; s.track = 'ninth'; S.save(); trackId = ''; route(); } }, 'לעבור לכיתה ט׳'), h('button.btn.soft', { onclick: e => { s.seen9 = true; S.save(); e.currentTarget.closest('.promo').remove(); } }, 'לא עכשיו'))) : '',
    hero, tiles, path);

  const drawTrail = () => {
    path.querySelector('svg.trail')?.remove();
    const rings = [...path.querySelectorAll('.ring')], box = path.getBoundingClientRect();
    if (rings.length < 2 || !box.width) return;
    const pts = rings.map(n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'trail'); svg.setAttribute('width', box.width); svg.setAttribute('height', path.scrollHeight);
    pts.slice(0, -1).forEach(([x, y], k) => {
      const [x2, y2] = pts[k + 1], my = (y + y2) / 2, pth = document.createElementNS(NS, 'path');
      pth.setAttribute('d', `M${x} ${y} C${x} ${my} ${x2} ${my} ${x2} ${y2}`); pth.setAttribute('class', k < cur ? 'walked' : 'ahead'); svg.append(pth);
    });
    path.prepend(svg);
  };
  requestAnimationFrame(() => { drawTrail(); if (cur > 1) path.querySelector('.node.current')?.scrollIntoView({ block: 'center' }); });
  const onR = () => { if (!document.body.contains(path)) return removeEventListener('resize', onR); drawTrail(); };
  addEventListener('resize', onR);
  announceBadges();
}

// ---------- badges
function announceBadges() {
  const fresh = checkBadges(UNITS);
  fresh.forEach((b, n) => setTimeout(() => { sfx('win'); confetti(40); toast(`🏅 תג חדש: ${b.em} ${b.name}!`, 2600); }, 900 + n * 2800));
}
function badgesScreen() {
  clear('map-bg');
  checkBadges(UNITS);
  const got = new Set(S.st().badges || []);
  app.append(h('div.topbar', {}, h('button.btn.round', { onclick: () => go('#/') }, '→'), h('div.title', {}, `🏅 התגים שלי · ${got.size}/${BADGES.length}`)),
    h('div.badges', {}, BADGES.map(b => h('div.badge' + (got.has(b.id) ? '.on' : ''), {}, h('span.bem', {}, b.em), h('b', {}, b.name), h('small', {}, b.desc)))));
}

// ---------- unit screen
function unitScreen(i) {
  const u = UNITS[i]; if (!u || !S.unitUnlocked(UNITS, i)) return go('#/');
  clear('unit-bg theme-' + u.theme);
  const list = h('div.stages');
  stagesFor(u).forEach((stg, k) => {
    const open = S.stageUnlocked(UNITS, i, k), stars = S.stageStars(u.id, k), sc = S.stageScore(u.id, k);
    list.append(h('button.stage' + (open ? '' : '.locked') + (stars ? '.done' : ''), { onclick: () => open ? go(`#/play/${i}/${k}`) : toast('🔒 קודם מסיימים את השלב הקודם') },
      h('span.sem', {}, open ? stg.em : '🔒'), h('span.sname', {}, stg.name, stg.sub ? h('small.sub', {}, stg.sub) : null, sc != null ? h('small.sc', {}, ` · ${sc}`) : null),
      h('span.sstars', {}, [0, 1, 2].map(n => h('i' + (n < stars ? '.on' : ''), {}, '★')))));
  });
  list.append(h('button.stage.arcade', { onclick: () => go(`#/run3d/${i}`) }, h('span.sem', {}, '🏃‍♂️'), h('span.sname', {}, 'ריצה 3D', h('small', {}, ' · בונוס')), h('span.sstars', {}, '')));
  if (neon && !S.isOpen(u)) list.append(h('button.stage.arcade', { onclick: () => go(`#/arcade/${i}`) }, h('span.sem', {}, '🕹️'), h('span.sname', {}, 'ארקייד (בונוס)', h('small', {}, ' · לא חובה')), h('span.sstars', {}, '')));
  app.append(h('div.topbar', {}, h('button.btn.round', { onclick: () => go('#/') }, '→'), h('div.title', {}, u.em + ' ' + u.title), statsBar()),
    h('div.unit-hero', {}, avatar(80), h('div.unit-info', {}, h('div', {}, S.isOpen(u) ? CHAPTERS.find(c => c.units.includes(u)).name + ' · כיתה ט׳' : `עולם ${i + 1} מתוך ${UNITS.length} · כיתה ${u.grade}`), h('small', {}, neon ? `${u.gens.length} סוגי תרגילים · שליטה ${Math.round(S.mastery(u) * 100)}%` : u.gens.map(g => g.he).join(' · ')))),
    list,
    neon ? h('section.skills', {}, h('h3', {}, 'לתרגל דבר אחד'), h('p.note', {}, 'שמונה שאלות מאותו סוג. שלוש נקודות מלאות = שליטה.'), h('div.skill-grid', {}, u.gens.map((g, j) => { const b = Math.max(0, Math.min(3, S.box(`${u.id}:${g.id}`))); return h('button.skill', { onclick: () => go(`#/skill/${i}/${j}`) }, h('span', {}, g.he), h('span.lv', { 'aria-label': `רמה ${b} מתוך 3` }, [0, 1, 2].map(n => h('i' + (n < b ? '.on' : ''))))); }))) : '');
  if (S.isOpen(u)) { S.st().last = u.id; S.save(); }
}

// ---------- results
// the questions missed in a test, with the full way to solve each
const missedList = items => !items?.length ? null : h('details.missed', {}, h('summary', {}, `לראות את ${items.length === 1 ? 'השאלה שהתפספסה' : items.length + ' השאלות שהתפספסו'}`), items.map(it => h('div.miss', {}, richEl(it.p.he), it.p.q ? mathEl(it.p.q, 'math.q') : null, figEl(it.p.fig), h('div.m-ans', {}, 'תשובה: ', it.p.choices ? choiceEl(it.p.a) : answerEl(it.p.a)), it.p.why ? richEl(it.p.why, 'div.rich.steps') : null)));
function results({ unit, k, stars, coins, xp, title, score, back, missed }) {
  const list = unit ? stagesFor(unit) : [], next = unit && S.isOpen(unit) && stars && k + 1 < list.length ? list[k + 1] : null;
  const better = unit ? S.finishStage(unit.id, k, stars, score) : false;
  const s = S.st(); s.coins += coins; S.save(); S.addXp(xp + 10); S.addPoints((xp + 10) * 20);
  stopMusic(); sfx('win'); if (stars >= 2) confetti();
  const box = h('div.modal-bg', {}, h('div.modal.result', {},
    h('div.big-stars', {}, [0, 1, 2].map(n => h('span' + (n < stars ? '.on' : ''), { style: { animationDelay: n * 0.25 + 's' } }, '★'))),
    score != null ? h('div.score' + (stars ? '' : '.low'), {}, score) : null,
    h('h2', {}, title || (score != null ? gradeWord(score) : stars === 3 ? 'מושלם!' : stars === 2 ? 'כל הכבוד!' : stars ? 'סיימת!' : 'כמעט! עוד ניסיון')),
    h('div.reward', {}, neon ? `⚡ +${(xp + 10) * 20}` : `🪙 +${coins}`, better && unit ? ' · שיא חדש!' : ''),
    missedList(missed),
    h('div.row', {},
      unit || back ? h('button.btn', { onclick: () => { box.remove(); route(); } }, '🔁 שוב') : null,
      next ? h('button.btn', { onclick: () => { box.remove(); go('#/unit/' + unitIdx(unit.id)); } }, 'לנושא') : null,
      h('button.btn.primary', { onclick: () => { box.remove(); go(next ? `#/play/${unitIdx(unit.id)}/${k + 1}` : unit ? '#/unit/' + unitIdx(unit.id) : back || '#/'); } }, next ? `הבא: ${next.name} ←` : 'המשך ←'))));
  document.body.append(box);
  if (!unit && !back) { s.stats.reviews = (s.stats.reviews || 0) + 1; S.save(); }
  announceBadges();
}
function rushResults({ unit, k, res, title, boss, bonus, note }) {   // bonus: a bonus mode (3D runner) – points and xp, no stage stars
  const stars = boss && !res.won ? 0 : starsFor(res.right, res.total);
  const better = unit && stars && !bonus ? S.finishStage(unit.id, k, stars) : false;
  const s = S.st(), xp = xpFor(res.score);
  S.addXp(xp); S.addPoints(res.score);
  s.stats.bestCombo = Math.max(s.stats.bestCombo || 0, res.bestCombo);
  if (res.medal === 'diamond') s.stats.diamonds = (s.stats.diamonds || 0) + 1;
  if (boss && res.won) s.stats.bosses = (s.stats.bosses || 0) + 1;
  if (!unit && !bonus) s.stats.reviews = (s.stats.reviews || 0) + 1;
  S.save(); sfx(stars || bonus ? 'win' : 'bad'); if (stars >= 2) confetti();
  const [mem, mname] = MEDALS[res.medal];
  const box = h('div.modal-bg', {}, h('div.modal.result.rush-result', {},
    h('div.medal', {}, mem), h('div.medal-name', {}, mname), h('h2', {}, boss ? (res.won ? 'הבוס הובס! 💥' : 'הבוס ניצח הפעם') : title || `מדליית ${mname}`),
    h('div.r-stats', {},
      h('div', {}, h('b', {}, res.score.toLocaleString('en-US')), h('small', {}, 'נקודות')),
      h('div', {}, h('b', {}, Math.round(res.right / Math.max(1, res.total) * 100) + '%'), h('small', {}, 'דיוק')),
      h('div', {}, h('b', {}, 'x' + res.bestCombo), h('small', {}, 'קומבו שיא')),
      h('div', {}, h('b', {}, '+' + xp), h('small', {}, 'XP'))),
    note ? h('p.note', {}, note) : null,
    bonus ? null : h('div.big-stars', {}, [0, 1, 2].map(n => h('span' + (n < stars ? '.on' : ''), {}, '★'))),
    bonus ? null : stars ? h('div.reward', {}, better ? 'שיא חדש!' : '') : h('p', {}, 'צריך לפחות 50% (ולנצח את הבוס) כדי לעבור. עוד ניסיון!'),
    h('div.row', {},
      unit ? h('button.btn', { onclick: () => { box.remove(); route(); } }, '🔁 שוב') : null,
      h('button.btn.primary', { onclick: () => { box.remove(); go(unit ? '#/unit/' + unitIdx(unit.id) : '#/'); } }, 'המשך ←'))));
  document.body.append(box);
  announceBadges();
}

// ---------- platformer stage (also the boss arena)
const BOSSES = { grass: ['🐲', 'דרקון המספרים'], desert: ['🦂', 'עקרב החילוק'], snow: ['🐻‍❄️', 'דוב השברים'], cave: ['🦇', 'עטלף האפסים'], sky: ['🌩️', 'ענן הסערה'], castle: ['🧌', 'הטרול הגדול'] };
function runStage({ unit, k, events, theme, seed, difficulty, title, boss }) {
  clear('playing');
  const s = S.st();
  const wrap = h('div.game-wrap'), cv = h('canvas.game'); wrap.append(cv);
  const modal = h('div.modal-bg.hidden', {}, h('div.modal.chal-host'));
  const host = modal.firstChild;
  const exit = () => go(unit ? '#/unit/' + unitIdx(unit.id) : '#/');
  const hud = h('div.hud', {}, h('button.btn.round.sm.exit', { onclick: async () => { if (!game) return; game.paused = true; const ok = await dialog({ icon: '🏃‍♂️💨', title: 'לצאת מהשלב?', text: 'ההתקדמות בשלב הזה לא תישמר.', yes: 'כן, לצאת', no: 'ממשיכים לשחק! 🎮' }); if (ok) exit(); else if (game) { game.paused = false; game.last = performance.now(); } } }, '✕'),
    h('span.pill.hc'), h('span.pill.hh'), h('span.pows'), boss ? h('div.bossbar', {}, h('span', {}, boss.em), h('div.hp', {}, h('i'))) : h('div.hprog', {}, h('i')));
  const spellBar = h('div.spellbar.hidden');
  const help = h('div.help', {}, boss ? 'פוגעים בקוביות ❓ ועונים נכון – והכוכב יפגע בבוס! זהירות מהכדורים 🔴' : 'חצים / רווח לקפיצה · לפגוע בקוביות ❓ מלמטה · ', boss ? null : h('b', {}, '🔢 שער: לאסוף את ספרות התשובה לפי הסדר'));
  const ctrls = h('div.touch', {},
    h('div.tleft', {}, h('button.tb', { 'data-k': 'left' }, '◀'), h('button.tb', { 'data-k': 'right' }, '▶')),
    h('button.tb.jump', { 'data-k': 'jump' }, '⤒'));
  app.append(wrap, hud, spellBar, help, ctrls, modal);
  setTimeout(() => help.classList.add('fade'), boss ? 9000 : 7000);
  const L = boss ? buildArena({ theme }) : buildLevel({ theme, events, seed, difficulty });
  let right = 0, gates = 0;
  const queue = boss ? [...events] : null;            // boss: each block hit asks the next question in line
  const ask = async ch => {
    if (!ch) return undefined;
    modal.classList.remove('hidden');
    const r = await runChallenge(host, ch);
    modal.classList.add('hidden'); host.innerHTML = '';
    if (r.ok) { right++; S.addXp(2); } else if (queue) queue.push(ch);   // a missed boss question comes back later
    return r.ok;
  };
  const showSpell = z => {
    spellBar.classList.toggle('hidden', !z); if (!z) return;
    spellBar.innerHTML = '';
    spellBar.append(h('span.he', {}, '🔢'), mathEl(z.item.p.q.replace(/\{(bar|rect):[^}]*\}/, '?'), 'math.sb'), h('span.he.sbhe', {}, z.item.p.he),
      h('span.letters', { dir: 'ltr' }, [...z.word].map((c, i) => h('b' + (i < z.next ? '.got' : ''), {}, i < z.next ? c : '_'))));
  };
  const end = (stars, coins, stats) => {
    const st = S.st().stats;
    st.stomps = (st.stomps || 0) + (stats?.stomps || 0); st.powers = (st.powers || 0) + (stats?.powers || 0); st.gates = (st.gates || 0) + gates;
    if (boss) st.bosses = (st.bosses || 0) + 1;
    S.save();
    setTimeout(() => results({ unit, k, stars, coins, xp: right * 2, title }), 600);
  };
  game = new Game(cv, L, s.look, {
    hud: st => {
      hud.querySelector('.hc').textContent = '🪙 ' + st.coins;
      hud.querySelector('.hh').textContent = '❤️'.repeat(st.hearts) + '🤍'.repeat(3 - st.hearts);
      hud.querySelector('.pows').textContent = st.pow.map(p => p.em + (p.left ? p.left : '')).join(' ');
      if (st.boss) hud.querySelector('.bossbar .hp i').style.width = (st.boss.hp / st.boss.max * 100) + '%';
      else hud.querySelector('.hprog i').style.width = st.progress * 100 + '%';
      showSpell(st.zone);
    },
    block: idx => ask(queue ? queue.shift() : events[idx].ch),
    door: () => true,
    zone: z => { if (z && S.st().settings.voice) say(z.item.p.he, 'he'); },
    letter: (z) => showSpell(z),
    spelled: z => { S.grade(z.item.key, true); right++; gates++; sfx('gate'); },
    oops: () => toast('אופס! ממשיכים מהדגל 🚩', 1500),
    lose: () => {
      const box = h('div.modal-bg', {}, h('div.modal.result', {}, h('div.big-emoji.huge', {}, '😵'), h('h2', {}, 'הבוס ניצח הפעם...'), h('p', {}, 'טיפ: לאסוף מטבעות, לענות נכון ולשמור מרחק מהכדורים 🔴'),
        h('div.row', {}, h('button.btn', { onclick: () => { box.remove(); exit(); } }, 'יציאה'), h('button.btn.primary', { onclick: () => { box.remove(); route(); } }, 'עוד פעם! 💪'))));
      document.body.append(box); stopMusic();
    },
    finish: ({ coins, stats }) => {
      if (boss) return end(game.hearts, coins, stats);           // stars = hearts left
      const ratio = right / Math.max(1, events.length);   // skipped blocks and gates count as missed
      end(ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1, coins, stats);
    },
  }, boss ? { boss: { hp: events.length, em: boss.em }, powerRate: 0 } : { powerRate: 0.45 });
  ctrls.querySelectorAll('.tb').forEach(b => {
    const k2 = b.dataset.k;
    const set = v => e => { e.preventDefault(); if (k2 === 'jump') game?.pressJump(v); else if (game) game.input[k2] = v; b.classList.toggle('on', v); };
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); set(true)(e); });
    b.addEventListener('pointerup', set(false)); b.addEventListener('pointercancel', set(false)); b.addEventListener('lostpointercapture', set(false));
  });
  music(theme);
}

// level events: question blocks, with a few digit gates mixed in
function levelEvents(items, kind, gatesN) {
  const gates = items.filter(it => it.gate && it.gate.length <= 3).sort((a, b) => b.gate.length - a.gate.length).slice(0, gatesN);
  const ev = items.filter(it => !gates.includes(it)).map(it => ({ kind: 'block', ch: { kind, item: it } }));
  gates.forEach((it, j) => ev.splice(Math.min(ev.length, 2 + j * 4), 0, { kind: 'spell', item: it }));
  return ev;
}
function rushScreen(u, k, items, opts) {
  clear('rush-bg cards-bg');
  const back = () => go('#/unit/' + unitIdx(u.id));
  runRush(app, items, { ...opts, onExit: back }).then(res => { if (document.body.contains(app.firstChild)) rushResults({ unit: u, k, res, title: opts.resTitle, boss: !!opts.boss }); });
}

function playStage(i, k) {
  const u = UNITS[i]; if (!u || !S.stageUnlocked(UNITS, i, k)) return go('#/');
  const STG = stagesFor(u), sid = STG[k]?.id; if (!sid) return go('#/');
  const done = (stars, xp = 10, coins = 10) => results({ unit: u, k, stars, coins, xp });
  const back = () => go('#/unit/' + i);
  const diff = Math.min(0.85, 0.15 + i * 0.03);
  const teen = u.track === 'teen', nine = S.isOpen(u), typedT = nine ? 90 : teen ? 45 : 40;
  if (nine) { S.st().last = u.id; S.save(); }
  const mk = gen => makeItem(u, gen);
  const prev = UNITS.slice(Math.max(0, i - 3), i).filter(p => !nine || S.started(p));

  if (sid === 'learn') { clear('cards-bg theme-' + u.theme); return learnScreen(app, u, mk, { onDone: (st, xp) => done(st, xp, 10), onExit: back }); }
  if (sid === 'drill') {
    clear('cards-bg theme-' + u.theme);
    return quiz(app, itemsFor(u, 10, { word: false }), { title: STG[k].em + ' ' + STG[k].name, kind: 'type', timed: !nine, onExit: back }).then(r => {
      if (!r) return;
      const ratio = r.right / r.total; if (ratio === 1) { S.st().stats.fast = (S.st().stats.fast || 0) + 1; S.save(); }
      done(ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : 1, r.right * 2, 10 + r.right);
    });
  }
  if (sid === 'story') {
    clear('cards-bg theme-' + u.theme);
    const intro = h('div', {}, h('div.big-emoji.huge', {}, u.em), h('h2', {}, `משימות בעולם "${u.title}"`), h('p', {}, neon ? 'חמש בעיות מהחיים. קראו בעיון, סמנו מה נתון ומה שואלים – ורק אז חשבו.' : 'תושבי העולם צריכים את העזרה שלך! קוראים כל בעיה בעיון ופותרים. 💪'));
    return quiz(app, itemsFor(u, 5, { word: true }), { title: '📜 בעיות מילוליות', kind: 'type', intro, onExit: back }).then(r => {
      if (!r) return;
      const ratio = r.right / r.total; done(ratio >= 0.8 ? 3 : ratio >= 0.6 ? 2 : 1, r.right * 3, 15);
    });
  }
  if (sid === 'test') {
    clear('cards-bg theme-' + u.theme);
    const its = shuffle([...itemsFor(u, 9), ...prev.flatMap(p => itemsFor(p, 1))]);
    return quiz(app, its, { title: '📝 מבחן · ' + u.title, kind: 'type', timed: true, help: false, onExit: back }).then(r => {
      if (!r) return;
      const score = Math.round(r.right / r.total * 100), stars = score >= 85 ? 3 : score >= 70 ? 2 : score >= 55 ? 1 : 0;
      results({ unit: u, k, stars, coins: stars ? 10 + stars * 5 : 0, xp: r.right * 2, score, missed: r.missed });
    });
  }
  if (sid === 'rush1') return rushScreen(u, k, itemsFor(u, 10, { word: false }).map(it => ({ kind: 'choice', item: it })), { title: '⚡ Rush · ' + u.title, choice: nine ? 45 : 20 });
  if (sid === 'rush2') return rushScreen(u, k, [...itemsFor(u, 6, { word: false }), ...itemsFor(u, 2, { word: true })].map(it => ({ kind: 'type', item: it })), { title: '🔥 Rush · ' + u.title, timer: typedT });
  if (sid === 'boss' && neon) {
    const [em, name] = BOSSES[u.theme] || BOSSES.grass;
    const its = shuffle([...itemsFor(u, 6), ...prev.flatMap(p => itemsFor(p, 1))]);
    return rushScreen(u, k, its.map(it => ({ kind: 'type', item: it })), { title: `💀 Boss Rush · ${name}`, timer: Math.round(typedT * 0.8), choice: nine ? 40 : 15, boss: { hp: its.length, em } });
  }
  if (sid === 'boss') {
    const rounds = itemsFor(u, 6).map((it, j) => ({ kind: j % 3 === 2 ? 'choice' : 'type', item: it }));
    const [em, name] = BOSSES[u.theme] || BOSSES.grass;
    return runStage({ unit: u, k, events: rounds, theme: u.theme, seed: 1, difficulty: diff, boss: { em, name } });
  }
  if (sid === 'run1') return runStage({ unit: u, k, events: levelEvents(itemsFor(u, 11, { word: false }), 'choice', 2), theme: u.theme, seed: hash(u.id + k + Date.now() % 7), difficulty: diff });
  if (sid === 'run2') return runStage({ unit: u, k, events: levelEvents([...itemsFor(u, 8, { word: false }), ...itemsFor(u, 2, { word: true })], 'type', 3), theme: u.theme, seed: hash(u.id + k + Date.now() % 7), difficulty: diff + 0.1 });
  go('#/');
}
// one exercise type, eight fresh questions, no clock
function practiceSkill(i, j) {
  const u = UNITS[i], g = u?.gens[j]; if (!g || !S.unitUnlocked(UNITS, i)) return go('#/');
  clear('cards-bg theme-' + u.theme);
  const back = '#/unit/' + i;
  quiz(app, Array.from({ length: 8 }, () => makeItem(u, g)), { title: `${u.em} ${g.he}`, kind: 'type', onExit: () => go(back) }).then(r => {
    if (!r) return;
    const q = r.right / r.total; results({ unit: null, k: 0, stars: q >= 0.85 ? 3 : q >= 0.6 ? 2 : 1, coins: 5, xp: r.right * 2, back });
  });
}
// a mixed test on a whole chapter: 12 questions, as many different topics as possible
function chapterExam(ci) {
  const c = CHAPTERS[ci]; if (!c || trackId !== 'ninth') return go('#/');
  clear('cards-bg');
  const us = shuffle(c.units), its = shuffle(Array.from({ length: 12 }, (_, n) => itemsFor(us[n % us.length], 1)[0]));
  const intro = h('div', {}, h('div.big-emoji.huge', {}, c.em), h('h2', {}, `מבחן: ${c.name}`), h('p', {}, '12 שאלות מכל נושאי הפרק, בלי תזכורות. כדאי להכין דף טיוטה. בסוף מקבלים ציון ודרך פתרון לכל טעות.'));
  quiz(app, its, { title: '📝 ' + c.name, kind: 'type', timed: true, help: false, intro, onExit: () => go('#/') }).then(r => {
    if (!r) return;
    const score = Math.round(r.right / r.total * 100), s = S.st();
    s.exams = { ...s.exams, [c.id]: Math.max(score, s.exams?.[c.id] || 0) }; S.save();
    results({ unit: null, k: 0, stars: score >= 85 ? 3 : score >= 70 ? 2 : score >= 55 ? 1 : 0, coins: 20, xp: r.right * 3, score, missed: r.missed, back: '#/' });
  });
}
// optional bonus platformer for the 11+ tracks: no stage progress, just coins, xp and practice
function arcade(i) {
  const u = UNITS[i]; if (!u || !S.unitUnlocked(UNITS, i)) return go('#/');
  runStage({ unit: null, k: 0, events: levelEvents(itemsFor(u, 10), 'choice', 3), theme: u.theme, seed: Date.now() % 1e6, difficulty: 0.5, title: '🕹️ ארקייד הושלם!' });
}

// ---------- 3D lane runner (bonus mode, all tracks). The engine (runner3d.js) is shared with English Quest;
// this side turns problems into 3-answer gates. Arch labels are plain text, so: [3/4] → 3/4, x^2 → x².
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
const plainMath = s => String(s).replace(/\{(bar|rect):[^}]*\}/g, '').replace(/\[([^\]/]+)\/([^\]]+)\]/g, '$1/$2')
  .replace(/\^(-?\d)(?!\d)/g, (_, e) => [...e].map(c => SUP[c]).join('')).replace(/\^\{([^}]+)\}/g, '^($1)').replace(/\n/g, ' ;  ').replace(/\s+/g, ' ').trim();
function runnerQuestions(u, n) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 8; tries++) {
    const it = itemsFor(u, 1, S.isOpen(u) ? { word: false } : {})[0], p = it.p;
    if (p.fig) continue;                                                  // no room for a drawing on the run
    if (p.choices && p.choices.length !== 3) continue;                    // yes/no and <,=,> don't fill three lanes
    const opts = (p.choices || options(p, maker(seedN++), 3)).map(String);
    if (opts.length !== 3 || opts.some(o => plainMath(o).length > 10)) continue;
    const a = opts.findIndex(o => o === String(p.a));
    if (a < 0) continue;
    // node already shows the Hebrew and the rendered math, so no separate text (the panel would show it twice)
    out.push({ prompt: { em: u.em, audio: [p.he, 'he'], node: h('div.r3-math', {}, richEl(p.he), p.q ? mathEl(p.q, 'math.q') : null) },
      options: opts.map(plainMath), a, item: it, hint: p.why ? plainMath(p.why) : undefined });
  }
  return out;
}
const RUN_SPEED = { kids: 11, middle: 13, ninth: 12, teen: 15 };
// runner3d.js is kept identical to English Quest's: its bestCombo is the longest streak and its medalFor(ratio) returns an object.
// Convert to Math Quest's shapes (combo multiplier, medal key).
function fixRunResult(res) { res.bestCombo = comboFor(res.bestCombo || 0); res.medal = medalFor(res.right, res.total, res.bestCombo); return res; }
// endless 3D run: questions from every opened world, faster and faster, until the hearts run out
async function endlessRun() {
  clear('run3d-bg');
  app.append(h('div.loading', {}, '⏳'));
  let mod;
  try { mod = await import('./runner3d.js'); } catch (e) { return go('#/'); }
  if (!document.body.classList.contains('run3d-bg')) return;
  app.innerHTML = '';
  let open = UNITS.map((_, i) => i).filter(i => S.unitUnlocked(UNITS, i));
  if (trackId === 'ninth') { const on = open.filter(i => S.started(UNITS[i])); open = on.length > 2 ? on : open.filter(i => ['n_fn', 'n_expr', 'n_pow', 'n_pyth', ...on.map(x => UNITS[x].id)].includes(UNITS[i].id)); }   // only topics already met
  const qs = shuffle(open.flatMap(i => runnerQuestions(UNITS[i], open.length > 6 ? 4 : 10)));
  const s = S.st(), cu = UNITS[S.currentUnit(UNITS)];
  const fam = Math.max(0, ...S.profiles().map(p => S.best3dOf(p.id)));
  const res = await mod.runRunner3D(app, qs, { theme: cu.theme, speed: RUN_SPEED[s.track] || 11, look: s.look, neon, endless: true, music: s.settings.music, best: Math.max(s.best3d || 0, fam),
    onExit: () => go('#/'), onAnswer: (q, ok) => S.grade(q.item.key, ok) });
  if (!res || !document.body.classList.contains('run3d-bg')) return;
  fixRunResult(res);
  const mine = s.best3d || 0, record = res.score > mine, familyRecord = res.score > fam && S.profiles().length > 1;
  if (record) { s.best3d = res.score; S.save(); }
  rushResults({ unit: null, k: 0, res, bonus: true, title: '🏃‍♂️ ריצה אינסופית',
    note: `${(res.distance || 0).toLocaleString('en-US')} מטר · ${res.right} תשובות נכונות` + (familyRecord ? ' · 👑 שיא משפחתי חדש!' : record ? ' · 🏆 שיא אישי חדש!' : ` · השיא שלך: ${mine.toLocaleString('en-US')}`) });
  if (record) confetti(120);
}
async function runner3d(i) {
  const u = UNITS[i]; if (!u || !S.unitUnlocked(UNITS, i)) return go('#/');
  clear('run3d-bg');
  const back = () => go('#/unit/' + i);
  app.append(h('div.loading', {}, '⏳'));
  let mod;
  try { mod = await import('./runner3d.js'); } catch (e) {
    app.innerHTML = '';
    return app.append(h('div.topbar', {}, h('button.btn.round', { onclick: back }, '→'), h('div.title', {}, '🏃‍♂️ ריצה 3D')), h('p.note', {}, 'מצב הריצה בתלת-ממד עוד לא זמין בגרסה הזו.'));
  }
  if (!document.body.classList.contains('run3d-bg')) return;                 // left while loading
  app.innerHTML = '';
  let qs = runnerQuestions(u, 10);
  if (qs.length < 10 && S.isOpen(u)) qs = shuffle([...qs, ...CHAPTERS.find(c => c.units.includes(u)).units.filter(x => x !== u).flatMap(x => runnerQuestions(x, 3))].slice(0, 10));   // topics made of graphs borrow from their chapter
  const res = await mod.runRunner3D(app, qs, {
    theme: u.theme, speed: RUN_SPEED[u.track] || 11, look: S.st().look, neon, music: S.st().settings.music, best: S.st().best3d || 0, onExit: back,
    onAnswer: (q, ok) => S.grade(q.item.key, ok),
  });
  // runner3d.js is kept identical to English Quest's, whose medalFor(ratio) returns an object; recompute ours from the counts
  if (res) fixRunResult(res);
  if (res && document.body.classList.contains('run3d-bg')) rushResults({ unit: u, k: -1, res, title: '🏃‍♂️ ריצה 3D', bonus: true });
}

function review() {
  const keys = dueKeys().sort((a, b) => S.box(a) - S.box(b)).slice(0, 10);
  if (!keys.length) { toast('אין מה לחזור היום – כל הכבוד! 🎉'); return go('#/'); }
  const its = keys.map(key => { const g = genByKey(key); return g?.gen ? makeItem(g.unit, g.gen) : null; }).filter(Boolean);
  if (neon) {
    clear('cards-bg');
    return runRush(app, its.map(it => ({ kind: 'type', item: it })), { title: '🔁 חזרה יומית', timer: trackId === 'ninth' ? 90 : 45, choice: trackId === 'ninth' ? 45 : 20, onExit: () => go('#/') }).then(res => { if (document.body.contains(app.firstChild)) rushResults({ unit: null, k: 0, res, title: 'חזרה יומית הושלמה!' }); });
  }
  const themes = ['grass', 'desert', 'snow', 'cave', 'sky', 'castle'];
  runStage({ unit: null, k: 0, events: levelEvents(its, 'type', 2), theme: themes[new Date().getDay() % 6], seed: Date.now() % 1e6, difficulty: 0.4, title: 'חזרה יומית הושלמה!' });
}

// ---------- shop (kids track)
const SHOP = [
  ...['#22c55e', '#ff7a1a', '#ef4444', '#0ea5e9', '#a855f7', '#f472b6', '#111827', '#facc15'].map(c => ({ id: 'hoodie:' + c, slot: 'hoodie', v: c, name: 'קפוצ׳ון', cost: 30, sw: c })),
  ...['#2463eb', '#ef4444', '#16a34a', '#111827', '#f59e0b', '#ec4899'].map(c => ({ id: 'cap:' + c, slot: 'cap', v: c, name: 'צבע כובע ותיק', cost: 25, sw: c })),
  { id: 'hat:cap', slot: 'hat', v: 'cap', name: 'כובע מצחייה', cost: 0, em: '🧢' },
  { id: 'hat:kippah', slot: 'hat', v: 'kippah', name: 'כיפה', cost: 10, em: '🔵' },
  { id: 'hat:helmet', slot: 'hat', v: 'helmet', name: 'קסדה', cost: 80, em: '⛑️' },
  { id: 'hat:cowboy', slot: 'hat', v: 'cowboy', name: 'כובע בוקרים', cost: 100, em: '🤠' },
  { id: 'hat:wizard', slot: 'hat', v: 'wizard', name: 'כובע קוסם', cost: 150, em: '🧙' },
  { id: 'hat:crown', slot: 'hat', v: 'crown', name: 'כתר', cost: 250, em: '👑' },
  { id: 'extra:shades', slot: 'extra', v: 'shades', name: 'משקפי שמש', cost: 120, em: '🕶️' },
  { id: 'extra:cape', slot: 'extra', v: 'cape', name: 'גלימת גיבור', cost: 200, em: '🦸' },
];
function shop() {
  if (neon) return go('#/');
  clear('map-bg');
  const s = S.st(), prev = h('div.shop-prev');
  const draw = () => { prev.innerHTML = ''; prev.append(heroCanvas(110)); };
  const grid = h('div.shop-grid');
  const render = () => {
    grid.innerHTML = '';
    for (const it of SHOP) {
      const own = it.cost === 0 || s.owned.includes(it.id), on = s.look[it.slot] === it.v;
      grid.append(h('button.shop-item' + (on ? '.on' : '') + (own ? '.own' : ''), { onclick: () => {
        if (!own) {
          if (s.coins < it.cost) { sfx('bad'); return toast(`צריך עוד ${it.cost - s.coins} 🪙 – עוד קצת משחק!`); }
          s.coins -= it.cost; s.owned.push(it.id); sfx('coin'); confetti(30);
        }
        if (it.slot === 'extra' && on) s.look.extra = ''; else s.look[it.slot] = it.v;
        S.save(); draw(); render(); app.querySelector('.stats')?.replaceWith(statsBar());
      } }, it.sw ? h('span.swatch', { style: { background: it.sw } }) : h('span.big-emoji.sm', {}, it.em),
        h('small', {}, it.name), h('b', {}, on ? '✔ לבוש' : own ? 'ללבוש' : `🪙 ${it.cost}`)));
    }
  };
  app.append(h('div.topbar', {}, h('button.btn.round', { onclick: () => go('#/') }, '→'), h('div.title', {}, '🛒 החנות'), statsBar()), prev, grid);
  draw(); render();
}

// ---------- parent area
function parent() {
  clear('map-bg');
  const a = 13 + Math.floor(Math.random() * 7), b = 17 + Math.floor(Math.random() * 8);
  const inp = h('input.name-in', { inputmode: 'numeric', placeholder: '?' });
  app.append(h('div.topbar', {}, h('button.btn.round', { onclick: () => go('#/') }, '→'), h('div.title', {}, 'אזור הורים')),
    h('form.gate', { onsubmit: e => { e.preventDefault(); if (+inp.value === a * b) parentPanel(); else { inp.value = ''; toast('לא נכון'); } } },
      h('p', {}, `כדי להיכנס: כמה זה ${a} × ${b}?`), inp, h('button.btn.primary', { type: 'submit' }, 'כניסה')));
  inp.focus();
}
function parentPanel() {
  clear('map-bg');
  const s = S.st(), set = s.settings;
  const acc = s.stats.answers ? Math.round(s.stats.right / s.stats.answers * 100) : 0;
  const days = [...Array(7)].map((_, k) => { const d = new Date(); d.setDate(d.getDate() - 6 + k); const key = S.today(d); return { key, ...(s.days[key] || { xp: 0, sec: 0 }) }; });
  const weak = Object.entries(s.items).filter(([, v]) => v.w > v.r || v.b === 0).sort((x, y) => (y[1].w - y[1].r) - (x[1].w - x[1].r)).slice(0, 15);
  const toggle = (key, label) => h('label.set', {}, h('input', { type: 'checkbox', checked: set[key] ? true : null, onchange: e => { set[key] = e.target.checked; S.save(); } }), label);
  const fileIn = h('input', { type: 'file', accept: '.json', hidden: true, onchange: async e => { try { S.importJson(await e.target.files[0].text()); toast('שוחזר ✔'); parentPanel(); } catch (err) { toast('קובץ לא תקין'); } } });
  app.append(h('div.topbar', {}, h('button.btn.round', { onclick: () => go('#/') }, '→'), h('div.title', {}, 'אזור הורים')),
    h('div.parent', {},
      h('section', {}, h('h3', {}, 'התקדמות'),
        h('div.kpis', {},
          h('div', {}, h('b', {}, UNITS.filter(S.unitDone).length + '/' + UNITS.length), h('small', {}, 'עולמות שהושלמו')),
          h('div', {}, h('b', {}, s.stats.answers), h('small', {}, 'שאלות שנענו')),
          h('div', {}, h('b', {}, acc + '%'), h('small', {}, 'דיוק')),
          h('div', {}, h('b', {}, S.mastered()), h('small', {}, 'סוגי תרגילים בשליטה')),
          h('div', {}, h('b', {}, s.stats.typed), h('small', {}, 'תשובות שהוקלדו')),
          h('div', {}, h('b', {}, (s.points || 0).toLocaleString('en-US')), h('small', {}, 'נקודות'))),
        h('div.week', {}, days.map(d => h('div.day', { title: d.key }, h('i', { style: { height: Math.min(100, d.sec / 12) + '%' } }), h('small', {}, Math.round(d.sec / 60) + 'ד׳')))),
        h('p.note', {}, 'דקות משחק ב-7 הימים האחרונים. מומלץ: 15–20 דקות ביום, כל יום.')),
      weak.length ? h('section', {}, h('h3', {}, 'מה עוד קשה'), h('div.weak', {}, weak.map(([key, v]) => { const g = genByKey(key); return h('span.chip', {}, `${g?.unit.em || ''} ${g?.unit.title || key} · ${g?.gen?.he || ''} (${v.r}✓ ${v.w}✗)`); }))) : null,
      h('section', {}, h('h3', {}, 'הגדרות'),
        toggle('voice', 'הקראת בעיות מילוליות בקול'), toggle('music', 'מוזיקה'), toggle('sfx', 'אפקטים קוליים'),
        toggle('unlockAll', 'לפתוח את כל העולמות והשלבים (למשל אם כבר למדו את זה בכיתה)'),
        h('label.set', {}, 'שם השחקן: ', h('input', { value: s.name, onchange: e => { s.name = e.target.value.trim(); S.save(); } })),
        h('label.set', {}, 'מסלול: ', h('select', { onchange: e => { s.track = e.target.value; S.save(); trackId = ''; setTrack(); toast('המסלול הוחלף ✔'); parentPanel(); } },
          Object.values(TRACKS).map(t => h('option', { value: t.id, selected: s.track === t.id ? true : null }, `${t.em} ${t.name} – ${t.ages} (${t.grades})`))))),
      h('section', {}, h('h3', {}, 'גיבוי'),
        h('p.note', {}, 'ההתקדמות נשמרת רק בדפדפן הזה. כדאי לשמור גיבוי מדי פעם, או כדי לעבור למכשיר אחר.'),
        h('div.row', {},
          h('button.btn', { onclick: () => { const a2 = h('a', { href: URL.createObjectURL(new Blob([S.exportJson()], { type: 'application/json' })), download: `math-quest-${S.today()}.json` }); a2.click(); } }, '⬇ שמירת גיבוי'),
          h('button.btn', { onclick: () => fileIn.click() }, '⬆ שחזור'), fileIn,
          h('button.btn.danger', { onclick: async () => { if (await dialog({ icon: '🗑️', title: 'למחוק את כל ההתקדמות?', text: 'כל הכוכבים, המטבעות והנקודות של השחקן הזה יימחקו. אי אפשר לבטל.', yes: 'כן, למחוק', no: 'ביטול', danger: true })) { S.reset(); go('#/'); route(); } } }, 'איפוס'))),
      h('section', {}, h('h3', {}, 'איך זה עובד'),
        h('p.note', {}, `${UNITS.length} ${trackId === 'ninth' ? 'נושאים' : 'עולמות'} במסלול. ${trackId === 'ninth' ? 'כל הנושאים פתוחים, כדי לתרגל את מה שלומדים עכשיו בכיתה. בכל נושא: הסבר ודוגמאות, תרגול רגוע בלי שעון, בעיות מילוליות, Rush, Boss Rush ומבחן. יש גם תרגול של סוג תרגיל אחד, מבחן לכל פרק, מעבדת פונקציות ודף כללים.' : neon ? 'בכל עולם: הסבר ודוגמאות, Rush (בחירה מהירה), תרגול, Rush בהקלדה, בעיות מילוליות, מבחן ו-Boss Rush. משחק הפלטפורמה הוא בונוס בלבד.' : 'בכל עולם: הסבר, שלב ריצה עם שאלות בחירה, תרגיל מהיר, שלב ריצה עם שערי ספרות, בעיות מילוליות וקרב בוס.'} התרגילים נוצרים מחדש בכל פעם, כך שאי אפשר לשנן תשובות. סוגי תרגילים שטעו בהם חוזרים ב"חזרה יומית" (חזרה מרווחת).`))));
}

// ---------- router
function route() {
  const s = S.st();
  const m = location.hash.match(/^#\/?(\w*)\/?(\d*)\/?(\d*)/) || [];
  const setup = location.hash.match(/name=([^&]+)/);
  if (setup) {                                  // <site>/#name=Noa&track=kids creates (or renames) the player once
    const n = decodeURIComponent(setup[1]).slice(0, 20), tr = (location.hash.match(/track=(\w+)/) || [])[1];
    if (!S.currentProfile()) S.addProfile(n, TRACKS[tr] ? tr : 'kids'); else { s.name = n; S.save(); }
    history.replaceState(null, '', location.pathname); return route();
  }
  if (!S.currentProfile()) return welcome();
  setTrack();
  stopMusic();
  const [, r, a, b] = m;
  if (r === 'unit') return unitScreen(+a);
  if (r === 'play') return playStage(+a, +b);
  if (r === 'arcade') return arcade(+a);
  if (r === 'run3d') return runner3d(+a);
  if (r === 'endless') return endlessRun();
  if (r === 'review') return review();
  if (r === 'skill') return practiceSkill(+a, +b);
  if (r === 'exam') return chapterExam(+a);
  if (r === 'lab') { clear('cards-bg'); return labScreen(app, { onExit: () => go('#/'), onWin: n => { confetti(40); S.addXp(5); S.addPoints(100); if (n === 1) toast('+100 נקודות על כל התאמה ⚡'); } }); }
  if (r === 'rules') { clear('cards-bg'); return rulesSheet(app, { onExit: () => go('#/') }); }
  if (r === 'style') { if (!neon) return go('#/'); clear('cards-bg'); return styleScreen(app, { onExit: () => go('#/'), skin, onChange: applyLook }); }
  if (r === 'shop') return shop();
  if (r === 'badges') return badgesScreen();
  if (r === 'players') return players();
  if (r === 'leaders') return leaders();
  if (r === 'school') return schoolPage();
  if (r === 'parent') return parent();
  home();
}

function start() {
  S.load();
  addEventListener('hashchange', route);
  addEventListener('pointerdown', unlockAudio, { once: true });
  setInterval(() => { if (document.visibilityState === 'visible') S.addTime(15); }, 15000);   // play time, only while visible
  route();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
window.__mq = { get game() { return game; } };   // handy for testing in the console
start();
