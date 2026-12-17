// Runs every generator many times and reports problems that are broken:
// missing fields, NaN, an answer that fails its own check, choices without the answer, too few options, duplicate ids.
// node tools/check_gens.mjs
import { TRACKS } from '../js/curriculum.js';
import { maker, check, options, parseNum } from '../js/mathlib.js';

let bad = 0, total = 0;
const seenUnit = new Set();
for (const t of Object.values(TRACKS)) {
  for (const u of t.units) {
    if (seenUnit.has(u.id)) { console.log('duplicate unit id', u.id); bad++; }
    seenUnit.add(u.id);
    if (!u.gens.some(g => g.word)) { console.log(u.id, 'has no word problem'); bad++; }
    const ids = new Set();
    for (const g of u.gens) {
      if (ids.has(g.id)) { console.log(u.id, 'duplicate gen', g.id); bad++; }
      ids.add(g.id);
      for (let i = 0; i < 400; i++) {
        const r = maker(i * 7919 + 13), p = g.f(r); total++;
        const where = `${t.id}/${u.id}/${g.id}#${i}`;
        const fail = m => { bad++; if (bad < 80) console.log(where, m, JSON.stringify(p)); };
        if (!p || (!p.q && !p.fig && !p.he) || typeof p.q !== 'string' || !p.he || p.a == null || p.a === '') { fail('missing field'); continue; }
        const txt = JSON.stringify(p);
        if (/--|− −|\+ −|\+ -|\+ 0(?![.\d])|^0x/.test((p.q || '') + '\n' + (p.choices || []).join('\n')) && t.id === 'ninth' && !/\^\{/.test(p.q)) fail('untidy formula');
        if (/NaN|undefined|Infinity|\[object/.test(txt)) fail('NaN/undefined in problem');
        if (!check(p.a, p)) fail('answer fails its own check');
        if (p.choices && !p.choices.includes(p.a)) fail('choices do not contain the answer');
        if (p.choices && new Set(p.choices).size !== p.choices.length) fail('duplicate choices');
        const o = options(p, maker(i + 1));
        if (!o.includes(String(p.a))) fail('options lost the answer');
        if (!p.choices && o.length < 3) fail('too few options ' + o.join('|'));
        if (o.filter(x => x !== String(p.a)).some(x => check(x, p))) fail('a wrong option is accepted as right: ' + o.join('|'));
        if (!p.choices && isNaN(parseNum(String(p.a).split(',')[0])) && !/^\d+:\d+$/.test(p.a)) fail('non-numeric typed answer');
        if (t.id === 'ninth' && p.choices && p.choices.length < 2) fail('too few choices');
      }
    }
  }
}
console.log(`${total} problems, ${bad} issues`);
process.exit(bad ? 1 : 0);
