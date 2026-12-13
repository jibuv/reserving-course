/**
 * episode_checks.js — the course rules every episode must meet, shared by each
 * tests/unit/content/epNN/episode.test.js: scene shape and ids, captions (≤ 32 words, no banned
 * words, no broken template values), at least three decisions, a 15-question quiz (10 new and
 * 5 from earlier episodes; episode 1 has 15 new) whose every question marks its own answer
 * right over many seeds, and a six-line cheat sheet.
 */

import assert from "node:assert/strict";
import { rngCreate } from "../../../src/domain/rng.js";
import { quizMark } from "../../../src/domain/quiz.js";

const formats = ["numeric", "choice", "multiSelect", "order", "table", "chart", "spotError"];
const banned = /\b(module|lesson|slide)\b|\bnext (episode|scene|lesson|slide|module|stop)\b/i;
const broken = /undefined|NaN|\[object Object\]|Infinity/;

/** Check the film: scenes, beats, captions, decisions. */
export function checkScenes(episode) {
  const prefix = `${episode.id}-`;
  const ids = episode.scenes.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, "scene ids are unique");
  for (const scene of episode.scenes) {
    assert.ok(new RegExp(`^${episode.id}-[sd]\\d+$`).test(scene.id), `${scene.id} id shape`);
    assert.ok(scene.id.startsWith(prefix));
    assert.equal(typeof scene.setup, "function", `${scene.id} setup`);
    assert.ok(scene.beats.length > 0, `${scene.id} has beats`);
    assert.equal(scene.kind === "decision", scene.id.includes("-d"), `${scene.id} kind matches its id`);
    for (const beat of scene.beats) {
      assert.equal(typeof beat.run, "function", `${scene.id} beat run`);
      const words = beat.caption.split(/\s+/).filter(Boolean).length;
      assert.ok(words >= 3 && words <= 32, `${scene.id}: ${words} words in "${beat.caption}"`);
      assert.ok(!banned.test(beat.caption), `${scene.id}: banned word in "${beat.caption}"`);
      assert.ok(!broken.test(beat.caption), `${scene.id}: broken caption "${beat.caption}"`);
    }
  }
  assert.ok(episode.scenes.filter((s) => s.kind === "decision").length >= 3, "at least three decisions");
}

/** Check one generated question is well formed and marks its own answer right. */
function checkQuestion(q, episode) {
  assert.ok(q.id.startsWith(`${episode.id}-q`), `${q.id} id`);
  assert.ok(formats.includes(q.format), `${q.id} format`);
  for (const field of ["prompt", "explain", "concept"]) {
    assert.equal(typeof q[field], "string", `${q.id} ${field}`);
    assert.ok(!broken.test(q[field]), `${q.id} ${field}: "${q[field]}"`);
  }
  assert.ok(q.fromEpisode >= 1 && q.fromEpisode <= episode.number, `${q.id} fromEpisode`);
  if (q.format === "choice" || q.format === "multiSelect") {
    const texts = q.options.map((o) => o.text);
    assert.equal(new Set(texts).size, texts.length, `${q.id} option texts unique: ${texts}`);
    assert.ok(q.options.length >= 2, `${q.id} options`);
    for (const o of q.options) assert.equal(typeof o.why, "string", `${q.id} option why`);
  }
  if (q.format === "choice") assert.ok(q.options.some((o) => o.id === q.answer), `${q.id} answer is an option`);
  if (q.format === "spotError") assert.ok(q.lines.some((l) => l.id === q.answer), `${q.id} answer is a line`);
  if (q.format === "order") assert.equal(q.items.length, q.answer.length, `${q.id} order items`);
  if (q.format === "numeric") assert.ok(Number.isFinite(q.answer), `${q.id} numeric answer ${q.answer}`);
  assert.equal(quizMark(q, q.answer).correct, true, `${q.id} marks its own answer right`);
}

/** Check the quiz over many seeds. */
export function checkQuiz(episode, seeds = 50) {
  assert.equal(episode.quiz.length, 15, "15 questions");
  for (let seed = 1; seed <= seeds; seed += 1) {
    const qs = episode.quiz.map((g) => g(rngCreate(seed)));
    assert.deepEqual(qs, episode.quiz.map((g) => g(rngCreate(seed))), `seed ${seed} repeats`);
    assert.equal(new Set(qs.map((q) => q.id)).size, 15, "question ids unique");
    qs.forEach((q) => checkQuestion(q, episode));
    const own = qs.filter((q) => q.fromEpisode === episode.number).length;
    if (episode.number === 1) assert.equal(own, 15, "episode 1: 15 new");
    else assert.equal(own, 10, "10 new, 5 from earlier episodes");
  }
}

/** Check the cheat sheet. */
export function checkSheet(episode) {
  assert.equal(episode.sheet.lines.length, 6, "six sheet lines");
  for (const line of episode.sheet.lines) assert.ok(Array.isArray(line.parts) && line.parts.length > 0);
  assert.ok(episode.sheet.terms.length >= 4 && episode.sheet.terms.length <= 6, "four to six sheet terms");
  for (const t of episode.sheet.terms) assert.ok(t.term && t.definition && !banned.test(t.definition));
}
