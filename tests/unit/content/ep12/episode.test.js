/**
 * episode.test.js — episode 12 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep12Episode } from "../../../../src/content/ep12/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 12's film follows the course rules", () => checkScenes(ep12Episode));
test("episode 12's quiz is valid for any seed", () => checkQuiz(ep12Episode));
test("episode 12's cheat sheet", () => checkSheet(ep12Episode));
test("episode 12 is registered", () => {
  assert.equal(courseEpisodeById("ep12"), ep12Episode);
  assert.ok(courseBuiltIds.includes("ep12"));
});
