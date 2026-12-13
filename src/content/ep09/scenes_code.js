/**
 * scenes_code.js — episode 9, scene 10: the price tag in Python: date arithmetic (accident
 * year, payment year, age), an inflation index as a pandas Series, a reusable
 * adjust_for_inflation() that applies the index along the diagonals, and the whole route.
 */

import { ep09X, ep09D, ep09CodeCard, ep09F, ep09M, ep09Step, ep09List, ep09Ix } from "./ep09_world.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";

const ep09Dt = ep09X.dates;
const ep09IxYears = Object.keys(ep09Ix);
const ep09q = (items) => items.map((x) => `"${x}"`).join(", ");

const ep09Code1 = [
  "import pandas as pd",
  "",
  "pay = pd.DataFrame({",
  `    "accident": pd.to_datetime([${ep09q(ep09Dt.map((d) => d.accident))}]),`,
  `    "paid_on":  pd.to_datetime([${ep09q(ep09Dt.map((d) => d.paid))}]),`,
  "})",
  "pay[\"ay\"] = pay[\"accident\"].dt.year           # accident year",
  "pay[\"cy\"] = pay[\"paid_on\"].dt.year            # payment (calendar) year",
  `pay["age"] = 12 * (pay["cy"] - pay["ay"] + 1)   # ${ep09Dt.map((d) => d.age).join(", ")} months`,
  `pay["days"] = (pay["paid_on"] - pay["accident"]).dt.days   # ${ep09Dt.map((d) => d.days).join(", ")}`,
];
const ep09Code2 = [
  `years = pd.RangeIndex(${ep09IxYears[0]}, ${Number(ep09IxYears[ep09IxYears.length - 1]) + 1}, name="year")`,
  `index = pd.Series(100 * ${ep09Step} ** (years - ${ep09IxYears[0]}), index=years)`,
  `# ${ep09IxYears.map((y) => ep09M(ep09Ix[y])).join(", ")}`,
  "",
  "to_2024 = index[2024] / index       # the factor that brings each year to 2024",
  `# ${ep09IxYears.slice(0, 4).map((y) => `${y}: ${ep09F(ep09D.to_base[y])}`).join(", ")}`,
];
const ep09Code3 = [
  "def adjust_for_inflation(inc, index, base=2024, back=False):",
  "    \"\"\"Restate each payment in base-year money, by its payment year.",
  "    back=True undoes it: from base-year money to each payment year's.\"\"\"",
  "    ages = inc.columns.to_numpy()                      # 12, 24, 36, 48",
  "    pay_year = inc.index.to_numpy()[:, None] + ages // 12 - 1",
  "    level = index.reindex(pay_year.ravel()).to_numpy().reshape(pay_year.shape)",
  "    factor = index[base] / level                       # one factor per diagonal",
  "    return inc / factor if back else inc * factor",
];
const ep09Code4 = [
  "inc = paid.diff(axis=1).fillna(paid)              # incremental payments",
  "real = adjust_for_inflation(inc, index)           # 2024 money",
  "real_cum = real.cumsum(axis=1)                    # re-cumulate; blanks stay blank",
  "cols = real_cum.columns",
  "f = [real_cum[b].sum() / real_cum.loc[real_cum[b].notna(), a].sum()",
  `     for a, b in zip(cols[:-1], cols[1:])]         # ${ep09D.factors.map((x) => ep09F(x.f)).join(", ")}`,
  "full = real_cum.copy()",
  "for j in range(1, len(cols)):",
  "    full.iloc[:, j] = full.iloc[:, j].fillna(full.iloc[:, j - 1] * f[j - 1])",
  "future = full.diff(axis=1).where(real_cum.isna())  # future payments only",
  "nominal = adjust_for_inflation(future, index, back=True)",
  `nominal.sum().sum()                               # ${ep09M(ep09D.total)}`,
];
const ep09s10State = { cards: [] };

