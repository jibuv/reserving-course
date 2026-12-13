# TODO - Actuarial Reserving with Python (motor, AED)

## Goal
Build the 14-episode film-style reserving course in `SYLLABUS.md` with this kit: one offline
HTML file (episodes, quizzes, cheat sheets, The Index, The Lab, The Forum, capstone, Results)
plus one Jupyter notebook per episode.

## Owner decisions
- 2026-12-13: owner asked to carry on to the full course without stopping at the pilot
  checkpoint; the pilot still comes first and sets the pattern for the other episodes.
- 2026-12-13: syllabus accepted as reviewed; Tiny Triangle changed so the 12→24 ratios vary
  (paid at 12: AY2022 125, AY2023 135; headline figures unchanged).
- 2026-12-13: planted puzzles kept as teaching points (AY2021 "closed" with case reserves
  open; ELR method reserving a finished year; Mack absolute vs relative uncertainty).
- 2026-12-13: motor; AED. Delegated to the agent and recorded in `SYLLABUS.md` section 15:
  IFRS 17 + UAE regulator + Solvency II briefly; case-bank sources; Mack + ODP bootstrap only.

## Python Environment Lock
- **Engine:** Python 3 standard library only; Node 22 (`npm test`); Chromium + Playwright
  for screenshots. Build: `python3 build/build.py` → `dist/index.html`.
- **Notebooks (learner side):** Python 3.11+, Jupyter, pandas, numpy, matplotlib,
  chainladder; scipy optional. **Needs owner approval** (new dependencies, AGENTS.md).
- **Checks:** `npm test`, `sh tools/run_python_tests.sh`, `tools/checks/term_order.py`,
  `tools/probes/page_shots.cjs`.

## Project Layout
Kit layout as shipped (`ENGINE.md`): `src/content/epNN/` per episode, `tools/bible/` for
figures, `design/` for the bible and module designs, `tests/` mirroring `src/` and `tools/`.
Added: `notebooks/` (epNN.ipynb, `requirements.txt`, `data/`), `reference/figure-check/`.

## Tasks
### 1. Foundations
- [x] Port `reference/figure-check/tiny_triangle.py` into `tools/bible/` (`example.py` +
      `make_figures.py`), emitting `design/bible-figures.json`; reconcile tests (CL reserve =
      sum of cash flows; BF = % unpaid × ELR × premium; Cape Cod ELR = paid ÷ used-up premium;
      shown products use shown rounded inputs).
- [x] Concept spine `tools/checks/spine.py` from `SYLLABUS.md` section 14; run `term_order.py`
      on `SYLLABUS.md` itself to catch early terms.
- [x] Course bible `design/00-course-bible.md`: story and map (14 stations), the Tiny Triangle,
      figures by episode, plants (section 4 puzzles), rounding rule.
- [x] Visual design plan: 14 colour worlds, motion rules, layout zones.
### 2. Pilot and early look
- [x] Episode 4 (The Ladder) as the pilot: module design → scenes → More info → questions →
      sheet → register → checks → page screenshots.
- [x] Home screen journey map with the 14 stations.
- [x] **Checkpoint:** show the owner the pilot and the map; adjust the look before going on.
### 3. Episodes (each: design, scenes, More info, questions, sheet, register, checks, screenshots)
- [x] Ep 1 The Accident   - [x] Ep 2 The Claims Desk   - [x] Ep 3 The Grid
- [x] Ep 5 The Horizon    - [x] Ep 6 The Compass        - [x] Ep 7 The Cape
- [x] Ep 8 The Two Ledgers - [x] Ep 9 The Price Tag     - [x] Ep 10 The Fog
- [x] Ep 11 The Thousand Futures - [x] Ep 12 The Balance Sheet - [x] Ep 13 The Check-up
- [x] Ep 14 The Repair Shop
### 4. Notebooks (after owner approves the dependencies)
- [x] `notebooks/requirements.txt` pinned and dated; install guide checked against official docs.
- [x] One notebook per episode (Tiny Triangle → real `ppauto` triangle → exercise with asserts);
      every notebook runs top to bottom; figures match `bible-figures.json`.
### 5. Beyond the episodes
- [x] The Index (glossary from every sheet; regulatory entries dated).
- [x] The Lab: 4 build-from-scratch exercises; 4 hands-on guides.
- [x] The Forum: 15–20 real cases (UAE IFRS 17 claims development tables, CAS data, papers),
      every quote logged with URL and date; model answers.
- [x] Capstone: full reserve review on a CAS motor company, with held-back outcome.
- [x] IFRS 17 and UAE regulatory facts in episode 12 checked against the official texts, dated.
### 6. Release
- [x] Page-by-page review (overlaps, More info coverage, term order, figure agreement).
- [x] Full check: tests, term check, build, browser sweep; `CHANGELOG.md`.

## Discovered Tasks
- [x] 2026-12-13: rounding rule moved six syllabus figures in the last digit; syllabus synced
      (appendix change log). Notebooks must print full-precision and on-screen values side by
      side where they differ (task 4), and episode 4 explains why.
- [x] 2026-12-13: syllabus had three early terms (ep 3 x2, ep 12); fixed. "claims development
      table" moved to episode 12 (IFRS 17 disclosure).

- [x] 2026-12-13: helpers stopped by the account usage limit; finished by Sonnet helpers from
      their saved worktrees after the reset (owner: Sonnet/Haiku for delegation, one push at the end).

## Blocked Tasks

## Notes & Risks
- Notebooks need packages outside the standard library: owner approval required before task 4.
- Mack on the Tiny Triangle gives CV 98% for AY2022 (extrapolated last σ²): taught as the
  absolute-vs-relative point, not hidden.
- Bootstrap figures come from a real triangle only (Tiny Triangle has 3 degrees of freedom).
- UAE regulatory detail changes; every rule carries an "as of" date and a source link.
- This cloud container is temporary: the project must be downloaded or pushed to a repository
  to keep it.
