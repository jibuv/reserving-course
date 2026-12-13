/**
 * scenes_close.js — episode 9, scene 9: the frequency-severity method on AY2024: the ultimate
 * count from the counts' chain ladder times a severity selected from the older years, trended
 * to AY2024's prices, compared with the paid chain ladder.
 */

import { ep09X, ep09S, ep09Equation, ep09F, ep09M, ep09P, ep09G, ep09RatePct, ep09List, ep09PaidRow, ep09CountRow, ep09Sev } from "./ep09_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep09Fs = ep09S.freq_sev;
const ep09Cl24 = ep09PaidRow(2024);
const ep09Old = [2021, 2022, 2023];
const ep09s9State = { rows: [], avg: null };

/** Episode 9, scene 9: the frequency-severity method. */
export const ep09Scene9 = {
  id: "ep09-s9",
  title: "The frequency-severity method",
  kind: "film",
  setup(ctx) {
    ep09s9State.rows = ep09Old.map((y, i) => {
      const g = ctx.el("g", { style: "opacity:0" });
      sceneText(ctx, g, `AY${y}: ${ep09M(ep09Sev[`${y}`])} × ${ep09F(ep09G(2024 - y))} = ${ep09M(ep09Fs.trended[i])}`, 330, 300 + i * 56, { size: 32, tone: "ultimate" });
      sceneText(ctx, g, `${2024 - y} year${2024 - y > 1 ? "s" : ""} of prices`, 960, 300 + i * 56, { size: 22, tone: "accent" });
      return g;
    });
    const avg = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, avg, `Selected severity: (${ep09Fs.trended.map(ep09M).join(" + ")}) ÷ 3 = ${ep09M(ep09Fs.selected)}`, 330, 300 + 3 * 56 + 14, { size: 30, tone: "ultimate" });
    ep09s9State.avg = avg;
  },
  beats: [
    {
      caption: `Now rebuild AY2024 another way: ultimate = ultimate count × ultimate average cost. That is the frequency-severity method. The count comes from the counts' chain ladder: ${ep09M(ep09Fs.count)}.`,
      run: (ctx) => ep09Equation(ctx, ["ultimate", "=", ["ultimate count", "paper"], "×", ["severity", "ultimate"]], { x: 330, y: 150, size: 40 }),
    },
    {
      caption: `For the cost per claim, bring the older years' severities to AY2024's prices at ${ep09RatePct} a year: ${ep09List(ep09Fs.trended.map(ep09M))}. Their average, ${ep09M(ep09Fs.selected)}, is the selected severity.`,
      more: {
        title: "Trending severity to AY2024",
        text: [
          `AY2021's claims were paid three years earlier than AY2024's will be, so they need three years of inflation: ${ep09M(ep09Sev["2021"])} × ${ep09F(ep09G(3))} = ${ep09M(ep09Fs.trended[0])}. AY2022 needs two: ${ep09M(ep09Sev["2022"])} × ${ep09F(ep09G(2))} = ${ep09M(ep09Fs.trended[1])}. AY2023 one: ${ep09M(ep09Sev["2023"])} × ${ep09F(ep09G(1))} = ${ep09M(ep09Fs.trended[2])}.`,
          `Average: ${ep09M(ep09Fs.sum)} ÷ 3 = ${ep09M(ep09Fs.selected)}. AY2022's and AY2023's severities still rest on their chain-ladder ultimates, but those years are mostly paid, so the borrowed part is small.`,
        ],
      },
      run: async (ctx) => {
        for (const g of ep09s9State.rows) await sceneFadeIn(ctx, g, 450);
        await sceneFadeIn(ctx, ep09s9State.avg, 600);
      },
    },
    {
      caption: `${ep09M(ep09Fs.count)} × ${ep09M(ep09Fs.selected)} = ${ep09M(ep09Fs.ultimate)}: a reserve of ${ep09M(ep09Fs.reserve)}, against ${ep09M(ep09Cl24.reserve)} from the chain ladder. Two views of the youngest year, and the gap is worth explaining.`,
      more: {
        title: "Reading the gap",
        text: [
          `Frequency-severity: ${ep09M(ep09Fs.ultimate)} − ${ep09Cl24.latest} = ${ep09M(ep09Fs.reserve)}. Chain ladder: ${ep09M(ep09Cl24.ultimate)} − ${ep09Cl24.latest} = ${ep09M(ep09Cl24.reserve)}.`,
          `The chain ladder implies a severity of ${ep09M(ep09Sev["2024"])} for AY2024; the trend gives ${ep09M(ep09Fs.selected)}. Trending at ${ep09RatePct} assumes no superimposed inflation, yet the severities rose faster than that. If claims inflation really runs above prices, ${ep09M(ep09Fs.ultimate)} is too low; if AY2024's first cell was simply high, ${ep09M(ep09Cl24.ultimate)} is too high.`,
          "Neither number is the answer on its own. The comparison tells you which question to take to the claims team.",
        ],
      },
      run: (ctx) => ep09Equation(ctx, [[ep09M(ep09Fs.count), "paper"], "×", [ep09M(ep09Fs.selected), "ultimate"], "=", [ep09M(ep09Fs.ultimate), "ultimate"]], { x: 330, y: 560 }),
    },
  ],
};
