/**
 * episodes.js — the course's episodes, in order: number, id, title, the colour
 * of its world and a bright accent, and whether it can be opened yet. The
 * journey map places them (stations.js); the catalogue holds the playable ones.
 *
 * To add an episode: add a row here, a station in stations.js, its folder in
 * src/content/epNN/, register it in catalogue.js and list its id in courseBuiltIds.
 */

/**
 * @typedef {Object} Episode
 * @property {number} number Counted from 1.
 * @property {string} id e.g. `"ep02"`.
 * @property {string} title The episode's title.
 * @property {string} colour Its colour world's background.
 * @property {string} accent A bright detail colour in that world.
 * @property {string} text Text colour on its background.
 * @property {boolean} available False until the episode is built.
 * @property {number} height Kept for the old shelf (unused by the map).
 */

/** [number, id, title, background, accent]; colours match styles/worlds.css. */
const courseEpisodeRows = [
  [1, "ep01", "Why reserves exist", "#1E2433", "#FFB547"],
  [2, "ep02", "From claims data to triangles", "#0F3D33", "#7FE0B5"],
  [3, "ep03", "Reading a triangle", "#1F1D4F", "#9DB4FF"],
  [4, "ep04", "The chain ladder", "#0E4A52", "#FFC23D"],
  [5, "ep05", "Choosing factors and the tail", "#2E1F47", "#FF9F6B"],
  [6, "ep06", "Expected loss ratio and Bornhuetter-Ferguson", "#13294B", "#6FD3FF"],
  [7, "ep07", "Cape Cod", "#0D3B57", "#F7D774"],
  [8, "ep08", "Paid versus incurred", "#3D1A24", "#F2B5A0"],
  [9, "ep09", "Counts, severity and inflation", "#1C3A24", "#D8F07A"],
  [10, "ep10", "How sure are we? The Mack model", "#2A3540", "#B8D0E0"],
  [11, "ep11", "Bootstrapping a thousand futures", "#24133F", "#E69CFF"],
  [12, "ep12", "From reserve to balance sheet", "#3A2A14", "#FFD27A"],
  [13, "ep13", "Monitoring: actual versus expected", "#0E3A46", "#7FF0D8"],
  [14, "ep14", "Traps and failures", "#262626", "#FF7A45"],
];

/** Episodes that have been built and can be played. */
export const courseBuiltIds = ["ep01", "ep02", "ep03", "ep04", "ep05", "ep06", "ep07", "ep08", "ep09", "ep10", "ep11", "ep12", "ep13", "ep14"];

/** @type {Episode[]} */
export const courseEpisodes = courseEpisodeRows.map(([number, id, title, colour, accent]) => (
  { number, id, title, colour, accent, text: "#FBF1DC", available: courseBuiltIds.includes(id), height: 460 }
));
