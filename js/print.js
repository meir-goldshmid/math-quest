// A4 worksheets for one world: the explanation and 16 exercises (pages 1–2), 4 word problems (page 3) and an optional answer key.
import { TRACKS } from './curriculum.js';
import { maker } from './mathlib.js';
import { h } from './ui.js';
import { mathEl, answerEl, richEl, choiceEl } from './challenges.js';
import { figEl } from './figures.js';

const $ = s => document.querySelector(s);
const trackSel = $('#track'), unitSel = $('#unit'), sheets = $('#sheets');
let seed = Date.now() % 1e6;

Object.values(TRACKS).forEach(t => trackSel.append(h('option', { value: t.id }, `${t.em} ${t.name} (${t.grades})`)));
const fromHash = location.hash.slice(1);
if (TRACKS[fromHash]) trackSel.value = fromHash;
const fillUnits = () => { unitSel.innerHTML = ''; TRACKS[trackSel.value].units.forEach((u, i) => unitSel.append(h('option', { value: i }, `${i + 1}. ${u.em} ${u.title}`))); };

function render() {
  const u = TRACKS[trackSel.value].units[+unitSel.value], R = maker(seed);
  sheets.className = u.track === 'ninth' ? 'flow' : '';          // figures need room, so these sheets may run over several pages
  const simple = u.gens.filter(g => !g.word), plain = simple.length ? simple : u.gens, word = u.gens.filter(g => g.word);
  const ex = Array.from({ length: 16 }, (_, i) => plain[i % plain.length].f(R));
  const wp = Array.from({ length: 4 }, (_, i) => word[i % word.length].f(R));
  const head = sub => h('div.sh-head', {}, h('div.brand', { dir: 'ltr' }, 'Math ', h('b', {}, 'Quest'), ` · ${u.em} `, h('bdi', { dir: 'rtl' }, u.title)), h('div.name', {}, sub || 'שם: ____________   תאריך: ________'));
  const q = (p, n) => h('div.pq', {}, h('div.pn', {}, n + '.'), h('div.pbody', {}, richEl(p.he, 'div.phe.rich'), p.q ? mathEl(p.q, 'math.pq-math') : null, figEl(p.fig),
    p.choices ? h('div.pch', {}, p.choices.map(c => h('span', {}, '◯ ', choiceEl(c)))) : h('div.pline', {}, 'תשובה: ______________')));
  sheets.innerHTML = '';
  sheets.append(
    h('section.sheet', {}, head(),
      h('h2', {}, '📘 תזכורת'),
      h('div.remind', {}, u.learn.map(c => h('div.rc', {}, h('b', {}, c.t), c.x ? richEl(c.x) : null, figEl(c.fig), ...(c.ex || []).map(e => richEl(e, 'div.rich.exline'))))),
      h('h2', {}, '✏️ תרגול'),
      h('div.pgrid', {}, ex.slice(0, 6).map((p, i) => q(p, i + 1)))),
    h('section.sheet', {}, head(),
      h('div.pgrid', {}, ex.slice(6).map((p, i) => q(p, i + 7)))),
    h('section.sheet', {}, head(),
      h('h2', {}, '📜 בעיות מילוליות'),
      h('div.pwords', {}, wp.map((p, i) => h('div.pq.word', {}, h('div.pn', {}, (17 + i) + '.'), h('div.pbody', {}, richEl(p.he, 'div.phe.rich'), u.track === 'ninth' && p.q ? mathEl(p.q, 'math.pq-math') : null, figEl(p.fig), h('div.work', {}), p.choices ? h('div.pch', {}, p.choices.map(c => h('span', {}, '◯ ', choiceEl(c)))) : h('div.pline', {}, 'תשובה: ______________')))))));
  if ($('#answers').checked) sheets.append(h('section.sheet.key', {}, head('דף תשובות להורים'),
    h('ol.keylist', {}, [...ex, ...wp].map(p => h('li', {}, p.choices ? choiceEl(p.a) : answerEl(p.a), p.why ? h('small', {}, richEl(p.why)) : null)))));
}
trackSel.onchange = () => { fillUnits(); render(); };
unitSel.onchange = render;
$('#answers').onchange = render;
$('#shuffle').onclick = () => { seed++; render(); };
$('#print').onclick = () => print();
fillUnits(); render();
