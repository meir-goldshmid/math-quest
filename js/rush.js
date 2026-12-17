// Rush rounds for the middle / teen tracks: timed questions, a combo meter (x1 → x4 on streaks),
// points = 100 × combo + time bonus, and a medal at the end. With { boss } it is a Boss Rush:
// every right answer hits the boss, every miss or timeout costs a heart (3 hearts).
// runRush(host, challenges, { timer, title, boss }) → Promise<{ score, right, total, bestCombo, medal, won }>
// Same contract as English Quest's rush.js; the question card is Math Quest's own (fractions, keypad).
import { h, wait } from './ui.js';
import { sfx, stop } from './audio.js';
import { runChallenge, answerEl, choiceEl } from './challenges.js';
import { grade } from './store.js';

export const MEDALS = { diamond: ['💎', 'יהלום'], gold: ['🥇', 'זהב'], silver: ['🥈', 'כסף'], bronze: ['🥉', 'ארד'] };
export function medalFor(right, total, bestCombo) {
  const acc = total ? right / total : 0;
  return acc >= 0.95 ? 'diamond' : acc >= 0.85 ? 'gold' : acc >= 0.7 ? 'silver' : 'bronze';
}
// stage stars from accuracy (same cutoffs as English Quest)
export const starsFor = (right, total) => { const a = total ? right / total : 0; return a >= 0.85 ? 3 : a >= 0.7 ? 2 : a >= 0.5 ? 1 : 0; };
export const xpFor = score => Math.round(score / 20);
export const comboFor = streak => Math.min(4, 1 + Math.floor(streak / 2));

// timer: seconds for a typed question (choice questions get `choice` seconds)
export function runRush(host, challenges, { timer = 40, choice = 20, title = 'Rush', boss = null, onExit } = {}) {
  return new Promise(resolve => {
    let i = 0, score = 0, right = 0, streak = 0, bestCombo = 1, hearts = 3, hp = boss ? boss.hp : 0, alive = true;
    const queue = [...challenges];
    const elScore = h('b.r-score', {}, '0'), elCombo = h('span.r-combo', {}, 'x1'), elCount = h('span.r-q');
    const elTime = h('i'), elHearts = h('span.r-hearts'), elBoss = h('div.r-boss' + (boss ? '' : '.hidden'), {}, h('span.r-boss-em', {}, boss?.em || ''), h('div.r-hp', {}, h('i')));
    const stage = h('div.r-stage');
    const quit = h('button.btn.round.sm', { title: 'יציאה', onclick: () => { alive = false; stop(); onExit?.(); } }, '✕');
    const root = h('div.rush');
    host.append(root); root.append(
      h('div.r-top', {}, quit, h('div.r-title', {}, title), elCount, boss ? elHearts : null, h('div.r-pts', {}, elScore, h('small', {}, 'נק׳')), elCombo),
      elBoss, h('div.r-timer', {}, elTime), stage);
    const paint = () => {
      elScore.textContent = score.toLocaleString('en-US');
      const c = comboFor(streak); if (elCombo.textContent !== 'x' + c) { elCombo.classList.remove('bump'); void elCombo.offsetWidth; elCombo.classList.add('bump'); } elCombo.textContent = 'x' + c;
      elCount.textContent = boss ? '' : `${Math.min(i + 1, queue.length)}/${queue.length}`;
      elHearts.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(3 - hearts);
      if (boss) elBoss.querySelector('.r-hp i').style.width = (hp / boss.hp * 100) + '%';
    };
    const pop = (txt, cls) => { const e = h('div.r-pop.' + cls, {}, txt); stage.append(e); setTimeout(() => e.remove(), 1100); };

    const gone = () => { if (!document.body.contains(root)) alive = false; return !alive; };   // left the screen (back button / new route)
    const next = async () => {
      if (gone()) return;
      const over = boss ? (hp <= 0 || hearts <= 0 || !queue[i]) : i >= queue.length;
      if (over) return done();
      paint();
      const ch = queue[i]; let answered = null, t0 = performance.now(), raf;
      const T = (ch.item.p.choices || ch.kind === 'choice' ? choice : timer) * 1000;
      const box = h('div.r-card'); stage.innerHTML = ''; stage.append(box);
      const timeout = new Promise(res => {
        const tick = () => {
          if (gone() || answered !== null) return;
          const left = Math.max(0, 1 - (performance.now() - t0) / T);
          elTime.style.width = left * 100 + '%'; elTime.parentNode.classList.toggle('low', left < 0.25);
          if (left <= 0) return res('timeout');
          raf = requestAnimationFrame(tick);
        };
        tick();
      });
      let full;   // resolves after the praise / after "המשך" on a miss
      const answer = new Promise(res => { full = runChallenge(box, { ...ch, onAnswer: ok => { answered = ok; res(ok); } }); });
      const first = await Promise.race([answer, timeout]);
      cancelAnimationFrame(raf);
      if (gone()) return;
      if (first === 'timeout') {
        answered = false; grade(ch.item.key, false); sfx('bad');
        box.innerHTML = ''; box.append(h('div.r-timeout', {}, '⏰ נגמר הזמן!', h('div.fb-title', {}, 'התשובה:'), ch.item.p.choices ? choiceEl(ch.item.p.a) : answerEl(ch.item.p.a)));
        miss(ch);
        await wait(2000);
      } else if (first) {
        const left = Math.max(0, 1 - (performance.now() - t0) / T), c = comboFor(streak);
        const pts = 100 * c + Math.round(left * 50);
        score += pts; right++; streak++; bestCombo = Math.max(bestCombo, comboFor(streak));
        if (boss) { hp--; sfx('hit'); elBoss.classList.add('hit'); setTimeout(() => elBoss.classList.remove('hit'), 400); }
        pop(`+${pts}`, 'good');
      } else miss(ch);
      paint();
      if (first !== 'timeout') await full;
      i++; next();
    };
    const miss = ch => {
      streak = 0; pop('x1', 'bad');
      if (boss) { hearts--; queue.push(ch); }                  // a missed boss question comes back
    };
    const done = () => {
      const total = boss ? right + (3 - hearts) : queue.length;
      const medal = medalFor(right, total, bestCombo);
      resolve({ score, right, total, bestCombo, medal, won: boss ? hp <= 0 : true, hearts });
    };
    next();
  });
}
