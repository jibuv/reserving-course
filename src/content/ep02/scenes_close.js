/**
 * scenes_close.js — episode 2, scenes 7 and 8: why a triangle is a triangle, diagonals and
 * calendar years; then the same build in pandas (read_csv, date columns, pivot_table,
 * cumsum, diff, groupby).
 */

import { ep02T, ep02L, ep02Rows, ep02Triangle, ep02Equation, ep02Code, ep02Years, ep02Date, ep02M } from "./ep02_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep02s7Paid = ep02T.data.paid;
const ep02s7Val = Number(ep02L.valuation_date.slice(0, 4));
const ep02s7Diag = ep02Years.map((y) => ({ y, j: ep02s7Val - y, v: ep02T.incremental_paid[y][ep02s7Val - y] }));
const ep02s7DiagSum = ep02s7Diag.reduce((s, d) => s + d.v, 0);
const ep02s7Ledger = ep02Rows.filter((r) => r.included && r.cy === ep02s7Val).length;
const ep02s7State = { tri: null, notes: null };

/** Episode 2, scene 7: the shape, diagonals and calendar years. */
export const ep02Scene7 = {
  id: "ep02-s7",
  title: "Why a triangle?",
  kind: "film",
  setup(ctx) {
    ep02s7State.tri = ep02Triangle(ctx);
    const notes = ctx.el("g", { style: "opacity:0" });
    ep02Years.forEach((y, i) => sceneText(ctx, notes, `${ep02s7Paid[y].length} age${ep02s7Paid[y].length > 1 ? "s" : ""} seen`, 1040, 190 + i * 74 + 46, { size: 24, tone: "accent" }));
    ep02s7State.notes = notes;
  },
  beats: [
    {
      caption: "Why a triangle? By the valuation date AY2021 has been watched for four years and AY2024 for one. Each younger year has one age fewer.",
      more: {
        title: "The valuation date cuts every row",
        text: [
          `Every row stops at ${ep02Date(ep02L.valuation_date)}. AY2021 began four years before it, so its ages 12, 24, 36 and 48 have all passed. AY2024 began one year before it: only age 12 has passed.`,
          "So each row is one cell shorter than the row above, and the observed cells form a staircase: the upper-left triangle. The empty cells below it are the future: payments on claims that have already happened but are not yet paid.",
          "A real triangle with ten accident years has ten rows and ten ages, and the same staircase.",
        ],
      },
      run: async (ctx) => {
        const shapes = ep02Years.flatMap((y) => ep02s7State.tri.light("cells", ep02s7Paid[y].map((_, j) => [y, j]), "accent", 0.12));
        await Promise.all([...shapes.map((s) => sceneFadeIn(ctx, s, 600)), sceneFadeIn(ctx, ep02s7State.notes, 600)]);
      },
    },
    {
      caption: "Cells on one slanting line form a diagonal, and share a calendar year: accident year + age ÷ 12 − 1. AY2021 at 36, AY2022 at 24, AY2023 at 12: all 2023.",
      run: async (ctx) => {
        ep02s7State.tri.clearLights();
        await Promise.all(ep02s7State.tri.light("diag", ep02s7Val - 1, "accent", 0.3).map((s) => sceneFadeIn(ctx, s, 600)));
        await ep02Equation(ctx, [`${ep02Years[0]}`, "+", `${ep02T.ages[ep02s7Val - 1 - ep02Years[0]]}`, "÷", "12", "−", "1", "=", [`${ep02s7Val - 1}`, "accent"]], { x: 330, y: 610, size: 40 });
      },
    },
    {
      caption: `The longest diagonal, calendar year ${ep02s7Val}, is the latest diagonal: every year's value at the valuation date. Next year's payments will add a new diagonal.`,
      more: {
        title: "A diagonal in the incremental triangle",
        text: [
          `In the incremental triangle, the cells on one diagonal hold everything paid in that calendar year, across all accident years. For ${ep02s7Val}: ${ep02s7Diag.map((d) => d.v).join(" + ")} = ${ep02s7DiagSum}.`,
          `That equals the ${ep02s7Ledger} ledger rows dated in ${ep02s7Val}, added up: a quick check that nothing was dropped. In the cumulative triangle the latest diagonal holds each year's paid to date, ${ep02s7Diag.map((d) => ep02s7Paid[d.y][d.j]).join(", ")}, which add up to ${ep02M(ep02L.total_paid)}.`,
          "Anything that happens in one calendar year, such as a new claims system or a court ruling, touches every cell of one diagonal at once. That is why diagonals are worth watching.",
        ],
      },
      run: async (ctx) => {
        ep02s7State.tri.clearLights();
        await Promise.all(ep02s7State.tri.light("diag", ep02s7Val, "accent", 0.4).map((s) => sceneFadeIn(ctx, s, 700)));
      },
    },
  ],
};

