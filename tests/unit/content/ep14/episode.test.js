/**
 * episode.test.js — episode 14 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep14Episode } from "../../../../src/content/ep14/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 14's film follows the course rules", () => checkScenes(ep14Episode));
test("episode 14's quiz is valid for any seed", () => checkQuiz(ep14Episode));
test("episode 14's cheat sheet", () => checkSheet(ep14Episode));
test("episode 14 is registered", () => {
  assert.equal(courseEpisodeById("ep14"), ep14Episode);
  assert.ok(courseBuiltIds.includes("ep14"));
});
