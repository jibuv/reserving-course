"""Puts tools/bible on the import path for the bible tests."""
import os
import sys

BIBLE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
if BIBLE not in sys.path:
    sys.path.insert(0, BIBLE)