const ep02s8Date = ep02L.valuation_date;
const ep02s8C22 = ep02L.cumulative_paid["2022"];
const ep02s8Code1 = [
  "import pandas as pd",
  "",
  "tx = pd.read_csv(\"ledger.csv\", parse_dates=[\"accident\", \"report\", \"paid_on\"])",
  `tx = tx[tx["paid_on"] <= pd.Timestamp("${ep02s8Date}")]   # valuation date`,
  "tx[\"ay\"] = tx[\"accident\"].dt.year",
  "tx[\"age\"] = 12 * (tx[\"paid_on\"].dt.year - tx[\"ay\"] + 1)",
];
const ep02s8Code2 = [
  "inc = tx.pivot_table(index=\"ay\", columns=\"age\", values=\"paid\", aggfunc=\"sum\")",
  "cum = inc.cumsum(axis=1)                # running total along each row",
  "back = cum.diff(axis=1).fillna(cum)     # differences: incremental again",
];
const ep02s8Code3 = [
  "by_cell = tx.groupby([\"ay\", \"age\"])[\"paid\"].sum()",
  "inc2 = by_cell.unstack()                # ages become columns",
  "assert inc2.equals(inc)",
  `assert cum.loc[2022].tolist()[:3] == [${ep02s8C22.join(", ")}]`,
];
const ep02s8State = { c1: null, c2: null, c3: null };

/** Episode 2, scene 8: the same in pandas. */
export const ep02Scene8 = {
  id: "ep02-s8",
  title: "The same in Python",
  kind: "film",
  setup(ctx) {
    ep02s8State.c1 = ep02Code(ctx, ep02s8Code1, { x: 140, y: 100, width: 1320 });
    ep02s8State.c2 = ep02Code(ctx, ep02s8Code2, { x: 140, y: 440, width: 1320 });
    ep02s8State.c3 = ep02Code(ctx, ep02s8Code3, { x: 140, y: 100, width: 1320 });
  },
  beats: [
    {
      caption: "In the notebook the ledger is a CSV file. read_csv with parse_dates makes the date columns real dates; one filter drops rows after the valuation date.",
      more: {
        title: "The first lines, explained",
        text: [
          "pd.read_csv reads the file into a DataFrame: one row per transaction, one column per field. Without parse_dates the dates would be plain text; with it they become dates you can compare and take the year of.",
          `The filter keeps rows paid on or before ${ep02Date(ep02s8Date)}. Leave it out and the January row joins the triangle by mistake: the valuation-date trap.`,
          ".dt.year takes the year of each date. The accident year is the year of the accident date; the age is 12 × (payment year − accident year + 1), the rule from the timeline.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s8State.c1, 800),
    },
    {
      caption: "pivot_table adds the paid amounts by accident year and age: the incremental triangle. cumsum along each row gives cumulative; diff goes back again.",
      more: {
        title: "pivot_table, cumsum and diff",
        text: [
          "pivot_table puts one accident year per row (index) and one age per column (columns), and adds up (aggfunc=\"sum\") the paid amounts that fall in each cell. Cells with no rows, the future, are left empty: pandas marks them as missing.",
          "cumsum(axis=1) runs along each row, left to right, keeping a running total: cumulative. diff(axis=1) subtracts each cell's left-hand neighbour: incremental. The first column has no neighbour, so fillna(cum) copies it across.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s8State.c2, 800),
    },
    {
      caption: "groupby then unstack builds the same grid another way, and assert checks it against the Tiny Triangle. Hand first, then code that must agree.",
      more: {
        title: "Two routes, one answer",
        text: [
          "groupby([\"ay\", \"age\"]) collects the rows of each cell; [\"paid\"].sum() adds them, giving one total per (year, age) pair. unstack() turns the ages into columns, the same grid pivot_table made.",
          `assert stops the notebook if a check fails. Here it confirms both routes agree and that AY2022 reads ${ep02s8C22.join(", ")}, the figures you built by hand.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02s8State.c1, 400);
        await sceneFadeIn(ctx, ep02s8State.c3, 800);
      },
    },
  ],
};
