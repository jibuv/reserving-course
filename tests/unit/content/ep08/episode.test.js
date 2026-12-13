/**
 * episode.test.js — episode 8 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep08Episode } from "../../../../src/content/ep08/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 8's film follows the course rules", () => checkScenes(ep08Episode));
test("episode 8's quiz is valid for any seed", () => checkQuiz(ep08Episode));
test("episode 8's cheat sheet", () => checkSheet(ep08Episode));
test("episode 8 is registered", () => {
  assert.equal(courseEpisodeById("ep08"), ep08Episode);
  assert.ok(courseBuiltIds.includes("ep08"));
});
