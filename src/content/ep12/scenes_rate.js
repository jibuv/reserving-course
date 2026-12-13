/**
 * scenes_rate.js — episode 12, scene 4: how the present value moves with the discount rate
 * (a slider shrinks and grows the coins), then duration, the average time to payment.
 */

import { ep12X, ep12Pv, ep12M, ep12P, ep12Dur, ep12Equation } from "./ep12_world.js";
import { ep12Coins, ep12CoinX } from "./ep12_coins.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep12s4State = { coins: null, widget: null, total: null, eqs: [] };
const ep12Grid = ep12X.rate_grid;
const ep12Up = ep12X.rate_up;

/** Show the coins and the total at a rate in per cent. @param {number} pct @returns {void} */
function ep12s4Show(pct) {
  const row = ep12Grid.find((g) => g.pct === pct);
  row.terms.forEach((v, i) => ep12s4State.coins.setToday(i, v));
  ep12s4State.total.textContent = `At ${pct}%: present value ${ep12M(row.pv)}, discount ${ep12M(row.discount)}`;
}

/** Episode 12, scene 4: the rate, and duration. */
export const ep12Scene4 = {
  id: "ep12-s4",
  title: "Rates and duration",
  kind: "film",
  setup(ctx) {
    ep12s4State.eqs = [];
    ep12s4State.coins = ep12Coins(ctx, { home: [0, 1, 2] });
    ep12s4State.total = sceneText(ctx, ctx.root, "", 1500, 190, { anchor: "end", size: 28, tone: "accent" });
    ep12s4State.total.textContent = `At 3%: present value ${ep12M(ep12Pv.pv)}, discount ${ep12M(ep12Pv.discount)}`;
    ep12s4State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "The rate is a judgement. Move it from 0% to 6% and watch the coins on the left: a higher rate shrinks every coin, and the far ones shrink most.",
      run: async (ctx) => {
        const stops = ep12X.rate_stops.map((v) => ({ value: v, label: `${v}%` }));
        await ctx.ask({
          type: "slider", root: ep12s4State.widget, prompt: "Move the rate", x1: 520, x2: 1180, y: 665,
          min: 0, max: 6, step: 1, value: 3, stops, format: (v) => `${v}%`, answer: 4,
          onChange: (v) => ep12s4Show(v),
          until: (v, visited) => visited.size >= 3,
        });
      },
    },
    {
      caption: `At 0% nothing is discounted: ${ep12M(ep12Grid[0].pv)}. At 4% the present value is ${ep12M(ep12Up.to)}, down ${ep12M(-ep12Up.change)} (${ep12P(-ep12Up.pct, 2)}) from ${ep12M(ep12Up.from)} at 3%.`,
      run: async (ctx) => {
        ep12s4State.widget.replaceChildren();
        ep12s4Show(4);
        await ctx.wait(300);
      },
    },
    {
      caption: `How sensitive is a liability to the rate? Duration, the average time to payment weighted by present value, is ${ep12M(ep12Dur.duration)} years here. The longer it is, the more a rate change bites.`,
      more: {
        title: "Working out duration",
        text: [
          `Weight each payment's year by its present value: 1 × ${ep12M(ep12Pv.terms[0].pv)} + 2 × ${ep12M(ep12Pv.terms[1].pv)} + 3 × ${ep12M(ep12Pv.terms[2].pv)} = ${ep12M(ep12Dur.weighted)}.`,
          `Divide by the present value: ${ep12M(ep12Dur.weighted)} ÷ ${ep12M(ep12Dur.pv)} = ${ep12M(ep12Dur.duration)} years. Most of the money is paid in the first year, so the balance point sits closer to year 1 than to year 3.`,
          "A motor reserve is short: about a year and a third. A liability that pays for decades, such as lifelong care, has a long duration and a present value that swings with the rate.",
        ],
      },
      run: async (ctx) => {
        ep12s4Show(3);
        ep12s4State.coins.group.style.opacity = "0.25";
        ep12s4State.total.textContent = "";
        const g = ctx.el("g", {}, ctx.root);
        const mark = ep12CoinX(ep12Dur.duration);
        ctx.el("polygon", { points: `${mark},506 ${mark - 18},468 ${mark + 18},468`, style: "fill:var(--tone-accent)" }, g);
        sceneText(ctx, g, `balance point ${ep12M(ep12Dur.duration)} years`, mark, 452, { anchor: "middle", size: 26, tone: "accent" });
        g.style.opacity = "0";
        await sceneFadeIn(ctx, g, 700);
        ep12s4State.eqs.push(await ep12Equation(ctx, [[`1 × ${ep12M(ep12Pv.terms[0].pv)} + 2 × ${ep12M(ep12Pv.terms[1].pv)} + 3 × ${ep12M(ep12Pv.terms[2].pv)}`, "paid"], "=", [ep12M(ep12Dur.weighted), "factor"]], { x: 800, y: 628, size: 32, align: "centre" }));
        ep12s4State.eqs.push(await ep12Equation(ctx, [[ep12M(ep12Dur.weighted), "factor"], "÷", [ep12M(ep12Dur.pv), "reserve"], "=", [`${ep12M(ep12Dur.duration)} years`, "accent"]], { x: 800, y: 670, size: 32, align: "centre" }));
      },
    },
  ],
};
