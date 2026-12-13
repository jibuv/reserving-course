/**
 * glossary.test.js — The Index has one entry per concept-spine term (plus dated field terms),
 * each linked to a built episode, with a readable definition.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { glossaryEntries, glossaryAsOf } from "../../../../src/content/glossary/glossary.js";

test("The Index is complete and well formed", () => {
  assert.match(glossaryAsOf, /^\d{4}-\d{2}$/);
  assert.ok(glossaryEntries.length >= 125, `${glossaryEntries.length} entries`);
  const terms = glossaryEntries.map((e) => e.term.toLowerCase());
  assert.equal(new Set(terms).size, terms.length, "unique terms");
  for (const e of glossaryEntries) {
    const words = e.definition.split(/\s+/).length;
    assert.ok(words >= 8 && words <= 45, `${e.term}: ${words} words`);
    assert.ok(e.episode >= 1 && e.episode <= 14, `${e.term} episode`);
    assert.ok(!/\b(module|lesson|slide)\b/i.test(e.definition), e.term);
  }
});
