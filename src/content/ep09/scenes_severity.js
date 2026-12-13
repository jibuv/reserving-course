/**
 * scenes_severity.js — episode 9, scenes 4 and 5: bars of claim counts and coins of
 * severity (the showpiece's first half), frequency per vehicle-year, then compound price
 * inflation, the index, and deflating one amount.
 */

import {
  ep09T, ep09X, ep09Ccl, ep09Pcl, ep09Coin, ep09Tag, ep09Equation, ep09F, ep09M, ep09P, ep09G, ep09Aed, ep09List,
  ep09RatePct, ep09Step, ep09Sev, ep09Ix,
} from "./ep09_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep09Exp = ep09X.exposure.values;
const ep09Fq = ep09X.frequency;
const ep09Fp = ep09X.frequency_pct;
const ep09Cx = (i) => 560 + i * 260;
const ep09Base = 520;
const ep09s4State = { bars: null, coins: [], freq: null, sum: null };

/** Bars of ultimate counts with year labels; coins above; frequency row below. */
function ep09s4Draw(ctx) {
  const bars = ctx.el("g", { style: "opacity:0" });
  const freq = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, ctx.root, "Severity, AED thousands a claim", 70, 110, { size: 24, tone: "ultimate" });
  sceneText(ctx, bars, "Ultimate claim count", 70, 420, { size: 24 });
  sceneText(ctx, freq, "Vehicle-years and", 70, 610, { size: 22 });
  sceneText(ctx, freq, "frequency (illustration)", 70, 638, { size: 22 });
  ep09Ccl.rows.forEach((r, i) => {
    const h = r.ultimate * 8;
    const x = ep09Cx(i);
    ctx.el("rect", { x: x - 55, y: ep09Base - h, width: 110, height: h, rx: 8, style: "fill:var(--tone-paper);fill-opacity:0.8" }, bars);
    sceneText(ctx, bars, ep09M(r.ultimate), x, ep09Base - h - 14, { anchor: "middle", size: 26 });
    sceneText(ctx, ctx.root, `AY${r.year}`, x, ep09Base + 40, { anchor: "middle", size: 26 });
    sceneText(ctx, freq, `${ep09Exp[`${r.year}`]} · ${ep09P(ep09Fp[`${r.year}`])}`, x, 624, { anchor: "middle", size: 26 });
    const sev = ep09Sev[`${r.year}`];
    ep09s4State.coins[i] = ep09Coin(ctx, ctx.root, x, 150, 50 * (sev / ep09Sev["2021"]), ep09M(sev));
  });
  ep09s4State.bars = bars;
  ep09s4State.freq = freq;
}

