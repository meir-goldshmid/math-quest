// Teen track (about ages 14–16, grades 9–11): algebra, quadratics, sequences, trigonometry, analytic geometry,
// calculus and probability – roughly the 3–4 unit bagrut (בגרות) material.
import { frac, fv, num, neg, term, cx, poly, round } from './mathlib.js';

const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
const DEG = Math.PI / 180;
const set = (...xs) => [...new Set(xs)].join(',');

export const UNITS_TEEN = [
  { id: 'factor', title: 'כפל מקוצר ופירוק', en: 'Expanding & Factoring', em: '🧱', theme: 'grass', grade: 'ט׳',
    learn: [
      { t: 'נוסחאות הכפל המקוצר', x: '', ex: ['(a + b)^2 = a^2 + 2ab + b^2', '(a − b)^2 = a^2 − 2ab + b^2', '(a + b)(a − b) = a^2 − b^2'] },
      { t: 'פירוק טרינום', x: 'x² + bx + c = (x + p)(x + q) כאשר p + q = b ו-p · q = c.', ex: ['x^2 + 5x + 6 = (x + 2)(x + 3)'] },
      { t: 'גורם משותף', x: 'מוציאים את מה שמשותף לכל האיברים.', ex: ['6x^2 + 9x = 3x(2x + 3)'] },
    ],
    gens: [
      { id: 'sq', he: 'ריבוע של סכום/הפרש', f: r => { const a = r.nz(-9, 9); return { q: `(x${term(a)})^2 = x^2 ? x + ${a * a}`, he: 'מה המקדם של x? (עם סימן)', a: String(2 * a), opts: [String(a), String(-2 * a)], why: `2 · x · ${neg(a)} = ${2 * a}x` }; } },
      { id: 'diff', he: 'הפרש ריבועים', f: r => { const a = r.int(2, 9), n = r.int(3, 9) * 10, d = r.int(1, 4); return r.chance(0.5) ? { q: `(x + ${a})(x − ${a}) = x^2 − ?`, he: 'השלם', a: String(a * a), why: `(a+b)(a−b) = a² − b² = x² − ${a * a}` } : { q: `${n + d} × ${n - d} = ?`, he: 'חשב בעזרת הפרש ריבועים', a: String(n * n - d * d), why: `${n}² − ${d}² = ${n * n} − ${d * d}` }; } },
      { id: 'tri', he: 'פירוק טרינום', f: r => { const p = r.nz(-7, 7), q = r.nz(-7, 7); return { q: `${poly([[1, 2], [p + q, 1], [p * q, 0]])} = (x + ?)(x + ?)`, he: 'מה שני המספרים (עם הסימן)? הפרד בפסיק', a: set(p, q), alt: [`${p},${q}`], why: `${neg(p)} + ${neg(q)} = ${p + q},  ${neg(p)} · ${neg(q)} = ${p * q}` }; } },
      { id: 'common', he: 'גורם משותף', f: r => { const k = r.int(2, 6), a = r.int(1, 5), b = r.nz(-9, 9); return { q: `${k * a}x^2${term(k * b)}x = ${k}x(${a === 1 ? '' : a}x + ?)`, he: 'מה המספר החסר?', a: String(b), why: `${k * b}x ÷ ${k}x = ${b}` }; } },
      { id: 'word', he: 'שטח', word: true, f: r => { const a = r.int(2, 8); return { q: `(x + ${a})^2 − x^2 = ?x + ?`, he: `ריבוע בעל צלע x הוגדל: כל צלע ארוכה ב-${a}. בכמה גדל השטח? (כתוב את המקדם של x)`, a: String(2 * a), why: `(x + ${a})² − x² = ${2 * a}x + ${a * a}` }; } },
    ] },

  { id: 'quad', title: 'משוואה ריבועית', en: 'Quadratic Equations', em: '🎢', theme: 'desert', grade: 'ט׳–י׳',
    learn: [
      { t: 'הצורה', x: 'ax² + bx + c = 0. יכולים להיות 0, 1 או 2 פתרונות.', ex: [] },
      { t: 'נוסחת השורשים', x: 'x = (−b ± √Δ) ÷ 2a, כאשר Δ = b² − 4ac (הדיסקרימיננטה).', ex: ['x^2 − 5x + 6 = 0', 'Δ = 25 − 24 = 1', 'x = (5 ± 1) ÷ 2  →  x = 3, 2'] },
      { t: 'מספר הפתרונות', x: 'Δ > 0 – שני פתרונות.  Δ = 0 – פתרון אחד.  Δ < 0 – אין פתרון.', ex: [] },
    ],
    gens: [
      { id: 'roots', he: 'פתרון (a = 1)', f: r => { const p = r.int(-8, 8); let q = r.int(-8, 8); if (q === p) q = p + 3; return { q: `${poly([[1, 2], [-(p + q), 1], [p * q, 0]])} = 0`, he: 'מה הפתרונות? (הפרד בפסיק)', a: set(p, q), opts: [set(-p, -q)], why: `(x ${term(-p).trim()})(x ${term(-q).trim()}) = 0  →  x = ${p === q ? p : `${p}, ${q}`}` }; } },
      { id: 'roots2', he: 'פתרון (a ≠ 1)', f: r => { const a = r.int(2, 3), p = r.nz(-5, 5); let q = r.nz(-5, 5); if (q === p) q = -p; return { q: `${poly([[a, 2], [-a * (p + q), 1], [a * p * q, 0]])} = 0`, he: 'מה הפתרונות? (הפרד בפסיק)', a: set(p, q), why: `מחלקים ב-${a}: ${poly([[1, 2], [-(p + q), 1], [p * q, 0]])} = 0  →  x = ${p}, ${q}` }; } },
      { id: 'delta', he: 'דיסקרימיננטה', f: r => { const a = r.nz(-3, 3), b = r.int(-8, 8), c = r.int(-9, 9); return { q: `${poly([[a, 2], [b, 1], [c, 0]])} = 0`, he: 'מה ערך Δ = b² − 4ac?', a: String(b * b - 4 * a * c), opts: [String(b * b + 4 * a * c)], why: `${neg(b)}² − 4·${neg(a)}·${neg(c)} = ${b * b - 4 * a * c}` }; } },
      { id: 'count', he: 'כמה פתרונות', f: r => { const a = r.nz(-3, 3), b = r.int(-6, 6), c = r.int(-6, 6), D = b * b - 4 * a * c; return { q: `${poly([[a, 2], [b, 1], [c, 0]])} = 0`, he: 'כמה פתרונות יש למשוואה?', choices: ['0', '1', '2'], a: D > 0 ? '2' : D === 0 ? '1' : '0', why: `Δ = ${D}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const w = r.int(3, 12), d = r.int(1, 6); return { q: `x(x + ${d}) = ${w * (w + d)}`, he: `אורך מלבן גדול ב-${d} מרוחבו, ושטחו ${w * (w + d)} סמ״ר. מה הרוחב?`, a: String(w), why: `x² + ${d}x − ${w * (w + d)} = 0  →  x = ${w} (הפתרון השלילי נפסל)` }; } },
    ] },

  { id: 'parab', title: 'הפרבולה', en: 'Parabolas', em: '🌈', theme: 'snow', grade: 'י׳',
    learn: [
      { t: 'קודקוד', x: 'y = ax² + bx + c. שיעור ה-x של הקודקוד: x = −b ÷ 2a. מציבים כדי למצוא את y.', ex: ['y = x^2 − 6x + 5', 'x = 6 ÷ 2 = 3,  y = 9 − 18 + 5 = −4'] },
      { t: 'חיתוך עם הצירים', x: 'עם ציר y: מציבים x = 0 (יוצא c). עם ציר x: פותרים y = 0.', ex: ['(0, 5),  (1, 0),  (5, 0)'] },
      { t: 'מינימום או מקסימום', x: 'a > 0 – "מחייכת", הקודקוד מינימום. a < 0 – "עצובה", הקודקוד מקסימום.', ex: [] },
    ],
    gens: [
      { id: 'vx', he: 'x של הקודקוד', f: r => { const a = r.nz(-3, 3), h = r.int(-5, 5), b = -2 * a * h, c = r.int(-9, 9); return { q: `y = ${poly([[a, 2], [b, 1], [c, 0]])}`, he: 'מה שיעור ה-x של הקודקוד?', a: String(h), opts: [String(-h)], why: `x = −(${b}) ÷ (2·${neg(a)}) = ${h}` }; } },
      { id: 'vy', he: 'y של הקודקוד', f: r => { const a = r.pick([1, -1, 2]), h = r.int(-4, 4), k = r.int(-9, 9); const b = -2 * a * h, c = a * h * h + k; return { q: `y = ${poly([[a, 2], [b, 1], [c, 0]])}`, he: 'מה שיעור ה-y של הקודקוד?', a: String(k), why: `x = ${h},  y = ${a}·${neg(h)}² ${term(b)}·${neg(h)} ${term(c)} = ${k}` }; } },
      { id: 'yint', he: 'חיתוך עם ציר y', f: r => { const a = r.nz(-4, 4), b = r.int(-9, 9), c = r.int(-12, 12); return { q: `y = ${poly([[a, 2], [b, 1], [c, 0]])}`, he: 'באיזו נקודה (y) הפרבולה חותכת את ציר y?', a: String(c), why: 'מציבים x = 0 ויוצא c.' }; } },
      { id: 'xint', he: 'חיתוך עם ציר x', f: r => { const p = r.int(-7, 7); let q = r.int(-7, 7); if (q === p) q++; return { q: `y = ${poly([[1, 2], [-(p + q), 1], [p * q, 0]])}`, he: 'באילו x הפרבולה חותכת את ציר x? (הפרד בפסיק)', a: set(p, q), why: `(x ${term(-p).trim()})(x ${term(-q).trim()}) = 0` }; } },
      { id: 'minmax', he: 'מינימום או מקסימום', f: r => { const a = r.nz(-4, 4), b = r.int(-6, 6), c = r.int(-6, 6); return { q: `y = ${poly([[a, 2], [b, 1], [c, 0]])}`, he: 'הקודקוד הוא נקודת...', choices: ['מינימום', 'מקסימום'], a: a > 0 ? 'מינימום' : 'מקסימום', why: a > 0 ? 'a > 0 – פרבולה "מחייכת".' : 'a < 0 – פרבולה "עצובה".' }; } },
      { id: 'word', he: 'זריקת כדור', word: true, f: r => { const t = r.int(1, 4), H = r.int(5, 40), a = -5; const b = 10 * t, c = H - 5 * t * t; if (c < 0) return { q: 'h(t) = −5t^2 + 20t', he: 'גובה כדור (מטרים) אחרי t שניות: h(t) = −5t² + 20t. מתי הכדור בגובה המרבי?', a: '2', why: 't = −20 ÷ (2·(−5)) = 2' }; return { q: `h(t) = ${poly([[a, 2], [b, 1], [c, 0]], 't')}`, he: `גובה כדור (מטרים) אחרי t שניות. מה הגובה המרבי?`, a: String(H), why: `t = ${b} ÷ 10 = ${t},  h(${t}) = ${H}` }; } },
    ] },

  { id: 'exp', title: 'חזקות ומעריכים', en: 'Exponents', em: '🚀', theme: 'cave', grade: 'י׳',
    learn: [
      { t: 'מעריך שלילי ואפס', x: 'a⁰ = 1.  a⁻ⁿ = 1 ÷ aⁿ.', ex: ['2^{-3} = [1/8]', '7^0 = 1'] },
      { t: 'מעריך שבור', x: 'a^(1/n) הוא השורש ה-n של a.', ex: ['8^{1/3} = 2', '9^{1/2} = 3'] },
      { t: 'משוואה מעריכית', x: 'מביאים את שני הצדדים לאותו בסיס ומשווים מעריכים.', ex: ['2^x = 32 = 2^5  →  x = 5', '3^{x+1} = 81 = 3^4  →  x = 3'] },
    ],
    gens: [
      { id: 'negz', he: 'מעריך שלילי ואפס', f: r => { const b = r.int(2, 5), e = r.int(1, 3); return r.chance(0.25) ? { q: `${b * 3}^0 = ?`, he: 'כמה זה?', a: '1', opts: ['0', String(b * 3)], why: 'כל מספר (חוץ מ-0) בחזקת 0 שווה 1.' } : { q: `${b}^{-${e}} = ?`, he: 'כמה זה? (כתוב כשבר)', a: frac(1, b ** e), opts: [String(-(b ** e)), String(-b * e)], why: `1 ÷ ${b}^${e} = ${frac(1, b ** e)}` }; } },
      { id: 'root', he: 'מעריך שבור', f: r => { const [b, n] = r.pick([[4, 2], [9, 2], [16, 2], [25, 2], [8, 3], [27, 3], [64, 3], [16, 4], [32, 5], [100, 2]]); const R = Math.round(b ** (1 / n)); return { q: `${b}^{1/${n}} = ?`, he: 'כמה זה?', a: String(R), opts: [num(b / n)], why: `${R}^${n} = ${b}` }; } },
      { id: 'expeq', he: 'משוואה מעריכית', f: r => { const b = r.pick([2, 3, 5]), e = b === 2 ? r.int(2, 7) : r.int(2, 4), k = r.int(-2, 2); return { q: `${b}^{x${k ? term(k) : ''}} = ${b ** e}`, he: 'מצא את x', a: String(e - k), why: `${b ** e} = ${b}^${e}  →  x${k ? term(k) : ''} = ${e}  →  x = ${e - k}` }; } },
      { id: 'simp', he: 'פישוט', f: r => { const a = r.int(2, 6), b = r.int(1, 5), c = r.int(1, 4); return { q: `(x^${a} · x^${b}) ÷ x^${c} = x^?`, he: 'מה המעריך?', a: String(a + b - c), why: `${a} + ${b} − ${c} = ${a + b - c}` }; } },
      { id: 'word', he: 'חיידקים', word: true, f: r => { const n0 = r.pick([100, 200, 500]), h = r.int(2, 6); return { q: `${n0} · 2^${h}`, he: `מספר החיידקים מוכפל כל שעה. בהתחלה היו ${n0}. כמה יהיו אחרי ${h} שעות?`, a: String(n0 * 2 ** h), opts: [String(n0 * 2 * h)], why: `${n0} · 2^${h} = ${n0 * 2 ** h}` }; } },
    ] },

  { id: 'arith', title: 'סדרה חשבונית', en: 'Arithmetic Sequences', em: '🪜', theme: 'sky', grade: 'י׳',
    learn: [
      { t: 'הפרש קבוע', x: 'בסדרה חשבונית מוסיפים כל פעם את אותו מספר d.', ex: ['3, 7, 11, 15 ...   d = 4'] },
      { t: 'האיבר הכללי', x: 'aₙ = a₁ + (n − 1)d', ex: ['a₁₀ = 3 + 9 · 4 = 39'] },
      { t: 'סכום', x: 'Sₙ = n(a₁ + aₙ) ÷ 2', ex: ['S₁₀ = 10 · (3 + 39) ÷ 2 = 210'] },
    ],
    gens: [
      { id: 'next', he: 'האיבר הבא', f: r => { const a = r.int(-10, 20), d = r.nz(-7, 9); return { q: `${[0, 1, 2, 3].map(k => a + k * d).join(', ')}, ?`, he: 'מה האיבר הבא?', a: String(a + 4 * d), why: `d = ${d}` }; } },
      { id: 'an', he: 'איבר כללי', f: r => { const a = r.int(-10, 20), d = r.nz(-6, 8), n = r.int(8, 30); return { q: `a₁ = ${a},  d = ${d}`, he: `מה a${n}? (האיבר ה-${n})`, a: String(a + (n - 1) * d), opts: [String(a + n * d)], why: `${a} + ${n - 1}·${neg(d)} = ${a + (n - 1) * d}` }; } },
      { id: 'd', he: 'מציאת d', f: r => { const a = r.int(-10, 20), d = r.nz(-6, 8), m = r.int(4, 10); return { q: `a₁ = ${a},  a${m} = ${a + (m - 1) * d}`, he: 'מה ההפרש d?', a: String(d), why: `${a + (m - 1) * d} − ${neg(a)} = ${(m - 1) * d},  ÷ ${m - 1} = ${d}` }; } },
      { id: 'sum', he: 'סכום', f: r => { const a = r.int(1, 15), d = r.int(1, 6), n = r.int(5, 20), an = a + (n - 1) * d; return { q: `a₁ = ${a},  d = ${d},  n = ${n}`, he: `מה סכום ${n} האיברים הראשונים?`, a: String(n * (a + an) / 2), why: `a${n} = ${an},  S = ${n}·(${a} + ${an}) ÷ 2 = ${n * (a + an) / 2}` }; } },
      { id: 'word', he: 'חיסכון', word: true, f: r => { const a = r.int(10, 50), d = r.int(5, 20), n = r.int(6, 12), an = a + (n - 1) * d; return { q: `S${n} = ?`, he: `בשבוע הראשון ${r.name()} חוסך/ת ${a} ₪, ובכל שבוע ${d} ₪ יותר מהקודם. כמה ייחסך בסך הכול אחרי ${n} שבועות?`, a: String(n * (a + an) / 2), why: `a${n} = ${an},  S = ${n}·(${a} + ${an}) ÷ 2` }; } },
    ] },

  { id: 'geom', title: 'סדרה הנדסית', en: 'Geometric Sequences', em: '🌀', theme: 'castle', grade: 'י׳–י״א',
    learn: [
      { t: 'מנה קבועה', x: 'בסדרה הנדסית כופלים כל פעם באותו מספר q.', ex: ['3, 6, 12, 24 ...   q = 2'] },
      { t: 'האיבר הכללי', x: 'aₙ = a₁ · qⁿ⁻¹', ex: ['a₆ = 3 · 2^5 = 96'] },
      { t: 'סכום', x: 'Sₙ = a₁(qⁿ − 1) ÷ (q − 1)', ex: ['S₄ = 3 · (16 − 1) ÷ 1 = 45'] },
    ],
    gens: [
      { id: 'next', he: 'האיבר הבא', f: r => { const a = r.int(1, 6) * r.sign(), q = r.pick([2, 3, -2, 5]); return { q: `${[0, 1, 2].map(k => a * q ** k).join(', ')}, ?`, he: 'מה האיבר הבא?', a: String(a * q ** 3), why: `q = ${q}` }; } },
      { id: 'q', he: 'מציאת q', f: r => { const a = r.int(1, 5), q = r.pick([2, 3, -2, -3, 4]); return { q: `a₁ = ${a},  a₃ = ${a * q * q}`, he: 'מה q? (אם יש שתי אפשרויות – הפרד בפסיק)', a: set(Math.abs(q), -Math.abs(q)), why: `q² = ${q * q}  →  q = ±${Math.abs(q)}` }; } },
      { id: 'an', he: 'איבר כללי', f: r => { const a = r.int(1, 5), q = r.pick([2, 3, -2]), n = r.int(4, 7); return { q: `a₁ = ${a},  q = ${q}`, he: `מה a${n}?`, a: String(a * q ** (n - 1)), opts: [String(a * q ** n)], why: `${a} · ${neg(q)}^${n - 1} = ${a * q ** (n - 1)}` }; } },
      { id: 'sum', he: 'סכום', f: r => { const a = r.int(1, 5), q = r.pick([2, 3]), n = r.int(3, 6); return { q: `a₁ = ${a},  q = ${q},  n = ${n}`, he: `מה סכום ${n} האיברים הראשונים?`, a: String(a * (q ** n - 1) / (q - 1)), why: `${a}·(${q}^${n} − 1) ÷ ${q - 1} = ${a * (q ** n - 1) / (q - 1)}` }; } },
      { id: 'word', he: 'הפצת שמועה', word: true, f: r => { const n = r.int(3, 6); return { q: `1 + 3 + 9 + ...`, he: `ביום הראשון אדם אחד מספר סוד ל-3 חברים, ולמחרת כל אחד מהם מספר ל-3 חדשים, וכן הלאה. כמה אנשים חדשים ישמעו את הסוד ביום ה-${n}?`, a: String(3 ** n), opts: [String(3 * n)], why: `a${n} = 3 · 3^${n - 1} = ${3 ** n}` }; } },
    ] },

  { id: 'trig', title: 'טריגונומטריה', en: 'Trigonometry', em: '📐', theme: 'grass', grade: 'י׳',
    learn: [
      { t: 'במשולש ישר זווית', x: 'sin = ניצב מול ÷ יתר.  cos = ניצב ליד ÷ יתר.  tan = ניצב מול ÷ ניצב ליד.', ex: ['sin α = [a/c],  cos α = [b/c],  tan α = [a/b]'] },
      { t: 'מציאת צלע', x: 'בוחרים את היחס שמכיל את הצלע הידועה ואת המבוקשת.', ex: ['c = 10, α = 30°:  a = 10 · sin 30° = 5'] },
      { t: 'מציאת זווית', x: 'משתמשים בפונקציה ההפוכה (sin⁻¹, cos⁻¹, tan⁻¹) במחשבון.', ex: ['tan α = [3/4]  →  α ≈ 36.9°'] },
    ],
    gens: [
      { id: 'exact', he: 'ערכים ידועים', f: r => { const [f, ang, v] = r.pick([['sin', 30, '0.5'], ['cos', 60, '0.5'], ['tan', 45, '1'], ['sin', 90, '1'], ['cos', 0, '1'], ['sin', 0, '0'], ['cos', 90, '0']]); return { q: `${f} ${ang}° = ?`, he: 'כמה זה?', a: v, opts: ['0.5', '1', '0', '0.87'].filter(x => x !== v), why: 'כדאי לזכור את הערכים האלה.' }; } },
      { id: 'side', he: 'מציאת צלע', f: r => { const c = r.int(5, 20), ang = r.pick([20, 25, 30, 35, 40, 50, 55, 60, 70]), s = r.chance(0.5); const v = round(c * (s ? Math.sin(ang * DEG) : Math.cos(ang * DEG)), 1); return { q: `c = ${c},  α = ${ang}°`, he: s ? 'יתר c וזווית α. מה אורך הניצב שמול α? (דיוק 0.1)' : 'יתר c וזווית α. מה אורך הניצב שליד α? (דיוק 0.1)', a: num(v), tol: 0.11, opts: [num(round(c * (s ? Math.cos(ang * DEG) : Math.sin(ang * DEG)), 1))], why: `${c} · ${s ? 'sin' : 'cos'} ${ang}° ≈ ${num(v)}` }; } },
      { id: 'angle', he: 'מציאת זווית', f: r => { const [a, b, c] = r.pick(TRIPLES), ang = round(Math.atan(a / b) / DEG, 0); return { q: `מול = ${a},  ליד = ${b}`, he: 'מה הזווית α? (במעלות, מעוגל)', a: String(ang), tol: 1.01, opts: [String(90 - ang)], why: `tan α = ${a}/${b}  →  α ≈ ${ang}°` }; } },
      { id: 'tan', he: 'tan', f: r => { const b = r.int(4, 20), ang = r.pick([30, 40, 45, 50, 60]), v = round(b * Math.tan(ang * DEG), 1); return { q: `ליד = ${b},  α = ${ang}°`, he: 'מה אורך הניצב שמול α? (דיוק 0.1)', a: num(v), tol: 0.11, why: `${b} · tan ${ang}° ≈ ${num(v)}` }; } },
      { id: 'word', he: 'גובה עץ', word: true, f: r => { const d = r.int(10, 40), ang = r.pick([30, 35, 40, 45, 50]), v = round(d * Math.tan(ang * DEG), 1); return { q: `${d} · tan ${ang}°`, he: `עומדים ${d} מ׳ מעץ ורואים את צמרתו בזווית של ${ang}° מהקרקע. מה גובה העץ? (דיוק 0.1)`, a: num(v), tol: 0.11, why: `גובה = ${d} · tan ${ang}° ≈ ${num(v)}` }; } },
    ] },

  { id: 'anal', title: 'גאומטריה אנליטית', en: 'Coordinate Geometry', em: '📍', theme: 'desert', grade: 'י׳',
    learn: [
      { t: 'מרחק ואמצע', x: 'מרחק: √((x₂−x₁)² + (y₂−y₁)²).  אמצע: ממוצע ה-x וממוצע ה-y.', ex: ['(1, 2), (4, 6):  מרחק 5,  אמצע (2.5, 4)'] },
      { t: 'שיפוע וישרים', x: 'מקבילים – אותו שיפוע. מאונכים – מכפלת השיפועים היא −1.', ex: ['m = 2  →  מאונך: m = −[1/2]'] },
      { t: 'משוואת ישר', x: 'y − y₁ = m(x − x₁)', ex: ['m = 3, (1, 5):  y = 3x + 2'] },
    ],
    gens: [
      { id: 'dist', he: 'מרחק', f: r => { const [a, b, c] = r.pick(TRIPLES), x = r.int(-5, 5), y = r.int(-5, 5), sx = r.sign(), sy = r.sign(); return { q: `(${x}, ${y}),  (${x + sx * a}, ${y + sy * b})`, he: 'מה המרחק בין הנקודות?', a: String(c), opts: [String(a + b)], why: `√(${a}² + ${b}²) = ${c}` }; } },
      { id: 'mid', he: 'אמצע', f: r => { const x1 = r.int(-8, 8), x2 = r.int(-8, 8), y1 = r.int(-8, 8), y2 = r.int(-8, 8), ax = r.chance(0.5); return { q: `(${x1}, ${y1}),  (${x2}, ${y2})`, he: `מה שיעור ה-${ax ? 'x' : 'y'} של אמצע הקטע?`, a: num(ax ? (x1 + x2) / 2 : (y1 + y2) / 2), why: ax ? `(${x1} + ${neg(x2)}) ÷ 2` : `(${y1} + ${neg(y2)}) ÷ 2` }; } },
      { id: 'perp', he: 'ישר מאונך', f: r => { const m = r.pick([2, 3, 4, -2, -3, -4]); return r.chance(0.5) ? { q: `y = ${cx(m)}${term(r.nz(-5, 5))}`, he: 'מה השיפוע של ישר מאונך לו?', a: frac(-1, m), opts: [frac(1, m), String(-m)], why: `${neg(m)} · m = −1  →  m = ${frac(-1, m)}` } : { q: `y = ${cx(m)}${term(r.nz(-5, 5))}`, he: 'מה השיפוע של ישר מקביל לו?', a: String(m), opts: [frac(-1, m)], why: 'למקבילים אותו שיפוע.' }; } },
      { id: 'line', he: 'משוואת ישר', f: r => { const m = r.nz(-4, 4), x = r.int(-4, 4), y = r.int(-6, 6); return { q: `m = ${m},  (${x}, ${y})`, he: 'הישר y = mx + b עובר בנקודה. מה b?', a: String(y - m * x), why: `${y} = ${m}·${neg(x)} + b  →  b = ${y - m * x}` }; } },
      { id: 'word', he: 'בעיה', word: true, f: r => { const x = r.int(-5, 5), y = r.int(-5, 5), dx = r.int(-6, 6), dy = r.int(-6, 6); return { q: `A(${x}, ${y}),  M(${x + dx}, ${y + dy})`, he: 'M היא אמצע הקטע AB. מה שיעור ה-x של B?', a: String(x + 2 * dx), why: `x_B = 2·${neg(x + dx)} − ${neg(x)} = ${x + 2 * dx}` }; } },
    ] },

  { id: 'circle', title: 'המעגל', en: 'Circle Equation', em: '⭕', theme: 'snow', grade: 'י״א',
    learn: [
      { t: 'משוואת מעגל', x: '(x − a)² + (y − b)² = R². המרכז (a, b), הרדיוס R.', ex: ['(x − 2)^2 + (y + 1)^2 = 25', 'מרכז (2, −1),  רדיוס 5'] },
      { t: 'נקודה על המעגל?', x: 'מציבים. אם יוצא בדיוק R² – על המעגל. פחות – בפנים. יותר – בחוץ.', ex: [] },
    ],
    gens: [
      { id: 'center', he: 'מרכז', f: r => { const a = r.nz(-6, 6), b = r.nz(-6, 6), R = r.int(2, 9), ax = r.chance(0.5); return { q: `(x${term(-a)})^2 + (y${term(-b)})^2 = ${R * R}`, he: `מה שיעור ה-${ax ? 'x' : 'y'} של המרכז?`, a: String(ax ? a : b), opts: [String(ax ? -a : -b)], why: 'הסימן בתוך הסוגריים הפוך לשיעור המרכז.' }; } },
      { id: 'radius', he: 'רדיוס', f: r => { const a = r.int(-5, 5), b = r.int(-5, 5), R = r.int(2, 12); return { q: `${a ? `(x${term(-a)})^2` : 'x^2'} + ${b ? `(y${term(-b)})^2` : 'y^2'} = ${R * R}`, he: 'מה הרדיוס?', a: String(R), opts: [String(R * R)], why: `√${R * R} = ${R}` }; } },
      { id: 'on', he: 'מיקום נקודה', f: r => { const [p, q, R] = r.pick(TRIPLES), a = r.int(-3, 3), b = r.int(-3, 3), k = r.int(-1, 1), pt = [a + p + k, b + q]; const d = (pt[0] - a) ** 2 + (pt[1] - b) ** 2; return { q: `${a ? `(x${term(-a)})^2` : 'x^2'} + ${b ? `(y${term(-b)})^2` : 'y^2'} = ${R * R}    (${pt[0]}, ${pt[1]})`, he: 'איפה הנקודה?', choices: ['על המעגל', 'בתוך המעגל', 'מחוץ למעגל'], a: d === R * R ? 'על המעגל' : d < R * R ? 'בתוך המעגל' : 'מחוץ למעגל', why: `מציבים: ${d} מול ${R * R}` }; } },
      { id: 'word', he: 'בעיה', word: true, f: r => { const [p, q, R] = r.pick(TRIPLES), a = r.int(-4, 4), b = r.int(-4, 4); return { q: `O(${a}, ${b}),  A(${a + p}, ${b + q})`, he: 'מעגל שמרכזו O עובר דרך A. מה R²?', a: String(R * R), opts: [String(R)], why: `${p}² + ${q}² = ${R * R}` }; } },
    ] },

  { id: 'deriv', title: 'נגזרות', en: 'Derivatives', em: '📉', theme: 'cave', grade: 'י״א',
    learn: [
      { t: 'חוק החזקה', x: '(xⁿ)′ = n · xⁿ⁻¹. הנגזרת של קבוע היא 0.', ex: ['(x^5)′ = 5x^4', '(3x^2 + 4x − 7)′ = 6x + 4'] },
      { t: 'שיפוע בנקודה', x: 'f′(a) הוא שיפוע המשיק לגרף בנקודה x = a.', ex: ['f(x) = x^2,  f′(3) = 6'] },
    ],
    gens: [
      { id: 'coef', he: 'נגזרת של איבר', f: r => { const a = r.nz(-6, 8), n = r.int(2, 6); return { q: `f(x) = ${poly([[a, n]])}    f′(x) = ?x${n - 1 === 1 ? '' : '^' + (n - 1)}`, he: 'מה המקדם בנגזרת?', a: String(a * n), opts: [String(a), String(a * (n - 1))], why: `${a} · ${n} = ${a * n}` }; } },
      { id: 'at', he: 'נגזרת בנקודה', f: r => { const a = r.nz(-3, 4), b = r.int(-6, 6), c = r.int(-9, 9), x = r.int(-3, 4); return { q: `f(x) = ${poly([[a, 2], [b, 1], [c, 0]])}`, he: `מה f′(${x})?`, a: String(2 * a * x + b), opts: [String(a * x * x + b * x + c)], why: `f′(x) = ${poly([[2 * a, 1], [b, 0]])},  f′(${x}) = ${2 * a * x + b}` }; } },
      { id: 'cubic', he: 'נגזרת של פולינום ממעלה 3', f: r => { const a = r.nz(-2, 3), b = r.int(-5, 5), c = r.int(-6, 6), x = r.int(-2, 3); return { q: `f(x) = ${poly([[a, 3], [b, 2], [c, 1], [r.int(-5, 5), 0]])}`, he: `מה f′(${x})?`, a: String(3 * a * x * x + 2 * b * x + c), why: `f′(x) = ${poly([[3 * a, 2], [2 * b, 1], [c, 0]])}` }; } },
      { id: 'zero', he: 'איפה f′ = 0', f: r => { const a = r.nz(-3, 3), h = r.int(-5, 5); return { q: `f(x) = ${poly([[a, 2], [-2 * a * h, 1], [r.int(-9, 9), 0]])}`, he: 'לאיזה x הנגזרת מתאפסת?', a: String(h), why: `f′(x) = ${poly([[2 * a, 1], [-2 * a * h, 0]])} = 0  →  x = ${h}` }; } },
      { id: 'word', he: 'מהירות', word: true, f: r => { const a = r.int(1, 5), b = r.int(0, 10), t = r.int(1, 6); return { q: `s(t) = ${poly([[a, 2], [b, 1]], 't')}`, he: `המקום של גוף (מטרים) אחרי t שניות. מה מהירותו (s′) אחרי ${t} שניות?`, a: String(2 * a * t + b), why: `s′(t) = ${poly([[2 * a, 1], [b, 0]], 't')},  s′(${t}) = ${2 * a * t + b}` }; } },
    ] },

  { id: 'extreme', title: 'משיק וקיצון', en: 'Tangents & Extrema', em: '⛰️', theme: 'sky', grade: 'י״א',
    learn: [
      { t: 'משוואת משיק', x: 'שיפוע m = f′(a), נקודה (a, f(a)), ואז y − f(a) = m(x − a).', ex: ['f = x^2,  a = 1:  m = 2,  y = 2x − 1'] },
      { t: 'נקודות קיצון', x: 'פותרים f′(x) = 0, ובודקים אם הנגזרת מחליפה סימן: + → − מקסימום, − → + מינימום.', ex: ['f = x^3 − 3x:  f′ = 3x^2 − 3 = 0  →  x = ±1'] },
    ],
    gens: [
      { id: 'slope', he: 'שיפוע המשיק', f: r => { const a = r.nz(-2, 3), b = r.int(-5, 5), x = r.int(-3, 3); return { q: `f(x) = ${poly([[a, 3], [b, 1]])},  x = ${x}`, he: 'מה שיפוע המשיק בנקודה?', a: String(3 * a * x * x + b), why: `f′(x) = ${poly([[3 * a, 2], [b, 0]])}` }; } },
      { id: 'tb', he: 'משוואת המשיק', f: r => { const a = r.nz(-2, 2), c = r.int(-5, 5), x0 = r.int(-3, 3), m = 2 * a * x0, y0 = a * x0 * x0 + c; return { q: `f(x) = ${poly([[a, 2], [c, 0]])},  x = ${x0}`, he: 'המשיק הוא y = mx + b. מה b?', a: String(y0 - m * x0), why: `m = ${m},  y₀ = ${y0},  b = ${y0} − ${m}·${neg(x0)} = ${y0 - m * x0}` }; } },
      { id: 'cx', he: 'נקודות קיצון', f: r => { const p = r.int(1, 4), k = r.chance(0.5) ? 1 : -1; return { q: `f(x) = ${poly([[k, 3], [-3 * k * p * p, 1]])}`, he: 'באילו x יש נקודות קיצון? (הפרד בפסיק)', a: set(p, -p), why: `f′ = ${poly([[3 * k, 2], [-3 * k * p * p, 0]])} = 0  →  x² = ${p * p}` }; } },
      { id: 'type', he: 'סוג הקיצון', f: r => { const a = r.nz(-3, 3), h = r.int(-4, 4); return { q: `f(x) = ${poly([[a, 2], [-2 * a * h, 1], [r.int(-5, 5), 0]])},  x = ${h}`, he: 'איזו נקודת קיצון יש ב-x הנתון?', choices: ['מינימום', 'מקסימום'], a: a > 0 ? 'מינימום' : 'מקסימום', why: a > 0 ? 'f′ עוברת מ − ל + → מינימום' : 'f′ עוברת מ + ל − → מקסימום' }; } },
      { id: 'word', he: 'בעיית קיצון', word: true, f: r => { const P = r.int(5, 20) * 4; return { q: `x(${P / 2} − x) → max`, he: `לגדר ${P} מטר. רוצים מלבן בשטח הגדול ביותר. מה אורך הצלע?`, a: String(P / 4), opts: [String(P / 2)], why: `S = x(${P / 2} − x),  S′ = ${P / 2} − 2x = 0  →  x = ${P / 4} (ריבוע!)` }; } },
    ] },

  { id: 'integral', title: 'אינטגרלים', en: 'Integrals', em: '∫', theme: 'castle', grade: 'י״א',
    learn: [
      { t: 'פונקציה קדומה', x: 'הפעולה ההפוכה לגזירה: ∫xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + C.', ex: ['∫6x^2 dx = 2x^3 + C'] },
      { t: 'אינטגרל מסוים', x: '∫ₐᵇ f dx = F(b) − F(a).', ex: ['∫₀² 3x^2 dx = 2^3 − 0 = 8'] },
      { t: 'שטח', x: 'שטח בין גרף חיובי לציר x הוא האינטגרל המסוים.', ex: [] },
    ],
    gens: [
      { id: 'anti', he: 'פונקציה קדומה', f: r => { const n = r.int(1, 4), k = r.int(1, 4) * (n + 1); return { q: `∫${k}x^${n === 1 ? '1' : n} dx = ?x^${n + 1} + C`, he: 'מה המקדם?', a: String(k / (n + 1)), opts: [String(k * (n + 1)), String(k)], why: `${k} ÷ ${n + 1} = ${k / (n + 1)}` }; } },
      { id: 'def', he: 'אינטגרל מסוים', f: r => { const a = r.int(0, 2), b = a + r.int(1, 3), k = r.pick([2, 3, 6]); const F = x => (k / 2) * x * x; return k === 3 ? { q: `∫ from ${a} to ${b}  of  3x^2 dx`, he: 'כמה זה?', a: String(b ** 3 - a ** 3), why: `x³ מ-${a} עד ${b}: ${b ** 3} − ${a ** 3}` } : { q: `∫ from ${a} to ${b}  of  ${k}x dx`, he: 'כמה זה?', a: num(F(b) - F(a)), why: `${k / 2}x² מ-${a} עד ${b}: ${num(F(b))} − ${num(F(a))}` }; } },
      { id: 'const', he: 'אינטגרל של קבוע וליניארית', f: r => { const m = r.int(1, 4) * 2, c = r.int(1, 6), b = r.int(1, 4); return { q: `∫ from 0 to ${b}  of  (${m}x + ${c}) dx`, he: 'כמה זה?', a: String(m / 2 * b * b + c * b), why: `${m / 2}x² + ${c}x ב-${b}: ${m / 2 * b * b} + ${c * b}` }; } },
      { id: 'word', he: 'שטח מתחת לגרף', word: true, f: r => { const b = r.int(1, 3); return { q: `y = 3x^2,  0 ≤ x ≤ ${b}`, he: `מה השטח הכלוא בין הגרף, ציר x והישר x = ${b}?`, a: String(b ** 3), why: `∫₀^${b} 3x² dx = ${b}³ = ${b ** 3}` }; } },
    ] },

  { id: 'prob2', title: 'הסתברות מתקדמת', en: 'Probability Trees', em: '🌳', theme: 'grass', grade: 'י׳–י״א',
    learn: [
      { t: 'עץ הסתברות', x: 'לאורך ענף – כופלים. בין ענפים – מחברים.', ex: ['P(שני ראשים) = [1/2] · [1/2] = [1/4]'] },
      { t: 'עם החזרה ובלי החזרה', x: 'בלי החזרה – במשיכה השנייה יש פריט אחד פחות.', ex: ['3 אדומים, 2 כחולים, שני אדומים בלי החזרה:', '[3/5] · [2/4] = [3/10]'] },
      { t: 'ברנולי', x: 'P(k הצלחות מתוך n) = C(n,k) · pᵏ · (1−p)ⁿ⁻ᵏ', ex: ['3 מטבעות, בדיוק 2 עץ:  3 · [1/8] = [3/8]'] },
    ],
    gens: [
      { id: 'with', he: 'עם החזרה', f: r => { const a = r.int(1, 6), b = r.int(1, 6), n = a + b; return { q: `🔴 ${a}   🔵 ${b}  (עם החזרה)`, he: 'מוציאים פעמיים עם החזרה. מה ההסתברות לשני אדומים?', a: frac(a * a, n * n), opts: [frac(a * (a - 1), n * (n - 1)) || '0', frac(2 * a, n)], why: `[${a}/${n}] · [${a}/${n}] = ${frac(a * a, n * n)}` }; } },
      { id: 'without', he: 'בלי החזרה', f: r => { const a = r.int(2, 6), b = r.int(1, 6), n = a + b; return { q: `🔴 ${a}   🔵 ${b}  (בלי החזרה)`, he: 'מוציאים שני כדורים בלי החזרה. מה ההסתברות ששניהם אדומים?', a: frac(a * (a - 1), n * (n - 1)), opts: [frac(a * a, n * n)], why: `[${a}/${n}] · [${a - 1}/${n - 1}] = ${frac(a * (a - 1), n * (n - 1))}` }; } },
      { id: 'or', he: 'אחד מכל צבע', f: r => { const a = r.int(1, 5), b = r.int(1, 5), n = a + b; return { q: `🔴 ${a}   🔵 ${b}  (עם החזרה)`, he: 'מוציאים פעמיים עם החזרה. מה ההסתברות לכדור אחד מכל צבע?', a: frac(2 * a * b, n * n), opts: [frac(a * b, n * n)], why: `אדום-כחול או כחול-אדום: 2 · [${a}/${n}] · [${b}/${n}]` }; } },
      { id: 'bern', he: 'ברנולי (מטבע)', f: r => { const n = r.int(2, 5), k = r.int(0, n); const C = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; }; return { q: `n = ${n},  k = ${k},  p = [1/2]`, he: `מטילים מטבע ${n} פעמים. מה ההסתברות לקבל עץ בדיוק ${k} פעמים?`, a: frac(C(n, k), 2 ** n), why: `C(${n},${k}) = ${C(n, k)},  ÷ 2^${n} = ${frac(C(n, k), 2 ** n)}` }; } },
      { id: 'word', he: 'בעיה', word: true, f: r => { const p = r.pick([[1, 5], [1, 4], [3, 10], [2, 5]]); return { q: `P = [${p[0]}/${p[1]}]`, he: `ההסתברות שאוטובוס יאחר היא ${p[0]}/${p[1]}. מה ההסתברות שבשני ימים ברצף האוטובוס לא יאחר אף פעם?`, a: frac((p[1] - p[0]) ** 2, p[1] ** 2), why: `(1 − [${p[0]}/${p[1]}])² = ${frac((p[1] - p[0]) ** 2, p[1] ** 2)}` }; } },
    ] },

  { id: 'growth', title: 'גדילה ודעיכה', en: 'Growth & Decay', em: '🏦', theme: 'desert', grade: 'י״א',
    learn: [
      { t: 'גדילה', x: 'כמות שגדלה ב-p% בכל תקופה: M = M₀ · (1 + p/100)ᵗ', ex: ['1000 ₪, 10% לשנה, 2 שנים:  1000 · 1.1^2 = 1210'] },
      { t: 'דעיכה', x: 'כמות שקטנה ב-p%: M = M₀ · (1 − p/100)ᵗ', ex: ['מכונית 80,000 ₪ מאבדת 20% בשנה:  אחרי שנה 64,000'] },
      { t: 'זמן מחצית', x: 'בכל זמן מחצית הכמות נחצית.', ex: ['3 זמני מחצית: [1/8] מהכמות'] },
    ],
    gens: [
      { id: 'grow', he: 'ריבית דריבית', f: r => { const M = r.pick([1000, 2000, 5000, 10000]), p = r.pick([5, 10, 20]), t = r.int(1, 3), v = round(M * (1 + p / 100) ** t, 2); return { q: `${M} · ${num(1 + p / 100)}^${t}`, he: `הפקידו ${M} ₪ בריבית דריבית של ${p}% לשנה. כמה יהיה אחרי ${t} שנים?`, a: num(v), tol: 0.6, opts: [num(M + M * p / 100 * t)], why: `${M} · ${num(1 + p / 100)}^${t} = ${num(v)}` }; } },
      { id: 'decay', he: 'דעיכה', f: r => { const M = r.pick([40000, 80000, 100000]), p = r.pick([10, 20, 25]), t = r.int(1, 3), v = round(M * (1 - p / 100) ** t, 0); return { q: `${M} · ${num(1 - p / 100)}^${t}`, he: `ערך מכונית ${M} ₪, והוא יורד ב-${p}% בכל שנה. מה הערך אחרי ${t} שנים?`, a: num(v), tol: 1, opts: [num(M - M * p / 100 * t)], why: `${M} · ${num(1 - p / 100)}^${t} = ${num(v)}` }; } },
      { id: 'half', he: 'זמן מחצית', f: r => { const M = r.pick([64, 128, 256, 800, 1600]), n = r.int(1, 4), T = r.pick([2, 5, 8]); return { q: `${M} g,  T½ = ${T}`, he: `לחומר רדיואקטיבי זמן מחצית של ${T} שנים. היו ${M} גרם. כמה יישאר אחרי ${n * T} שנים?`, a: num(M / 2 ** n), why: `${n * T} ÷ ${T} = ${n} מחציות: ${M} ÷ 2^${n} = ${num(M / 2 ** n)}` }; } },
      { id: 'rate', he: 'אחוז השינוי', f: r => { const M = r.pick([200, 400, 500, 1000]), p = r.pick([10, 20, 25, 50]), up = r.chance(0.5); return { q: `${M} → ${num(M * (up ? 1 + p / 100 : 1 - p / 100))}`, he: `בכמה אחוזים ${up ? 'עלה' : 'ירד'} המחיר?`, a: String(p), why: `${num(M * p / 100)} ÷ ${M} × 100 = ${p}%` }; } },
      { id: 'word', he: 'אוכלוסייה', word: true, f: r => { const M = r.pick([10000, 20000, 50000]); return { q: `${M} · 1.1^2`, he: `בעיר ${M.toLocaleString('en-US')} תושבים, והאוכלוסייה גדלה ב-10% בכל שנה. כמה תושבים יהיו בעוד שנתיים?`, a: num(M * 1.21), why: `${M} · 1.21 = ${num(M * 1.21)}` }; } },
    ] },

  { id: 'stats2', title: 'סטטיסטיקה ופיזור', en: 'Statistics & Spread', em: '📊', theme: 'snow', grade: 'י׳',
    learn: [
      { t: 'ממוצע משוקלל', x: 'כל ערך כפול השכיחות שלו, ומחלקים בסך השכיחויות.', ex: ['ציון 80 × 3 תלמידים, 90 × 2:  (240 + 180) ÷ 5 = 84'] },
      { t: 'סטיית תקן', x: 'מודדת פיזור: ממוצע ריבועי המרחקים מהממוצע (שונות), ואז שורש.', ex: ['2, 4, 4, 4, 5, 5, 7, 9:  ממוצע 5,  שונות 4,  סטיית תקן 2'] },
    ],
    gens: [
      { id: 'wmean', he: 'ממוצע משוקלל', f: r => { const v1 = r.int(6, 9) * 10, v2 = v1 + 10, f1 = r.int(1, 5), f2 = r.int(1, 5), m = (v1 * f1 + v2 * f2) / (f1 + f2); return { q: `${v1} × ${f1},   ${v2} × ${f2}`, he: `${f1} תלמידים קיבלו ${v1} ו-${f2} תלמידים קיבלו ${v2}. מה הממוצע? (דיוק 0.1)`, a: num(round(m, 1)), tol: 0.06, opts: [num((v1 + v2) / 2)], why: `(${v1 * f1} + ${v2 * f2}) ÷ ${f1 + f2} ≈ ${num(round(m, 1))}` }; } },
      { id: 'var', he: 'שונות', f: r => { const [d, v] = r.pick([[[2, 4, 4, 4, 5, 5, 7, 9], 4], [[1, 3, 5], 8 / 3], [[2, 4, 6, 8], 5], [[5, 5, 5, 5], 0], [[1, 2, 3, 4, 5], 2], [[10, 20, 30], 200 / 3]]); return { q: d.join(', '), he: 'מה השונות? (דיוק 0.1)', a: num(round(v, 1)), tol: 0.06, opts: [num(round(Math.sqrt(v), 1))], why: `ממוצע ${num(d.reduce((a, b) => a + b, 0) / d.length)}, ממוצע ריבועי המרחקים ≈ ${num(round(v, 2))}` }; } },
      { id: 'sd', he: 'סטיית תקן', f: r => { const k = r.int(1, 6), m = r.int(5, 20); const d = [m - k, m + k, m - k, m + k]; return { q: r.shuffle(d).join(', '), he: 'מה סטיית התקן?', a: String(k), opts: [String(k * k), String(2 * k)], why: `כל נתון רחוק ${k} מהממוצע ${m}, אז סטיית התקן ${k}.` }; } },
      { id: 'shift', he: 'הזזה ומתיחה', f: r => { const m = r.int(50, 80), s = r.int(2, 10), add = r.int(3, 10), mul = r.chance(0.5); return mul ? { q: `x̄ = ${m},  σ = ${s}`, he: 'כל הציונים הוכפלו פי 2. מה סטיית התקן החדשה?', a: String(2 * s), opts: [String(s), String(4 * s)], why: 'מתיחה פי 2 – גם הפיזור פי 2.' } : { q: `x̄ = ${m},  σ = ${s}`, he: `לכל הציונים הוסיפו ${add} נקודות. מה סטיית התקן החדשה?`, a: String(s), opts: [String(s + add)], why: 'הזזה לא משנה את הפיזור.' }; } },
      { id: 'word', he: 'ציון חסר', word: true, f: r => { const n = r.int(4, 6), m = r.int(70, 85), need = Math.min(r.int(m + 1, m + 6), Math.floor((n * m + 100) / (n + 1))); return { q: `${n} × ${m} → ${n + 1} × ${need}`, he: `הממוצע של ${n} מבחנים הוא ${m}. איזה ציון צריך במבחן הבא כדי שהממוצע יהיה ${need}?`, a: String((n + 1) * need - n * m), why: `${n + 1}·${need} − ${n}·${m} = ${(n + 1) * need - n * m}` }; } },
    ] },
];
