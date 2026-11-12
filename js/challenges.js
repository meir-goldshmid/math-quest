// Challenge cards: multiple choice and typed answers (with an on-screen keypad).
// runChallenge(host, ch) renders into host and resolves { ok } (ok = right on the first try).
// ch = { kind: 'choice' | 'type', item: { p, key } }   p = a generated problem (see mathlib.js)
import { h, wait } from './ui.js';
import { say, sfx, stop } from './audio.js';
import { grade, st, save } from './store.js';
import { check, options, maker } from './mathlib.js';

const PRAISE = ['מעולה!', 'כל הכבוד!', 'אלוף!', 'בדיוק!', 'מצוין!', 'יפה מאוד!', 'וואו!'];
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
const coarse = () => matchMedia('(pointer: coarse)').matches;

// ---------- math rendering: [a/b] fractions, ^2 / ^{...} powers, {bar:n/d}, {rect:AxB}, new lines
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); kids.forEach(k => e.append(k)); return e; };
function fracBar(n, d) {
  const W = 300, Hh = 46, w = W / d;
  return svg('svg', { viewBox: `-2 -2 ${W + 4} ${Hh + 4}`, class: 'fbar', role: 'img', 'aria-label': `${n}/${d}` },
    ...Array.from({ length: d }, (_, i) => svg('rect', { x: i * w, y: 0, width: w, height: Hh, rx: 4, class: i < n ? 'on' : '' })));
}
function rectPic(a, b) {
  const sa = a === '?' ? 7 : +a, sb = b === '?' ? 4 : +b, k = Math.min(220 / sa, 120 / sb, 26), W = sa * k, Hh = sb * k;
  const label = (x, y, t) => { const e = svg('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }); e.textContent = t; return e; };
  return svg('svg', { viewBox: `-40 -30 ${W + 80} ${Hh + 60}`, class: 'rpic', role: 'img' },
    svg('rect', { x: 0, y: 0, width: W, height: Hh, rx: 3 }),
    label(W / 2, -14, a), label(W + 22, Hh / 2, b));
}
export function mathEl(q, cls = 'math') {
  const out = h('div.' + cls, { dir: 'ltr' });
  String(q).split('\n').forEach((line, li) => {
    if (li) out.append(h('br'));
    const re = /\{bar:(\d+)\/(\d+)\}|\{rect:([\d?]+)x([\d?]+)\}|\[([^\]/]+)\/([^\]]+)\]|\^\{([^}]+)\}|\^(-?[\w.]+)/g;
    let last = 0, m;
    while ((m = re.exec(line))) {
      if (m.index > last) out.append(line.slice(last, m.index));
      if (m[1]) out.append(fracBar(+m[1], +m[2]));
      else if (m[3]) out.append(rectPic(m[3], m[4]));
      else if (m[5]) out.append(h('span.fr', {}, h('span.fn', {}, m[5]), h('span.fd', {}, m[6])));
      else out.append(h('sup', {}, m[7] ?? m[8]));
      last = re.lastIndex;
    }
    if (last < line.length) out.append(line.slice(last));
  });
  return out;
}
// answers like "3/4" or "2,-5" shown nicely
export const answerEl = a => mathEl(String(a).replace(/^(-?)(\d+)\/(\d+)$/, '$1[$2/$3]').replace(/,/g, ',  '), 'math.ans');

// ---------- keypad
function keypad(inp, onEnter) {
  const press = k => {
    sfx('pop');
    if (k === '⌫') inp.value = inp.value.slice(0, -1);
    else if (k === '✓') return onEnter();
    else inp.value += k;
    inp.dispatchEvent(new Event('input'));
  };
  const rows = [['7', '8', '9', '⌫'], ['4', '5', '6', '/'], ['1', '2', '3', ','], ['-', '0', '.', ':']];
  return h('div.keypad', { dir: 'ltr' }, rows.flat().map(k => h('button.key' + (k === '⌫' ? '.del' : ''), { type: 'button', onclick: () => press(k) }, k === '-' ? '−' : k)));
}

