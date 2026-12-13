/**
 * scenes_code.js — episode 6, scene 8: the same methods in Python. Join a premium table, write
 * a BF function with the ELR as a parameter, compare methods in a table and a grouped bar
 * chart, then check with the chainladder package's BornhuetterFerguson and Benktander.
 */

import { ep06X, ep06Code, ep06M, ep06E, ep06Prem, ep06Years, ep06Bf, ep06BkRow } from "./ep06_world.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep06s8Join = [
  "latest = tri.ffill(axis=1).iloc[:, -1]      # latest paid per year",
  "age = tri.notna().sum(axis=1) - 1           # position of that age",
  `premium = pd.Series([${ep06Years.map((y) => ep06Prem[y]).join(", ")}],`,
  "                    index=tri.index, name=\"premium\")",
  "table = pd.DataFrame({\"paid\": latest, \"cdf\": cdf[age.values]},",
  "                     index=tri.index)",
  "table = table.join(premium)                 # match on accident year",
];
const ep06s8Func = [
  `def bf_reserve(table, elr=${ep06E}):`,
  "    unpaid = 1 - 1 / table[\"cdf\"]",
  "    return unpaid * elr * table[\"premium\"]",
  "",
  "compare = pd.DataFrame({",
  "    \"chain ladder\": table[\"paid\"] * (table[\"cdf\"] - 1),",
  "    \"BF\": bf_reserve(table),",
  `    "ELR method": ${ep06E} * table["premium"] - table["paid"],`,
  "})",
  "compare.plot.bar()                # grouped bars, one group per year",
];
const ep06s8Pkg = [
  "import chainladder as cl",
  `bf = cl.BornhuetterFerguson(apriori=${ep06E})`,
  "bf.fit(tri_cl, sample_weight=premium_cl)",
  `bk = cl.Benktander(apriori=${ep06E}, n_iters=2)`,
  "bk.fit(tri_cl, sample_weight=premium_cl)",
  `bf.ibnr_.sum()       # ${ep06M(ep06Bf.total_reserve)}`,
  `bk.ultimate_         # AY2024: ${ep06M(ep06BkRow(2024).ultimate)}`,
];
const ep06s8State = { cards: [] };

/** Episode 6, scene 8: hand, code, package. */
export const ep06Scene8 = {
  id: "ep06-s8",
  title: "Hand, code, package",
  kind: "film",
  setup(ctx) {
    ep06s8State.cards = [ep06s8Join, ep06s8Func, ep06s8Pkg].map((lines) => ep06Code(ctx, lines, { y: 120 }));
  },
  beats: [
    {
      caption: "In the notebook you first join a premium table to the triangle's latest values: one row per accident year, with paid, CDF and premium side by side.",
      more: {
        title: "Joining the premium table, line by line",
        text: [
          "tri is the paid triangle as a pandas DataFrame, one row per accident year, and cdf the array of CDFs per age from your chain-ladder function of The Ladder.",
          "Line 1 takes each row's last filled value, the latest paid. Line 2 counts the filled cells to find the position of that latest age, so cdf[age.values] picks each year's own CDF.",
          "Premium lives in its own table, indexed by accident year. join lines rows up by that index, so a year can never be matched with another year's premium, even if one table is sorted differently. Always check the joined table has no missing premium before going on.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s8State.cards[0], 800),
    },
    {
      caption: `Then a function with a parameter: bf_reserve(table, elr=${ep06E}). Change the ELR in one place; a comparison table and a grouped bar chart put the methods side by side.`,
      more: {
        title: "A function with a parameter",
        text: [
          `elr=${ep06E} is a default: bf_reserve(table) uses ${ep06E}, and bf_reserve(table, elr=${resText(ep06X.shift.to_pct / 100, 2)}) tries another prior without touching the code. That is how you show what a different ELR would do, trap one of this episode.`,
          "The DataFrame compare holds one column per method and one row per year. Its plot.bar() draws a grouped bar chart: a group of bars for each year, one bar per method, the picture you saw for the four methods.",
          `Python keeps 1 ÷ CDF unrounded, so AY2022's BF reserve prints with a last digit that can differ from the screen; the total is ${ep06M(ep06Bf.total_reserve)} either way.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep06s8State.cards[0], 300);
        await sceneFadeIn(ctx, ep06s8State.cards[1], 800);
      },
    },
    {
      caption: `Finally the chainladder package checks you: BornhuetterFerguson gives the same ${ep06M(ep06Bf.total_reserve)}, and Benktander with n_iters=2 the same ${ep06M(ep06BkRow(2024).ultimate)} for AY2024.`,
      more: {
        title: "What the package calls do",
        text: [
          "tri_cl is the paid triangle as a chainladder.Triangle and premium_cl the premium as a triangle's latest diagonal, one value per accident year. sample_weight is how the package receives the premium.",
          "apriori is the ELR. BornhuetterFerguson computes percentage unpaid × apriori × premium from the triangle's own development pattern. Benktander with n_iters=1 is BF itself; n_iters=2 is one more step, the Benktander you computed by hand.",
          "On a paid triangle the package's ibnr_ is ultimate minus paid: the whole reserve. As always, the package is a check on your own code, and both are checks on your hand calculation.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep06s8State.cards[1], 300);
        await sceneFadeIn(ctx, ep06s8State.cards[2], 800);
      },
    },
  ],
};
