/**
 * scenes_claims.js — episode 9, scenes 6 and 7: claims inflation against general price
 * inflation (motor drivers, superimposed inflation), then the incremental triangle read by
 * payment year, each diagonal with its own factor to 2024 money.
 */

import {
  ep09T, ep09S, ep09D, ep09Triangle, ep09Equation, ep09F, ep09P, ep09G, ep09RatePct, ep09Step, ep09List,
} from "./ep09_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep09Sup = ep09S.superimposed;
const ep09SupStep = resText(1 + ep09Sup.extra, 2);
const ep09s6State = { left: null, right: null, items: [] };
const ep09Drivers = [
  "spare parts: dearer, often imported, more electronics",
  "labour rates at repairers",
  "dealer repairs rather than independent garages",
  "injury: court awards and medical bills",
];

/** Two panels: general prices and claim costs. */
function ep09s6Panels(ctx) {
  const left = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: 80, y: 110, width: 560, height: 380, rx: 18, style: "fill:rgba(255,255,255,0.05);stroke:rgba(255,255,255,0.25)" }, left);
  sceneText(ctx, left, "General price inflation", 110, 165, { size: 32 });
  sceneText(ctx, left, "a basket of everyday goods", 110, 210, { size: 24 });
  sceneText(ctx, left, "and services: food, rent,", 110, 245, { size: 24 });
  sceneText(ctx, left, "fuel, clothes", 110, 280, { size: 24 });
  sceneText(ctx, left, `Here: ${ep09RatePct} a year`, 110, 360, { size: 30, tone: "accent" });
  const right = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: 680, y: 110, width: 840, height: 380, rx: 18, style: "fill:rgba(255,255,255,0.05);stroke:var(--tone-ultimate)" }, right);
  sceneText(ctx, right, "Claims inflation", 710, 165, { size: 32, tone: "ultimate" });
  sceneText(ctx, right, "what each motor claim costs to settle", 710, 210, { size: 24 });
  const items = ep09Drivers.map((text, i) => {
    const g = ctx.el("g", { style: "opacity:0" }, right);
    sceneText(ctx, g, `• ${text}`, 710, 275 + i * 52, { size: 26 });
    return g;
  });
  return { left, right, items };
}

