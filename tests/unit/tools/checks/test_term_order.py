"""Tests for tools/checks/term_order.py."""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "checks"))
from term_order import check, patterns  # noqa: E402


def run(name, text):
    folder = tempfile.mkdtemp()
    path = os.path.join(folder, name)
    with open(path, "w") as handle:
        handle.write(text)
    return check(path, patterns())


class TermOrderTest(unittest.TestCase):
    """Uses the course spine: "reserve" is episode 1, "chain ladder" episode 4,
    "CDF" episode 4 (matched with its case), "index" episode 9 but not scanned."""

    def test_flags_a_later_term(self):
        self.assertEqual(len(run("01-first.md", "Here is the chain ladder.\n")), 1)

    def test_abbreviations_match_with_their_case_only(self):
        self.assertEqual(len(run("03-grid.md", "Divide by the CDF.\n")), 1)
        self.assertEqual(run("03-grid.md", "The cdf of a distribution.\n"), [])

    def test_common_words_are_not_scanned(self):
        self.assertEqual(run("01-x.md", "Open The Index to look it up.\n"), [])

    def test_allows_terms_from_the_same_or_earlier_episodes(self):
        self.assertEqual(run("04-x.md", "A reserve from the chain ladder.\n"), [])

    def test_skips_the_hands_on_section(self):
        text = "# Scenes\nfine\n## Hands on to later episodes\nThe chain ladder comes later.\n"
        self.assertEqual(run("01-x.md", text), [])


if __name__ == "__main__":
    unittest.main()
