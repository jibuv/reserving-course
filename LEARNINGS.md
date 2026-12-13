# Learnings

Append-only (AGENTS.md). The first entry carries over what the previous course learned with
this engine and method; add a dated entry at the end of every session.

## Carried over from the previous course (14 episodes, practice, cases, capstone, glossary)

### Teaching and content
- Introduce every named thing before using it; the running example needs its own introduction
  page (what it is, why it is small, how it relates to the real thing).
- Short captions (≤ 32 words) leave concepts thin; a page-by-page review that adds More info
  notes where needed is worth a full pass before release.
- Two true figures can still contradict each other on screen (e.g. the same setting measured
  two different ways). Each scene must say exactly what its number measures.
- Show products and sums computed from the rounded numbers on screen, never from unrounded
  values (0.734 × 0.959 × 0.976 = 0.687 on screen, though the unrounded product rounds to 0.688).
- A picture must match its caption: a slider left at another value contradicts the text.
- Decisions work best as "diagnose, then reveal the measured cause"; a decision on facts not yet
  shown is a guessing game.
- One prompt or example can hide damage; average measures can hide one broken answer.
- Real sources only: when a site refused automated reading, the right move was another real
  source, never an invented post. Log every quote with its URL and date read.
- Verify anything a learner will paste into a terminal against the official page (e.g.
  `curl … | sh` install lines), even when a helper says it checked.
- Real names in scenes broke the "names only in dated data" rule; formats and terms are fine.

### Engine and SVG
- Font size must be set through `style`; the CSS overrides presentation attributes.
- A CSS transform animation replaces the `transform` attribute: fade instead, or set the final transform.
- SVG drops leading spaces and collapses runs of spaces: use ` `, or separators (";" or "·").
- Every colour world needs `--colour-deep-water` (else a black stage) and amber/teal (else dark quiz labels).
- Top-level names must be unique across the whole project and within an episode's own files;
  prefix with episode and scene. One-letter constants always collide.
- In JavaScript `-1 % 2` is -1: test oddness with `Math.abs`.
- `sceneN(4.85, 1)` shows 4.8 (binary floating point); show the value with enough decimals.
- Slider stops are placed by value: uneven values (80, 120, 800) collide; step through indexes.
  The bubble fits short text only if the widget sizes it (it now does).
- The cheat sheet overflows past about six terms.
- A stub random generator that always returns the same value hangs generators that loop until
  they get a suitable number; tests use the real seeded `rngCreate`.
- On Node 22 `node --test tests/` fails; `node --test` with no argument works.
- Typing in an HTML text box must not change the hash (the router redraws): use `history.replaceState`.

### Reviewing
- Review in a real browser by looking at every page; tests do not catch overlaps or empty frames.
- Browser checks must wait for the reading time (about 14 s per page in autoplay) or use step
  mode; opening a new page per scene avoids the previous scene running on.
- Start a quiz in a test by focusing `[role=button][aria-label="Begin"]` and pressing Enter.
- A reported engine bug is often the test: reproduce it in the browser before changing shared code.

### Working with several agents
- Contracts first (stubs with documented shapes), own files only, private builds, prefixed
  names, per-episode figure plug-ins, and the integrator runs every check on the merged tree.

### Tags
#carried-over #method #engine #review

## 2026-12-13 — Reserving course: spec review and decisions

### What Worked
- Running the owner's figure script first: every syllabus figure reproduced, so the review
  could focus on the data's teaching value rather than arithmetic.
- Changing only first-column cells (used solely as 12→24 denominators) while keeping their sum:
  the ratios vary but no headline figure moves.

### What Didn't
- The original Tiny Triangle had identical 12→24 link ratios: Mack σ² was zero and the
  extrapolated last σ² collapsed to zero. Check a running example for degenerate statistics
  before writing episodes on it.
- Per-episode "Terms" lists in the syllabus had drifted from the concept spine; reconcile both
  whenever either changes.

### User Preferences Surfaced
- Owner wants a tutor's attitude: explain the maths at school level without skipping steps.
- Motor line, AED currency; delegated the regime, sources and uncertainty depth to the agent.

### Decisions & Rationale
- IFRS 17 in depth + UAE regulator + Solvency II briefly: matches a UAE motor audience.
- Mack + ODP bootstrap only; further methods as reading, to keep 14 episodes.
- Bootstrap figures from a real `ppauto` triangle; Tiny Triangle for mechanics only.

### Tags
#review #running-example #user-preference #decisions

## 2026-12-13 — Task 1.1 figures and 1.2 spine

### What Worked
- Exact Decimal arithmetic with half-up rounding at every shown step: reconcile tests can assert
  equality, not "almost equal".
- Cross-checking against `chainladder` 0.10.1 in a scratchpad venv confirmed every method.

### What Didn't
- First cash-flow version put payments in the wrong calendar year (AY + age/12 instead of
  AY + age/12 - 1): the very trap episode 12 teaches. A test on A vs E caught it at once.
- Rounding sigma^2 before the Mack formula moved the total by 0.01 against the package; Mack now
  uses full precision (documented exception).

### Decisions & Rationale
- Screen figures follow the rounding rule even where full precision differs in the last digit;
  the notebooks show both and episode 4 explains it.
- Common English terms (index, duration, paid ...) stay in the spine but are not scanned.

### Tags
#figures #rounding #spine #crosscheck

## 2026-12-13 — Full course build with parallel helpers

### What Worked
- The episode 4 pilot plus a written brief (`design/EPISODE-BRIEF.md`) let helpers build
  episodes to one standard; the integrator merged with cherry-pick and regenerated the
  generated figure files instead of resolving their conflicts.
- Worktree isolation kept half-finished episodes from breaking other builds; after the usage
  limit stopped every helper, new helpers resumed from the saved worktrees.
- An automated browser sweep of all 441+ pages caught nothing after per-episode fixes; spot
  screenshots still found wording and label problems tests cannot see.

### What Didn't
- Running nine helpers at once hit the account's 5-hour usage limit; waves of four or five are safer.
- Worktrees inside the project folder got committed as gitlinks once; `.claude/` is now ignored.
- Helpers shared the scratch screenshot folder at first; each now uses its own.

### User Preferences Surfaced
- Delegate to Sonnet (Haiku for light work); commit to GitHub once, when everything is done.

### Decisions & Rationale
- Mack uses Mack's own rule for the last sigma^2 (chainladder `sigma_interpolation="mack"`),
  matching the package to the digit; the package default (log-linear) is noted.
- Cash flows from the ladder and reserves from latest x CDF round differently; each scene
  shows one route and says which.

### Tags
#integration #helpers #usage-limit #review
