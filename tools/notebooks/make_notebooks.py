"""make_notebooks.py: write the course notebooks from their definitions.

Each episode's notebook is defined in tools/notebooks/nb_epNN.py as
    TITLE = "..."; FILENAME = "ep04_chain_ladder"; CELLS = [...]
where a cell is ("md", text), ("code", source) or ("exercise", learner_source, solution_source).
Two notebooks are written per episode:
    notebooks/<FILENAME>.ipynb                 the learner's copy (exercises left as None)
    notebooks/solutions/<FILENAME>_solutions.ipynb   the same with the solutions filled in
It also writes notebooks/data/tiny_triangle.json from design/bible-figures.json, so notebooks
check themselves against the figures the course shows. Standard library only.
Run: python3 tools/notebooks/make_notebooks.py
"""
import importlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(ROOT, "notebooks")
sys.path.insert(0, HERE)


_IDS = {"n": 0}


def cell(kind, source):
    _IDS["n"] += 1
    cid = "c%04d" % _IDS["n"]
    lines = source.strip("\n").split("\n")
    src = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    if kind == "md":
        return {"cell_type": "markdown", "id": cid, "metadata": {}, "source": src}
    return {"cell_type": "code", "execution_count": None, "id": cid, "metadata": {}, "outputs": [], "source": src}


def notebook(cells):
    return {"cells": cells, "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
                                          "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}


def build(module):
    learner, solution = [], []
    for c in module.CELLS:
        if c[0] == "exercise":
            learner.append(cell("code", c[1]))
            solution.append(cell("code", c[2]))
        else:
            learner.append(cell(c[0], c[1]))
            solution.append(cell(c[0], c[1]))
    sol_head = cell("code", "import sys, os\nsys.path.insert(0, os.path.abspath('..'))  # course_tools.py and data/ live one folder up")
    return notebook(learner), notebook([sol_head] + solution)


def write(path, nb):
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(nb, handle, indent=1, ensure_ascii=False)
        handle.write("\n")


def main():
    figures = json.load(open(os.path.join(ROOT, "design", "bible-figures.json"), encoding="utf-8"))
    write(os.path.join(OUT, "data", "tiny_triangle.json"), figures["tiny"])
    count = 0
    for n in range(1, 15):
        name = "nb_ep%02d" % n
        if not os.path.exists(os.path.join(HERE, name + ".py")):
            continue
        module = importlib.import_module(name)
        learner, solution = build(module)
        write(os.path.join(OUT, module.FILENAME + ".ipynb"), learner)
        write(os.path.join(OUT, "solutions", module.FILENAME + "_solutions.ipynb"), solution)
        count += 1
    print("wrote", count, "notebooks (+ solutions) and data/tiny_triangle.json")


if __name__ == "__main__":
    main()
