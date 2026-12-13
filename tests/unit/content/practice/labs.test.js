/**
 * labs.test.js — The Lab's exercises are well formed and every check question marks its own
 * answer right over many seeds.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { practiceEpisodes, practiceGuides } from "../../../../src/content/practice/practice.js";
import { rngCreate } from "../../../../src/domain/rng.js";
import { quizMark } from "../../../../src/domain/quiz.js";

test("four exercises with briefing films and checks", () => {
  assert.equal(practiceEpisodes.length, 4);
  for (const ex of practiceEpisodes) {
    assert.ok(ex.kicker && ex.blurb && ex.scenes.length >= 1 && ex.quiz.length >= 3, ex.id);
    for (const beat of ex.scenes.flatMap((s) => s.beats)) assert.ok(beat.caption.split(/\s+/).length <= 32, beat.caption);
  }
});

test("every check question marks its own answer right", () => {
  for (const ex of practiceEpisodes) {
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const make of ex.quiz) {
        const q = make(rngCreate(seed));
        assert.ok(!/undefined|NaN/.test(q.prompt + q.explain), `${q.id}: ${q.prompt}`);
        assert.equal(quizMark(q, q.answer).correct, true, `${q.id} seed ${seed}`);
      }
    }
  }
});

test("four guides", () => assert.equal(practiceGuides.length, 4));
