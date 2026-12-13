/**
 * scenes_ladder.js — episode 4, scenes 3 and 4: weighted against simple averages, and the
 * ladder itself (the showpiece): every empty cell filled one factor at a time.
 */

import { ep04T, ep04Triangle, ep04Equation, ep04F, ep04M, ep04Cl, ep04Projected, ep04Years } from "./ep04_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep04Avg = ep04T.simple_average["12_24"];
const ep04s3F1 = ep04Cl.factors[0];
const ep04f3 = ep04Cl.factors[2];
const ep04Weights = ep04s3F1.years.map((y) => ep04T.data.paid[y][0]);
const ep04s3State = { tri: null, panel: null };

/** Draw the three link ratios and their weight bars on the right. */
function ep04s3Panel(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Link ratio, 12 → 24", 1130, 200, { size: 24 });
  sceneText(ctx, g, "Weight (12-month paid)", 1130, 420, { size: 24 });
  ep04s3F1.years.forEach((y, i) => {
    sceneText(ctx, g, `${y}: ${ep04F(ep04Avg.ratios[i])}`, 1130, 250 + i * 44, { tone: "factor", size: 30 });
    const w = ep04Weights[i];
    ctx.el("rect", { x: 1230, y: 444 + i * 46, width: w * 1.3, height: 30, rx: 6, style: "fill:var(--tone-paid);fill-opacity:0.8" }, g);
    sceneText(ctx, g, `${y}`, 1130, 468 + i * 46, { size: 24 });
    sceneText(ctx, g, `${w}/${ep04s3F1.den}`, 1242 + w * 1.3, 468 + i * 46, { size: 22 });
  });
  return g;
}

/** Episode 4, scene 3: weighted or simple. */
export const ep04Scene3 = {
  id: "ep04-s3",
  title: "Weighted or simple?",
  kind: "film",
  setup(ctx) {
    ep04s3State.tri = ep04Triangle(ctx, { cellW: 150 });
    ep04s3State.panel = ep04s3Panel(ctx);
  },
  beats: [
    {
      caption: `Each year's own ratio from 12 to 24 differs: ${ep04Avg.ratios.map(ep04F).join(", ").replace(/, ([^,]+)$/, " and $1")}. These are the link ratios you met on the grid.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s3State.panel, 700),
    },
    {
      caption: `Their simple average is ${ep04F(ep04Avg.average)}. The column-sum factor, ${ep04F(ep04s3F1.f)}, is a volume-weighted average instead.`,
      more: {
        title: "The column-sum factor is a weighted average",
        text: [
          `Simple average: (${ep04Avg.ratios.map(ep04F).join(" + ")}) ÷ 3 = ${ep04F(ep04Avg.average)}. Every year counts the same.`,
          `Each 24-month value is its 12-month value times its own ratio: ${ep04s3F1.years.map((y, i) => `${ep04T.data.paid[y][1]} = ${ep04Weights[i]} × ${ep04F(ep04Avg.ratios[i])}`).join("; ")} (to rounding).`,
          `So ${ep04s3F1.num} ÷ ${ep04s3F1.den} = ${ep04s3F1.years.map((y, i) => `(${ep04Weights[i]} ÷ ${ep04s3F1.den}) × ${ep04F(ep04Avg.ratios[i])}`).join(" + ")}. Each ratio is multiplied by a weight, its year's share of the 12-month column, and the weights add up to 1. That is a volume-weighted average.`,
        ],
      },
      run: async (ctx) => {
        await ep04Equation(ctx, ["simple average", "=", [ep04F(ep04Avg.average), "factor"]], { x: 330, y: 580, size: 40 });
        await ep04Equation(ctx, ["volume-weighted", "=", [ep04F(ep04s3F1.f), "factor"]], { x: 330, y: 650, size: 40 });
      },
    },
    {
      caption: `Bigger years count for more: AY2023's ${ep04Weights[2]} weighs more than AY2021's ${ep04Weights[0]}. With similar volumes the two averages agree; with very different volumes they part.`,
      more: {
        title: "Which average to use",
        text: [
          "The volume-weighted factor is the chain ladder's standard choice: a large year, with many claims, gives steadier evidence than a small one, so it should count for more.",
          "A simple average lets a tiny year with one unusual claim pull the factor as hard as a big year. When volumes are close, as here, the two barely differ. When one year is far smaller, prefer the weighted factor, or look at why the small year is different. Choosing between averages is the subject of the next station on the line.",
        ],
      },
      run: (ctx) => Promise.all(ep04s3State.tri.light("cells", ep04s3F1.years.map((y) => [y, 0]), "paid", 0.25).map((s) => sceneFadeIn(ctx, s, 600))),
    },
    {
      caption: `The last step has one year only. AY2021's own ratio, ${ep04f3.num} ÷ ${ep04f3.den} = ${ep04F(ep04f3.f)}, is the factor from 36 to 48 months.`,
      run: async (ctx) => {
        ep04s3State.tri.clearLights();
        await Promise.all(ep04s3State.tri.light("cells", [[2021, 2], [2021, 3]]).map((s) => sceneFadeIn(ctx, s, 500)));
      },
    },
  ],
};

