# Course notebooks

One Jupyter notebook per episode, each in three parts: (1) recompute the episode's Tiny
Triangle figures and check them against the screen, (2) the same on a real motor triangle from
the CAS Loss Reserving Database, checked against the `chainladder` package, (3) short exercises
whose check cells tell you when your answer is right.

## Set up (once)
1. Install Python 3.11 or later from python.org.
2. In a terminal, in this folder:
   ```
   python -m venv .venv
   .venv\Scripts\activate        (Windows)      source .venv/bin/activate   (Mac, Linux)
   pip install -r requirements.txt
   jupyter lab
   ```
3. Open `ep04_chain_ladder.ipynb` (or any episode) and run the cells from top to bottom.

## Files
- `epNN_*.ipynb` — your notebooks; exercises start as `None`.
- `solutions/` — the same notebooks with the exercises solved. Try first.
- `course_tools.py` — loading the Tiny Triangle and the CAS data, and the `check` function.
- `data/` — the Tiny Triangle figures and the CAS files (see `data/README.md` for the source).

## For course maintainers
The notebooks are generated: edit `tools/notebooks/nb_epNN.py`, then run
`python3 tools/notebooks/make_notebooks.py`. Verify with
`python tools/notebooks/run_notebooks.py` in an environment with `requirements.txt` plus
`nbclient` and `ipykernel`: every solutions notebook must pass every check and every learner
notebook must run without an error.
