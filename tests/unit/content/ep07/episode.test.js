/**
 * episode.test.js — episode 7 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep07Episode } from "../../../../src/content/ep07/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 7's film follows the course rules", () => checkScenes(ep07Episode));
test("episode 7's quiz is valid for any seed", () => checkQuiz(ep07Episode));
test("episode 7's cheat sheet", () => checkSheet(ep07Episode));
test("episode 7 is registered", () => {
  assert.equal(courseEpisodeById("ep07"), ep07Episode);
  assert.ok(courseBuiltIds.includes("ep07"));
});
