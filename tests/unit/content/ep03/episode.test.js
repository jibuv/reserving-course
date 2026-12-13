/**
 * episode.test.js — episode 3 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep03Episode } from "../../../../src/content/ep03/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 3's film follows the course rules", () => checkScenes(ep03Episode));
test("episode 3's quiz is valid for any seed", () => checkQuiz(ep03Episode));
test("episode 3's cheat sheet", () => checkSheet(ep03Episode));
test("episode 3 is registered", () => {
  assert.equal(courseEpisodeById("ep03"), ep03Episode);
  assert.ok(courseBuiltIds.includes("ep03"));
});
