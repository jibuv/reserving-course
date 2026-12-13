/**
 * scenes_cdf.js — episode 4, scenes 5 and 6: the cumulative development factor as a
 * shortcut for the ladder, then reserves and how far each year has developed.
 */

import { ep04T, ep04Triangle, ep04Equation, ep04F, ep04M, ep04Cl, ep04Row, ep04Years } from "./ep04_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep04s5Fs = ep04Cl.factors.map((f) => f.f);
const ep04Cdf = ep04Cl.cdf;
const ep04Ay24 = ep04Row(2024);
const ep04s5State = { tri: null, cdfRow: null, eq: null };

/** Episode 4, scene 5: the CDF. */
export const ep04Scene5 = {
  id: "ep04-s5",
  title: "The shortcut: one CDF",
  kind: "film",
  setup(ctx) {
    ep04s5State.tri = ep04Triangle(ctx);
    ep04s5State.cdfRow = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, ep04s5State.cdfRow, "CDF", 306, 518, { anchor: "end", tone: "factor", size: 28 });
    ep04T.ages.forEach((a, j) => sceneText(ctx, ep04s5State.cdfRow, ep04F(ep04Cdf[`${a}`]), 330 + j * 170 + 85, 518, { anchor: "middle", tone: "factor", size: 32 }));
  },
  beats: [
    {
      caption: `Climbing three rungs is the same as multiplying the three factors first: ${ep04s5Fs.map(ep04F).join(" × ")} = ${ep04F(ep04Cdf["12"])}.`,
      run: async (ctx) => {
        ep04s5State.eq = await ep04Equation(ctx, [[ep04F(ep04s5Fs[0]), "factor"], "×", [ep04F(ep04s5Fs[1]), "factor"], "×", [ep04F(ep04s5Fs[2]), "factor"], "=", [ep04F(ep04Cdf["12"]), "factor"]], { x: 330, y: 630 });
      },
    },
    {
      caption: "That product is the cumulative development factor, or CDF: the factor from one age all the way to ultimate. Each age has its own.",
      more: {
        title: "Building the CDFs from the oldest age down",
        text: [
          `At 48 months there is nothing left to develop (no tail yet), so the CDF is ${ep04F(ep04Cdf["48"])}.`,
          `At 36 months one step remains: ${ep04F(ep04s5Fs[2])} × ${ep04F(ep04Cdf["48"])} = ${ep04F(ep04Cdf["36"])}.`,
          `At 24 months: ${ep04F(ep04s5Fs[1])} × ${ep04F(ep04Cdf["36"])} = ${ep04F(ep04Cdf["24"])}. At 12 months: ${ep04F(ep04s5Fs[0])} × ${ep04F(ep04Cdf["24"])} = ${ep04F(ep04Cdf["12"])}.`,
          "Working from the oldest age down means each CDF reuses the one after it, so you only ever multiply two numbers. Each product is rounded to four decimals.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s5State.cdfRow, 800),
    },
    {
      caption: `So ultimate = latest × CDF. AY2024: ${ep04Ay24.latest} × ${ep04F(ep04Ay24.cdf)} = ${ep04M(ep04Ay24.ultimate)}, the same as the ladder.`,
      more: {
        title: "Rounding, and why Python can differ in the last digit",
        text: [
          "Every figure on screen is computed from the rounded figures beside it: factors and CDFs to four decimals, amounts to two. A learner with a calculator then gets exactly what the screen shows.",
          "Python keeps every decimal until the end, so its answers can differ in the last digit or two. On the paid triangle the factors happen to be exact, so both agree. On incurred data they will not quite: you will see 91.62 here and 91.55 in the notebook. Both are right; they round at different moments.",
        ],
      },
      run: async (ctx) => {
        if (ep04s5State.eq) ep04s5State.eq.group.remove();
        await ep04Equation(ctx, ["ultimate", "=", [`${ep04Ay24.latest}`, "paid"], "×", [ep04F(ep04Ay24.cdf), "factor"], "=", [ep04M(ep04Ay24.ultimate), "ultimate"]], { x: 330, y: 630 });
      },
    },
  ],
};

const ep04s6State = { bars: null, dev: null, tri: null };
const ep04Rows = ep04Cl.rows;
const ep04Max = Math.max(...ep04Rows.map((r) => r.ultimate));

/** Bars for reserves (magenta on top of paid) and the % developed labels. */
function ep04s6Bars(ctx) {
  const g = ctx.el("g", {});
  const dev = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Paid to date and reserve, AED thousands", 260, 150, { size: 28 });
  ep04Rows.forEach((r, i) => {
    const y = 200 + i * 100;
    const scale = 600 / ep04Max;
    sceneText(ctx, g, `${r.year}`, 240, y + 38, { anchor: "end", size: 28 });
    ctx.el("rect", { x: 260, y, width: r.latest * scale, height: 56, rx: 6, style: "fill:var(--tone-paid);fill-opacity:0.85" }, g);
    const res = ctx.el("rect", { x: 260 + r.latest * scale, y, width: Math.max(0, r.reserve * scale), height: 56, rx: 6, style: "fill:var(--tone-reserve)" }, g);
    res.classList.add("ep04-res");
    sceneText(ctx, g, `${ep04M(r.latest)} + ${ep04M(r.reserve)} = ${ep04M(r.ultimate)}`, 260 + r.ultimate * scale + 18, y + 38, { size: 26 });
    sceneText(ctx, dev, `${resText(r.developed * 100, 1)}% developed`, 1300, y + 38, { size: 26, tone: "factor" });
  });
  return { g, dev };
}

/** Episode 4, scene 6: reserves and percentage developed. */
export const ep04Scene6 = {
  id: "ep04-s6",
  title: "Reserve and how far each year has come",
  kind: "film",
  setup(ctx) {
    const drawn = ep04s6Bars(ctx);
    ep04s6State.bars = drawn.g;
    ep04s6State.dev = drawn.dev;
  },
  beats: [
    {
      caption: `The reserve is what is still to pay: ultimate minus latest. ${ep04Rows.map((r) => ep04M(r.reserve)).join(", ").replace(/, ([^,]+)$/, " and $1")}: ${ep04M(ep04Cl.total_reserve)} in all.`,
      more: {
        title: "The reserve, year by year",
        text: [
          ...ep04Rows.map((r) => `AY${r.year}: ${ep04M(r.ultimate)} − ${ep04M(r.latest)} = ${ep04M(r.reserve)}.`),
          `Total: ${ep04Rows.map((r) => ep04M(r.reserve)).join(" + ")} = ${ep04M(ep04Cl.total_reserve)} thousand dirhams still to be paid on claims that have already happened.`,
        ],
      },
      run: (ctx) => Promise.all([...ep04s6State.bars.querySelectorAll(".ep04-res")].map((n) => sceneFadeIn(ctx, n, 900))),
    },
    {
      caption: `One over the CDF is the percentage developed. AY2024 is 1 ÷ ${ep04F(ep04Ay24.cdf)} = ${resText(ep04Ay24.developed * 100, 1)}% paid; most of its reserve rests on one cell.`,
      more: {
        title: "Why a young year's estimate is fragile",
        text: [
          `The CDF says how many times bigger the ultimate is than today's value, so 1 ÷ CDF is today's share of the ultimate: AY2024 has ${resText(ep04Ay24.developed * 100, 1)}% of its expected cost already paid.`,
          `Its reserve, ${ep04M(ep04Ay24.reserve)}, is ${ep04Ay24.latest} × (${ep04F(ep04Ay24.cdf)} − 1). If that one 12-month cell had been 10 higher by chance, the reserve would rise by 10 × ${resText(ep04Ay24.cdf - 1, 4)} = ${resText(10 * (ep04Ay24.cdf - 1), 2)}. A young year multiplies its noise by a big factor.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s6State.dev, 800),
    },
    {
      caption: `One puzzle to keep. AY2021's reserve is zero, yet its incurred is ${ep04T.data.incurred["2021"][3]} against ${ep04T.data.paid["2021"][3]} paid: ${ep04M(ep04T.incurred_cl.case_reserves["2021"])} of case reserves are still open.`,
      run: (ctx) => ctx.wait(600),
    },
  ],
};

/** Exported so tests can see every year has a bar. */
export const ep04ReserveYears = ep04Years;
