# Brief: build one episode

You are building **one episode** of a film-style course on actuarial reserving (motor insurance,
amounts in AED thousands). Episode 4 is finished and is your pattern: copy its structure, its
standard and its checks. Work only in your own files (listed below). Another builder is working
on other episodes at the same time in other worktrees.

## Read first (in this order)
1. `SYLLABUS.md` — your episode's section (topics, maths, Python skill, showpiece, decisions,
   quiz focus, traps, terms), plus sections 2, 4 and 14.
2. `design/00-course-bible.md` — rules, the story, the Tiny Triangle, figures by episode, plants.
3. `design/visual-design-plan.md` — data colours (same in every episode), your colour world.
4. `ENGINE.md` — scene contract, ctx, widgets, quiz formats, sheet.
5. `LEARNINGS.md` — engine and SVG gotchas from the previous course. They are real; read them.
6. Episode 4, the pattern: `design/modules/04-chain-ladder.md` and every file in `src/content/ep04/`,
   `tests/unit/content/ep04/episode.test.js`, `tests/unit/content/episode_checks.js`.
7. Shared helpers you should reuse: `src/content/shared/triangle_draw.js`, `reserving_math.js`,
   `decision_choice.js`, `formula_steps.js`, `scene_draw.js`.

## Your deliverables (NN = your two-digit episode number)
1. `design/modules/NN-<slug>.md` — module design in the episode 4 format: purpose, outcomes,
   colour world, terms, **every page** (exact caption, what moves, figure keys, More info?),
   decisions with each wrong option's hint, quiz plan, cheat sheet. Run the term check on it.
2. `src/content/epNN/` — `epNN_world.js`, scene files (2–3 scenes each, ≤ 200 lines a file),
   `decisions.js` (≥ 3 decisions), `questions_new.js` (+ `_b` if needed), `questions_review.js`,
   `sheet.js`, `episode.js` exporting `epNNEpisode` `{ id: "epNN", number, title, world: "epNN",
   background, scenes, quiz, sheet }`. Title and background: see `src/content/course/episodes.js`.
3. `tests/unit/content/epNN/episode.test.js` — copy episode 4's, change the names.
4. If your episode needs figures that are not in the bible yet: `tools/bible/figures_epNN.py`
   with `extra() -> dict` (standard library only; use `rounding.py`'s `D`, `factor`, `money`,
   `shown`, `to_json`; data and methods from `tiny_data.py`, `development.py` etc.), and
   `tests/unit/tools/bible/test_figures_epNN.py` with reconcile tests. Then run
   `python3 tools/bible/make_figures.py`; your figures appear as `bibleFigures.epNN`.
   Never type a figure into a scene, caption, More info or question: import it.

## Content standard
- **Depth:** the deeper one. Derivations and edge cases; maths in plain school-level words, every
  step shown with the Tiny Triangle's numbers. A new symbol gets words first.
- **Pages:** typically 20–35 pages. Captions ≤ 32 words, speak to the learner, British English.
- **More info** on every page whose caption cannot carry the concept (a third to two thirds of
  pages): 15–260 words, the arithmetic step by step with the page's own numbers.
- **Decisions:** ≥ 3, each "diagnose, then reveal"; never a guess on facts not yet shown. Every
  wrong option has a hint that names the mistake (`decisionChoice`). Use other widgets
  (`slider`, `drag`, `marker`, `vector`) where your syllabus showpiece asks for them.
- **Quiz:** 15 generators: 10 new on this episode (`fromEpisode: NN`), 5 review on earlier
  episodes (`fromEpisode` < NN) written by you in `questions_review.js`, using only terms from
  those earlier episodes. Episode 1: 15 new. Fresh numbers every sitting (`rng`), answers
  computed with `reserving_math.js` (same rounding as the bible), tolerances half a unit of the
  last decimal asked. Mix formats: numeric, choice, multiSelect, order, table, spotError; choice
  options each carry `why`; at least two questions carry a `picture`.
- **Sheet:** exactly six lines and six terms.
- **Terms:** only terms from your episode or earlier (`tools/checks/spine.py`). Put deliberate
  forward references under a heading "Hands on to later episodes" in the design only.
- **Banned words** in captions and More info: module, lesson, slide, "next episode/scene/stop".
  The words NaN, undefined and Infinity are also rejected (they look like broken figures).
- **Names:** every top-level name in your files starts with `epNN` (the build rejects duplicates
  across the project). No `export {...}` re-exports, no default exports.
- **Layout:** artwork above y = 680; nothing over the picture; text never overlaps text; a later
  equation must clear an earlier one in the same place; keep labels inside the 1600-wide stage.
- **Beats draw only through ctx** so pages rebuild when the learner steps back.

## Checks you must run before you finish (all must pass)
```
python3 tools/bible/make_figures.py          # if you added a plug-in
npm test                                     # all JavaScript tests, including yours
sh tools/run_python_tests.sh                 # Python tests
python3 tools/checks/term_order.py           # no early terms in any episode file
python3 build/build.py                       # one offline file
node tools/probes/page_shots.cjs dist/index.html <your own uniquely named scratch dir, e.g. shots-epNN> epNN-s1 epNN-s2 "epNN-d1&auto=1" ...
```
To play your episode in the browser and screenshot it you must register it **in your worktree
only**: add `"epNN"` to `courseBuiltIds` in `src/content/course/episodes.js` and your episode to
`coursePlayableEpisodes` in `src/content/course/catalogue.js` (import it). Put those two edits
in a **separate final commit** titled `register epNN (integrator redoes this)`.

**Look at every page screenshot** (Read the PNGs). Passing tests say nothing about overlapping
labels, text off the stage, or an equation drawn over another. Fix and re-shoot until clean.
Also screenshot `#sheet=epNN` and the first quiz question (see episode 4's checks).

## Do not
- Edit shared files (`src/content/shared/*`, `src/interfaces/*`, `src/domain/*`, `build/*`,
  `tools/checks/*`, `tools/bible/` except your own plug-in, other episodes, `SYLLABUS.md`, the
  bible). If you need a helper, write it in your own folder with an `epNN` prefix. If something
  shared is wrong, say so in your report instead.
- Install packages. The bible and engine use the standard library only.

## Finish
Commit your work on your branch (content commits, then the separate register commit). Your
final report (under 300 words): files created, page count, decisions, figures added, every
check's result, anything you could not do, and anything shared you think is wrong.
