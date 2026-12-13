/**
 * episode.test.js — episode 1 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep01Episode } from "../../../../src/content/ep01/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 1's film follows the course rules", () => checkScenes(ep01Episode));
test("episode 1's quiz is valid for any seed", () => checkQuiz(ep01Episode));
test("episode 1's cheat sheet", () => checkSheet(ep01Episode));
test("episode 1 is registered", () => {
  assert.equal(courseEpisodeById("ep01"), ep01Episode);
  assert.ok(courseBuiltIds.includes("ep01"));
});
