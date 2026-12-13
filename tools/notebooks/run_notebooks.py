"""run_notebooks.py: execute every notebook top to bottom and report.

Needs the notebook libraries (notebooks/requirements.txt plus nbclient and ipykernel) in the
Python that runs this script. Solutions notebooks must run with every check passing; learner
notebooks must run with every check saying "not answered yet" (no errors).
Run: python tools/notebooks/run_notebooks.py [name-filter]
"""
import glob
import os
import sys

import nbformat
from nbclient import NotebookClient

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def run(path):
    nb = nbformat.read(path, as_version=4)
    NotebookClient(nb, timeout=300, kernel_name="python3", resources={"metadata": {"path": os.path.dirname(path)}}).execute()
    text = "\n".join(o.get("text", "") for c in nb.cells if c.cell_type == "code" for o in c.get("outputs", []))
    return text


def main():
    pattern = sys.argv[1] if len(sys.argv) > 1 else ""
    paths = sorted(glob.glob(os.path.join(ROOT, "notebooks", "*.ipynb")) + glob.glob(os.path.join(ROOT, "notebooks", "solutions", "*.ipynb")))
    failed = 0
    for path in paths:
        if pattern not in os.path.basename(path):
            continue
        try:
            text = run(path)
            solved = "solutions" in path
            if solved and "not answered yet" in text:
                raise RuntimeError("a solutions notebook left an exercise unanswered")
            print("ok  ", os.path.relpath(path, ROOT), f"({text.count('right ✓')} checks right)")
        except Exception as error:  # noqa: BLE001 - reported
            failed += 1
            print("FAIL", os.path.relpath(path, ROOT), str(error).splitlines()[-1][:300] if str(error) else type(error).__name__)
    print("failed:", failed)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
