/**
 * scenes_code.js — episode 12, scene 7: the same work in Python. A cash-flow table from the
 * projected triangle, vectorised discounting with a flat rate and a yield curve, and a summary
 * table for the accounts. The printed values are the figures of the earlier pages.
 */

import { ep12Cf, ep12Pv, ep12Curve, ep12Ulae, ep12Dur, ep12M, ep12Code } from "./ep12_world.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";

const ep12s7Flows = [
  "inc = proj.diff(axis=1)                     # payment in each cell",
  "inc.iloc[:, 0] = proj.iloc[:, 0]            # first column is its own payment",
  "future = inc.where(tri.isna())              # keep the lower triangle only",
  "long = future.stack().dropna().rename(\"payment\").reset_index()",
  "long.columns = [\"ay\", \"age\", \"payment\"]",
  "long[\"cal\"] = long[\"ay\"] + long[\"age\"] // 12 - 1   # the calendar-year rule",
  "cash = long.groupby(\"cal\")[\"payment\"].sum()",
  `# ${ep12Cf.years.map((y) => `${y}: ${ep12M(ep12Cf.flows[`${y}`])}`).join("   ")}   total ${ep12M(ep12Cf.total)}`,
];
const ep12s7Disc = [
  "t = np.arange(1, len(cash) + 1)             # years from 31 Dec 2024: 1, 2, 3",
  "curve = np.array([" + ep12Curve.terms.map((x) => x.rate).join(", ") + "])   # illustrative yield curve",
  "pv_flat = cash.values / 1.03 ** t           # one division per payment, all at once",
  "pv_curve = cash.values / (1 + curve) ** t   # each payment at its own rate",
  `pv_flat.sum()      # ${ep12M(ep12Pv.pv)}  (${ep12Pv.terms.map((x) => ep12M(x.pv)).join(" + ")})`,
  `pv_curve.sum()     # ${ep12M(ep12Curve.pv)}`,
  "(t * pv_flat).sum() / pv_flat.sum()         # duration",
  `# ${ep12M(ep12Dur.duration)} years`,
];
const ep12s7Table = [
  `ratio = ${ep12Ulae.ratio}                              # ULAE paid ÷ claims paid`,
  "summary = pd.DataFrame({\"claims\": cash.values,",
  "                        \"ULAE\": ratio * cash.values,",
  "                        \"PV claims\": pv_flat,",
  "                        \"PV ULAE\": ratio * pv_flat}, index=cash.index).round(2)",
  "summary.loc[\"Total\"] = summary.sum()",
  "#        claims   ULAE  PV claims  PV ULAE",
  ...ep12Ulae.flows.map((f, i) => `# ${f.year}   ${ep12M(f.claims).padStart(7)} ${ep12M(f.ulae).padStart(6)} ${ep12M(ep12Pv.terms[i].pv).padStart(9)} ${ep12M(f.pv).padStart(8)}`),
  `# Total  ${ep12M(ep12Cf.total).padStart(7)} ${ep12M(ep12Ulae.reserve).padStart(6)} ${ep12M(ep12Pv.pv).padStart(9)} ${ep12M(ep12Ulae.pv).padStart(8)}`,
];
const ep12s7State = { cards: [] };

/** Episode 12, scene 7: the same work in Python. */
export const ep12Scene7 = {
  id: "ep12-s7",
  title: "In Python",
  kind: "film",
  setup(ctx) {
    ep12s7State.cards = [ep12s7Flows, ep12s7Disc, ep12s7Table].map((lines, i) => ep12Code(ctx, lines, { y: 110, size: i === 2 ? 23 : 25 }));
  },
  beats: [
    {
      caption: "In the notebook the projected triangle becomes a cash-flow table: difference across each row, keep the lower triangle, work out each cell's calendar year, then add by year.",
      more: {
        title: "From the projection to a cash-flow table, line by line",
        text: [
          "proj is the projected cumulative paid triangle from The Ladder as a DataFrame, tri the original with empty lower cells. diff(axis=1) subtracts each cell from the one to its right, so each cell becomes the payment made at that age; the first column keeps its own value.",
          "where(tri.isna()) keeps only the cells that were empty in the original: the future payments. stack() turns the grid into one row per cell, with accident year and age as the index.",
          "The calendar-year line is the rule of this episode written as code: accident year + age // 12 − 1. The double slash is whole-number division. groupby adds the payments of each calendar year. Check the total equals the reserve before going on.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s7State.cards[0], 800),
    },
    {
      caption: "Vectorised discounting: one array of years, one of rates, one line of arithmetic. The flat rate and the yield curve each take a single line; duration takes one more.",
      more: {
        title: "Why no loop is needed",
        text: [
          `cash.values is an array of three payments and t an array of three times. Dividing array by array divides term by term: ${ep12Cf.years.map((y, i) => `${ep12M(ep12Cf.flows[`${y}`])} ÷ ${ep12Pv.terms[i].factor}`).join(", ")}. The exponent ** also works term by term, so a curve with a different rate for each maturity needs no extra code.`,
          `sum() adds up: ${ep12M(ep12Pv.pv)} flat, ${ep12M(ep12Curve.pv)} on the curve. Python keeps every decimal, so a hand figure rounded to the cent can differ in the last digit; the totals here agree to the cent.`,
          `Duration weights each time by its present value: (t * pv_flat).sum() is ${ep12M(ep12Dur.weighted)}, divided by ${ep12M(ep12Dur.pv)} gives ${ep12M(ep12Dur.duration)} years.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s7State.cards[0], 300);
        await sceneFadeIn(ctx, ep12s7State.cards[1], 800);
      },
    },
    {
      caption: "Finally a summary table for the accounts: payments, ULAE, and the present value of each, with a total row. This is the table you hand to finance.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s7State.cards[1], 300);
        await sceneFadeIn(ctx, ep12s7State.cards[2], 800);
      },
    },
  ],
};
