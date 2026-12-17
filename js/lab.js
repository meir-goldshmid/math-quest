// The function lab: move the sliders, watch the graph and its facts change, or match your graph to a dashed target.
import { h } from './ui.js';
import { sfx } from './audio.js';
import { mathEl, richEl } from './challenges.js';
import { figEl } from './figures.js';
import { num, poly, term } from './mathlib.js';

const KINDS = {
  line: { name: 'ישר', form: 'y = mx + b', params: { m: [-4, 4, 0.5, 1], b: [-5, 5, 1, 1] }, tips: { m: 'שיפוע', b: 'חיתוך עם ציר y' } },
  vertex: { name: 'פרבולה: קודקוד', form: 'y = a(x − p)^2 + k', params: { a: [-3, 3, 0.5, 1], p: [-4, 4, 1, 0], k: [-5, 5, 1, 0] }, tips: { a: 'מחייכת או עצובה, צרה או רחבה', p: 'ימינה ושמאלה', k: 'למעלה ולמטה' } },
  general: { name: 'פרבולה: כללית', form: 'y = ax^2 + bx + c', params: { a: [-3, 3, 0.5, 1], b: [-6, 6, 1, -2], c: [-5, 5, 1, -3] }, tips: { a: 'מחייכת או עצובה', b: 'משפיע על מקום הקודקוד', c: 'חיתוך עם ציר y' } },
};
const abc = (kind, v) => kind === 'line' ? [0, v.m, v.b] : kind === 'vertex' ? [v.a, -2 * v.a * v.p, v.a * v.p ** 2 + v.k] : [v.a, v.b, v.c];
const fn = (kind, v) => { const [a, b, c] = abc(kind, v); return a ? { q: [a, b, c] } : { l: [b, c] }; };
const n2 = x => num(Math.round(x * 100) / 100);
function equation(kind, v) {
  if (kind !== 'vertex') { const [a, b, c] = abc(kind, v); return 'y = ' + poly([[a, 2], [b, 1], [c, 0]]); }
  if (!v.a) return `y = ${v.k}`;
  return `y = ${v.a === 1 ? '' : v.a === -1 ? '−' : v.a}${v.p ? `(x${term(-v.p)})^2` : 'x^2'}${v.k ? term(v.k) : ''}`;
}

// what the graph tells us, as [name, text] rows
export function facts(a, b, c) {
  if (!a) {
    if (!b) return [['סוג', 'ישר אופקי, פונקציה קבועה'], ['חיתוך עם ציר y', `(0, ${n2(c)})`]];
    const x = -c / b;
    return [['שיפוע', `m = ${n2(b)}, הפונקציה ${b > 0 ? 'עולה' : 'יורדת'}`], ['חיתוך עם ציר y', `(0, ${n2(c)})`], ['חיתוך עם ציר x', `(${n2(x)}, 0)`], ['חיובית כאשר', `x ${b > 0 ? '>' : '<'} ${n2(x)}`]];
  }
  const p = -b / (2 * a), k = c - b * b / (4 * a), D = b * b - 4 * a * c, up = a > 0;
  const [u, v] = D >= 0 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].sort((x, y) => x - y) : [];
  return [
    ['קודקוד', `(${n2(p)}, ${n2(k)}), נקודת ${up ? 'מינימום' : 'מקסימום'}`],
    ['חיתוך עם ציר x', D < 0 ? 'אין, הגרף לא פוגש את הציר' : D === 0 ? `(${n2(p)}, 0)` : `(${n2(u)}, 0) וגם (${n2(v)}, 0)`],
    ['חיתוך עם ציר y', `(0, ${n2(c)})`],
    ['עולה כאשר', `x ${up ? '>' : '<'} ${n2(p)}`],
    ['יורדת כאשר', `x ${up ? '<' : '>'} ${n2(p)}`],
    ['חיובית כאשר', D < 0 ? (up ? 'תמיד' : 'אף פעם') : D === 0 ? (up ? `לכל x חוץ מ-${n2(p)}` : 'אף פעם') : up ? `x < ${n2(u)} או x > ${n2(v)}` : `${n2(u)} < x < ${n2(v)}`],
  ];
}

