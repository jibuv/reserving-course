/**
 * scenes_fog.js — episode 10, scenes 9 and 10. The showpiece: fog thickens over the young
 * years as their standard errors grow, then each year's mean squared error separates into
 * two layers, process and parameter. Then the total standard error (with Mack's covariance
 * term) and a range of one and two standard errors around the reserve.
 */

import { ep10X, ep10Mack, ep10Years, ep10Paid, ep10Ages, ep10F, ep10A, ep10Pct, ep10List, ep10Triangle, ep10FogDefs, ep10Fog, ep10Equation, ep10Tones } from "./ep10_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep10Rows = ep10X.mse;
const ep10MaxSe = Math.max(...ep10Rows.map((r) => r.se));
const ep10s9State = { fog: [], se: null, layers: null };
const ep10s9Geo = { x: 250, y: 190, cellW: 150, cellH: 74 };

/** Fog per year over its projected cells (hidden) and the standard errors beside the triangle. */
function ep10s9Fog(ctx) {
  const fog = ep10Years.map((year, i) => {
    const g = ctx.el("g", { style: "opacity:0" });
    const first = ep10Paid[year].length;
    const row = ep10Rows[i];
    if (first < ep10Ages.length) {
      const k = row.se / ep10MaxSe;
      ep10Fog(ctx, g, { x: ep10s9Geo.x + first * ep10s9Geo.cellW - 10 * k, y: ep10s9Geo.y + i * ep10s9Geo.cellH + 14 - 12 * k, width: (ep10Ages.length - first) * ep10s9Geo.cellW + 20 * k, height: ep10s9Geo.cellH - 28 + 24 * k, opacity: 0.15 + 0.5 * k });
    }
    return g;
  });
  const se = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, se, "standard error", 855, ep10s9Geo.y - 62, { size: 22, cls: "scene-note" });
  ep10Rows.forEach((r, i) => sceneText(ctx, se, `± ${ep10A(r.se)}`, 880, ep10s9Geo.y + i * ep10s9Geo.cellH + 47, { size: 30, tone: "accent" }));
  return { fog, se };
}

/** Two layers per year: process (top) and parameter (bottom), lengths by their mse part. */
function ep10s9Layers(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const max = Math.max(...ep10Rows.map((r) => Math.max(r.process_mse, r.parameter_mse)));
  const scale = 300 / max;
  sceneText(ctx, g, "mean squared error: process / parameter", 1040, ep10s9Geo.y - 62, { size: 22, cls: "scene-note" });
  ep10Rows.forEach((r, i) => {
    const top = ep10s9Geo.y + i * ep10s9Geo.cellH;
    [[r.process_mse, ep10Tones.process, 10], [r.parameter_mse, ep10Tones.parameter, 40]].forEach(([v, tone, dy]) => {
      ep10Fog(ctx, g, { x: 1040, y: top + dy, width: Math.max(6, v * scale), height: 24, opacity: 0.9, tone });
      sceneText(ctx, g, ep10A(v), 1040 + v * scale + 14, top + dy + 20, { size: 20, tone });
    });
  });
  return g;
}

