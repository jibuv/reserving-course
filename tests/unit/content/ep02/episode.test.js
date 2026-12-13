/**
 * episode.test.js — episode 2 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep02Episode } from "../../../../src/content/ep02/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 2's film follows the course rules", () => checkScenes(ep02Episode));
test("episode 2's quiz is valid for any seed", () => checkQuiz(ep02Episode));
test("episode 2's cheat sheet", () => checkSheet(ep02Episode));
test("episode 2 is registered", () => {
  assert.equal(courseEpisodeById("ep02"), ep02Episode);
  assert.ok(courseBuiltIds.includes("ep02"));
});