const ep04s4State = { tri: null };
const ep04s4Fs = ep04Cl.factors.map((f) => f.f);
const ep04Step = (year, j) => `${ep04M(ep04Projected[year][j])} × ${ep04F(ep04s4Fs[j])} = ${ep04M(ep04Projected[year][j + 1])}`;

/** Fill one row's empty cells, one rung at a time. */
async function ep04Climb(ctx, year) {
  const row = ep04T.data.paid[year];
  for (let j = row.length; j < 4; j += 1) {
    await ep04s4State.tri.fill(year, j, ep04Projected[year][j], { ms: 900 });
    await ctx.wait(250);
  }
}

/** Episode 4, scene 4: the ladder. */
export const ep04Scene4 = {
  id: "ep04-s4",
  title: "The ladder",
  kind: "film",
  setup(ctx) {
    ep04s4State.tri = ep04Triangle(ctx);
    ep04s4Fs.forEach((f, j) => sceneText(ctx, ctx.root, `× ${ep04F(f)}`, 330 + (j + 1) * 170, 516, { anchor: "middle", tone: "factor", size: 26 }));
  },
  beats: [
    {
      caption: `Now climb. AY2022 stands at ${ep04T.data.paid["2022"][2]} after 36 months; one step at ${ep04F(ep04s4Fs[2])} takes it to ${ep04M(ep04Projected["2022"][3])}.`,
      run: (ctx) => ep04Climb(ctx, "2022"),
    },
    {
      caption: `AY2023 climbs two rungs: ${ep04Step("2023", 1)}, then ${ep04Step("2023", 2)}.`,
      run: (ctx) => ep04Climb(ctx, "2023"),
    },
    {
      caption: `AY2024 climbs all three: ${ep04Step("2024", 0)}, then × ${ep04F(ep04s4Fs[1])} = ${ep04M(ep04Projected["2024"][2])}, then × ${ep04F(ep04s4Fs[2])} = ${ep04M(ep04Projected["2024"][3])}.`,
      more: {
        title: "Each rung, written out",
        text: [
          `AY2024 starts at ${ep04T.data.paid["2024"][0]} at 12 months.`,
          `12 → 24: ${ep04Step("2024", 0)}. 24 → 36: ${ep04Step("2024", 1)}. 36 → 48: ${ep04Step("2024", 2)}.`,
          "Each new cell uses the value just written, rounded to two decimals, so anyone checking with a calculator gets the same figures. The cells are estimates, drawn outlined, not payments that have happened.",
        ],
      },
      run: (ctx) => ep04Climb(ctx, "2024"),
    },
    {
      caption: "The last column now holds each year's ultimate: what it is expected to cost once every claim is settled. This filling-in is a projection.",
      run: (ctx) => sceneFadeIn(ctx, ep04s4State.tri.light("col", 3, "ultimate", 0.2)[0], 700),
    },
  ],
};

/** Every year, for tests that check the ladder covers the triangle. */
export const ep04LadderYears = ep04Years;
