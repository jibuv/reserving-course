/**
 * episode.test.js — episode 11 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep11Episode } from "../../../../src/content/ep11/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 11's film follows the course rules", () => checkScenes(ep11Episode));
test("episode 11's quiz is valid for any seed", () => checkQuiz(ep11Episode));
test("episode 11's cheat sheet", () => checkSheet(ep11Episode));
test("episode 11 is registered", () => {
  assert.equal(courseEpisodeById("ep11"), ep11Episode);
  assert.ok(courseBuiltIds.includes("ep11"));
});
