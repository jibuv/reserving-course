/**
 * scenes_python.js — episode 13, scene 11: the Python cards. Automating an actual-versus-
 * expected report: reuse the factor function written for The Ladder, a small report function,
 * and a run that exports a table and a chart. Run on the back-test of scene 10.
 */

import { ep13Back, ep13P, ep13Code } from "./ep13_world.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";

const ep13s11Cards = [
  [
    "import numpy as np, pandas as pd",
    "from course_tools import load_cas, load_cas_full",
    "from reserving import age_to_age       # written in The Ladder",
    "",
    "def expected_next(tri):",
    "    f = np.append(age_to_age(tri).values, 1.0)",
    "    age = tri.notna().sum(axis=1) - 1",
    "    latest = tri.ffill(axis=1).iloc[:, -1]",
    "    return latest * (f[age.values] - 1)",
  ],
  [
    "def ave_report(expected, actual):",
    "    t = pd.DataFrame({\"expected\": expected, \"actual\": actual})",
    "    t.loc[\"Total\"] = t.sum()",
    "    t[\"A-E\"] = t.actual - t.expected",
    "    t[\"A-E %\"] = 100 * t[\"A-E\"] / t.expected",
    "    return t",
  ],
  [
    "old, full = load_cas(upto=1997), load_cas_full()",
    "exp = expected_next(old).drop(1988)",
    "paid97 = old.ffill(axis=1).iloc[:, -1]",
    "paid98 = pd.Series({ay: full.loc[ay, 12 * (1998 - ay + 1)]",
    "                    for ay in exp.index})",
    "report = ave_report(exp, paid98 - paid97[exp.index])",
    "report.round(1).to_csv(\"ave_1998.csv\")",
    "ax = report.drop(\"Total\")[[\"expected\", \"actual\"]].plot.bar()",
    "ax.figure.savefig(\"ave_1998.png\", dpi=150)",
  ],
];
const ep13s11State = { cards: [] };

/** Episode 13, scene 11: a quarterly A vs E report in code. */
export const ep13Scene11 = {
  id: "ep13-s11",
  title: "The report in code",
  kind: "film",
  setup(ctx) {
    ep13s11State.cards = ep13s11Cards.map((lines) => ep13Code(ctx, lines, { x: 120, y: 110, width: 1360, size: 25 }));
  },
  beats: [
    {
      caption: "Do not rewrite what you have. Import the factor function from your own code file, then expected_next() takes each year's latest and applies one step: latest × (factor − 1).",
      more: {
        title: "Reusing earlier work",
        text: [
          "age_to_age is the function written for The Ladder: column sums over column sums. A notebook that imports it gives the same factors as the screen, and any later fix to it reaches every report.",
          "load_cas gives the triangle as known at the end of 1997 with the later cells blank; load_cas_full gives the whole square, including the held-back diagonals.",
          "expected_next appends a factor of 1.0 for the last age, so the oldest year expects nothing. Row by row it is the expected-payments formula of the earlier pages.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s11State.cards[0], 800),
    },
    {
      caption: "ave_report() sets expected beside actual, adds a total row, and computes A − E and its percentage of expected. Run it each quarter on fresh data and the report writes itself.",
      more: {
        title: "The report function",
        text: [
          "A pandas DataFrame holds the two columns. t.loc[\"Total\"] = t.sum() adds the total row before the differences are taken, so the total's A − E and percentage are computed the same way as every year's.",
          "Percentage of expected is 100 × (A − E) ÷ expected. Show it beside the money amount: a large percentage on a small base is not the same as a large gap.",
          "In a quarterly report the same function is called with the quarter's expected and actual payments, or with year-to-date totals.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13s11State.cards[0], 300);
        await sceneFadeIn(ctx, ep13s11State.cards[1], 800);
      },
    },
    {
      caption: `Run it on the back-test, then export: report.to_csv() saves the table and savefig() saves the chart. The total's percentage prints as ${ep13P(ep13Back.pct_total)}, as on the screen.`,
      more: {
        title: "Exporting tables and charts",
        text: [
          "The actual payment for each year is its cumulative paid on the 1998 diagonal, found at age 12 × (1998 − AY + 1), minus its cumulative paid at the end of 1997.",
          "report.round(1).to_csv(\"ave_1998.csv\") writes the table for anyone who opens it in a spreadsheet; ax.figure.savefig writes the chart of expected and actual bars by accident year.",
          "A notebook works at full precision, so some expected figures differ from the screen's in the last digits (the screen rounds each factor to four decimals first). The percentage of expected agrees to the precision shown.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13s11State.cards[1], 300);
        await sceneFadeIn(ctx, ep13s11State.cards[2], 800);
      },
    },
  ],
};
