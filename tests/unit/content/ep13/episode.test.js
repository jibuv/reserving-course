/**
 * episode.test.js — episode 13 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep13Episode } from "../../../../src/content/ep13/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 13's film follows the course rules", () => checkScenes(ep13Episode));
test("episode 13's quiz is valid for any seed", () => checkQuiz(ep13Episode));
test("episode 13's cheat sheet", () => checkSheet(ep13Episode));
test("episode 13 is registered", () => {
  assert.equal(courseEpisodeById("ep13"), ep13Episode);
  assert.ok(courseBuiltIds.includes("ep13"));
});
