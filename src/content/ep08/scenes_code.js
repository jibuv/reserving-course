/**
 * scenes_code.js — episode 8, scene 8: the two ledgers in Python: two aligned DataFrames
 * (case reserves and the ratio triangle by label alignment), a function that compares the
 * paid and incurred projections and flags large gaps, then strengthening and restating.
 */

import { ep08CodeCard, ep08M, ep08Cmp, ep08IncCl, ep08X, ep08Mult } from "./ep08_world.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep08Limit = resText(ep08Cmp.limit, 2);
const ep08Code1 = [
  "import numpy as np",
  "import pandas as pd",
  "",
  "# paid and incurred: same index (accident year), same columns (age)",
  "case = incurred - paid                # lines up by label, cell by cell",
  "p_to_i = (paid / incurred).round(4)   # the ratio triangle",
  "",
  "def latest(tri):",
  "    return tri.ffill(axis=1).iloc[:, -1]   # each row's last value",
  "",
  `print((latest(incurred) - latest(paid)).sum())   # ${resText(ep08IncCl.case_total, 1)}`,
];
const ep08Code2 = [
  "def ultimates(tri):",
  "    cols = tri.columns",
  "    f = [tri[b].sum() / tri.loc[tri[b].notna(), a].sum()",
  "         for a, b in zip(cols[:-1], cols[1:])]",
  "    cdf = np.append(np.cumprod(f[::-1])[::-1], 1.0)",
  "    age = tri.notna().sum(axis=1) - 1",
  "    return latest(tri) * cdf[age.to_numpy()]",
  "",
  `def compare(paid, incurred, limit=${ep08Limit}):`,
  "    out = pd.DataFrame({\"paid\": ultimates(paid),",
  "                        \"incurred\": ultimates(incurred)})",
  "    out[\"gap\"] = out[\"paid\"] - out[\"incurred\"]",
  "    out[\"gap_pct\"] = out[\"gap\"] / out[\"incurred\"]",
  "    out[\"flag\"] = out[\"gap_pct\"].abs() > limit",
  "    return out",
];
const ep08Code3 = [
  `k = ${ep08Mult}                                # today's case-reserve level`,
  "strong = incurred.copy()",
  "for ay in strong.index:                  # the latest diagonal only",
  "    age = strong.loc[ay].last_valid_index()",
  "    strong.loc[ay, age] = paid.loc[ay, age] + k * case.loc[ay, age]",
  "",
  "restated = paid + k * case               # Berquist-Sherman: every cell",
  "",
  "for name, tri in [(\"as is\", incurred), (\"strengthened\", strong),",
  "                  (\"restated\", restated)]:",
  "    total = (ultimates(tri) - latest(paid)).sum()",
  "    print(name, round(total, 2))",
];
const ep08s8State = { cards: [] };
const ep08Flagged = ep08Cmp.rows.filter((r) => r.flag).map((r) => `AY${r.year}`);

/** Episode 8, scene 8: in Python. */
export const ep08Scene8 = {
  id: "ep08-s8",
  title: "Two ledgers in Python",
  kind: "film",
  setup(ctx) {
    ep08s8State.cards = [
      ep08CodeCard(ctx, ep08Code1, { y: 110, size: 24 }),
      ep08CodeCard(ctx, ep08Code2, { y: 90, size: 22 }),
      ep08CodeCard(ctx, ep08Code3, { y: 110, size: 22 }),
    ];
  },
  beats: [
    {
      caption: "In the notebook the two ledgers are two DataFrames with the same years and ages, so incurred − paid and paid ÷ incurred line up cell by cell.",
      more: {
        title: "Two aligned triangles",
        text: [
          "When pandas subtracts or divides two DataFrames it lines them up by row label and column label first, then works cell by cell. Paid and incurred share their accident years and ages, so incurred - paid is the case-reserve triangle and paid / incurred the ratio triangle, with blank cells left blank.",
          "That alignment is what you want here. (In the link-ratio function you switched to plain arrays because there you wanted each column divided by its neighbour, not by itself.)",
          `latest() fills each row forward and takes the last column: each year's newest value. The open case reserves are latest(incurred) − latest(paid), which sums to ${ep08M(ep08IncCl.case_total)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep08s8State.cards[0], 800),
    },
    {
      caption: `A function compares the two methods year by year and flags any gap above ${resText(ep08Cmp.limit * 100, 0)}% of the incurred ultimate. On the Tiny Triangle it flags ${ep08Flagged.join(" and ")}.`,
      more: {
        title: "The comparison, line by line",
        text: [
          "ultimates() is the chain ladder you wrote before, returning each year's latest value times its CDF.",
          `compare() puts the two sets of ultimates side by side in one DataFrame, again aligned by accident year, then adds the gap, the gap as a share of the incurred ultimate, and a True/False flag where that share is bigger than the limit in either direction.`,
          `On the Tiny Triangle the shares are ${ep08Cmp.rows.map((r) => `${resText(r.gap_pct, 1)}%`).join(", ")}, so only ${ep08Flagged.join(" and ")} is flagged. A flag is not an answer: it tells you where to start asking why the ledgers disagree.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep08s8State.cards[0], 400);
        await sceneFadeIn(ctx, ep08s8State.cards[1], 800);
      },
    },
    {
      caption: "Strengthening and restating take a few lines each. Run all three triangles through the same function and the double count, and its cure, appear at once.",
      more: {
        title: "Strengthen, restate, compare",
        text: [
          "strong copies incurred and, in each row, raises only the last observed cell: last_valid_index() finds its age. restated applies the same level to every cell at once, which is the Berquist-Sherman case adjustment in one line.",
          `The loop prints the total reserve for each version. On screen, with the rounding rule, they are ${ep08M(ep08IncCl.total_with_case)}, ${ep08M(ep08X.strengthen.total)} and ${ep08M(ep08X.berquist_sherman.total)}. Python keeps every decimal, so its totals differ in the last digits, as the IBNR did (${ep08M(ep08X.full_precision_ibnr)} against ${ep08M(ep08IncCl.total_reserve)}).`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep08s8State.cards[1], 400);
        await sceneFadeIn(ctx, ep08s8State.cards[2], 800);
      },
    },
  ],
};
