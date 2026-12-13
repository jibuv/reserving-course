/**
 * scenes_code.js — episode 7, scene 10: the Cape Cod in Python: a weighted average with
 * arrays, one method built out of another (bf(..., elr=cape_cod_elr(...))), and the
 * chainladder package's CapeCod as the check.
 */

import { ep07T, ep07Years, ep07Premium, ep07Cc, ep07Cl, ep07X, ep07F, ep07M, ep07Paid, ep07ClRow, ep07CodeCard } from "./ep07_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep07Arr = (values) => `[${values.join(", ")}]`;
const ep07Code1 = [
  "import numpy as np",
  "",
  `paid = np.array(${ep07Arr(ep07Years.map(ep07Paid))})          # latest paid`,
  `premium = np.array(${ep07Arr(ep07Years.map((y) => ep07Premium[y]))})`,
  `cdf = np.array(${ep07Arr(ep07Years.map((y) => resText(ep07ClRow(y).cdf, 4).replace(/0+$/, "").replace(/\.$/, ".0")))})`,
  "",
  "used = premium / cdf                      # used-up premium",
  `elr = paid.sum() / used.sum()             # ${ep07F(ep07Cc.elr)}`,
  "ratio = paid / used                       # each year's own ratio",
  "same = np.average(ratio, weights=used)    # the same ELR",
];
const ep07Code2 = [
  "def cape_cod_elr(paid, premium, cdf):",
  "    used = premium / cdf",
  "    return paid.sum() / used.sum()",
  "",
  "def bf(paid, premium, cdf, elr):",
  "    unpaid = 1 - 1 / cdf",
  "    return unpaid * elr * premium          # reserve per year",
  "",
  "reserve = bf(paid, premium, cdf, elr=cape_cod_elr(paid, premium, cdf))",
  `print(reserve.round(2), reserve.sum().round(2))   # ... ${ep07M(ep07Cc.total_reserve)}`,
];
const ep07Code3 = [
  "import chainladder as cl",
  "",
  "cc = cl.CapeCod().fit(paid_tri, sample_weight=premium_tri)",
  `cc.apriori_              # the ELR from the data: ${ep07F(ep07Cc.elr)}`,
  `cc.ibnr_.sum()           # the reserve: ${ep07M(ep07Cc.total_reserve)}`,
  "",
  `cl.CapeCod(decay=${resText(ep07X.decay.example_decay, 1)})   # generalised: nearby years count more`,
];
const ep07s10State = { cards: [], check: null };

/** Episode 7, scene 10: in Python. */
export const ep07Scene10 = {
  id: "ep07-s10",
  title: "The Cape Cod in Python",
  kind: "film",
  setup(ctx) {
    ep07s10State.cards = [
      ep07CodeCard(ctx, ep07Code1, { y: 110, size: 24 }),
      ep07CodeCard(ctx, ep07Code2, { y: 110, size: 24 }),
      ep07CodeCard(ctx, ep07Code3, { y: 110, size: 26 }),
    ];
    const check = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, check, `chainladder: ELR ${ep07F(ep07Cc.elr)} · reserve ${ep07M(ep07Cc.total_reserve)} ✓`, 800, 560, { anchor: "middle", size: 32, tone: "right" });
    ep07s10State.check = check;
  },
  beats: [
    {
      caption: "In the notebook the Cape Cod ELR is two lines of NumPy: divide premium by CDF, then total paid over total used-up. np.average with weights confirms the weighted average.",
      more: {
        title: "The arrays, line by line",
        text: [
          "A NumPy array holds one number per accident year. Arithmetic on arrays works year by year: premium / cdf divides each year's premium by its own CDF in one step, giving the four used-up premiums.",
          "paid.sum() / used.sum() is the pooled ratio. np.average(ratio, weights=used) multiplies each year's ratio by its weight, adds, and divides by the total weight: a weighted average. Both print the same ELR, which is the algebra of this episode checked by the computer.",
          `Python keeps every decimal, so used holds ${ep07Premium[2022]} ÷ ${resText(ep07ClRow(2022).cdf, 2)} = ${(ep07Premium[2022] / ep07ClRow(2022).cdf).toFixed(4).slice(0, -1)}…, not ${ep07M(ep07Cc.used_premium[2022])}. The ELR still rounds to ${ep07F(ep07Cc.elr)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s10State.cards[0], 800),
    },
    {
      caption: "Then build one method out of another: bf() takes the ELR as a parameter, and cape_cod_elr() supplies it. The Cape Cod is BF with a measured ELR.",
      more: {
        title: "One method out of another",
        text: [
          "bf(paid, premium, cdf, elr) is the function from The Compass: percentage unpaid × ELR × premium, year by year. It does not care where the ELR comes from.",
          `Passing elr=cape_cod_elr(paid, premium, cdf) turns it into the Cape Cod. Passing elr=${resText(ep07T.data.elr, 2)} or any a priori gives plain BF. Writing methods as small functions that feed each other is how your reserving code grows without copying.`,
          `The printed reserves are ${ep07Cc.rows.map((r) => ep07M(r.reserve)).join(", ")}, total ${ep07M(ep07Cc.total_reserve)}: the same as by hand, here even at full precision.`,
        ],
      },
      run: async (ctx) => {
        ep07s10State.cards[0].remove();
        await sceneFadeIn(ctx, ep07s10State.cards[1], 800);
      },
    },
    {
      caption: `Then the chainladder package checks you: CapeCod().fit(paid, sample_weight=premium). Its apriori_ holds the ELR, ${ep07F(ep07Cc.elr)}, and ibnr_ the reserve, ${ep07M(ep07Cc.total_reserve)}.`,
      more: {
        title: "What the package calls do",
        text: [
          "paid_tri is the paid triangle as a chainladder.Triangle; premium_tri holds each year's premium in the same shape. sample_weight is the package's name for the premium. CapeCod() first finds the development factors itself, the same volume-weighted factors as yours.",
          "apriori_ holds the ELR the data imply, repeated for every accident year. ibnr_ holds each year's reserve; on paid data that is everything still to pay.",
          `The decay= argument is the decay factor (1 by default, the plain Cape Cod), and trend= brings claims to one cost level. Check any package figure against your own functions before you trust it: ${ep07M(ep07Cl.total_reserve)} from the chain ladder, ${ep07M(ep07Cc.total_reserve)} from the Cape Cod.`,
        ],
      },
      run: async (ctx) => {
        ep07s10State.cards[1].remove();
        await sceneFadeIn(ctx, ep07s10State.cards[2], 800);
        await sceneFadeIn(ctx, ep07s10State.check, 600);
      },
    },
  ],
};
