/**
 * episode.test.js — episode 5 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep05Episode } from "../../../../src/content/ep05/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 5's film follows the course rules", () => checkScenes(ep05Episode));
test("episode 5's quiz is valid for any seed", () => checkQuiz(ep05Episode));
test("episode 5's cheat sheet", () => checkSheet(ep05Episode));
test("episode 5 is registered", () => {
  assert.equal(courseEpisodeById("ep05"), ep05Episode);
  assert.ok(courseBuiltIds.includes("ep05"));
});