/** Episode 10, scene 9: the fog by year (showpiece). */
export const ep10Scene9 = {
  id: "ep10-s9",
  title: "The fog by year",
  kind: "film",
  setup(ctx) {
    ep10FogDefs(ctx);
    ep10Triangle(ctx, { projected: true, x: ep10s9Geo.x, y: ep10s9Geo.y, cellW: ep10s9Geo.cellW });
    Object.assign(ep10s9State, ep10s9Fog(ctx));
    ep10s9State.layers = ep10s9Layers(ctx);
  },
  beats: [
    {
      caption: `Each future step adds its own share. AY2023 has two steps and AY2024 three, so the fog thickens down the years: standard errors ${ep10List(ep10Rows.map((r) => ep10A(r.se)))}.`,
      more: {
        title: "AY2023 and AY2024, step by step",
        text: [
          ...ep10Rows.filter((r) => r.steps.length > 1).map((r) => `AY${r.year} (ultimate ${ep10A(r.ultimate)}, squared ${ep10A(r.ult_sq)}): ${r.steps.map((s) => `step ${s.from}→${s.to}, weight ${ep10F(s.sigma2)} ÷ ${ep10F(s.f_sq)} = ${ep10F(s.w)}, process 1 ÷ ${ep10A(s.c)}, parameter 1 ÷ ${s.col}`).join("; ")}. Process part ${ep10A(r.process_mse)}, parameter part ${ep10A(r.parameter_mse)}, mean squared error ${ep10A(r.mse)}, standard error ${ep10A(r.se)}.`),
          `The process layer grows with the amount still to develop: AY2024 has three random steps ahead, AY2022 one. The parameter layer comes from the factors: AY2022's last step rests on AY2021 alone, so its parameter part (${ep10A(ep10Rows[1].parameter_mse)}) beats its process part (${ep10A(ep10Rows[1].process_mse)}); for AY2024 process is larger. Compare layers as mean squared error, never as standard errors.`,
          "For a future age the year's value is its projected value from the ladder: AY2024's 240.00 and 264.00 are the cells you filled on the ladder. Inputs are rounded on screen; the parts are Mack's full-precision figures.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep10s9State.fog) await sceneFadeIn(ctx, g, 700);
        await sceneFadeIn(ctx, ep10s9State.se, 600);
      },
    },
    {
      caption: `Now each year's mean squared error separates into two layers, process then parameter: ${ep10Rows.filter((r) => r.se).map((r) => `${ep10A(r.process_mse)} and ${ep10A(r.parameter_mse)}`).join(", ")}.`,
      run: (ctx) => sceneFadeIn(ctx, ep10s9State.layers, 900),
    },
  ],
};

const ep10Tot = ep10X.total;
const ep10Rng = ep10X.range;
const ep10s10State = { top: null, mack: null, range: null };
const ep10tx = (v) => 200 + v * 20;
const ep10rx = (v) => 200 + (v - 60) * 6;

/** The total's number line: share nothing, all together (and Mack's, hidden). */
function ep10s10Top(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Standard error of the total reserve, AED thousands", 200, 150, { size: 28 });
  ctx.el("line", { x1: ep10tx(0), y1: 260, x2: ep10tx(60), y2: 260, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, g);
  [0, 20, 40, 60].forEach((v) => sceneText(ctx, g, `${v}`, ep10tx(v), 290, { anchor: "middle", size: 18, cls: "scene-note" }));
  [[ep10Tot.se_if_unshared, "if years shared nothing"], [ep10Tot.sum_se, "if all missed together"]].forEach(([v, label]) => {
    ctx.el("line", { x1: ep10tx(v), y1: 236, x2: ep10tx(v), y2: 270, style: "stroke:rgba(255,255,255,0.8);stroke-width:4" }, g);
    sceneText(ctx, g, `${ep10A(v)} ${label}`, ep10tx(v), 222, { anchor: "middle", size: 22 });
  });
  const mack = ctx.el("g", { style: "opacity:0" });
  ctx.el("line", { x1: ep10tx(ep10Tot.se), y1: 236, x2: ep10tx(ep10Tot.se), y2: 284, style: "stroke:var(--tone-accent);stroke-width:6" }, mack);
  sceneText(ctx, mack, `Mack ${ep10A(ep10Tot.se)}`, ep10tx(ep10Tot.se), 328, { anchor: "middle", size: 26, tone: "accent" });
  return { g, mack };
}

/** One and two standard errors around the reserve. */
function ep10s10Range(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ep10Fog(ctx, g, { x: ep10rx(ep10Rng.two_low), y: 500, width: ep10rx(ep10Rng.two_high) - ep10rx(ep10Rng.two_low), height: 64, opacity: 0.22 });
  ep10Fog(ctx, g, { x: ep10rx(ep10Rng.one_low), y: 506, width: ep10rx(ep10Rng.one_high) - ep10rx(ep10Rng.one_low), height: 52, opacity: 0.5 });
  ctx.el("line", { x1: ep10rx(60), y1: 580, x2: ep10rx(260), y2: 580, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, g);
  ctx.el("line", { x1: ep10rx(ep10Tot.reserve), y1: 490, x2: ep10rx(ep10Tot.reserve), y2: 590, style: "stroke:var(--tone-reserve);stroke-width:5" }, g);
  sceneText(ctx, g, ep10A(ep10Tot.reserve), ep10rx(ep10Tot.reserve), 478, { anchor: "middle", size: 26, tone: "reserve" });
  [ep10Rng.one_low, ep10Rng.one_high].forEach((v) => sceneText(ctx, g, ep10A(v), ep10rx(v), 478, { anchor: "middle", size: 22, tone: "accent" }));
  [ep10Rng.two_low, ep10Rng.two_high].forEach((v) => sceneText(ctx, g, ep10A(v), ep10rx(v), 612, { anchor: "middle", size: 22 }));
  sceneText(ctx, g, "± 1 s.e.", ep10rx(ep10Rng.one_high) + 20, 540, { size: 20, tone: "accent" });
  sceneText(ctx, g, "± 2 s.e.", ep10rx(ep10Rng.two_high) + 14, 540, { size: 20 });
  return g;
}

/** Episode 10, scene 10: the total and a range. */
export const ep10Scene10 = {
  id: "ep10-s10",
  title: "The total and a range",
  kind: "film",
  setup(ctx) {
    ep10FogDefs(ctx);
    const top = ep10s10Top(ctx);
    ep10s10State.top = top.g;
    ep10s10State.mack = top.mack;
    ep10s10State.range = ep10s10Range(ctx);
  },
  beats: [
    {
      caption: `For the total, the years' standard errors do not simply add. Adding them, ${ep10A(ep10Tot.sum_se)}, assumes every year misses together; √(sum of their mse) = ${ep10A(ep10Tot.se_if_unshared)} assumes they share nothing.`,
      run: (ctx) => sceneFadeIn(ctx, ep10s10State.top, 800),
    },
    {
      caption: `Yet every year uses the same estimated factors, so their parameter errors move together. Mack adds a covariance term, ${ep10A(ep10Tot.covariance)}: standard error ${ep10A(ep10Tot.se)}, CV ${ep10Pct(ep10Tot.cv)}.`,
      more: {
        title: "The covariance term, and two wrong totals",
        text: [
          `Adding the standard errors, ${ep10Rows.filter((r) => r.se).map((r) => ep10A(r.se)).join(" + ")} = ${ep10A(ep10Tot.sum_se)}, is right only if every year always misses by a full standard error in the same direction. Adding the mean squared errors, ${ep10Rows.filter((r) => r.se).map((r) => ep10A(r.mse)).join(" + ")} = ${ep10A(ep10Tot.sum_mse)}, and taking the root, ${ep10A(ep10Tot.se_if_unshared)}, is right only if the years are completely unrelated. The truth lies between.`,
          "Assumption three makes the years' futures independent, so their process errors are unrelated. But AY2022, AY2023 and AY2024 are all projected with the same factors. If the factor from 36 to 48 months is too high, all three ultimates are too high together.",
          `A covariance measures how two errors move together. Mack's total adds, for every pair of years, a term built from their two ultimates and the parameter part of the steps they share. Here it adds ${ep10A(ep10Tot.covariance)}: total mean squared error ${ep10A(ep10Tot.sum_mse)} + ${ep10A(ep10Tot.covariance)} = ${ep10A(ep10Tot.total_mse)}, and √${ep10A(ep10Tot.total_mse)} = ${ep10A(ep10Tot.se)}.`,
          `As a share of the total reserve: ${ep10A(ep10Tot.se)} ÷ ${ep10A(ep10Tot.reserve)} = ${ep10Pct(ep10Tot.cv)}. The chainladder package gives the same ${ep10A(ep10Mack.total_se)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s10State.mack, 700);
        await ep10Equation(ctx, [`√(${ep10A(ep10Tot.sum_mse)} + ${ep10A(ep10Tot.covariance)})`, "=", `√${ep10A(ep10Tot.total_mse)}`, "=", [ep10A(ep10Tot.se), "accent"]], { x: 200, y: 400, size: 36 });
      },
    },
    {
      caption: `A range: ${ep10A(ep10Tot.reserve)} ± ${ep10A(ep10Tot.se)} runs from ${ep10A(ep10Rng.one_low)} to ${ep10A(ep10Rng.one_high)}; two standard errors give ${ep10A(ep10Rng.two_low)} to ${ep10A(ep10Rng.two_high)}. Outcomes outside still happen.`,
      more: {
        title: "Building a range, and its limits",
        text: [
          `One standard error each side: ${ep10A(ep10Tot.reserve)} − ${ep10A(ep10Tot.se)} = ${ep10A(ep10Rng.one_low)} and ${ep10A(ep10Tot.reserve)} + ${ep10A(ep10Tot.se)} = ${ep10A(ep10Rng.one_high)}. Two: 2 × ${ep10A(ep10Tot.se)} = ${ep10A(ep10Rng.two_se)}, so ${ep10A(ep10Rng.two_low)} to ${ep10A(ep10Rng.two_high)}.`,
          "If the possible outcomes spread in the familiar bell shape, about two in three land within one standard error and about nineteen in twenty within two. So one in twenty lands outside even the wider band: the edges are not limits.",
          `The bell shape is itself an assumption, and it can fail. For AY2022 alone, ${ep10A(ep10Rows[1].reserve)} − 2 × ${ep10A(ep10Rows[1].se)} = ${ep10A(ep10Rng.ay2022_two_low)}, a negative reserve, which makes no sense for payments still to come. When the coefficient of variation is large, outcomes are lopsided: a long way up is possible, a long way down is not. Mack gives the standard error, not the shape.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s10State.range, 900),
    },
  ],
};
