/**
 * decisions_b.js — episode 7's third and fourth decision points: why the Cape Cod reserves
 * AY2024 below BF, and whether a year's premium should be adjusted to today's rate level
 * before pooling (the illustrative 5% rate rise).
 */

import { ep07T, ep07Years, ep07Premium, ep07Cc, ep07Bf, ep07X, ep07F, ep07M, ep07ClRow, ep07Equation } from "./ep07_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep07PriorPctD = `${Math.round(ep07T.data.elr * 100)}%`;
const ep07Bf24 = ep07Bf.rows[3];
const ep07Cc24 = ep07Cc.rows[3];
const ep07W24 = ep07X.weights.rows[3];
const ep07d3State = { widget: null };

/** Decision 3: BF or Cape Cod for AY2024. */
export const ep07Decision3 = {
  id: "ep07-d3",
  title: "BF against Cape Cod for AY2024",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `AY2024 · premium ${ep07Premium[2024]} · CDF ${ep07F(ep07ClRow(2024).cdf)} · % unpaid ${ep07F(ep07Cc24.unpaid)}`, 160, 150, { size: 30 });
    sceneText(ctx, ctx.root, `BF at ${ep07PriorPctD}:`, 160, 230, { size: 32 });
    sceneText(ctx, ctx.root, `reserve ${ep07M(ep07Bf24.reserve)}`, 640, 230, { size: 34, tone: "reserve" });
    sceneText(ctx, ctx.root, `Cape Cod at ${ep07F(ep07Cc.elr)}:`, 160, 300, { size: 32 });
    sceneText(ctx, ctx.root, `reserve ${ep07M(ep07Cc24.reserve)}`, 640, 300, { size: 34, tone: "reserve" });
    ep07d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `For AY2024, BF at the a priori ${ep07PriorPctD} reserves ${ep07M(ep07Bf24.reserve)}; the Cape Cod reserves ${ep07M(ep07Cc24.reserve)}. Both use the same percentage unpaid, ${ep07F(ep07Cc24.unpaid)}.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Why is the Cape Cod's reserve for AY2024 lower?",
      run: (ctx) => decisionChoice(ctx, ep07d3State.widget, {
        prompt: "Why is the Cape Cod's reserve for AY2024 lower?", answer: "elr",
        options: [
          { id: "cdf", label: "It uses a smaller CDF", hint: `No: both use the CDF ${ep07F(ep07ClRow(2024).cdf)}, so both have the same percentage unpaid, ${ep07F(ep07Cc24.unpaid)}.` },
          { id: "elr", label: `Its ELR is below ${ep07PriorPctD}` },
          { id: "weight", label: "AY2024 weighs the most", hint: `AY2024 has the smallest weight, ${ep07F(ep07W24.weight)}. Weights shape the shared ELR; they do not enter the reserve directly.` },
          { id: "paid", label: "It ignores AY2024's paid", hint: "No: AY2024's paid is in the pool that sets the ELR, and in its ultimate. The reserve differs only through the ELR." },
        ],
        x: 170, y: 420, width: 610, height: 80, gap: 40, perRow: 2,
      }),
    },
    {
      caption: `Only the ELR differs: ${ep07F(ep07Cc24.unpaid)} × ${ep07M(ep07Bf24.expected)} = ${ep07M(ep07Bf24.reserve)} at ${ep07PriorPctD}, against ${ep07F(ep07Cc24.unpaid)} × ${ep07M(ep07Cc24.expected)} = ${ep07M(ep07Cc24.reserve)} at ${ep07F(ep07Cc.elr)}.`,
      more: {
        title: "BF or Cape Cod?",
        text: [
          `Expected claims: ${ep07F(ep07T.data.elr)} × ${ep07Premium[2024]} = ${ep07M(ep07Bf24.expected)} for BF, ${ep07F(ep07Cc.elr)} × ${ep07Premium[2024]} = ${ep07M(ep07Cc24.expected)} for the Cape Cod. The percentage unpaid, ${ep07F(ep07Cc24.unpaid)}, is the same, so the reserves differ by ${ep07F(ep07Cc24.unpaid)} × ${ep07M(resMoney(ep07Bf24.expected - ep07Cc24.expected))} = ${ep07M(resMoney(ep07Bf24.reserve - ep07Cc24.reserve))}.`,
          "Which to prefer? The Cape Cod when the years in the triangle are comparable and there are enough of them to say something about the loss ratio. BF with an a priori when they are not: very few years, a changed product or prices, or a book too small to trust its own ratio. Then the a priori from pricing or a business plan is the better evidence.",
          "And never feed BF an ELR that came from the same triangle while calling it an a priori: that is the Cape Cod in disguise, without its weights.",
        ],
      },
      run: async (ctx) => {
        ep07d3State.widget.replaceChildren();
        await ep07Equation(ctx, [`BF: `, [ep07F(ep07Cc24.unpaid), "factor"], "×", [ep07M(ep07Bf24.expected), "premium"], "=", [ep07M(ep07Bf24.reserve), "reserve"]], { x: 170, y: 480, size: 38 });
        await ep07Equation(ctx, [`Cape Cod: `, [ep07F(ep07Cc24.unpaid), "factor"], "×", [ep07M(ep07Cc24.expected), "premium"], "=", [ep07M(ep07Cc24.reserve), "reserve"]], { x: 170, y: 570, size: 38 });
      },
    },
  ],
};

const ep07OlD = ep07X.on_level;
const ep07RisePctD = `${Math.round(ep07OlD.change * 100)}%`;
const ep07Olf = ep07F(ep07OlD.factor[2021]);
const ep07Down = resMoney(ep07Premium[2021] / ep07OlD.factor[2021]);
const ep07d4State = { widget: null };

/** Decision 4: should this year's premium be adjusted first? */
export const ep07Decision4 = {
  id: "ep07-d4",
  title: "Should this year's premium be adjusted first?",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Illustration: rates +${ep07RisePctD} from 1 January ${ep07OlD.year}`, 160, 110, { size: 30, tone: "accent" });
    const cols = [560, 780, 1000, 1220];
    ep07Years.forEach((y, j) => sceneText(ctx, ctx.root, `${y}`, cols[j], 190, { anchor: "middle", size: 28 }));
    sceneText(ctx, ctx.root, "Premium", 160, 250, { size: 26, tone: "premium" });
    sceneText(ctx, ctx.root, "Prices", 160, 310, { size: 26, tone: "accent" });
    ep07Years.forEach((y, j) => {
      sceneText(ctx, ctx.root, `${ep07Premium[y]}`, cols[j], 250, { anchor: "middle", size: 30, tone: "premium" });
      sceneText(ctx, ctx.root, y < ep07OlD.year ? "old" : "today's", cols[j], 310, { anchor: "middle", size: 28, tone: "accent" });
    });
    ep07d4State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2021's premium, ${ep07Premium[2021]}, was charged before the rise. You are about to pool it with AY2024's, which was sold at today's prices.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Should AY2021's premium be adjusted before pooling?",
      run: (ctx) => decisionChoice(ctx, ep07d4State.widget, {
        prompt: "Should AY2021's premium be adjusted before pooling?", answer: "up",
        options: [
          { id: "keep", label: `No: keep ${ep07Premium[2021]}`, hint: `${ep07Premium[2021]} is right for the accounts, but pooling compares loss ratios. At old prices AY2021's ratio looks worse than today's business would.` },
          { id: "down", label: `Yes: ÷ ${ep07Olf} = ${ep07M(ep07Down)}`, hint: "Wrong way round. Prices went up, so the same policies sold today would bring in more premium, not less." },
          { id: "up", label: `Yes: × ${ep07Olf} = ${ep07M(ep07OlD.premium[2021])}` },
          { id: "other", label: "No: adjust AY2024 instead", hint: "AY2024 is already at today's prices. Bring the old years up to today's level, so the ELR fits the business you are reserving." },
        ],
        x: 170, y: 400, width: 610, height: 80, gap: 40, perRow: 2,
      }),
    },
    {
      caption: `Yes. On-level premium puts every year at today's prices: ${ep07Premium[2021]} × ${ep07Olf} = ${ep07M(ep07OlD.premium[2021])}, and ${ep07Premium[2022]} × ${ep07Olf} = ${ep07M(ep07OlD.premium[2022])}. Only then pool.`,
      more: {
        title: "On-level premium",
        text: [
          `On-level premium is premium restated at today's rate level: what the same policies would have brought in at today's prices. Here every policy sold before 1 January ${ep07OlD.year} is ${ep07RisePctD} below today's price, so the factor is ${ep07Olf}.`,
          `${ep07Premium[2021]} × ${ep07Olf} = ${ep07M(ep07OlD.premium[2021])}; ${ep07Premium[2022]} × ${ep07Olf} = ${ep07M(ep07OlD.premium[2022])}; AY2023 and AY2024 keep ${ep07Premium[2023]} and ${ep07Premium[2024]}.`,
          "In practice prices change several times, by different amounts and part-way through a year, so each year gets its own factor from the history of rate changes. The idea stays the same: compare every year at one price level.",
        ],
      },
      run: async (ctx) => {
        ep07d4State.widget.replaceChildren();
        await ep07Equation(ctx, ["AY2021: ", [`${ep07Premium[2021]}`, "premium"], "×", [ep07Olf, "accent"], "=", [ep07M(ep07OlD.premium[2021]), "premium"]], { x: 170, y: 470, size: 38 });
        await ep07Equation(ctx, ["AY2022: ", [`${ep07Premium[2022]}`, "premium"], "×", [ep07Olf, "accent"], "=", [ep07M(ep07OlD.premium[2022]), "premium"]], { x: 170, y: 560, size: 38 });
      },
    },
  ],
};
