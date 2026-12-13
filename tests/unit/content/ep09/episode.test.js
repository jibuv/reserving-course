/**
 * episode.test.js — episode 9 meets the course rules (episode_checks.js) and is on the map.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ep09Episode } from "../../../../src/content/ep09/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseBuiltIds } from "../../../../src/content/course/episodes.js";
import { checkScenes, checkQuiz, checkSheet } from "../episode_checks.js";

test("episode 9's film follows the course rules", () => checkScenes(ep09Episode));
test("episode 9's quiz is valid for any seed", () => checkQuiz(ep09Episode));
test("episode 9's cheat sheet", () => checkSheet(ep09Episode));
test("episode 9 is registered", () => {
  assert.equal(courseEpisodeById("ep09"), ep09Episode);
  assert.ok(courseBuiltIds.includes("ep09"));
});
