/**
 * episode.test.js — episode 6 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep06Episode } from "../../../../src/content/ep06/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 6's film follows the course rules", () => checkScenes(ep06Episode));
test("episode 6's quiz is valid for any seed", () => checkQuiz(ep06Episode));
test("episode 6's cheat sheet", () => checkSheet(ep06Episode));
test("episode 6 is registered", () => {
  assert.equal(courseEpisodeById("ep06"), ep06Episode);
  assert.ok(courseBuiltIds.includes("ep06"));
});