export function labScreen(root, { onExit, onWin }) {
  let kind = 'line', val, target = null, wins = 0, solved = false;
  const reset = () => { val = Object.fromEntries(Object.entries(KINDS[kind].params).map(([k, p]) => [k, p[3]])); };
  const rnd = ([lo, hi, st]) => lo + st * Math.floor(Math.random() * ((hi - lo) / st + 1));
  const newTarget = () => {
    solved = false;
    for (let t = 0; t < 200; t++) {
      target = Object.fromEntries(Object.entries(KINDS[kind].params).map(([k, p]) => [k, rnd(p)]));
      const [a, b, c] = abc(kind, target), same = String(abc(kind, target)) === String(abc(kind, val));
      const visible = kind === 'line' ? b !== 0 : a !== 0 && (c - b * b / (4 * a)) * Math.sign(a) <= 2 && Math.abs(c - b * b / (4 * a)) <= 5 && Math.abs(b / (2 * a)) <= 4;
      if (visible && !same) return;
    }
  };
  const tabs = h('div.seg', { role: 'tablist' }), eq = h('div.lab-eq'), graph = h('div.lab-graph'), sliders = h('div.lab-sliders'), info = h('dl.lab-facts'), chal = h('div.lab-chal');
  const draw = () => {
    const C = abc(kind, val);
    eq.replaceChildren(mathEl(equation(kind, val), 'math.q'));
    graph.replaceChildren(figEl({ f: [fn(kind, val), ...(target ? [{ ...fn(kind, target), ghost: true }] : [])], pts: C[0] ? [[-C[1] / (2 * C[0]), C[2] - C[1] ** 2 / (4 * C[0])], [0, C[2]]] : [[0, C[2]]] }));
    info.replaceChildren(...facts(...C).flatMap(([k, t]) => [h('dt', {}, k), h('dd', {}, richEl(t))]));
    if (target && !solved && String(C) === String(abc(kind, target))) { solved = true; wins++; sfx('good'); onWin(wins); }
    chal.replaceChildren(
      h('p', {}, !target ? 'רוצה אתגר? יופיע גרף מקווקו, והמטרה היא להזיז את המחוונים עד שהגרף שלך יכסה אותו.' : solved ? '🎉 בול! הגרפים מתלכדים.' : 'הגרף המקווקו הוא המטרה. מה צריך לשנות?'),
      h('div.row', {},
        h('button.btn.primary', { onclick: () => { newTarget(); draw(); } }, !target ? '🎯 מתחילים אתגר' : solved ? 'גרף נוסף ←' : 'גרף אחר'),
        target ? h('button.btn.soft', { onclick: () => { target = null; draw(); } }, 'לחקירה חופשית') : null),
      wins ? h('small', {}, `התאמות שהצליחו: ${wins}`) : '');
  };
  const build = () => {
    tabs.replaceChildren(...Object.entries(KINDS).map(([k, K]) => h('button' + (k === kind ? '.on' : ''), { role: 'tab', 'aria-selected': k === kind ? 'true' : 'false', onclick: () => { kind = k; target = null; reset(); build(); } }, K.name)));
    sliders.replaceChildren(h('div.lab-form', {}, mathEl(KINDS[kind].form, 'math.inline')), ...Object.entries(KINDS[kind].params).map(([k, [lo, hi, st]]) => {
      const out = h('output', { dir: 'ltr' });
      const show = () => { out.textContent = `${k} = ${num(val[k])}`.replace('-', '−'); };
      const inp = h('input', { type: 'range', min: lo, max: hi, step: st, value: val[k], dir: 'ltr', 'aria-label': `${k}: ${KINDS[kind].tips[k]}`, oninput: e => { val[k] = +e.target.value; show(); draw(); } });
      const step = d => () => { val[k] = Math.max(lo, Math.min(hi, val[k] + d * st)); inp.value = val[k]; show(); draw(); };
      show();
      return h('label.sl', {}, h('span.sl-top', {}, out, h('small', {}, KINDS[kind].tips[k])), h('span.sl-row', { dir: 'ltr' }, h('button.stepb', { type: 'button', 'aria-label': `הקטנת ${k}`, onclick: step(-1) }, '−'), inp, h('button.stepb', { type: 'button', 'aria-label': `הגדלת ${k}`, onclick: step(1) }, '+')));
    }));
    draw();
  };
  root.append(h('div.topbar', {}, h('button.btn.round.back', { title: 'חזרה', onclick: onExit }, '→'), h('div.title', {}, '📈 מעבדת הפונקציות')),
    tabs, h('div.lab', {}, h('div.lab-a', {}, eq, graph), h('div.lab-b', {}, sliders, info, chal)));
  reset(); build();
}
