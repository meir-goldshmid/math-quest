// Middle track (about ages 11–13, grades 6–8): fractions, percent, ratio, negative numbers, algebra, equations,
// linear functions, geometry, Pythagoras, statistics and probability – the חטיבת ביניים curriculum.
import { frac, fv, num, neg, term, cx, gcd, round } from './mathlib.js';

const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29]];
const list = a => a.join(', ');

export const UNITS_MIDDLE = [
  { id: 'fracmul', title: 'כפל וחילוק שברים', en: 'Multiply & Divide Fractions', em: '🍰', theme: 'grass', grade: 'ו׳',
    learn: [
      { t: 'כפל שברים', x: 'מונה כפול מונה, מכנה כפול מכנה. כדאי לצמצם לפני שכופלים.', ex: ['[2/3] × [3/4] = [6/12] = [1/2]'] },
      { t: 'חילוק שברים', x: 'מחלקים בשבר = כופלים בהופכי שלו.', ex: ['[3/4] ÷ [1/2] = [3/4] × [2/1] = [3/2]'] },
      { t: 'מספר שלם', x: 'מספר שלם הוא שבר עם מכנה 1.', ex: ['6 × [2/3] = [12/3] = 4'] },
    ],
    gens: [
      { id: 'mul', he: 'כפל שברים', f: r => { const a = r.int(1, 5), b = r.int(a + 1, 9), c = r.int(1, 5), d = r.int(c + 1, 9); return { q: `[${a}/${b}] × [${c}/${d}] = ?`, he: 'כמה זה? (צמצם)', a: frac(a * c, b * d), why: `[${a * c}/${b * d}] = ${frac(a * c, b * d)}` }; } },
      { id: 'div', he: 'חילוק שברים', f: r => { const a = r.int(1, 5), b = r.int(a + 1, 9), c = r.int(1, 5), d = r.int(c + 1, 9); return { q: `[${a}/${b}] ÷ [${c}/${d}] = ?`, he: 'כמה זה? (צמצם)', a: frac(a * d, b * c), opts: [frac(a * c, b * d)], why: `כופלים בהופכי: [${a}/${b}] × [${d}/${c}] = ${frac(a * d, b * c)}` }; } },
      { id: 'whole', he: 'שלם × שבר', f: r => { const d = r.int(2, 9), n = r.int(1, d - 1), k = d * r.int(1, 5); return { q: `${k} × [${n}/${d}] = ?`, he: 'כמה זה?', a: frac(k * n, d), why: `${k} ÷ ${d} × ${n} = ${frac(k * n, d)}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const d = r.pick([2, 3, 4]), L = d * r.int(2, 6), p = r.pick([[1, 4], [1, 2], [1, 3], [3, 4]]); return { q: `${L} ÷ [${p[0]}/${p[1]}]`, he: `יש ${L} ליטר מיץ. ממלאים בקבוקים של ${p[0]}/${p[1]} ליטר. כמה בקבוקים ימלאו?`, a: frac(L * p[1], p[0]), why: `${L} × [${p[1]}/${p[0]}] = ${frac(L * p[1], p[0])}` }; } },
    ] },

  { id: 'percent', title: 'אחוזים', en: 'Percent', em: '💯', theme: 'desert', grade: 'ו׳',
    learn: [
      { t: 'אחוז = חלק ממאה', x: 'p% = [p/100]. כדי למצוא p% ממספר: מחלקים ב-100 וכופלים ב-p.', ex: ['30% מ-80 = 80 × 0.3 = 24'] },
      { t: 'כמה אחוז?', x: 'חלק ÷ שלם × 100.', ex: ['15 מתוך 60 = 15 ÷ 60 × 100 = 25%'] },
      { t: 'הנחה ועלייה', x: 'הנחה של 20% = משלמים 80%. עלייה של 20% = משלמים 120%.', ex: ['200 ₪ בהנחה 20%:  200 × 0.8 = 160 ₪'] },
    ],
    gens: [
      { id: 'of', he: 'אחוז ממספר', f: r => { const p = r.pick([10, 20, 25, 30, 40, 50, 75, 5, 15]), n = r.int(2, 20) * 20; return { q: `${p}% × ${n} = ?`, he: `כמה זה ${p}% מ-${n}?`, a: num(n * p / 100), why: `${n} × ${p / 100} = ${num(n * p / 100)}` }; } },
      { id: 'what', he: 'כמה אחוז', f: r => { const p = r.pick([10, 20, 25, 40, 50, 60, 75, 80]), w = r.int(1, 8) * 20, part = w * p / 100; return { q: `${part} / ${w} = ?%`, he: `${part} מתוך ${w} הם כמה אחוזים?`, a: String(p), why: `${part} ÷ ${w} × 100 = ${p}` }; } },
      { id: 'disc', he: 'מחיר אחרי הנחה', f: r => { const p = r.pick([10, 20, 25, 30, 40, 50]), n = r.int(4, 30) * 20; return { q: `${n} − ${p}%`, he: `מחיר ${n} ₪, הנחה של ${p}%. מה המחיר אחרי ההנחה?`, a: num(n * (100 - p) / 100), opts: [num(n * p / 100)], why: `משלמים ${100 - p}%: ${n} × ${(100 - p) / 100} = ${num(n * (100 - p) / 100)}` }; } },
      { id: 'up', he: 'עלייה באחוזים', f: r => { const p = r.pick([10, 20, 25, 50]), n = r.int(2, 25) * 20; return { q: `${n} + ${p}%`, he: `משכורת של ${n} ₪ עלתה ב-${p}%. מה המשכורת החדשה?`, a: num(n * (100 + p) / 100), why: `${n} × ${(100 + p) / 100} = ${num(n * (100 + p) / 100)}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const n = r.pick([20, 25, 30, 40, 50]), p = r.pick([20, 40, 60, 80]); return { q: `${p}% × ${n}`, he: `בכיתה ${n} תלמידים. ${p}% מהם משחקים כדורגל. כמה תלמידים משחקים כדורגל?`, a: num(n * p / 100), why: `${n} × ${p / 100} = ${num(n * p / 100)}` }; } },
    ] },

  { id: 'ratio', title: 'יחס ופרופורציה', en: 'Ratio & Proportion', em: '⚖️', theme: 'snow', grade: 'ו׳–ז׳',
    learn: [
      { t: 'יחס', x: 'יחס משווה בין כמויות. מצמצמים כמו שבר.', ex: ['12 : 18 = 2 : 3'] },
      { t: 'פרופורציה', x: 'שני יחסים שווים. פותרים בכפל "בהצלבה".', ex: ['[3/4] = [x/20]  →  4x = 60  →  x = 15'] },
      { t: 'מהירות', x: 'דרך = מהירות × זמן.', ex: ['60 קמ״ש × 3 שעות = 180 ק״מ'] },
    ],
    gens: [
      { id: 'simp', he: 'צמצום יחס', f: r => { const a = r.int(1, 7), b = r.int(1, 7), k = r.int(2, 8); if (gcd(a, b) > 1 || a === b) return { q: '12 : 18 = ?', he: 'צמצם את היחס', a: '2:3', exact: true, opts: ['3:2', '4:6', '6:9'], why: 'מחלקים את שני הצדדים ב-6.' }; return { q: `${a * k} : ${b * k} = ?`, he: 'צמצם את היחס (כתוב עם :)', a: `${a}:${b}`, exact: true, opts: [`${b}:${a}`, `${a * k}:${b * k}`, `${a + 1}:${b + 1}`], why: `מחלקים את שני הצדדים ב-${k}.` }; } },
      { id: 'prop', he: 'פרופורציה', f: r => { const a = r.int(1, 9), b = r.int(2, 9), k = r.int(2, 6); return { q: `[${a}/${b}] = [x/${b * k}]`, he: 'מצא את x', a: String(a * k), why: `${b} × ${k} = ${b * k}, אז x = ${a} × ${k} = ${a * k}` }; } },
      { id: 'share', he: 'חלוקה לפי יחס', f: r => { const a = r.int(1, 5), b = r.int(1, 5), k = r.int(2, 10); return { q: `${(a + b) * k} → ${a} : ${b}`, he: `מחלקים ${(a + b) * k} ₪ ביחס ${a} : ${b}. כמה מקבל החלק הראשון?`, a: String(a * k), opts: [String(b * k)], why: `${a + b} חלקים, כל חלק ${k} ₪. ${a} × ${k} = ${a * k}` }; } },
      { id: 'speed', he: 'דרך, מהירות, זמן', word: true, f: r => { const v = r.pick([40, 50, 60, 80, 90]), t = r.int(2, 5); return r.chance(0.5) ? { q: `${v} × ${t}`, he: `מכונית נוסעת ${v} קמ״ש במשך ${t} שעות. כמה ק״מ עברה?`, a: String(v * t), why: `דרך = מהירות × זמן = ${v * t}` } : { q: `${v * t} ÷ ${t}`, he: `רכבת עברה ${v * t} ק״מ ב-${t} שעות. מה המהירות (קמ״ש)?`, a: String(v), why: `מהירות = דרך ÷ זמן = ${v}` }; } },
      { id: 'word', he: 'מתכון', word: true, f: r => { const p = r.pick([2, 4]), k = r.int(2, 4), f = r.int(1, 3) * 100; return { q: `${f} × ${k}`, he: `מתכון ל-${p} אנשים צריך ${f} גרם קמח. כמה קמח צריך ל-${p * k} אנשים?`, a: String(f * k), why: `פי ${k} אנשים – פי ${k} קמח.` }; } },
    ] },

  { id: 'neg', title: 'מספרים מכוונים', en: 'Negative Numbers', em: '🌡️', theme: 'cave', grade: 'ז׳',
    learn: [
      { t: 'ציר המספרים', x: 'שליליים משמאל ל-0. ככל שהולכים שמאלה – המספר קטן יותר.', ex: ['−7 < −2 < 0 < 3'] },
      { t: 'חיבור וחיסור', x: 'חיסור מספר שלילי = חיבור. שני מינוסים צמודים הופכים לפלוס.', ex: ['5 − (−3) = 5 + 3 = 8', '−4 + 9 = 5'] },
      { t: 'כפל וחילוק', x: 'סימנים שווים → חיובי. סימנים שונים → שלילי.', ex: ['(−3) × (−4) = 12', '(−12) ÷ 3 = −4'] },
    ],
    gens: [
      { id: 'add', he: 'חיבור וחיסור', f: r => { const a = r.nz(-15, 15), b = r.nz(-15, 15), s = r.chance(0.5); return { q: `${a} ${s ? '+' : '−'} ${neg(b)} = ?`, he: 'כמה זה?', a: String(s ? a + b : a - b), why: s ? `${a} + ${neg(b)} = ${a + b}` : `${a} − ${neg(b)} = ${a} ${b < 0 ? '+ ' + -b : '− ' + b} = ${a - b}` }; } },
      { id: 'mul', he: 'כפל וחילוק', f: r => { const a = r.nz(-9, 9), b = r.nz(-9, 9); return r.chance(0.5) ? { q: `${neg(a)} × ${neg(b)} = ?`, he: 'כמה זה?', a: String(a * b), why: (a < 0) === (b < 0) ? 'סימנים שווים – חיובי.' : 'סימנים שונים – שלילי.' } : { q: `${neg(a * b)} ÷ ${neg(a)} = ?`, he: 'כמה זה?', a: String(b), why: (a * b < 0) === (a < 0) ? 'סימנים שווים – חיובי.' : 'סימנים שונים – שלילי.' }; } },
      { id: 'cmp', he: 'השוואה', f: r => { const a = r.nz(-20, 5), b = r.nz(-20, 5); return { q: `${a}  ?  ${b}`, he: 'בחר סימן', choices: ['<', '=', '>'], a: a < b ? '<' : a > b ? '>' : '=', why: 'מה שמשמאל בציר המספרים – קטן יותר.' }; } },
      { id: 'mix', he: 'תרגיל משולב', f: r => { const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-9, 9); return { q: `${neg(a)} × ${neg(b)}${term(c)} = ?`, he: 'כמה זה?', a: String(a * b + c), why: `${a * b} ${term(c)} = ${a * b + c}` }; } },
      { id: 'word', he: 'טמפרטורה', word: true, f: r => { const a = r.int(-8, 4), d = r.int(5, 15); return r.chance(0.5) ? { q: `${a} + ${d}`, he: `בבוקר הטמפרטורה בחרמון הייתה ${a}°. בצהריים עלתה ב-${d} מעלות. מה הטמפרטורה בצהריים?`, a: String(a + d), why: `${a} + ${d} = ${a + d}` } : { q: `${a} − ${d}`, he: `בערב הטמפרטורה הייתה ${a}°, ובלילה ירדה ב-${d} מעלות. מה הטמפרטורה בלילה?`, a: String(a - d), why: `${a} − ${d} = ${a - d}` }; } },
    ] },

  { id: 'powers', title: 'חזקות ושורשים', en: 'Powers & Roots', em: '⚡', theme: 'sky', grade: 'ז׳',
    learn: [
      { t: 'חזקה', x: 'כפל חוזר של אותו מספר. הבסיס – מה כופלים; המעריך – כמה פעמים.', ex: ['2^5 = 2·2·2·2·2 = 32', '10^3 = 1000'] },
      { t: 'שורש ריבועי', x: '√ שואל: איזה מספר בריבוע נותן את זה?', ex: ['√49 = 7  כי 7^2 = 49'] },
      { t: 'חוקי חזקות', x: 'כפל – מחברים מעריכים. חילוק – מחסרים. חזקה של חזקה – כופלים.', ex: ['3^2 · 3^4 = 3^6', '5^7 ÷ 5^3 = 5^4', '(2^3)^2 = 2^6'] },
    ],
    gens: [
      { id: 'pow', he: 'חישוב חזקה', f: r => { const b = r.int(2, 6), e = b <= 3 ? r.int(2, 5) : r.int(2, 3); return { q: `${b}^${e} = ?`, he: 'כמה זה?', a: String(b ** e), opts: [String(b * e)], why: `${Array(e).fill(b).join(' · ')} = ${b ** e}` }; } },
      { id: 'root', he: 'שורש', f: r => { const n = r.int(2, 15); return { q: `√${n * n} = ?`, he: 'כמה זה?', a: String(n), opts: [String(n * n / 2)], why: `${n}^2 = ${n * n}` }; } },
      { id: 'rules', he: 'חוקי חזקות', f: r => { const b = r.int(2, 9), m = r.int(2, 7), n = r.int(2, 6), k = r.int(0, 2); if (k === 0) return { q: `${b}^${m} · ${b}^${n} = ${b}^?`, he: 'מה המעריך?', a: String(m + n), opts: [String(m * n)], why: `כפל – מחברים: ${m} + ${n} = ${m + n}` }; if (k === 1) return { q: `(${b}^${m})^${n} = ${b}^?`, he: 'מה המעריך?', a: String(m * n), opts: [String(m + n)], why: `חזקה של חזקה – כופלים: ${m} × ${n}` }; return { q: `${b}^{${m + n}} ÷ ${b}^${n} = ${b}^?`, he: 'מה המעריך?', a: String(m), why: `חילוק – מחסרים: ${m + n} − ${n} = ${m}` }; } },
      { id: 'order', he: 'סדר פעולות עם חזקה', f: r => { const a = r.int(2, 5), b = r.int(2, 4), c = r.int(1, 9); return { q: `${c} + ${a}^2 × ${b} = ?`, he: 'כמה זה?', a: String(c + a * a * b), opts: [String((c + a * a) * b), String(c + (a * b) ** 2)], why: `קודם חזקה: ${a * a}, אחר כך כפל: ${a * a * b}, ובסוף + ${c}.` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const s = r.int(3, 12); return { q: `√${s * s}`, he: `שטח של ריבוע הוא ${s * s} מ״ר. מה אורך הצלע?`, a: String(s), why: `√${s * s} = ${s}` }; } },
    ] },

  { id: 'expr', title: 'ביטויים אלגבריים', en: 'Algebraic Expressions', em: '🔤', theme: 'castle', grade: 'ז׳',
    learn: [
      { t: 'הצבה', x: 'מחליפים את האות במספר ומחשבים.', ex: ['2x + 5,  x = 3  →  2·3 + 5 = 11'] },
      { t: 'כינוס איברים דומים', x: 'מחברים רק איברים עם אותה אות.', ex: ['3x + 5 + 2x − 1 = 5x + 4'] },
      { t: 'חוק הפילוג', x: 'המספר שמחוץ לסוגריים נכפל בכל איבר בפנים.', ex: ['3(x + 4) = 3x + 12', '−2(x − 5) = −2x + 10'] },
    ],
    gens: [
      { id: 'sub', he: 'הצבה', f: r => { const a = r.nz(-6, 9), b = r.nz(-9, 9), x = r.nz(-5, 6); return { q: `${cx(a)}${term(b)},  x = ${x}`, he: 'מה ערך הביטוי?', a: String(a * x + b), why: `${a} · ${neg(x)} ${term(b)} = ${a * x} ${term(b)} = ${a * x + b}` }; } },
      { id: 'like', he: 'כינוס', f: r => { const a = r.nz(-5, 9), b = r.nz(-7, 9), c = r.nz(-9, 9), d = r.nz(-9, 9); const A = a + b, B = c + d; if (!A) return { q: '3x + 5 + 2x − 1', he: 'כנס איברים דומים: מה המקדם של x?', a: '5', why: '3 + 2 = 5' }; return { q: `${cx(a)}${term(c)}${cx(b, 'x', false)}${term(d)} = ?x ${B ? '+ ...' : ''}`, he: 'כנס איברים דומים: מה המקדם של x?', a: String(A), why: `${a} + ${neg(b)} = ${A}` }; } },
      { id: 'dist', he: 'פילוג', f: r => { const k = r.nz(-6, 7), b = r.nz(-9, 9); return { q: `${k === -1 ? '−' : k === 1 ? '' : k}(x${term(b)}) = ${cx(k)} ${k * b < 0 ? '−' : '+'} ?`, he: 'פתח סוגריים: מה המספר החסר?', a: String(Math.abs(k * b)), why: `${k} × ${neg(b)} = ${k * b}` }; } },
      { id: 'pick', he: 'איזה ביטוי שווה?', f: r => { const a = r.int(2, 6), b = r.int(2, 9); const right = `${a}x + ${a * b}`; return { q: `${a}(x + ${b})`, he: 'איזה ביטוי שווה לו?', choices: r.shuffle([right, `${a}x + ${b}`, `${a + b}x`, `x + ${a * b}`]), a: right, why: `${a}·x + ${a}·${b} = ${right}` }; } },
      { id: 'word', he: 'ביטוי מסיפור', word: true, f: r => { const p = r.int(5, 15), f = r.int(10, 30), n = r.int(2, 8); return { q: `${p}n + ${f},  n = ${n}`, he: `כרטיס לקולנוע עולה ${p} ₪ לאדם, ועוד ${f} ₪ לפופקורן לכל הקבוצה. כמה תשלם קבוצה של ${n} אנשים?`, a: String(p * n + f), why: `${p} × ${n} + ${f} = ${p * n + f}` }; } },
    ] },

  { id: 'eq1', title: 'משוואות', en: 'Linear Equations', em: '⚖️', theme: 'grass', grade: 'ז׳',
    learn: [
      { t: 'מאזניים', x: 'משוואה היא מאזניים. מה שעושים לצד אחד – עושים גם לשני.', ex: ['x + 7 = 12  →  x = 12 − 7 = 5'] },
      { t: 'שני צעדים', x: 'קודם מעבירים את המספר החופשי, אחר כך מחלקים במקדם.', ex: ['3x − 4 = 11', '3x = 15', 'x = 5'] },
      { t: 'x בשני הצדדים', x: 'מעבירים את כל ה-x לצד אחד ואת המספרים לצד השני.', ex: ['5x + 2 = 2x + 14', '3x = 12  →  x = 4'] },
    ],
    gens: [
      { id: 'one', he: 'צעד אחד', f: r => { const x = r.nz(-10, 12), a = r.int(2, 9); return r.chance(0.5) ? { q: `x${term(a)} = ${x + a}`, he: 'מצא את x', a: String(x), why: `x = ${x + a} − ${a} = ${x}` } : { q: `${a}x = ${a * x}`, he: 'מצא את x', a: String(x), why: `x = ${a * x} ÷ ${a} = ${x}` }; } },
      { id: 'two', he: 'שני צעדים', f: r => { const x = r.nz(-8, 10), a = r.nz(-6, 9), b = r.nz(-12, 12); return { q: `${cx(a)}${term(b)} = ${a * x + b}`, he: 'מצא את x', a: String(x), why: `${cx(a)} = ${a * x + b} ${term(-b)} = ${a * x}  →  x = ${x}` }; } },
      { id: 'both', he: 'x בשני הצדדים', f: r => { const x = r.nz(-6, 8), a = r.int(3, 9), c = r.int(1, a - 1), b = r.nz(-10, 10), d = (a - c) * x + b; return { q: `${cx(a)}${term(b)} = ${cx(c)}${term(d)}`, he: 'מצא את x', a: String(x), why: `${a - c}x = ${d - b}  →  x = ${x}` }; } },
      { id: 'par', he: 'עם סוגריים', f: r => { const x = r.nz(-5, 8), k = r.int(2, 6), b = r.nz(-6, 6); return { q: `${k}(x${term(b)}) = ${k * (x + b)}`, he: 'מצא את x', a: String(x), why: `x${term(b)} = ${x + b}  →  x = ${x}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const x = r.int(3, 15), k = r.int(2, 4), s = x + k * x; return { q: `x + ${k}x = ${s}`, he: `לדנה ולאחיה יש יחד ${s} שקלים. לאח יש פי ${k} יותר מלדנה. כמה שקלים יש לדנה?`, a: String(x), why: `x + ${k}x = ${k + 1}x = ${s}  →  x = ${x}` }; } },
    ] },

  { id: 'ineq', title: 'אי-שוויונים', en: 'Inequalities', em: '↔️', theme: 'desert', grade: 'ח׳',
    learn: [
      { t: 'כמו משוואה', x: 'פותרים כמו משוואה, אבל התשובה היא תחום של מספרים.', ex: ['x + 3 > 7  →  x > 4'] },
      { t: 'זהירות – מינוס!', x: 'כשכופלים או מחלקים במספר שלילי, הופכים את כיוון הסימן.', ex: ['−2x < 6  →  x > −3'] },
    ],
    gens: [
      { id: 'solve', he: 'פתרון', f: r => { const a = r.int(2, 6), x = r.int(-5, 8), b = r.nz(-9, 9), s = r.pick(['<', '>']); return { q: `${cx(a)}${term(b)} ${s} ${a * x + b}`, he: 'מה הפתרון?', choices: r.shuffle([`x ${s} ${x}`, `x ${s === '<' ? '>' : '<'} ${x}`, `x ${s} ${x + 1}`, `x ${s} ${-x || 2}`].filter((v, i, A) => A.indexOf(v) === i)), a: `x ${s} ${x}`, why: `${a}x ${s} ${a * x}  →  x ${s} ${x}` }; } },
      { id: 'negc', he: 'מקדם שלילי', f: r => { const a = -r.int(2, 5), x = r.int(-4, 6), s = r.pick(['<', '>']), f = s === '<' ? '>' : '<'; return { q: `${cx(a)} ${s} ${a * x}`, he: 'מה הפתרון? (שים לב לסימן)', choices: r.shuffle([`x ${f} ${x}`, `x ${s} ${x}`, `x ${f} ${-x || 1}`, `x ${s} ${-x || 1}`].filter((v, i, A) => A.indexOf(v) === i)), a: `x ${f} ${x}`, why: `מחלקים ב-${neg(a)} (שלילי) – הסימן מתהפך: x ${f} ${x}` }; } },
      { id: 'int', he: 'המספר השלם הקטן ביותר', f: r => { const a = r.int(2, 5), b = r.int(1, 9), c = r.int(10, 40); const x = Math.floor((c - b) / a) + 1; return { q: `${a}x + ${b} > ${c}`, he: 'מה המספר השלם הקטן ביותר שמקיים את אי-השוויון?', a: String(x), why: `x > ${round((c - b) / a, 2)}, אז השלם הקטן ביותר הוא ${x}.` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const p = r.int(6, 15), m = r.int(50, 150); return { q: `${p}x ≤ ${m}`, he: `לרוני יש ${m} ₪. כרטיס לבריכה עולה ${p} ₪. כמה כרטיסים לכל היותר אפשר לקנות?`, a: String(Math.floor(m / p)), why: `x ≤ ${round(m / p, 2)}, אז לכל היותר ${Math.floor(m / p)}.` }; } },
    ] },

  { id: 'linear', title: 'פונקציה קווית', en: 'Linear Functions', em: '📈', theme: 'snow', grade: 'ח׳',
    learn: [
      { t: 'y = mx + b', x: 'm – השיפוע (כמה y עולה כש-x עולה ב-1). b – נקודת החיתוך עם ציר y.', ex: ['y = 2x + 3:  שיפוע 2, חותך את ציר y ב-3'] },
      { t: 'שיפוע משתי נקודות', x: 'm = (y₂ − y₁) ÷ (x₂ − x₁)', ex: ['(1, 2), (3, 8):  m = 6 ÷ 2 = 3'] },
      { t: 'האם הנקודה על הישר?', x: 'מציבים את x ובודקים אם יוצא ה-y של הנקודה.', ex: ['y = 2x + 1,  (3, 7):  2·3 + 1 = 7 ✔'] },
    ],
    gens: [
      { id: 'val', he: 'ערך הפונקציה', f: r => { const m = r.nz(-5, 5), b = r.nz(-9, 9), x = r.int(-4, 6); return { q: `f(x) = ${cx(m)}${term(b)}`, he: `מה f(${x})?`, a: String(m * x + b), why: `${m} · ${neg(x)} ${term(b)} = ${m * x + b}` }; } },
      { id: 'slope', he: 'שיפוע משתי נקודות', f: r => { const m = r.nz(-4, 5), x1 = r.int(-3, 3), dx = r.int(1, 4), y1 = r.int(-5, 5); return { q: `(${x1}, ${y1}),  (${x1 + dx}, ${y1 + m * dx})`, he: 'מה השיפוע של הישר?', a: String(m), why: `${m * dx} ÷ ${dx} = ${m}` }; } },
      { id: 'read', he: 'קריאת m ו-b', f: r => { const m = r.nz(-6, 6), b = r.nz(-9, 9), ask = r.chance(0.5); return { q: `y = ${cx(m)}${term(b)}`, he: ask ? 'מה השיפוע?' : 'איפה הישר חותך את ציר y?', a: String(ask ? m : b), opts: [String(ask ? b : m)], why: ask ? 'השיפוע הוא המקדם של x.' : 'b הוא המספר החופשי (כש-x = 0).' }; } },
      { id: 'on', he: 'נקודה על הישר', f: r => { const m = r.nz(-4, 4), b = r.nz(-6, 6), x = r.int(-3, 4), on = r.chance(0.5), y = m * x + b + (on ? 0 : r.nz(-2, 2)); return { q: `y = ${cx(m)}${term(b)}   (${x}, ${y})`, he: 'האם הנקודה נמצאת על הישר?', choices: ['כן', 'לא'], a: on ? 'כן' : 'לא', why: `מציבים: ${m}·${neg(x)} ${term(b)} = ${m * x + b}${on ? ' ✔' : ` ≠ ${y}`}` }; } },
      { id: 'zero', he: 'חיתוך עם ציר x', f: r => { const m = r.nz(-5, 5), x = r.int(-6, 6), b = -m * x; return { q: `y = ${cx(m)}${b ? term(b) : ''}`, he: 'באיזה x הישר חותך את ציר x? (y = 0)', a: String(x), why: `${cx(m)}${b ? term(b) : ''} = 0  →  x = ${x}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const f = r.int(5, 20), p = r.int(2, 8), x = r.int(3, 15); return { q: `y = ${p}x + ${f}`, he: `מונית: ${f} ₪ על הכניסה ועוד ${p} ₪ לכל ק״מ. כמה עולה נסיעה של ${x} ק״מ?`, a: String(p * x + f), why: `${p} × ${x} + ${f} = ${p * x + f}` }; } },
    ] },

  { id: 'angles', title: 'זוויות ומשולשים', en: 'Angles & Triangles', em: '🔺', theme: 'cave', grade: 'ז׳',
    learn: [
      { t: 'סכום זוויות במשולש', x: 'תמיד 180°.', ex: ['50° + 60° + x = 180°  →  x = 70°'] },
      { t: 'זוויות צמודות וקודקודיות', x: 'צמודות – יחד 180°. קודקודיות – שוות.', ex: ['צמודה ל-110° היא 70°'] },
      { t: 'משולש שווה שוקיים', x: 'זוויות הבסיס שוות.', ex: ['זווית ראש 40°  →  כל זווית בסיס (180 − 40) ÷ 2 = 70°'] },
      { t: 'מצולע', x: 'סכום הזוויות במצולע עם n צלעות: (n − 2) × 180°.', ex: ['מחומש: 3 × 180 = 540°'] },
    ],
    gens: [
      { id: 'tri', he: 'זווית שלישית', f: r => { const a = r.int(20, 100), b = r.int(20, 160 - a - 10); return { q: `${a}°,  ${b}°,  ?°`, he: 'שתי זוויות במשולש נתונות. מה הזווית השלישית?', a: String(180 - a - b), why: `180 − ${a} − ${b} = ${180 - a - b}` }; } },
      { id: 'adj', he: 'צמודות וקודקודיות', f: r => { const a = r.int(25, 155), adj = r.chance(0.5); return { q: `${a}°`, he: adj ? 'מה גודל הזווית הצמודה?' : 'מה גודל הזווית הקודקודית?', a: String(adj ? 180 - a : a), opts: [String(adj ? a : 180 - a), String(90 - a > 0 ? 90 - a : 360 - a)], why: adj ? `צמודות: 180 − ${a}` : 'קודקודיות שוות.' }; } },
      { id: 'iso', he: 'שווה שוקיים', f: r => { const t = r.int(1, 8) * 10 + r.pick([0, 20]), base = (180 - t) / 2; return { q: `${t}°`, he: `במשולש שווה שוקיים זווית הראש ${t}°. מה גודל זווית הבסיס?`, a: num(base), why: `(180 − ${t}) ÷ 2 = ${num(base)}` }; } },
      { id: 'poly', he: 'זוויות במצולע', f: r => { const n = r.int(4, 10), names = { 4: 'מרובע', 5: 'מחומש', 6: 'משושה', 7: 'משובע', 8: 'מתומן', 9: 'מתושע', 10: 'מעושר' }; return { q: `n = ${n}`, he: `מה סכום הזוויות ב${names[n]}?`, a: String((n - 2) * 180), why: `(${n} − 2) × 180 = ${(n - 2) * 180}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: () => { return { q: `x + 2x + 3x = 180`, he: 'במשולש הזוויות הן x, ‏2x ו-3x. מה הזווית הגדולה?', a: '90', why: '6x = 180 → x = 30, הגדולה 3x = 90.' }; } },
    ] },

  { id: 'areas', title: 'שטחים והיקפים', en: 'Areas', em: '⭕', theme: 'sky', grade: 'ז׳–ח׳',
    learn: [
      { t: 'משולש ומקבילית', x: 'משולש: צלע × גובה ÷ 2.  מקבילית: צלע × הגובה אליה.', ex: ['משולש 10 × 6 ÷ 2 = 30'] },
      { t: 'טרפז', x: '(בסיס + בסיס) × גובה ÷ 2.', ex: ['(8 + 4) × 5 ÷ 2 = 30'] },
      { t: 'מעגל', x: 'היקף = 2πr.  שטח = πr². נשתמש ב-π ≈ 3.14.', ex: ['r = 5:  היקף ≈ 31.4,  שטח ≈ 78.5'] },
    ],
    gens: [
      { id: 'tri', he: 'שטח משולש', f: r => { const a = r.int(3, 16), h = r.int(2, 12); return { q: `צלע ${a}, גובה ${h}`, he: 'מה שטח המשולש?', a: num(a * h / 2), opts: [String(a * h)], why: `${a} × ${h} ÷ 2 = ${num(a * h / 2)}` }; } },
      { id: 'par', he: 'מקבילית', f: r => { const a = r.int(3, 15), h = r.int(2, 10); return { q: `צלע ${a}, גובה ${h}`, he: 'מה שטח המקבילית?', a: String(a * h), opts: [num(a * h / 2)], why: `${a} × ${h} = ${a * h}` }; } },
      { id: 'trap', he: 'טרפז', f: r => { const a = r.int(5, 16), b = r.int(2, a - 1), h = r.int(2, 10); return { q: `בסיסים ${a}, ${b},  גובה ${h}`, he: 'מה שטח הטרפז?', a: num((a + b) * h / 2), why: `(${a} + ${b}) × ${h} ÷ 2 = ${num((a + b) * h / 2)}` }; } },
      { id: 'circle', he: 'מעגל', f: r => { const rr = r.int(1, 10), ar = r.chance(0.5); const v = ar ? 3.14 * rr * rr : 2 * 3.14 * rr; return { q: `r = ${rr},  π ≈ 3.14`, he: ar ? 'מה שטח העיגול?' : 'מה היקף המעגל?', a: num(round(v, 2)), tol: 0.05, opts: [num(round(ar ? 2 * 3.14 * rr : 3.14 * rr * rr, 2))], why: ar ? `3.14 × ${rr}² = ${num(round(v, 2))}` : `2 × 3.14 × ${rr} = ${num(round(v, 2))}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const a = r.int(4, 12), b = r.int(3, 10), p = r.int(20, 60); return { q: `${a} × ${b} × ${p}`, he: `צובעים קיר מלבני ${a} מ׳ על ${b} מ׳. צבע לכל מ״ר עולה ${p} ₪. כמה יעלה הצבע?`, a: String(a * b * p), why: `שטח ${a * b} מ״ר × ${p} ₪` }; } },
    ] },

  { id: 'pyth', title: 'משפט פיתגורס', en: 'Pythagoras', em: '📐', theme: 'castle', grade: 'ח׳',
    learn: [
      { t: 'המשפט', x: 'במשולש ישר זווית: a² + b² = c². ‏c – היתר (מול הזווית הישרה).', ex: ['3² + 4² = 9 + 16 = 25 = 5²'] },
      { t: 'מציאת ניצב', x: 'מחסרים: b² = c² − a².', ex: ['c = 13, a = 5:  b² = 169 − 25 = 144  →  b = 12'] },
      { t: 'האם ישר זווית?', x: 'בודקים אם סכום ריבועי שתי הצלעות הקצרות שווה לריבוע הארוכה.', ex: ['6, 8, 10:  36 + 64 = 100 ✔'] },
    ],
    gens: [
      { id: 'hyp', he: 'מציאת יתר', f: r => { const [a, b, c] = r.pick(TRIPLES); return { q: `a = ${a},  b = ${b},  c = ?`, he: 'מה אורך היתר?', a: String(c), opts: [String(a + b)], why: `√(${a * a} + ${b * b}) = √${c * c} = ${c}` }; } },
      { id: 'leg', he: 'מציאת ניצב', f: r => { const [a, b, c] = r.pick(TRIPLES); return { q: `c = ${c},  a = ${a},  b = ?`, he: 'מה אורך הניצב החסר?', a: String(b), opts: [String(c - a)], why: `√(${c * c} − ${a * a}) = √${b * b} = ${b}` }; } },
      { id: 'right', he: 'האם ישר זווית?', f: r => { const [a, b, c] = r.pick(TRIPLES), ok = r.chance(0.5), cc = ok ? c : c + 1; return { q: `${a},  ${b},  ${cc}`, he: 'האם זה משולש ישר זווית?', choices: ['כן', 'לא'], a: ok ? 'כן' : 'לא', why: `${a * a} + ${b * b} = ${a * a + b * b}, ו-${cc}² = ${cc * cc}` }; } },
      { id: 'word', he: 'סולם', word: true, f: r => { const [a, b, c] = r.pick(TRIPLES.slice(0, 5)); return { q: `${a}² + x² = ${c}²`, he: `סולם באורך ${c} מ׳ נשען על קיר. רגל הסולם רחוקה ${a} מ׳ מהקיר. לאיזה גובה מגיע הסולם?`, a: String(b), why: `√(${c * c} − ${a * a}) = ${b}` }; } },
    ] },

  { id: 'stats', title: 'סטטיסטיקה', en: 'Statistics', em: '📊', theme: 'grass', grade: 'ח׳',
    learn: [
      { t: 'ממוצע', x: 'סכום כל הנתונים ÷ מספר הנתונים.', ex: ['4, 7, 10:  21 ÷ 3 = 7'] },
      { t: 'חציון', x: 'מסדרים מהקטן לגדול – האמצעי. אם יש שני אמצעיים – הממוצע שלהם.', ex: ['3, 5, 8, 9:  (5 + 8) ÷ 2 = 6.5'] },
      { t: 'שכיח וטווח', x: 'שכיח – הנתון שמופיע הכי הרבה. טווח – הגדול פחות הקטן.', ex: ['2, 4, 4, 9:  שכיח 4,  טווח 7'] },
    ],
    gens: [
      { id: 'mean', he: 'ממוצע', f: r => { const n = r.int(3, 6), m = r.int(4, 20), d = Array.from({ length: n - 1 }, () => r.int(1, 30)); const last = m * n - d.reduce((a, b) => a + b, 0); if (last < 0 || last > 60) return { q: '4, 7, 10', he: 'מה הממוצע?', a: '7', why: '21 ÷ 3 = 7' }; const all = r.shuffle([...d, last]); return { q: list(all), he: 'מה הממוצע?', a: String(m), why: `${all.reduce((a, b) => a + b, 0)} ÷ ${n} = ${m}` }; } },
      { id: 'median', he: 'חציון', f: r => { const n = r.pick([5, 7, 6]), d = Array.from({ length: n }, () => r.int(1, 20)), s = [...d].sort((a, b) => a - b), med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; return { q: list(d), he: 'מה החציון?', a: num(med), why: `ממוינים: ${list(s)}` }; } },
      { id: 'mode', he: 'שכיח', f: r => { const m = r.int(1, 15), d = r.shuffle([m, m, m, ...Array.from({ length: 4 }, (_, i) => m + i + 1)]); return { q: list(d), he: 'מה השכיח?', a: String(m), why: `${m} מופיע 3 פעמים.` }; } },
      { id: 'range', he: 'טווח', f: r => { const d = Array.from({ length: 6 }, () => r.int(-5, 40)); return { q: list(d), he: 'מה הטווח?', a: String(Math.max(...d) - Math.min(...d)), why: `${Math.max(...d)} − ${neg(Math.min(...d))}` }; } },
      { id: 'word', he: 'הציון החסר', word: true, f: r => { const m = r.int(75, 90), a = r.int(m - 15, m + 8), b = r.int(m - 10, m + 10), c = 3 * m - a - b; if (c > 100 || c < 40) return { q: '80, 90, ?', he: 'הממוצע של 3 מבחנים הוא 85. ציוני שני הראשונים: 80, 90. מה ציון השלישי?', a: '85', why: '3 × 85 − 170 = 85' }; return { q: `${a}, ${b}, ?`, he: `הממוצע של 3 מבחנים הוא ${m}. ציוני שני הראשונים: ${a} ו-${b}. מה ציון השלישי?`, a: String(c), why: `סכום = 3 × ${m} = ${3 * m}. ${3 * m} − ${a} − ${b} = ${c}` }; } },
    ] },

  { id: 'prob', title: 'הסתברות', en: 'Probability', em: '🎲', theme: 'desert', grade: 'ח׳',
    learn: [
      { t: 'הסתברות', x: 'מספר האפשרויות הרצויות ÷ מספר כל האפשרויות. תמיד בין 0 ל-1.', ex: ['קובייה, לקבל 5:  [1/6]', 'קובייה, לקבל זוגי:  [3/6] = [1/2]'] },
      { t: 'משלים', x: 'ההסתברות שמשהו לא יקרה = 1 פחות ההסתברות שיקרה.', ex: ['P(לא 6) = 1 − [1/6] = [5/6]'] },
      { t: 'שני מטבעות', x: 'יש 4 אפשרויות: עע, עפ, פע, פפ.', ex: ['P(שני עץ) = [1/4]'] },
    ],
    gens: [
      { id: 'die', he: 'קובייה', f: r => { const [txt, k] = r.pick([['מספר זוגי', 3], ['מספר גדול מ-4', 2], ['6', 1], ['מספר קטן מ-3', 2], ['מספר ראשוני', 3], ['מספר שמתחלק ב-3', 2]]); return { q: '🎲', he: `מטילים קובייה. מה ההסתברות לקבל ${txt}?`, a: frac(k, 6), why: `${k} אפשרויות מתוך 6: ${frac(k, 6)}` }; } },
      { id: 'bag', he: 'כדורים בשקית', f: r => { const a = r.int(1, 9), b = r.int(1, 9), c = r.int(0, 6); return { q: `🔴 ${a}   🔵 ${b}${c ? `   🟢 ${c}` : ''}`, he: 'מוציאים כדור אחד באקראי. מה ההסתברות שיהיה אדום?', a: frac(a, a + b + c), opts: [frac(a, b + c || 1), frac(b, a + b + c)], why: `${a} אדומים מתוך ${a + b + c}` }; } },
      { id: 'comp', he: 'משלים', f: r => { const d = r.pick([5, 8, 10, 4]), n = r.int(1, d - 1); return { q: `P(A) = [${n}/${d}]`, he: 'מה ההסתברות שהמאורע לא יקרה?', a: frac(d - n, d), why: `1 − [${n}/${d}] = ${frac(d - n, d)}` }; } },
      { id: 'two', he: 'שני מטבעות / קוביות', f: r => { const k = r.int(0, 2); if (k === 0) return { q: '🪙 🪙', he: 'מטילים שני מטבעות. מה ההסתברות לקבל עץ אחד ופלי אחד?', a: '1/2', opts: ['1/4', '1/3'], why: 'עפ, פע – 2 מתוך 4.' }; if (k === 1) return { q: '🪙 🪙 🪙', he: 'מטילים שלושה מטבעות. מה ההסתברות שכולם עץ?', a: '1/8', opts: ['1/3', '1/6'], why: '[1/2] × [1/2] × [1/2] = [1/8]' }; const s = r.int(2, 12), ways = 6 - Math.abs(7 - s); return { q: '🎲 🎲', he: `מטילים שתי קוביות. מה ההסתברות שהסכום יהיה ${s}?`, a: frac(ways, 36), why: `${ways} צירופים מתוך 36` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const n = r.int(20, 32), g = r.int(5, n - 5); return { q: `${g} / ${n}`, he: `בכיתה ${n} תלמידים, מהם ${g} בנות. מגרילים תלמיד אחד. מה ההסתברות שתצא בת?`, a: frac(g, n), why: `${g} מתוך ${n} = ${frac(g, n)}` }; } },
    ] },

  { id: 'system', title: 'מערכת משוואות', en: 'Simultaneous Equations', em: '🔗', theme: 'snow', grade: 'ח׳–ט׳',
    learn: [
      { t: 'שתי משוואות, שני נעלמים', x: 'מחפשים x ו-y שמקיימים את שתי המשוואות יחד.', ex: ['x + y = 10', 'x − y = 4'] },
      { t: 'שיטת החיבור', x: 'מחברים את המשוואות כדי ש-y ייעלם.', ex: ['2x = 14  →  x = 7,  y = 3'] },
      { t: 'שיטת ההצבה', x: 'מבודדים נעלם אחד ומציבים בשנייה.', ex: ['y = 2x,  x + y = 9  →  3x = 9  →  x = 3,  y = 6'] },
    ],
    gens: [
      { id: 'add', he: 'שיטת החיבור', f: r => { const x = r.int(-5, 12), y = r.int(-5, 10), ax = r.chance(0.5); return { q: `x + y = ${x + y}\nx − y = ${x - y}`, he: ax ? 'מה x?' : 'מה y?', a: String(ax ? x : y), opts: [String(ax ? y : x)], why: `מחברים: 2x = ${2 * x}  →  x = ${x}, ו-y = ${y}` }; } },
      { id: 'subst', he: 'שיטת ההצבה', f: r => { const k = r.int(2, 4), x = r.int(1, 9), y = k * x, ax = r.chance(0.5); return { q: `y = ${k}x\nx + y = ${x + y}`, he: ax ? 'מה x?' : 'מה y?', a: String(ax ? x : y), why: `${k + 1}x = ${x + y}  →  x = ${x},  y = ${y}` }; } },
      { id: 'coef', he: 'מקדמים', f: r => { const x = r.int(1, 8), y = r.int(1, 8), a = r.int(2, 4), b = r.int(1, 3); return { q: `${a}x + y = ${a * x + y}\n${b}x − y = ${b * x - y}`, he: 'מה x?', a: String(x), why: `מחברים: ${a + b}x = ${(a + b) * x}  →  x = ${x}` }; } },
      { id: 'word', he: 'בעיה מילולית', word: true, f: r => { const a = r.int(5, 20), b = r.int(3, 15), pa = r.pick([3, 4, 5]), pb = r.pick([8, 10, 12]); return { q: `x + y = ${a + b}\n${pa}x + ${pb}y = ${pa * a + pb * b}`, he: `לסרט נמכרו ${a + b} כרטיסים: כרטיסי ילד ב-${pa} ₪ וכרטיסי מבוגר ב-${pb} ₪. הקופה קיבלה ${pa * a + pb * b} ₪. כמה כרטיסי ילד נמכרו?`, a: String(a), why: `x = ${a},  y = ${b}:  ${pa}·${a} + ${pb}·${b} = ${pa * a + pb * b}` }; } },
    ] },
];
