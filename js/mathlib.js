// Math helpers shared by the curriculum, challenges and worksheets.
// A generator gets a random helper `r` and returns a problem:
// { q, he, a, alt?, opts?, choices?, exact?, tol?, why, gate? }
//   q       what is shown big (LTR math). [3/4] is drawn as a stacked fraction, ^2 / ^{n+1} as a power,
//           {bar:3/8} as a shaded fraction bar, {rect:7x4} as a labelled rectangle.
//   he      the Hebrew instruction or word problem (RTL)
//   a       the answer as text: "12", "-3.5", "3/4", "2,-5" (a set, any order), "x<3", "כן"
//   alt     other accepted answers;  exact: the typed form must match (e.g. "simplify the fraction")
//   choices a fixed list of options (the question is then multiple choice only)
//   opts    hand-made wrong answers for multiple choice (otherwise they are made automatically)
//   tol     accepted absolute error (rounded answers)
//   fig     a graph, table or drawing (see figures.js);  ordered: "2,3" is a point, so the order counts
//   why     a short Hebrew explanation shown after a mistake
//   gate    digits collected in a level gate (filled automatically for small whole answers)
import { rng } from './levels.js';

export function maker(seed = Date.now() % 1e9) {
  const R = rng(seed);
  const r = {
    rand: R,
    int: (a, b) => a + Math.floor(R() * (b - a + 1)),
    pick: arr => arr[Math.floor(R() * arr.length)],
    nz: (a, b) => { let v = 0; while (v === 0) v = a + Math.floor(R() * (b - a + 1)); return v; },
    chance: p => R() < p,
    sign: () => (R() < 0.5 ? -1 : 1),
    shuffle: arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    name: () => r.pick(NAMES),
  };
  return r;
}
export const NAMES = ['נועה', 'איתי', 'מאיה', 'יואב', 'תמר', 'אורי', 'שירה', 'עידו', 'ליה', 'אריאל', 'הילה', 'עומר'];

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
// "n/d" in lowest terms (or a whole number)
export function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}
export const fv = (n, d) => { const s = frac(n, d); return s.includes('/') ? `[${s}]` : s; };   // for display in q
export const round = (x, k = 2) => { const m = 10 ** k; return Math.round((x + Number.EPSILON) * m) / m; };
export const num = x => String(round(x, 6));                                                    // tidy number → text
export const neg = x => (x < 0 ? `(${x})` : String(x));                                         // (-3) inside an expression
// "+ 3" / "− 3" for the next term of an expression
export const term = (x, first = false) => (first ? (x < 0 ? '−' + Math.abs(x) : String(x)) : x < 0 ? ` − ${Math.abs(x)}` : ` + ${x}`);
// coefficient with a variable: 1x → x, -1x → −x
export const cx = (c, v = 'x', first = true) => {
  const abs = Math.abs(c), body = (abs === 1 ? '' : abs) + v;
  return first ? (c < 0 ? '−' + body : body) : (c < 0 ? ' − ' : ' + ') + body;
};
// polynomial from coefficients [[c, power], ...] → "2x^2 − 3x + 5"
export function poly(terms, v = 'x') {
  let out = '';
  for (const [c, p] of terms) {
    if (!c) continue;
    const first = !out, abs = Math.abs(c);
    const body = p === 0 ? String(abs) : (abs === 1 ? '' : abs) + v + (p === 1 ? '' : '^' + (p < 10 && p > 0 ? p : `{${p}}`));
    out += first ? (c < 0 ? '−' : '') + body : (c < 0 ? ' − ' : ' + ') + body;
  }
  return out || '0';
}

// ---------- reading and checking answers
const clean = s => String(s ?? '').trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ').replace(/^[a-zא-ת]\s*=\s*/i, '');
export function parseNum(s) {
  s = clean(s);
  let m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/);                       // mixed number "1 1/2"
  if (m) return (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]);
  s = s.replace(/ /g, '');
  m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (m) return +m[2] ? m[1] / m[2] : NaN;
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return +s;
  return NaN;
}
const sameOne = (u, a, p) => {
  const x = parseNum(u), y = parseNum(a);
  if (!isNaN(x) && !isNaN(y) && !p.exact) return Math.abs(x - y) <= (p.tol ?? 1e-9);
  return clean(u).replace(/ /g, '').toLowerCase() === clean(a).replace(/ /g, '').toLowerCase();
};
// is the typed answer right for problem p?
export function check(user, p) {
  if (p.choices) return String(user) === String(p.a);
  if (p.ordered) user = String(user).replace(/[()]/g, '');             // a point may be typed as 2,3 or (2,3)
  const answers = [p.a, ...(p.alt || [])];
  return answers.some(a => {
    const A = String(a);
    if (A.includes(',') && !p.ordered) {                                // a set of answers in any order
      const us = clean(user).split(/[,;]/).map(x => x.trim()).filter(Boolean), as = A.split(',').map(x => x.trim());
      if (us.length !== as.length) return false;
      const left = [...as];
      return us.every(u => { const k = left.findIndex(v => sameOne(u, v, p)); if (k < 0) return false; left.splice(k, 1); return true; });
    }
    return sameOne(user, A, p);
  });
}
export const isWhole = a => /^\d{1,4}$/.test(String(a));

// ---------- wrong answers for multiple choice
export function options(p, r, n = 4) {
  if (p.choices) return p.choices;
  const a = String(p.a), out = [a], add = v => { v = String(v); if (v && v !== 'NaN' && !out.some(o => o === v || check(v, { a: o, tol: p.tol, exact: p.exact, ordered: p.ordered }))) out.push(v); };
  (p.opts || []).forEach(add);
  const x = parseNum(a);
  if (a.includes(',')) {
    const parts = a.split(',');
    add(parts.map(v => -parseNum(v)).map(num).join(','));
    add(parts.map(v => parseNum(v) + 1).map(num).join(','));
    add(parts.map(v => parseNum(v) * 2).map(num).join(','));
  } else if (a.includes('/') && !isNaN(x)) {
    const [nn, dd] = a.replace('-', '').split('/').map(Number), s = a.startsWith('-') ? '-' : '';
    add(s + frac(dd, nn)); add(s + frac(nn + 1, dd)); add(s + frac(nn, dd + 1)); add(s + frac(Math.max(1, nn - 1), dd)); add(frac(-Math.sign(x) * nn, dd));
  } else if (!isNaN(x)) {
    const dec = (a.split('.')[1] || '').length, step = Math.max(dec ? 10 ** -dec : 1, (p.tol || 0) * 4);
    const near = [x + step, x - step, x + 10 * step, x - 10 * step, x * 10, x / 10, -x, x + 2 * step, x * 2];
    for (const v of r.shuffle(near)) { if (x >= 0 && v < 0 && !a.startsWith('-') && r.chance(0.7)) continue; if (Number.isInteger(x) && !Number.isInteger(round(v, 6))) continue; add(num(v)); if (out.length >= n + 2) break; }
  }
  let guard = 0;
  while (out.length < n && guard++ < 40) add(isNaN(x) ? a + guard : num(x + r.nz(-5, 5)));
  return r.shuffle(out.slice(0, n));
}
