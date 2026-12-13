/**
 * episode.test.js — episode 4 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep04Episode } from "../../../../src/content/ep04/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 4's film follows the course rules", () => checkScenes(ep04Episode));
test("episode 4's quiz is valid for any seed", () => checkQuiz(ep04Episode));
test("episode 4's cheat sheet", () => checkSheet(ep04Episode));
test("episode 4 is registered", () => {
  assert.equal(courseEpisodeById("ep04"), ep04Episode);
  assert.ok(courseBuiltIds.includes("ep04"));
});
