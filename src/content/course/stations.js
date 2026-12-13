/**
 * stations.js — the journey map: where each episode's station sits, its name
 * in the story, which line it is on, and how the lines run. Data only, in
 * stage units (1600 × 900). Artwork stays above y = 640 (the legend, the signs
 * and the export buttons sit below). The story: one car crash, from the road
 * to the board's reserve report (design/00-course-bible.md, section 2).
 */

/** The lines, each a polyline through stage points, in drawing order. */
export const mapLines = [
  { id: "main", name: "The claim's road", tone: "main", points: [[140, 290], [360, 290], [580, 290]] },
  { id: "engine", name: "The methods line", tone: "engine", points: [[580, 290], [800, 290], [1020, 290], [1240, 290], [1460, 290]] },
  { id: "factory", name: "The two-ledger line", tone: "factory", points: [[1460, 290], [1540, 290], [1540, 540], [1400, 540], [1190, 540]] },
  { id: "critics", name: "The fog line", tone: "critics", points: [[1190, 540], [980, 540], [770, 540]] },
  { id: "outer", name: "The boardroom line", tone: "outer", points: [[770, 540], [560, 540], [350, 540]] },
  { id: "repair", name: "The repair line", tone: "repair", points: [[350, 540], [140, 540]] },
];

/** The legend under the map: [tone, what that line means]. */
export const mapLegend = [
  ["main", "from one claim to a triangle"],
  ["engine", "estimating the ultimate"],
  ["factory", "using all the data"],
  ["critics", "how sure we are"],
  ["outer", "the number in the accounts"],
  ["repair", "when reserving goes wrong"],
];

/** Where the legend's first line sits (bottom left, below the lowest labels). */
export const mapLegendAt = { x: 80, y: 700 };

/**
 * Stations by episode number: x, y, the place's name, its line, and which side its label
 * goes. Labels alternate above and below so neighbours never share a side.
 */
export const mapStations = {
  1: { x: 140, y: 290, name: "The Accident", line: "main", side: "above" },
  2: { x: 360, y: 290, name: "The Claims Desk", line: "main", side: "below" },
  3: { x: 580, y: 290, name: "The Grid", line: "main", side: "above" },
  4: { x: 800, y: 290, name: "The Ladder", line: "engine", side: "below" },
  5: { x: 1020, y: 290, name: "The Horizon", line: "engine", side: "above" },
  6: { x: 1240, y: 290, name: "The Compass", line: "engine", side: "below" },
  7: { x: 1460, y: 290, name: "The Cape", line: "engine", side: "above" },
  8: { x: 1400, y: 540, name: "The Two Ledgers", line: "factory", side: "above" },
  9: { x: 1190, y: 540, name: "The Price Tag", line: "factory", side: "below" },
  10: { x: 980, y: 540, name: "The Fog", line: "critics", side: "above" },
  11: { x: 770, y: 540, name: "The Thousand Futures", line: "critics", side: "below" },
  12: { x: 560, y: 540, name: "The Balance Sheet", line: "outer", side: "above" },
  13: { x: 350, y: 540, name: "The Check-up", line: "outer", side: "below" },
  14: { x: 140, y: 540, name: "The Repair Shop", line: "repair", side: "above" },
};
