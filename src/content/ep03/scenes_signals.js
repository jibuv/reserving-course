/**
 * scenes_signals.js — episode 3's signals on the illustration triangle: decision 2 (the
 * planted diagonal), scene 5 (why a diagonal means a calendar year, and the trap of reading
 * it as a trend in ages), decision 3 (a row out of line) and decision 4 (one cell).
 */

import { ep03X, ep03F, ep03Pct, ep03List, ep03Outline } from "./ep03_world.js";
import { ep03PatternDecision } from "./decisions.js";
import { ep03IllusGrid } from "./scenes_columns.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep03Dg = ep03X.diagonal;
const ep03DgYear = ep03Dg.calendar_year;
const ep03Step = (c) => `${c.from}–${c.to}`;
const ep03DgCells = (cells) => cells.map((c) => [c.year, c.step]);
const ep03Before = (c) => ep03Dg.normal_cells.find((n) => n.year === c.year).ratio;

/** Decision 2: the planted diagonal. */
export const ep03Decision2 = ep03PatternDecision({
  id: "ep03-d2", title: "A pattern in the grid", version: "diagonal", answer: "cy",
  look: `Four cells glow: ${ep03List(ep03Dg.cells.map((c) => `AY${c.year} at ${ep03Step(c)}`))} months. Each is bright within its own column.`,
  hints: {
    ay: "An origin-year effect lights one row from end to end. These four cells sit in four different rows.",
    dev: "Normal development is the same every year, so it leaves each column calm. These cells stand out within their columns.",
    age: "Read down one column, a bright cell can look like a change with age. But these cells sit at four different ages. What do they share?",
  },
  reveal: `Every glowing ratio ends in calendar year ${ep03DgYear}: a calendar-year effect. Something in ${ep03DgYear} pushed up payments for every older accident year at once.`,
  light: (ctx, grid) => ep03Outline(ctx, grid, ep03DgCells(ep03Dg.cells)),
  more: {
    title: "What happened in the illustration",
    text: [
      `In ${ep03DgYear} the book's insurer moved to a new claims system and cleared a backlog: every older accident year paid an extra ${resText(ep03Dg.push * 100, 0)}% of what it had paid so far.`,
      `Each ratio ending in ${ep03DgYear} rose: ${ep03Dg.cells.map((c) => `AY${c.year} ${ep03Step(c)} from ${ep03F(ep03Before(c))} to ${ep03F(c.ratio)}`).join("; ")}.`,
      "Inflation in repair costs, a court ruling on injury awards, or a faster claims office all act the same way: on payments made in a calendar year, whatever the accident year.",
    ],
  },
});

const ep03s5State = { grid: null };