export function runChallenge(host, ch) {
  return new Promise(resolve => {
    const { kind, item } = ch, p = item.p;
    host.innerHTML = '';
    const card = h('div.chal.mathchal', {}); host.append(card);
    let done = false;
    const finish = async (ok, { noGrade } = {}) => {
      if (done) return; done = true;
      if (!noGrade) grade(item.key, ok);
      ch.onAnswer?.(ok);
      if (ok) {
        sfx('good');
        card.append(h('div.praise', {}, '⭐ ' + praise()));
        await wait(900);
        resolve({ ok: true });
      } else {
        card.append(h('div.feedback', {},
          h('div.fb-title', {}, 'התשובה הנכונה:'),
          h('div.fb-answer', {}, answerEl(p.a)),
          p.why ? h('div.why', {}, '💡 ', mathEl(p.why, 'math.inline')) : null,
          h('button.btn.primary', { onclick: () => { stop(); resolve({ ok: false }); } }, 'המשך ←')));
        card.querySelector('.feedback .btn')?.focus();
      }
    };
    const speak = () => say(p.he, 'he');
    const head = [
      h('div.prompt-row.qhe', {}, h('span.prompt-he', {}, p.he), h('button.btn.round.sm.soft', { title: 'הקראה', onclick: speak }, '🔊')),
      mathEl(p.q, 'math.q'),
    ];
    if (item.word && st().settings.voice) speak();

    if (kind === 'choice' || p.choices) {
      const opts = options(p, maker(Math.floor(Math.random() * 1e9)));
      const wide = opts.some(o => o.length > 8);
      card.append(...head, h('div.options' + (opts.length > 3 && !wide ? '.grid' : '') + (p.choices && opts.length <= 3 ? '.few' : ''), {}, opts.map(o => {
        const b = h('button.opt', { onclick: () => {
          if (done || card.classList.contains('locked')) return;
          card.classList.add('locked');
          if (check(o, p)) { b.classList.add('right'); finish(true); }
          else { b.classList.add('wrong'); sfx('bad'); card.querySelectorAll('.opt').forEach(x => { if (check(x._o, p)) x.classList.add('right'); }); finish(false); }
        } }, p.choices ? h('span', {}, o) : answerEl(o));
        b._o = o; return b;
      })));
      return;
    }

    // typed answer
    let tries = 0;
    const inp = h('input.type-in.num-in', { dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', inputmode: coarse() ? 'none' : 'text', placeholder: '?' });
    const msg = h('div.type-msg');
    const submit = () => {
      if (done || !inp.value.trim()) return inp.focus();
      if (check(inp.value, p)) { st().stats.typed++; save(); inp.classList.add('good'); return finish(tries === 0); }
      tries++; sfx('bad'); inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500);
      if (tries >= 2) { inp.disabled = true; return finish(false); }
      msg.textContent = hintFor(inp.value, p);
      inp.select();
    };
    card.append(...head,
      h('form.type-form', { onsubmit: e => { e.preventDefault(); submit(); } }, inp, h('button.btn.primary', { type: 'submit' }, 'בדיקה ✓')),
      msg, keypad(inp, submit));
    if (!coarse()) setTimeout(() => inp.focus(), 80);
  });
}

// a gentle first-miss hint
function hintFor(v, p) {
  const a = String(p.a);
  if (a.includes(',') && !v.includes(',')) return 'כמעט! יש יותר מתשובה אחת – הפרד בפסיק.';
  if (p.exact && a.includes('/')) return 'בדוק שצמצמת עד הסוף.';
  if (/^-/.test(a) !== /^[-−]/.test(v.trim())) return 'בדוק את הסימן (פלוס או מינוס).';
  if (p.tol) return 'כמעט! בדוק את החישוב ואת העיגול.';
  return 'לא בדיוק – נסה שוב! 💪';
}
