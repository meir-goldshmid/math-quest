// Non-platformer stages: learn cards, quick drill, word problems, test.
import { h, shuffle } from './ui.js';
import { say, sfx, stop } from './audio.js';
import { runChallenge, ruleCard } from './challenges.js';

const topbar = (root, title, onExit) => {
  const count = h('div.count');
  root.append(h('div.topbar', {}, h('button.btn.round', { title: 'יציאה', onclick: () => { stop(); onExit(); } }, '✕'), h('div.title', {}, title), count));
  return count;
};

// ---------- learn: explanation cards, then 3 "try it" questions
export function learnScreen(root, unit, makeItem, { onDone, onExit }) {
  const cards = unit.learn;
  let i = 0;
  const count = topbar(root, unit.em + ' ' + unit.title, onExit);
  const body = h('div.learn'); root.append(body);
  const show = () => {
    const c = cards[i];
    count.textContent = `${i + 1}/${cards.length + 1}`;
    body.innerHTML = '';
    body.append(
      h('div.progress', {}, h('i', { style: { width: (i / (cards.length + 1) * 100) + '%' } })),
      h('div.card.lcard', {}, ruleCard(c),
        h('button.btn.round.sm.soft', { title: 'הקראה', onclick: () => say(`${c.t}. ${c.x || ''}`, 'he') }, '🔊')),
      h('div.nav-row', {},
        h('button.btn', { disabled: i === 0 ? true : null, onclick: () => { i--; show(); } }, '→ הקודם'),
        h('button.btn.primary', { onclick: () => { stop(); if (i < cards.length - 1) { i++; show(); } else tryIt(); } }, i < cards.length - 1 ? 'הבא ←' : 'ננסה! ←')));
  };
  const tryIt = async () => {
    count.textContent = `${cards.length + 1}/${cards.length + 1}`;
    body.innerHTML = '';
    body.append(h('div.progress', {}, h('i', { style: { width: '100%' } })), h('p.note', {}, '✍️ שלוש שאלות קצרות לבדוק שהבנו:'));
    const host = h('div'); body.append(host);
    const simple = unit.gens.filter(g => !g.word), gens = shuffle(simple.length ? simple : unit.gens);   // one world has word problems only
    let right = 0;
    for (let k = 0; k < 3; k++) {
      const it = makeItem(gens[k % gens.length]);
      const r = await runChallenge(host, { kind: k === 2 ? 'type' : 'choice', item: it, help: unit });
      if (!document.body.contains(host)) return;
      if (r.ok) right++;
    }
    onDone(right >= 2 ? 3 : right ? 2 : 1, 10);
  };
  show();
}

// ---------- a sequence of questions with a progress bar (drill, word problems, test)
export async function quiz(root, items, { title, kind = 'type', intro, timed = false, help = true, onExit }) {
  const count = topbar(root, title, onExit);
  const body = h('div.learn'); root.append(body);
  if (intro) {
    await new Promise(res => body.append(h('div.card.story-intro', {}, intro, h('button.btn.primary.big', { onclick: res }, 'מתחילים! ←'))));
    body.innerHTML = '';
  }
  const bar = h('i'), clock = h('span.clock'), host = h('div');
  body.append(h('div.progress', {}, bar), timed ? clock : '', host);
  const t0 = Date.now(), missed = []; let right = 0, tick;
  if (timed) tick = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); clock.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
  for (let k = 0; k < items.length; k++) {
    count.textContent = `${k + 1}/${items.length}`; bar.style.width = (k / items.length * 100) + '%';
    const r = await runChallenge(host, { kind: items[k].kind || kind, item: items[k], help: help ? items[k].u : null });
    if (!document.body.contains(host)) { clearInterval(tick); return null; }
    if (r.ok) right++; else missed.push(items[k]);
  }
  clearInterval(tick);
  return { right, missed, total: items.length, sec: Math.round((Date.now() - t0) / 1000) };
}

export const gradeWord = sc => sc >= 95 ? 'מצוין' : sc >= 85 ? 'טוב מאוד' : sc >= 75 ? 'טוב' : sc >= 65 ? 'כמעט טוב' : sc >= 55 ? 'מספיק' : 'עוד לא – כדאי לחזור על ההסבר';
