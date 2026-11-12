// A4 worksheets for one world: the explanation and 16 exercises (pages 1–2), 4 word problems (page 3) and an optional answer key.
import { TRACKS } from './curriculum.js';
import { maker } from './mathlib.js';
import { h } from './ui.js';
import { mathEl, answerEl } from './challenges.js';

const $ = s => document.querySelector(s);
const trackSel = $('#track'), unitSel = $('#unit'), sheets = $('#sheets');
let seed = Date.now() % 1e6;

Object.values(TRACKS).forEach(t => trackSel.append(h('option', { value: t.id }, `${t.em} ${t.name} (${t.grades})`)));
const fromHash = location.hash.slice(1);
if (TRACKS[fromHash]) trackSel.value = fromHash;
const fillUnits = () => { unitSel.innerHTML = ''; TRACKS[trackSel.value].units.forEach((u, i) => unitSel.append(h('option', { value: i }, `${i + 1}. ${u.em} ${u.title}`))); };

function render() {
  const u = TRACKS[trackSel.value].units[+unitSel.value], R = maker(seed);
  const plain = u.gens.filter(g => !g.word), word = u.gens.filter(g => g.word);
  const ex = Array.from({ length: 16 }, (_, i) => plain[i % plain.length].f(R));
  const wp = Array.from({ length: 4 }, (_, i) => word[i % word.length].f(R));
  const head = sub => h('div.sh-head', {}, h('div.brand', { dir: 'ltr' }, 'Math ', h('b', {}, 'Quest'), ` · ${u.em} ${u.title}`), h('div.name', {}, sub || 'שם: ____________   תאריך: ________'));
  const q = (p, n) => h('div.pq', {}, h('div.pn', {}, n + '.'), h('div.pbody', {}, h('div.phe', {}, p.he), mathEl(p.q, 'math.pq-math'),
    p.choices ? h('div.pch', {}, p.choices.map(c => h('span', {}, '◯ ' + c))) : h('div.pline', {}, 'תשובה: ______________')));
  sheets.innerHTML = '';
  sheets.append(
    h('section.sheet', {}, head(),
      h('h2', {}, '📘 תזכורת'),
      h('div.remind', {}, u.learn.map(c => h('div.rc', {}, h('b', {}, c.t), c.x ? h('p', {}, c.x) : null, ...(c.ex || []).map(e => mathEl(e, 'math.exline'))))),
      h('h2', {}, '✏️ תרגול'),
      h('div.pgrid', {}, ex.slice(0, 6).map((p, i) => q(p, i + 1)))),
    h('section.sheet', {}, head(),
      h('div.pgrid', {}, ex.slice(6).map((p, i) => q(p, i + 7)))),
    h('section.sheet', {}, head(),
      h('h2', {}, '📜 בעיות מילוליות'),
      h('div.pwords', {}, wp.map((p, i) => h('div.pq.word', {}, h('div.pn', {}, (17 + i) + '.'), h('div.pbody', {}, h('div.phe', {}, p.he), h('div.work', {}), h('div.pline', {}, 'תשובה: ______________')))))));
  if ($('#answers').checked) sheets.append(h('section.sheet.key', {}, head('דף תשובות להורים'),
    h('ol.keylist', {}, [...ex, ...wp].map(p => h('li', {}, answerEl(p.a), p.why ? h('small', {}, ' – ', mathEl(p.why, 'math.inline')) : null)))));
}
trackSel.onchange = () => { fillUnits(); render(); };
unitSel.onchange = render;
$('#answers').onchange = render;
$('#shuffle').onclick = () => { seed++; render(); };
$('#print').onclick = () => print();
fillUnits(); render();
