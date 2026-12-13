/**
 * episode.test.js — episode 10 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep10Episode } from "../../../../src/content/ep10/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 10's film follows the course rules", () => checkScenes(ep10Episode));
test("episode 10's quiz is valid for any seed", () => checkQuiz(ep10Episode));
test("episode 10's cheat sheet", () => checkSheet(ep10Episode));
test("episode 10 is registered", () => {
  assert.equal(courseEpisodeById("ep10"), ep10Episode);
  assert.ok(courseBuiltIds.includes("ep10"));
});