/** Episode 9, scene 10: in Python. */
export const ep09Scene10 = {
  id: "ep09-s10",
  title: "The price tag in Python",
  kind: "film",
  setup(ctx) {
    ep09s10State.cards = [
      ep09CodeCard(ctx, ep09Code1, { y: 110, size: 23 }),
      ep09CodeCard(ctx, ep09Code2, { y: 150, size: 24 }),
      ep09CodeCard(ctx, ep09Code3, { y: 130, size: 23 }),
      ep09CodeCard(ctx, ep09Code4, { y: 90, size: 22 }),
    ];
  },
  beats: [
    {
      caption: "Dates first. From an accident date and a payment date, pandas gives the accident year, the payment year and the development age in three short lines.",
      more: {
        title: "Date arithmetic, line by line",
        text: [
          "pd.to_datetime turns text such as 2023-03-03 into dates pandas can calculate with. The .dt accessor reaches inside a column of dates: .dt.year is the calendar year of each one.",
          `The accident year of the crash on ${ep09Dt[0].accident} is ${ep09Dt[0].ay}. Its payment on ${ep09Dt[1].paid} falls in ${ep09Dt[1].cy}, so it sits at age 12 × (${ep09Dt[1].cy} − ${ep09Dt[1].ay} + 1) = ${ep09Dt[1].age} months: the cell on the ${ep09Dt[1].cy} diagonal.`,
          `Subtracting two dates gives a time span; .dt.days turns it into days: ${ep09List(ep09Dt.map((d) => `${d.days}`))}. That is the reporting and settlement delay of episode 1, measured.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s10State.cards[0], 800),
    },
    {
      caption: "An index is naturally a pandas Series: one price level per year, labelled by the year. Dividing by it gives every year's factor to 2024 at once.",
      more: {
        title: "The index as a Series",
        text: [
          `pd.RangeIndex gives the years ${ep09IxYears[0]} to ${ep09IxYears[ep09IxYears.length - 1]}; years − ${ep09IxYears[0]} counts the years since the start, and ${ep09Step} to that power compounds the price rise. The Series is labelled by year, so index[2024] reads one level.`,
          `index[2024] / index divides one number by the whole Series: ${ep09F(ep09D.to_base["2021"])} for 2021 down to ${ep09F(ep09D.to_base["2024"])} for 2024. The index runs past 2024 so that future payments can be re-inflated later. The notebook keeps full precision; the screen rounds to four decimals.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep09s10State.cards[0], 300);
        await sceneFadeIn(ctx, ep09s10State.cards[1], 800);
      },
    },
    {
      caption: "Then one reusable function, adjust_for_inflation(): it finds every cell's payment year, looks up its index level, and multiplies along the diagonals. back=True re-inflates.",
      more: {
        title: "Applying an index along the diagonals",
        text: [
          "The triangle has accident years as its row labels and ages as its columns. inc.index.to_numpy()[:, None] stands the years in a column; adding ages // 12 − 1 to it spreads them into a grid: every cell's payment year, the same along each diagonal.",
          "index.reindex(...) looks up the price level for each of those years in one go (a year missing from the index gives a blank). Dividing the base year's level by it gives each cell's factor.",
          "Multiplying the triangle by that grid restates every payment in base-year money; dividing undoes it. Blank cells stay blank.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep09s10State.cards[1], 300);
        await sceneFadeIn(ctx, ep09s10State.cards[2], 800);
      },
    },
    {
      caption: `The whole route in a dozen lines: deflate, re-cumulate, chain ladder, fill the lower triangle, keep the future steps, re-inflate them, add up. It prints ${ep09M(ep09D.total)}.`,
      more: {
        title: "The route, line by line",
        text: [
          "paid.diff(axis=1) takes each cell minus the one before; fillna(paid) puts the first column back. cumsum(axis=1) re-cumulates, and blanks stay blank.",
          `The factors are column sums, as on The Ladder: ${ep09List(ep09D.factors.map((x) => ep09F(x.f)))}. The loop fills each empty cell from the cell to its left. diff again gives the steps, and where(real_cum.isna()) keeps only the future ones.`,
          `adjust_for_inflation(..., back=True) puts each future payment into the money of its own payment year, and the double sum adds them: ${ep09M(ep09D.total)}, the figure you worked out by hand.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep09s10State.cards[2], 300);
        await sceneFadeIn(ctx, ep09s10State.cards[3], 800);
      },
    },
  ],
};
