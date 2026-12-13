/**
 * cases.test.js — The Forum's case files: 20 sourced questions in five files, each with a real
 * source link, marking its own answer right.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { forumCaseFiles } from "../../../../src/content/forum/forum.js";
import { rngCreate } from "../../../../src/domain/rng.js";
import { quizMark } from "../../../../src/domain/quiz.js";

test("five case files, twenty sourced questions", () => {
  assert.equal(forumCaseFiles.length, 5);
  const qs = forumCaseFiles.flatMap((f) => f.quiz.map((g) => g(rngCreate(1))));
  assert.equal(qs.length, 20);
  assert.equal(new Set(qs.map((q) => q.id)).size, 20);
  for (const q of qs) {
    assert.ok(q.source && /^https:\/\//.test(q.source.url) && q.source.label, `${q.id} source`);
    assert.equal(quizMark(q, q.answer).correct, true, q.id);
  }
});

test("source labels and concepts fit on the heading line together", () => {
  for (const f of forumCaseFiles) {
    for (const g of f.quiz) {
      const q = g(rngCreate(1));
      assert.ok(q.source.label.length <= 45, `${q.id}: label ${q.source.label.length} chars`);
      assert.ok(q.concept.length <= 52, `${q.id}: concept ${q.concept.length} chars`);
    }
  }
});

import { forumCapstone } from "../../../../src/content/forum/forum.js";

test("the capstone plays and its check marks its own answers right", () => {
  assert.ok(forumCapstone && forumCapstone.scenes.length >= 8);
  for (const beat of forumCapstone.scenes.flatMap((s) => s.beats)) {
    assert.ok(beat.caption.split(/\s+/).length <= 32, beat.caption);
    assert.ok(!/undefined|NaN/.test(beat.caption), beat.caption);
  }
  for (const make of forumCapstone.quiz) {
    const q = make(rngCreate(3));
    assert.equal(quizMark(q, q.answer).correct, true, q.id);
  }
});