/** Episode 3, scene 5: why a diagonal is a calendar year. */
export const ep03Scene5 = {
  id: "ep03-s5",
  title: "Calendar-year effects",
  kind: "film",
  setup(ctx) {
    ep03s5State.grid = ep03IllusGrid(ctx, "diagonal");
    ep03Outline(ctx, ep03s5State.grid, ep03DgCells(ep03Dg.cells));
  },
  beats: [
    {
      caption: `A ratio belongs to the calendar year of its later cell. AY2021's 24–36 ratio compares the end of ${ep03DgYear - 1} with the end of ${ep03DgYear}: it measures payments made during ${ep03DgYear}.`,
      more: {
        title: "The diagonal after it runs low",
        text: [
          `A ratio sits between two cells. Its later cell's calendar year is when the growth happened: AY2021 at 36 months is 2021 + 3 − 1 = ${ep03DgYear}. So all four glowing ratios measure payments made in ${ep03DgYear}.`,
          `Look one diagonal on, at ratios ending in ${ep03DgYear + 1}: ${ep03Dg.after_cells.filter((c) => c.year < ep03DgYear).map((c) => `AY${c.year} ${ep03Step(c)} ${ep03F(c.ratio)}`).join("; ")}. They are slightly lower than before the change. The extra money paid in ${ep03DgYear} made the base bigger, and it was not there to pay again in ${ep03DgYear + 1}. A one-off calendar-year effect often leaves this faint shadow on the next diagonal.`,
        ],
      },
      run: (ctx) => Promise.all(ep03Outline(ctx, ep03s5State.grid, [[2021, 1]], "paper").map((s) => sceneFadeIn(ctx, s, 700))),
    },
    {
      caption: "The trap: read down one column, a bright cell looks like claims now developing differently at that age. Check the diagonal before you blame the ages.",
      more: {
        title: "Calendar-year effect or a trend in ages?",
        text: [
          `Look only at the 24–36 column and AY2021's ${ep03F(ep03Dg.cells.find((c) => c.year === 2021).ratio)} stands out. You might conclude that claims now grow more between 24 and 36 months, and expect every younger year to do the same.`,
          `But the same jump appears at four different ages, all in ${ep03DgYear}. The cause is the calendar year, not the age. Carry it forward as an age pattern and you would add ${ep03Pct(ep03Dg.push)} of extra growth to younger years that will never pay it.`,
          "Always check the three directions: column, row and diagonal.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s5State.grid.light("col", 1, "accent", 0.18)[0], 700),
    },
  ],
};

const ep03Rw = ep03X.row;
const ep03RowRatios = ep03Rw.ratios[ep03Rw.year];
const ep03RowSteps = ep03X.ages.slice(0, ep03RowRatios.length).map((a, j) => `${a}–${ep03X.ages[j + 1]}`);

/** Decision 3: a row out of line. */
export const ep03Decision3 = ep03PatternDecision({
  id: "ep03-d3", title: "Another pattern", version: "row", answer: "ay",
  look: `Another version of the book. Now the glowing cells are AY${ep03Rw.year}'s ${ep03List(ep03RowSteps.map((s, j) => `${s} ratio ${ep03F(ep03RowRatios[j])}`))}.`,
  hints: {
    cy: `A calendar-year effect lights a diagonal. These cells run across three calendar years, all in accident year ${ep03Rw.year}.`,
    dev: `Normal development would match the other years' ratios. AY${ep03Rw.year} grows faster than every other year, at every age.`,
    age: `Every other year is calm at these ages. The difference belongs to AY${ep03Rw.year}, not to the ages.`,
  },
  reveal: `One row, every step: something about AY${ep03Rw.year} itself, such as one very big claim or a different mix of claims. That is an origin-year effect.`,
  light: (ctx, grid) => ep03Outline(ctx, grid, ep03Rw.ratios[ep03Rw.year].map((_, j) => [ep03Rw.year, j]), "paid"),
  more: {
    title: "What happened in the illustration",
    text: [
      `AY${ep03Rw.year} was written with more injury cover, so its claims are slower and larger: its payments after the first year are ${ep03Rw.push} times the normal ones.`,
      `Its ratios read ${ep03List(ep03RowRatios.map(ep03F))}, against ${ep03List(ep03X.normal.ratios[ep03Rw.year].map(ep03F))} without the change.`,
      "An origin-year effect is about the claims themselves, so it belongs to that row and nowhere else. Ask the underwriters and claims handlers what was different about that year before judging it with the others.",
    ],
  },
});

const ep03Cl = ep03X.cell;
const ep03CellRatio = ep03Cl.ratios[ep03Cl.year][ep03Cl.step];
const ep03CellBefore = ep03X.normal.ratios[ep03Cl.year][ep03Cl.step];
const ep03CellStep = `${ep03X.ages[ep03Cl.step]} to ${ep03Cl.age}`;

/** Decision 4: one cell. */
export const ep03Decision4 = ep03PatternDecision({
  id: "ep03-d4", title: "One bright cell", version: "cell", answer: "dev",
  look: `One more version. A single cell glows: AY${ep03Cl.year} from ${ep03CellStep} months, ${ep03F(ep03CellRatio)}. Its row and its diagonal are otherwise calm.`,
  hints: {
    cy: `One cell is not a diagonal: the other ratios ending in ${ep03Cl.year + ep03Cl.age / 12 - 1} are calm.`,
    ay: `The rest of AY${ep03Cl.year}'s row is calm. One cell is not a row.`,
    age: `The other years are calm at ${ep03CellStep} months. One year at one age is not a trend.`,
  },
  reveal: "Most likely normal development with one unusual payment. Note it, ask what it was, but do not rebuild your view of the triangle on a single cell.",
  light: (ctx, grid) => ep03Outline(ctx, grid, [[ep03Cl.year, ep03Cl.step]], "paper"),
  more: {
    title: "Do not over-react to one cell",
    text: [
      `In the illustration one payment, AY${ep03Cl.year} at ${ep03Cl.age} months, was ${ep03Cl.push} times its normal size: perhaps one injury claim settled that year. The ratio moved from ${ep03F(ep03CellBefore)} to ${ep03F(ep03CellRatio)}.`,
      "A single cell can come from one claim. If you treated it as a calendar-year or origin-year effect you would change your view of many years on the evidence of one payment.",
      "The right move is to note it, find out what it was, and watch whether it repeats. Three directions, and patterns need more than one cell.",
    ],
  },
});
