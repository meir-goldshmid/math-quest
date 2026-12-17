// Figures drawn as SVG from small serialisable descriptions, used by questions, learn cards, worksheets and the function lab.
//   { f: [fn, ...], pts: [[x, y, label?]], range: [x0, x1, y0, y1], step: [sx, sy], ax: [xName, yName], names: ['f', 'g'] }
//        fn = { l: [m, b] } line | { q: [a, b, c] } parabola | { z: [[x, y], ...] } smooth curve through turning points | { p: [[x, y], ...] } polyline
//   { tab: { x: [...], y: [...] } }     a table of values
//   { geo: [{ p: [[x, y], ...], n: names, s: side labels (s[i] = p[i]→p[i+1]), ang: angle labels, r: [right-angle corners] }],
//     seg: [[p1, p2, label?]], circ: [[x, y, r]], dots: [[x, y, label]] }
import { h } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; };
const minus = s => String(s).replace(/-/g, '−');
let uid = 0;

export function evalFn(fn, x) {
  if (fn.l) return fn.l[0] * x + fn.l[1];
  if (fn.q) return fn.q[0] * x * x + fn.q[1] * x + fn.q[2];
  const P = fn.z || fn.p;
  if (x < P[0][0] || x > P[P.length - 1][0]) return NaN;
  const i = P.findIndex((p, k) => k < P.length - 1 && x <= P[k + 1][0]), [x0, y0] = P[i], [x1, y1] = P[i + 1];
  let t = (x - x0) / (x1 - x0); if (fn.z) t = t * t * (3 - 2 * t);   // flat at the turning points, monotone between them
  return y0 + (y1 - y0) * t;
}

function graph(fig) {
  const [x0, x1, y0, y1] = fig.range || [-6, 6, -6, 6], [sx, sy] = fig.step || [1, 1];
  const W = 300, Hh = fig.ax ? 200 : 300, padL = fig.ax ? 34 : 10, padB = fig.ax ? 22 : 10, id = 'gclip' + uid++;
  const X = x => padL + (x - x0) / (x1 - x0) * (W - padL - 10), Y = y => 18 + (y1 - y) / (y1 - y0) * (Hh - 18 - padB);
  const s = el('svg', { viewBox: `0 0 ${W} ${Hh + (fig.ax ? 14 : 0)}`, class: 'graph', role: 'img', 'aria-label': 'גרף', direction: 'ltr' });
  s.append(el('clipPath', { id }, el('rect', { x: X(x0), y: Y(y1), width: X(x1) - X(x0), height: Y(y0) - Y(y1) })));
  const ox = Math.min(Math.max(0, x0), x1), oy = Math.min(Math.max(0, y0), y1);
  const text = (x, y, t, cls, anchor = 'middle') => { const e = el('text', { x, y, class: cls, 'text-anchor': anchor }); e.textContent = minus(t); return e; };
  for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) { s.append(el('line', { x1: X(x), x2: X(x), y1: Y(y0), y2: Y(y1), class: 'grid' })); if (x !== ox || fig.ax) s.append(text(X(x), Y(oy) + 12, x, 'tick')); }
  for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) { s.append(el('line', { y1: Y(y), y2: Y(y), x1: X(x0), x2: X(x1), class: 'grid' })); if (y !== oy) s.append(text(X(ox) - 4, Y(y) + 4, y, 'tick', 'end')); }
  s.append(el('line', { x1: X(x0), x2: X(x1), y1: Y(oy), y2: Y(oy), class: 'axis' }), el('line', { x1: X(ox), x2: X(ox), y1: Y(y0), y2: Y(y1), class: 'axis' }));
  if (fig.ax) s.append(text((X(x0) + X(x1)) / 2, Hh + 9, fig.ax[0], 'axname'), text(2, 11, fig.ax[1], 'axname', 'start'));
  else s.append(text(X(x1) - 5, Y(oy) - 6, 'x', 'axname'), text(X(ox) + 9, Y(y1) - 3, 'y', 'axname'));
  (fig.f || []).forEach((fn, k) => {
    let d = '', on = false; const far = (y1 - y0);
    const add = (x, y) => { if (isNaN(y)) { on = false; return; } const yy = Math.max(y0 - far, Math.min(y1 + far, y)); d += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(yy).toFixed(1)}`; on = true; };
    if (fn.p) fn.p.forEach(p => add(...p)); else for (let i = 0; i <= 240; i++) { const x = x0 + (x1 - x0) * i / 240; add(x, evalFn(fn, x)); }
    s.append(el('path', { d, class: 'fn c' + (fn.ghost ? 'g' : k), 'clip-path': `url(#${id})` }));
  });
  (fig.pts || []).forEach(([x, y, t]) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return;
    s.append(el('circle', { cx: X(x), cy: Y(y), r: 4.5, class: 'pt' }));
    if (t) { const left = X(x) > W - 70; s.append(text(X(x) + (left ? -8 : 8), Y(y) - 8, t, 'ptname', left ? 'end' : 'start')); }
  });
  const box = h('div.fig', {}, s);
  if (fig.names) box.append(h('div.legend', { dir: 'ltr' }, fig.names.map((n, k) => h('span.lg.c' + k, {}, h('i'), n))));
  return box;
}

const table = ({ x, y }) => h('div.fig', {}, h('table.ftab', { dir: 'ltr' },
  h('tr', {}, h('th', {}, 'x'), x.map(v => h('td', {}, minus(v)))), h('tr', {}, h('th', {}, 'y'), y.map(v => h('td', {}, minus(v))))));

