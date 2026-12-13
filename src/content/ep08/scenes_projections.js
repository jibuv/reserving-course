/**
 * scenes_projections.js — episode 8, scenes 3 and 4: the chain ladder on each ledger (paid
 * 159.90 against incurred-based 147.62, and where the 12.28 gap lives), then the
 * paid-to-incurred ratio triangle, whose latest diagonal is the highest at every age.
 */

import {
  ep08T, ep08X, ep08Ledgers, ep08Triangle, ep08F, ep08M, ep08List, ep08PaidCl, ep08IncCl, ep08Cmp, ep08Ages,
} from "./ep08_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep08s3State = { led: null, factors: null, totals: null, table: null };
const ep08IncF = ep08IncCl.factors.map((f) => ep08F(f.f));
const ep08IncCdf = ep08Ages.slice(0, 3).map((a) => ep08F(ep08IncCl.cdf[`${a}`]));

/** The per-year comparison table, hidden. */
function ep08s3Table(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Ultimates by the chain ladder, AED thousands", 180, 130, { size: 30 });
  [["Paid", 600, "paid"], ["Incurred", 880, "incurred"], ["Paid − incurred", 1160, "reserve"]].forEach(([t, x, tone]) => sceneText(ctx, g, t, x, 200, { anchor: "middle", size: 28, tone }));
  ep08Cmp.rows.forEach((r, i) => {
    const y = 270 + i * 76;
    sceneText(ctx, g, `${r.year}`, 330, y, { anchor: "end", size: 30 });
    sceneText(ctx, g, ep08M(r.paid_ult), 600, y, { anchor: "middle", size: 30, tone: "paid" });
    sceneText(ctx, g, ep08M(r.inc_ult), 880, y, { anchor: "middle", size: 30, tone: "incurred" });
    sceneText(ctx, g, ep08M(r.gap), 1160, y, { anchor: "middle", size: 30, tone: "reserve" });
    const w = Math.abs(r.gap) * 10;
    ctx.el("rect", { x: r.gap >= 0 ? 1340 : 1340 - w, y: y - 26, width: Math.max(3, w), height: 30, rx: 5, style: "fill:var(--tone-reserve);fill-opacity:0.8" }, g);
  });
  ctx.el("line", { x1: 1340, y1: 230, x2: 1340, y2: 530, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, g);
  sceneText(ctx, g, `Reserves: paid ${ep08M(ep08PaidCl.total_reserve)} − incurred side ${ep08M(ep08IncCl.total_with_case)} = ${ep08M(ep08Cmp.total_gap)}`, 800, 610, { anchor: "middle", size: 32 });
  return g;
}

/** Episode 8, scene 3: two projections. */
export const ep08Scene3 = {
  id: "ep08-s3",
  title: "Two projections",
  kind: "film",
  setup(ctx) {
    ep08s3State.led = ctx.el("g", {});
    const led = ep08Ledgers(ctx);
    ep08s3State.led.append(led.paid.group, led.inc.group);
    const f = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, f, `factors ${ep08PaidCl.factors.map((x) => ep08F(x.f)).join(" · ")}`, 220, 540, { size: 26, tone: "factor" });
    sceneText(ctx, f, `factors ${ep08IncF.join(" · ")}`, 960, 540, { size: 26, tone: "factor" });
    ep08s3State.factors = f;
    const t = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, t, `CDFs ${ep08Ages.slice(0, 3).map((a) => ep08F(ep08PaidCl.cdf[`${a}`])).join(" · ")}`, 220, 584, { size: 26, tone: "factor" });
    sceneText(ctx, t, `CDFs ${ep08IncCdf.join(" · ")}`, 960, 584, { size: 26, tone: "factor" });
    sceneText(ctx, t, `reserve ${ep08M(ep08PaidCl.total_reserve)}`, 220, 640, { size: 30, tone: "reserve" });
    sceneText(ctx, t, `${ep08M(ep08IncCl.case_total)} case + ${ep08M(ep08IncCl.total_reserve)} IBNR = ${ep08M(ep08IncCl.total_with_case)}`, 960, 640, { size: 30, tone: "incurred" });
    ep08s3State.totals = t;
    ep08s3State.table = ep08s3Table(ctx);
  },
  beats: [
    {
      caption: `Run the chain ladder on each ledger. Incurred's factors, ${ep08List(ep08IncF)}, are smaller than paid's: case reserves already hold part of the future.`,
      more: {
        title: "The incurred factors, worked",
        text: [
          ...ep08IncCl.factors.map((f) => `${f.from}→${f.to} months: column sums ${f.num} ÷ ${f.den} = ${ep08F(f.f)} (paid: ${ep08F(ep08PaidCl.factors.find((p) => p.from === f.from).f)}).`),
          "The method is the one you know: column sums over the years that have both ages. Incurred grows less from age to age because the handlers' estimates were in it from the start; paid has to grow all the way from the first payments.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep08s3State.factors, 800),
    },
    {
      caption: `Incurred's CDFs are ${ep08List(ep08IncCdf)}. Its IBNR is ${ep08M(ep08IncCl.total_reserve)} on top of ${ep08M(ep08IncCl.case_total)} of case reserves: ${ep08M(ep08IncCl.total_with_case)} in all. Paid says ${ep08M(ep08PaidCl.total_reserve)}.`,
      more: {
        title: "Making the two totals comparable, and the rounding",
        text: [
          `The incurred chain ladder projects incurred to ultimate, so its reserve (ultimate − incurred) is IBNR only. The insurer must also hold the case reserves, so the total to compare with paid is ${ep08M(ep08IncCl.case_total)} + ${ep08M(ep08IncCl.total_reserve)} = ${ep08M(ep08IncCl.total_with_case)}, which is the same as incurred ultimate − paid to date.`,
          `Every figure here follows the course's rounding rule: factors and CDFs to four decimals, amounts to two. Python at full precision gives an IBNR of ${ep08M(ep08X.full_precision_ibnr)}, not ${ep08M(ep08IncCl.total_reserve)}, because 380 ÷ 360 and 172 ÷ 170 do not stop at four decimals. Both are right; they round at different moments, and the notebook prints both.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep08s3State.totals, 800),
    },
    {
      caption: `Year by year the two nearly agree, except at the ends. AY2021 is ${ep08M(-ep08Cmp.rows[0].gap)} higher on incurred; AY2024 is ${ep08M(ep08Cmp.rows[3].gap)} lower. Together: a gap of ${ep08M(ep08Cmp.total_gap)}.`,
      more: {
        title: "Where the gap lives",
        text: [
          ...ep08Cmp.rows.map((r) => `AY${r.year}: paid ${ep08M(r.paid_ult)} − incurred ${ep08M(r.inc_ult)} = ${ep08M(r.gap)}.`),
          `Sum: ${ep08Cmp.rows.map((r) => ep08M(r.gap)).join(" + ")} = ${ep08M(ep08Cmp.total_gap)}, which is ${ep08M(ep08PaidCl.total_reserve)} − ${ep08M(ep08IncCl.total_with_case)}. Both methods subtract the same paid to date, so the gap in reserves is the gap in ultimates.`,
          `AY2021 is the open ${ep08M(ep08T.incurred_cl.case_reserves["2021"])} that paid cannot see. AY2024 carries most of the rest: its paid ${ep08T.data.paid["2024"][0]} is multiplied by ${ep08F(ep08PaidCl.cdf["12"])}, its incurred ${ep08T.data.incurred["2024"][0]} by ${ep08F(ep08IncCl.cdf["12"])}.`,
        ],
      },
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep08s3State.led, 500), sceneFadeOut(ctx, ep08s3State.factors, 500), sceneFadeOut(ctx, ep08s3State.totals, 500)]);
        await sceneFadeIn(ctx, ep08s3State.table, 800);
      },
    },
  ],
};

const ep08s4State = { tri: null, notes: null };
const ep08Cols = ep08X.p2i_columns;

/** Episode 8, scene 4: the paid-to-incurred ratio. */
export const ep08Scene4 = {
  id: "ep08-s4",
  title: "The ratio that explains it",
  kind: "film",
  setup(ctx) {
    ep08s4State.tri = ep08Triangle(ctx, { values: ep08X.p2i, tone: "accent", places: 4, title: "Paid ÷ incurred, cell by cell", unit: "a ratio, no unit", size: 30 });
    ep08s4State.tri.group.style.opacity = "0";
    const n = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, n, "Faster settlement in 2024 → the paid projection is too high", 330, 580, { size: 28, tone: "paid" });
    sceneText(ctx, n, "Weaker case reserves in 2024 → the incurred projection is too low", 330, 636, { size: 28, tone: "incurred" });
    ep08s4State.notes = n;
  },
  beats: [
    {
      caption: "Divide paid by incurred, cell by cell: the paid-to-incurred ratio. It shows how far payments have caught up with the estimates at each age.",
      run: (ctx) => sceneFadeIn(ctx, ep08s4State.tri.group, 800),
    },
    {
      caption: `Read down each column: if nothing had changed, each would be steady. Instead the 2024 diagonal is the highest at every age: ${ep08List(ep08Cols.slice(0, 3).map((c) => ep08F(c.latest)))}.`,
      more: {
        title: "The columns, compared",
        text: [
          ...ep08Cols.slice(0, 3).map((c) => `At ${c.age} months: earlier years ${ep08List(c.earlier.map(ep08F))}; the 2024 diagonal ${ep08F(c.latest)}.`),
          "Each latest cell is above every earlier cell in its column. One high cell could be chance; a whole diagonal pointing the same way is a calendar-year effect: something changed in 2024 that touched every accident year at once.",
        ],
      },
      run: (ctx) => Promise.all(ep08s4State.tri.light("diag", 2024, "accent", 0.3).map((s) => sceneFadeIn(ctx, s, 700))),
    },
    {
      caption: "A higher ratio means more paid, or less held in case reserves. So either the settlement rate rose in 2024, or case reserves were set lower.",
      more: {
        title: "Two stories, opposite errors",
        text: [
          "The settlement rate is how quickly claims are settled: the share of claims, or of their cost, paid off by each age. If it rose in 2024, paid at every age is further along than history. The paid chain ladder still applies the old, slower factors, so it projects too much.",
          "If instead the handlers set case reserves lower in 2024, incurred at every age is too low. The incurred chain ladder applies factors learned when reserves were fuller, so it projects too little.",
          `Either story fits a paid answer above the incurred one, ${ep08M(ep08Cmp.total_gap)} apart. The triangles alone cannot tell them apart.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep08s4State.notes, 800),
    },
  ],
};
