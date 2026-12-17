# Math Quest 🧮⭐

The math sibling of [English Quest](https://github.com/meir-goldshmid/english-quest). It is an adventure game in Hebrew that teaches math to kids and teens aged about 8 to 16, with a full ninth-grade track. It is plain HTML/JS with no build step, runs in any modern browser, and installs to the home screen as an app.

It reuses English Quest's engine: the platformer (`game.js`, `levels.js`), the UI helpers, sounds, the neon theme and the Rush challenge mode. Only the questions are new. Every exercise is **generated**, so no two rounds are the same and answers can't be memorised.

**Play:** https://meir-goldshmid.github.io/math-quest/
**Printable worksheets:** https://meir-goldshmid.github.io/math-quest/print.html

## Tracks
| Track | Ages / grades | Worlds | Main loop |
|---|---|---|---|
| 🧒 יסודי | 8–10 · grades 3–5 | 15: add/subtract, times tables, division with remainder, big numbers, long multiplication, order of operations, fractions, adding fractions, decimals, perimeter & area, measures & time, factors & primes, word problems | platformer |
| 🧑‍🎓 חטיבה | 11–13 · grades 6–8 | 15: fraction ×/÷, percent, ratio, negative numbers, powers & roots, expressions, equations, inequalities, linear functions, angles, areas, Pythagoras, statistics, probability, simultaneous equations | Rush (neon theme) |
| ✨ כיתה ט׳ | 14–15 · grade 9 | 31 topics in 4 chapters. **Functions:** what a function is, reading graphs, linear functions, finding a line's equation, y = ax², shifted parabolas, quadratic functions, line–parabola intersections and quadratic inequalities, functions from real life. **Algebra:** powers, scientific notation, roots, expanding, short multiplication formulas, factoring, algebraic fractions, equations with fractions, quadratic equations, systems, inequalities, word problems. **Geometry:** angles, congruence, similarity, quadrilaterals, midsegments and medians, Pythagoras, circle, solids. **Data:** two-stage probability, statistics | practice by topic (notebook theme) |
| 🎓 תיכון ובגרות | 15–16 · grades 10–11 | 15: factoring, quadratics, parabolas, exponents, arithmetic & geometric sequences, trigonometry, coordinate geometry, circles, derivatives, tangents & extrema, integrals, probability trees, growth & decay, statistics | Rush (neon theme) |

The order follows the Israeli Ministry of Education math curriculum, and each world shows the grade it is usually taught in. The teen track goes up to roughly the 3–4 unit bagrut.

## Stages in each world
- **Kids:** 📘 learn (explanation, worked examples and 3 check questions) → 🏃 run with multiple-choice **?** blocks → ⚡ timed drill (typed answers) → 🔢 run with **digit gates**, where you jump to collect the answer's digits in order → 📜 word problems → 👑 boss arena.
- **11+:** 📘 learn → ⚡ Rush (multiple choice) → ✏️ practice → 🔥 Rush (typed) → 📜 word problems → 📝 test (score 0–100, including questions from earlier worlds) → 💀 Boss Rush. The platformer is an optional **🕹️ arcade** bonus.
- **Ninth grade:** every topic is open from the start, so it can follow the lessons at school: 📘 learn → ✏️ calm practice (no clock) → 🕵️ word problems → ⚡ Rush → 💀 Boss Rush → 📝 test. Also practice of one exercise type (`#/skill/<topic>/<type>`), a 12-question exam per chapter (`#/exam/<chapter>`), a function lab with sliders and a match-the-graph challenge (`#/lab`), and a rules sheet (`#/rules`). Practice has a 📖 reminder button; tests list every missed question with its full solution.
- **Looks** (`#/style`, all 11+ tracks): lilac, mint, coral, night or neon, plus an emoji avatar.
- Rush uses the same constants as English Quest. Combo goes x1 to x4, points = 100 × combo + up to 50 time bonus, xp = score / 20. Medals go by accuracy: 💎 at least 95%, 🥇 at least 85%, 🥈 at least 70%, 🥉 below that. Stars go by accuracy too: 85% / 70% / 50%. A timeout counts as a miss and shows the answer.
- Answers are typed on an on-screen keypad (digits, `−`, `.`, `/` for fractions, `,` for several answers, `:` for ratios). Any equal value is accepted, so `0.5` is as good as `1/2`, unless the question asks to simplify. Rounded answers have a tolerance.
- **🏃‍♂️ 3D run** (bonus, all tracks): a 3-lane runner where you run through the arch with the right answer. The engine `js/runner3d.js` is copied unchanged from English Quest and loads Three.js from a CDN only when the mode opens, so it needs internet. It gives points and xp but no stage stars. There is also an **endless run** from the home screen (`#/endless`), with questions from every opened world, getting faster until the hearts run out. Each player's best is saved, and the family leaderboard shows the run records.
- **Daily review:** spaced repetition per *skill* (`unitId:genId`). Skills you missed come back with fresh numbers.
- **Family leaderboard** (`#/leaders`): weekly xp for every player on the device, plus ranks from 🥉 to 💎.
- **Worksheets** (`print.html`): for each world, a reminder of the rules, 16 exercises, 4 word problems and an answer key on A4. 🔀 makes a new set.
- **Parent area** (answer a multiplication question to enter): progress, the hardest skills, minutes per day, settings, unlock all, backup and restore.

## Run locally
```
python -m http.server 8791
```
Open http://localhost:8791. To check every generator (runs each 400 times and checks that answers, options and choices are consistent):
```
node tools/check_gens.mjs
```
`package.json` only marks the JS files as ES modules for Node.

## Files
| File | What |
|---|---|
| `js/units_kids.js`, `js/units_middle.js`, `js/units_teen.js` | The curriculum. Each world has learn cards and problem generators; a generator marked `word: true` is a word problem. |
| `js/units_ninth_functions.js`, `js/units_ninth_algebra.js`, `js/units_ninth_geometry.js` | The ninth-grade topics (geometry also holds probability and statistics). A problem can carry a `fig`. |
| `js/figures.js` | Draws a problem's `fig`: function graphs, value tables, geometry |
| `js/ninth.js`, `js/lab.js` | Ninth-grade home, rules sheet, look picker; the function lab |
| `css/studio.css` | The notebook look and the ninth-grade screens |
| `js/mathlib.js` | Random helpers, fractions, answer checking, and wrong-answer options for multiple choice |
| `js/challenges.js` | The question card: math typesetting (`[3/4]`, `x^2`, `{bar:3/8}`, `{rect:7x4}`), multiple choice, keypad |
| `js/rush.js` | Rush and Boss Rush rounds (same contract as English Quest's) |
| `js/screens.js` | Learn cards, drill, word problems, test |
| `js/main.js` | Map, stages, platformer glue, review, leaderboard, shop, parent area |
| `js/store.js` | Players, progress and spaced repetition in localStorage (`math-quest-*` keys, separate from English Quest) |
| `js/game.js`, `js/levels.js`, `js/audio.js`, `js/ui.js`, `js/runner3d.js`, `css/style.css` | Copied from English Quest (runner3d.js unchanged, v2 from commit a51baf6). Changes: the letter gate became a digit gate and the gate label reads "123". |

## Privacy
There are no names in the code. The player's name is typed in on first launch, or set with `#name=<name>&track=kids|middle|ninth|teen`, and stays in that browser.

## Verified / not verified
- Verified: the home screen (continue card, tiles, map) in both themes, and 177,600 generated problems pass `check_gens.mjs`. In desktop Chrome: the kids map, the learn stage, multiple-choice and typed cards, fractions rendering, the platformer with question blocks and digit gates, the teen neon map, Rush (combo, score, medal screen), Boss Rush, the timeout path, the leaderboard, the parent gate, review, arcade, and worksheets fitting A4 in all 45 worlds, and a 3D run from start to game-over with results and spaced-repetition grading. No console errors.
- Verified for ninth grade in headless desktop Chrome (and some screens at phone width): home, topic page, learn, practice, a chapter exam to the end, Rush and Boss Rush opening, the lab, rules, all five looks, and worksheets in all 76 topics without errors.
- Not verified: steering the 3D runner through a right answer myself (English Quest tested that path), swipe controls on a phone, the kids boss arena and the kids story stage in the browser (same code paths as the tested stages), a real phone or tablet (touch keypad and layout), Safari on iOS, Hebrew voice quality of the browser's speech, and a full play-through of every world by a child.