function geometry(fig) {
  const all = [...(fig.geo || []).flatMap(g => g.p), ...(fig.seg || []).flatMap(s => [s[0], s[1]]), ...(fig.circ || []).flatMap(([x, y, r]) => [[x - r, y - r], [x + r, y + r]])];
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]), minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min(250 / (maxX - minX || 1), 160 / (maxY - minY || 1)), pad = 32;
  const W = (maxX - minX) * k + 2 * pad, Hh = (maxY - minY) * k + 2 * pad;
  const P = ([x, y]) => [(x - minX) * k + pad, (maxY - y) * k + pad];
  const s = el('svg', { viewBox: `0 0 ${W} ${Hh}`, class: 'geo', role: 'img', 'aria-label': 'שרטוט', direction: 'ltr', style: `max-width:${Math.round(W * 1.15)}px` });
  const text = (x, y, t, cls) => { const e = el('text', { x, y, class: cls, 'text-anchor': 'middle', 'dominant-baseline': 'central' }); e.textContent = minus(t); s.append(e); };
  const toward = (from, to, d) => { const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1; return [from[0] + dx / L * d, from[1] + dy / L * d]; };
  (fig.circ || []).forEach(([x, y, r]) => { const c = P([x, y]); s.append(el('circle', { cx: c[0], cy: c[1], r: r * k, class: 'shape' })); });
  const labels = [];                                                                 // drawn last, above every line
  (fig.geo || []).forEach(g => {
    const q = g.p.map(P), n = q.length, c = [q.reduce((a, p) => a + p[0], 0) / n, q.reduce((a, p) => a + p[1], 0) / n];
    s.append(el('polygon', { points: q.map(p => p.join(',')).join(' '), class: 'shape' }));
    q.forEach((p, i) => {
      const nx = q[(i + 1) % n], pv = q[(i + n - 1) % n], mid = [(p[0] + nx[0]) / 2, (p[1] + nx[1]) / 2];
      if (g.s?.[i]) {                                                                // label on the outer side of the edge
        const L = Math.hypot(nx[0] - p[0], nx[1] - p[1]) || 1; let u = [(nx[1] - p[1]) / L, (p[0] - nx[0]) / L];
        if ((mid[0] - c[0]) * u[0] + (mid[1] - c[1]) * u[1] < 0) u = [-u[0], -u[1]];
        const off = 11 + Math.abs(u[0]) * String(g.s[i]).length * 3.2; labels.push([mid[0] + u[0] * off, mid[1] + u[1] * off, g.s[i], 'side']);
      }
      if (g.n?.[i]) labels.push([...toward(p, c, -14), g.n[i], 'vname']);
      const a = toward(p, nx, 11), b = toward(p, pv, 11);
      if (g.r?.includes(i)) s.append(el('polyline', { points: [a, [a[0] + b[0] - p[0], a[1] + b[1] - p[1]], b].map(v => v.join(',')).join(' '), class: 'rmark' }));
      else if (g.ang?.[i]) {
        const R = 15, A = toward(p, nx, R), B = toward(p, pv, R), cross = (A[0] - p[0]) * (B[1] - p[1]) - (A[1] - p[1]) * (B[0] - p[0]), dot = (A[0] - p[0]) * (B[0] - p[0]) + (A[1] - p[1]) * (B[1] - p[1]);
        s.append(el('path', { d: `M${A} A${R} ${R} 0 0 ${cross > 0 ? 1 : 0} ${B}`, class: 'rmark' }));
        const half = Math.acos(Math.max(-1, Math.min(1, dot / R / R))) / 2, dist = Math.min(52, Math.max(29, 13 / Math.max(.2, Math.sin(half))));
        const m = toward([0, 0], [A[0] + B[0] - 2 * p[0], A[1] + B[1] - 2 * p[1]], dist); labels.push([p[0] + m[0], p[1] + m[1], g.ang[i], 'angle']);
      }
    });
  });
  (fig.seg || []).forEach(([a, b, t]) => {
    const u = P(a), v = P(b); s.append(el('line', { x1: u[0], y1: u[1], x2: v[0], y2: v[1], class: 'seg' }));
    if (t) { const L = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; labels.push([(u[0] + v[0]) / 2 + (v[1] - u[1]) / L * 12, (u[1] + v[1]) / 2 - (v[0] - u[0]) / L * 12, t, 'side']); }
  });
  (fig.dots || []).forEach(([x, y, t]) => { const p = P([x, y]); s.append(el('circle', { cx: p[0], cy: p[1], r: 3.5, class: 'pt' })); if (t) labels.push([p[0] + 11, p[1] + 11, t, 'vname']); });
  labels.forEach(l => text(...l));
  return h('div.fig', {}, s);
}

export const figEl = fig => !fig ? null : fig.tab ? table(fig.tab) : fig.f ? graph(fig) : geometry(fig);

// ---------- coordinates for common shapes
// triangle from its side lengths: A at the origin, B on the x axis; a = BC, b = CA, c = AB
export const triBySides = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return [[0, 0], [c, 0], [x, Math.sqrt(Math.max(0, b * b - x * x))]]; };
// triangle from the angles at A and B (degrees) and the base AB
export const triByAngles = (A, B, c = 10) => { const t = Math.PI / 180, b = c * Math.sin(B * t) / Math.sin((A + B) * t); return [[0, 0], [c, 0], [b * Math.cos(A * t), b * Math.sin(A * t)]]; };
export const move = (p, dx, dy = 0, k = 1) => p.map(([x, y]) => [x * k + dx, y * k + dy]);