/** Episode 9, scene 4: frequency and severity. */
export const ep09Scene4 = {
  id: "ep09-s4",
  title: "Counts and coins",
  kind: "film",
  setup(ctx) { ep09s4State.coins = []; ep09s4Draw(ctx); },
  beats: [
    {
      caption: `Divide each year's ultimate cost by its ultimate count. AY2021: ${ep09M(ep09Pcl.rows[0].ultimate)} ÷ ${ep09M(ep09Ccl.rows[0].ultimate)} = ${ep09M(ep09Sev["2021"])}, or ${ep09Aed(ep09Sev["2021"])} a claim. That is the average cost per claim.`,
      more: {
        title: "Average cost per claim, year by year",
        text: [
          ...ep09Pcl.rows.map((r, i) => `AY${r.year}: ${ep09M(r.ultimate)} ÷ ${ep09M(ep09Ccl.rows[i].ultimate)} = ${ep09M(ep09Sev[`${r.year}`])}.`),
          "Both parts are ultimates: the paid chain ladder's cost and the counts' chain ladder's number of claims. Using paid to date over reported to date instead would mix claims that are finished with claims only just begun.",
          `Severity is rounded to two decimals, so count × severity gives the ultimate back only to within rounding: ${ep09M(ep09Ccl.rows[1].ultimate)} × ${ep09M(ep09Sev["2022"])} is ${ep09M(ep09Ccl.rows[1].ultimate * ep09Sev["2022"])}, not ${ep09M(ep09Pcl.rows[1].ultimate)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s4State.bars, 800);
        await sceneFadeIn(ctx, ep09s4State.coins[0], 600);
      },
    },
    {
      caption: `The coins are the severities, the usual name for average cost per claim: ${ep09List(ep09Ccl.rows.map((r) => ep09M(ep09Sev[`${r.year}`])))}. Each year's claims cost more, ${ep09P(ep09X.severity_story.rise_pct)} more in three years.`,
      run: (ctx) => Promise.all(ep09s4State.coins.slice(1).map((c, i) => ctx.wait(250 * i).then(() => sceneFadeIn(ctx, c, 600)))),
    },
    {
      caption: `Counts rose too, but the book grew: ${ep09Exp["2021"]} vehicle-years insured in 2021, ${ep09Exp["2024"]} in 2024. Claims per vehicle-year, the frequency, stayed at ${ep09P(ep09Fp["2024"])}.`,
      more: {
        title: "Frequency: claims per unit of exposure",
        text: [
          "A vehicle-year is one car insured for one year; it measures how much the book is exposed to accidents. These exposure figures are an illustration: the Tiny Triangle's data has none.",
          `Frequency = ultimate claim count ÷ exposure. ${ep09Ccl.rows.map((r) => `AY${r.year}: ${ep09M(r.ultimate)} ÷ ${ep09Exp[`${r.year}`]} = ${ep09F(ep09Fq[`${r.year}`])}`).join("; ")}.`,
          `As percentages to one decimal every year is ${ep09P(ep09Fp["2021"])}: about one car in twenty has a claim each year. The counts grew because there were more cars, not because each car crashed more often.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s4State.freq, 800),
    },
    {
      caption: "So an accident year's cost is exposure × frequency × severity. Here the book grew and each claim got dearer; the chance of a claim per car did not change.",
      run: (ctx) => ctx.wait(600),
    },
  ],
};

const ep09Back = ep09X.deflate_back;
const ep09s5State = { tags: [], arrows: [], eq: null };
const ep09Rises = [2022, 2023, 2024].map((y) => resMoney(ep09Ix[`${y}`] - ep09Ix[`${y - 1}`]));

/** Episode 9, scene 5: prices that compound. */
export const ep09Scene5 = {
  id: "ep09-s5",
  title: "Prices that compound",
  kind: "film",
  setup(ctx) {
    ep09s5State.tags = [2021, 2022, 2023, 2024].map((y, i) => ep09Tag(ctx, ctx.root, 160 + i * 350, 170, `${y}`, ep09M(ep09Ix[`${y}`])));
    ep09s5State.arrows = [0, 1, 2].map((i) => {
      const g = ctx.el("g", { style: "opacity:0" });
      sceneText(ctx, g, `× ${ep09Step}`, 160 + i * 350 + 290, 220, { anchor: "middle", size: 24, tone: "accent" });
      sceneText(ctx, g, "→", 160 + i * 350 + 290, 262, { anchor: "middle", size: 40, tone: "accent" });
      return g;
    });
  },
  beats: [
    {
      caption: `Prices rise too. At ${ep09RatePct} a year, what cost ${ep09T.inflation.amount} in 2021 costs ${ep09List([2022, 2023, 2024].map((y) => `${ep09M(ep09Ix[`${y}`])} in ${y}`))}: each rise builds on the last.`,
      more: {
        title: "Compound growth, step by step",
        text: [
          `2022: ${ep09Ix["2021"]} × ${ep09Step} = ${ep09M(ep09Ix["2022"])}. 2023: ${ep09M(ep09Ix["2022"])} × ${ep09Step} = ${ep09M(ep09Ix["2023"])}. 2024: ${ep09M(ep09Ix["2023"])} × ${ep09Step} = ${ep09M(ep09Ix["2024"])}.`,
          `Each year's ${ep09RatePct} is taken on the price already raised, so the rises grow: ${ep09List(ep09Rises.map(ep09M))}. Three flat rises of ${ep09M(ep09Rises[0])} would give ${ep09M(ep09Ix["2021"] + 3 * ep09Rises[0])}; compounding gives ${ep09M(ep09Ix["2024"])}.`,
        ],
      },
      run: async (ctx) => {
        for (let i = 0; i < 4; i += 1) {
          if (i > 0) await sceneFadeIn(ctx, ep09s5State.arrows[i - 1], 300);
          await sceneFadeIn(ctx, ep09s5State.tags[i], 500);
        }
      },
    },
    {
      caption: `Three years at ${ep09RatePct} is one factor: ${ep09Step} × ${ep09Step} × ${ep09Step} = ${ep09F(ep09G(3))}. So ${ep09T.inflation.amount} paid in 2021 is ${ep09T.inflation.amount} × ${ep09F(ep09G(3))} = ${ep09M(ep09T.inflation.result)} in 2024 money.`,
      more: {
        title: "A power, in words",
        text: [
          `Multiplying ${ep09Step} by itself three times is written ${ep09Step}³, "${ep09Step} to the power 3". The small raised number counts how many times the factor is used. Rounded to four decimals it is ${ep09F(ep09G(3))}; two years give ${ep09F(ep09G(2))}, one year ${ep09F(ep09G(1))}.`,
          "In general, an amount moved forward n years at a yearly rate r becomes amount × (1 + r) to the power n. Moving it back divides by the same factor.",
        ],
      },
      run: async (ctx) => {
        ep09s5State.eq = await ep09Equation(ctx, [`${ep09T.inflation.amount}`, "×", [ep09F(ep09G(3)), "accent"], "=", [ep09M(ep09T.inflation.result), "accent"]], { x: 400, y: 440 });
      },
    },
    {
      caption: `The row of price levels is an index. To deflate is to take inflation out: ${ep09Back.amount} paid in 2024 is ${ep09Back.amount} ÷ ${ep09F(ep09Back.factor)} = ${ep09M(ep09Back.result)} in 2021 money.`,
      run: async (ctx) => {
        await ep09Equation(ctx, [`${ep09Back.amount}`, "÷", [ep09F(ep09Back.factor), "accent"], "=", [ep09M(ep09Back.result), "accent"]], { x: 400, y: 560 });
      },
    },
  ],
};