/** Episode 9, scene 6: claims inflation. */
export const ep09Scene6 = {
  id: "ep09-s6",
  title: "Claims inflation",
  kind: "film",
  setup(ctx) { Object.assign(ep09s6State, ep09s6Panels(ctx)); },
  beats: [
    {
      caption: "General price inflation tracks everyday goods. Claims inflation tracks what claims cost to settle, and it has drivers of its own.",
      more: {
        title: "Two kinds of inflation",
        text: [
          "General price inflation is measured on a basket of what households buy. A claim is not that basket: it is a repair bill, a replacement car, a hospital stay, a settlement for an injured person.",
          "So the cost of claims can rise faster or slower than prices in general. The rise in the average cost of claims, year on year, is claims inflation. For reserving it is the one that matters, because it decides what the open and unreported claims will cost when they are paid.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s6State.left, 700);
        await sceneFadeIn(ctx, ep09s6State.right, 700);
      },
    },
    {
      caption: "In motor: spare parts, labour rates, more repairs at dealers rather than independent garages, and for injuries, court awards and medical bills.",
      run: async (ctx) => {
        for (const item of ep09s6State.items) await sceneFadeIn(ctx, item, 450);
      },
    },
    {
      caption: `Claims inflation above general inflation is superimposed inflation. Say ${ep09RatePct} plus ${resText(ep09Sup.extra * 100, 0)}%: ${ep09Step} × ${ep09SupStep} = ${ep09F(ep09Sup.claims)}, about ${ep09P(ep09Sup.claims_pct)} a year, and ${ep09F(ep09Sup.three_years)} over three years.`,
      more: {
        title: "Superimposed inflation, worked",
        text: [
          `This is an illustration, not a measurement. General prices rise ${ep09RatePct} a year; claims rise a further ${resText(ep09Sup.extra * 100, 0)}% a year on top, for reasons of their own. The two compound: ${ep09Step} × ${ep09SupStep} = ${ep09F(ep09Sup.claims)}, a rise of ${ep09P(ep09Sup.claims_pct)}, slightly more than the sum of the two.`,
          `Over three years: ${ep09F(ep09Sup.claims)}³ = ${ep09F(ep09Sup.three_years)}. The Tiny Triangle's severity rose by ${ep09F(ep09S.rise)} from AY2021 to AY2024, close to this, where general prices alone give ${ep09F(ep09G(3))}. The data does not prove superimposed inflation, but it is the first suspect.`,
        ],
      },
      run: (ctx) => ep09Equation(ctx, [[ep09Step, "accent"], "×", [ep09SupStep, "accent"], "=", [ep09F(ep09Sup.claims), "ultimate"]], { x: 560, y: 560 }),
    },
  ],
};

const ep09s7State = { tri: null, legend: [] };
const ep09Cys = [2021, 2022, 2023, 2024];
const ep09Shade = (cy) => 0.12 + 0.12 * (2024 - cy);

/** The legend: one row per payment year, its shade and its factor to 2024 money. */
function ep09s7Legend(ctx) {
  return ep09Cys.map((cy, i) => {
    const g = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: 1120, y: 200 + i * 70, width: 44, height: 44, rx: 8, style: `fill:var(--tone-accent);fill-opacity:${ep09Shade(cy)}` }, g);
    sceneText(ctx, g, `paid in ${cy}`, 1180, 232 + i * 70, { size: 26 });
    const f = sceneText(ctx, g, `× ${ep09F(ep09D.to_base[`${cy}`])}`, 1380, 232 + i * 70, { size: 28, tone: "accent" });
    f.classList.add("ep09-factor");
    f.style.opacity = "0";
    return g;
  });
}

/** Episode 9, scene 7: the diagonals are payment years. */
export const ep09Scene7 = {
  id: "ep09-s7",
  title: "The diagonals are payment years",
  kind: "film",
  setup(ctx) {
    ep09s7State.tri = ep09Triangle(ctx, { values: ep09T.incremental_paid, tone: "paid", title: "Paid claims, incremental", unit: "AED thousands, paid in each year of development" });
    ep09s7State.legend = ep09s7Legend(ctx);
  },
  beats: [
    {
      caption: "Back to money. The incremental triangle shows what was paid in each year of development. Every diagonal is one calendar year: the year the money was paid.",
      run: async (ctx) => {
        for (const [i, cy] of ep09Cys.entries()) {
          await Promise.all([...ep09s7State.tri.light("diag", cy, "accent", ep09Shade(cy)), ep09s7State.legend[i]].map((s) => sceneFadeIn(ctx, s, 450)));
        }
      },
    },
    {
      caption: `To restate every payment in 2024 money, each diagonal gets its own factor: ${ep09List(ep09Cys.map((cy) => `× ${ep09F(ep09D.to_base[`${cy}`])} for ${cy}`))}.`,
      more: {
        title: "Why by payment year",
        text: [
          `A payment made in 2021 was made at 2021 prices, whichever accident year it belongs to. To bring it to 2024 prices it needs three years of inflation: × ${ep09F(ep09G(3))}. A 2023 payment needs one: × ${ep09F(ep09G(1))}. A 2024 payment is already in 2024 money.`,
          "So the factor depends only on the diagonal. In the first column, payment year and accident year happen to be the same; further right they part, and that is where the common slip appears.",
        ],
      },
      run: (ctx) => Promise.all([...ctx.root.querySelectorAll(".ep09-factor")].map((n) => sceneFadeIn(ctx, n, 600))),
    },
  ],
};
