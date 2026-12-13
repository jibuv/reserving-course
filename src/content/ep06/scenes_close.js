/**
 * scenes_close.js — episode 6, scenes 6 and 7: Benktander (BF again, with the BF ultimate as
 * the prior; repeated, it creeps to the chain ladder; the four methods side by side), and the
 * three traps of a prior loss ratio.
 */

import { ep06X, ep06Equation, ep06F, ep06M, ep06Pct, ep06Elr, ep06Cl, ep06Bf, ep06Em, ep06Bk, ep06Years, ep06ClRow, ep06BfRow, ep06EmRow, ep06BkRow, ep06Prem } from "./ep06_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep06s6Bf = ep06BfRow(2024);
const ep06s6Bk = ep06BkRow(2024);
const ep06s6Blend = ep06X.benktander_blend;
const ep06s6Steps = ep06X.benktander_steps.slice(0, 5);
const ep06s6State = { eqs: [], stairs: null, chart: null };
const ep06s6Base = Math.floor(ep06s6Steps[0].prior / 10) * 10;

/** The staircase: each repeat of BF, its ultimate, against the chain ladder. */
function ep06s6Stairs(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const sc = 28;
  const clX = 640 + (ep06s6Bk.cl_ultimate - ep06s6Base) * sc;
  sceneText(ctx, g, `AY2024 ultimate, each time BF is repeated (axis starts at ${ep06s6Base})`, 160, 130, { size: 26 });
  ctx.el("line", { x1: clX, y1: 160, x2: clX, y2: 470, style: "stroke:var(--tone-factor);stroke-width:3;stroke-dasharray:8 6" }, g);
  sceneText(ctx, g, `chain ladder ${ep06M(ep06s6Bk.cl_ultimate)}`, clX, 500, { anchor: "middle", size: 24, tone: "factor" });
  ep06s6Steps.forEach((s, i) => {
    const y = 175 + i * 58;
    const name = i === 0 ? "BF" : i === 1 ? "Benktander" : `step ${i + 1}`;
    sceneText(ctx, g, `${name}, prior ${ep06M(s.prior)}`, 620, y + 28, { anchor: "end", size: 24, tone: i < 2 ? "accent" : undefined });
    ctx.el("rect", { x: 640, y, width: (s.ultimate - ep06s6Base) * sc, height: 38, rx: 6, style: "fill:var(--tone-accent);fill-opacity:0.7" }, g);
    sceneText(ctx, g, ep06M(s.ultimate), 640 + (s.ultimate - ep06s6Base) * sc - 12, y + 28, { anchor: "end", size: 22 }).style.fill = "#13294B";
  });
  return g;
}

const ep06s6Methods = [
  { label: "Chain ladder", tone: "factor", row: ep06ClRow, total: ep06Cl.total_reserve },
  { label: "Benktander", tone: "ibnr", row: ep06BkRow, total: ep06Bk.total_reserve },
  { label: "BF", tone: "accent", row: ep06BfRow, total: ep06Bf.total_reserve },
  { label: "ELR method", tone: "premium", row: ep06EmRow, total: ep06Em.total_reserve },
];

/** Grouped bars: each year's reserve by the four methods, with a legend of totals. */
function ep06s6Chart(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const base = 600;
  const sc = 3.4;
  sceneText(ctx, g, "Reserve by method, AED thousands", 160, 120, { size: 28 });
  ctx.el("line", { x1: 160, y1: base, x2: 1180, y2: base, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, g);
  ep06Years.forEach((year, i) => {
    const gx = 200 + i * 250;
    sceneText(ctx, g, `${year}`, gx + 92, base + 34, { anchor: "middle", size: 24 });
    ep06s6Methods.forEach((m, k) => {
      const v = m.row(year).reserve;
      ctx.el("rect", { x: gx + k * 46, y: base - v * sc, width: 40, height: Math.max(2, v * sc), rx: 4, style: `fill:var(--tone-${m.tone})` }, g);
    });
  });
  ep06s6Methods.forEach((m, k) => {
    const y = 190 + k * 60;
    ctx.el("rect", { x: 1230, y: y - 24, width: 28, height: 28, rx: 4, style: `fill:var(--tone-${m.tone})` }, g);
    sceneText(ctx, g, `${m.label} ${ep06M(m.total)}`, 1272, y, { size: 26, tone: m.tone });
  });
  return g;
}

/** Episode 6, scene 6: Benktander. */
export const ep06Scene6 = {
  id: "ep06-s6",
  title: "Benktander: BF once more",
  kind: "film",
  setup(ctx) {
    ep06s6State.eqs = [];
    ep06s6State.stairs = ep06s6Stairs(ctx);
    ep06s6State.chart = ep06s6Chart(ctx);
  },
  beats: [
    {
      caption: `BF leans on the ELR for AY2024's unpaid part. Benktander runs BF a second time, with the BF ultimate, ${ep06M(ep06s6Bf.ultimate)}, as the new prior instead of ${ep06M(ep06s6Bf.expected)}.`,
      run: async (ctx) => {
        ep06s6State.eqs.push(await ep06Equation(ctx, ["BF:", ["prior", "premium"], [ep06M(ep06s6Bf.expected), "premium"], "→", ["ultimate", "accent"], [ep06M(ep06s6Bf.ultimate), "accent"]], { x: 200, y: 200 }));
      },
    },
    {
      caption: `Benktander reserve = ${ep06F(ep06s6Bf.unpaid)} × ${ep06M(ep06s6Bf.ultimate)} = ${ep06M(ep06s6Bk.reserve)}; ultimate ${ep06ClRow(2024).latest} + ${ep06M(ep06s6Bk.reserve)} = ${ep06M(ep06s6Bk.ultimate)}, between BF's ${ep06M(ep06s6Bf.ultimate)} and the chain ladder's ${ep06M(ep06s6Bk.cl_ultimate)}.`,
      more: {
        title: "Benktander as a blend",
        text: [
          `Benktander is BF with a better prior: reserve = percentage unpaid × BF ultimate = ${ep06F(ep06s6Bf.unpaid)} × ${ep06M(ep06s6Bf.ultimate)} = ${ep06M(ep06s6Bk.reserve)}, and ultimate = paid + reserve = ${ep06M(ep06s6Bk.ultimate)}.`,
          `Like BF it is a credibility blend, with more weight on the chain ladder: 1 − (1 − Z)² instead of Z. For AY2024, (1 − Z)² = ${ep06F(ep06s6Blend.unpaid)} × ${ep06F(ep06s6Blend.unpaid)} = ${ep06F(ep06s6Blend.unpaid_sq)}, so the weight is 1 − ${ep06F(ep06s6Blend.unpaid_sq)} = ${ep06F(ep06s6Blend.weight)}.`,
          `Check: ${ep06F(ep06s6Blend.weight)} × ${ep06M(ep06s6Bk.cl_ultimate)} + ${ep06F(ep06s6Blend.unpaid_sq)} × ${ep06M(ep06s6Bf.expected)} = ${ep06M(ep06s6Blend.part_cl)} + ${ep06M(ep06s6Blend.part_elr)} = ${ep06M(ep06s6Blend.ultimate)}.`,
        ],
      },
      run: async (ctx) => {
        ep06s6State.eqs.push(await ep06Equation(ctx, ["Benktander reserve", "=", [ep06F(ep06s6Bf.unpaid), "reserve"], "×", [ep06M(ep06s6Bf.ultimate), "accent"], "=", [ep06M(ep06s6Bk.reserve), "reserve"]], { x: 200, y: 320 }));
        ep06s6State.eqs.push(await ep06Equation(ctx, ["Benktander ultimate", "=", [`${ep06ClRow(2024).latest}`, "paid"], "+", [ep06M(ep06s6Bk.reserve), "reserve"], "=", [ep06M(ep06s6Bk.ultimate), "ibnr"]], { x: 200, y: 420 }));
      },
    },
    {
      caption: `Repeat it again and again and the answer creeps towards the chain ladder: ${ep06List5()}. One extra step, Benktander, is the usual choice.`,
      more: {
        title: "Why repeating BF ends at the chain ladder",
        text: [
          `Each repeat keeps the ${ep06ClRow(2024).latest} paid and replaces the prior with the last answer, so the weight on the ELR shrinks: ${ep06F(ep06s6Bf.unpaid)} after one step, ${ep06F(ep06s6Blend.unpaid_sq)} after two, and smaller each time. In the limit only the chain ladder is left.`,
          `So the repeats run from the prior's view, ${ep06M(ep06s6Bf.expected)}, to the data's view, ${ep06M(ep06s6Bk.cl_ultimate)}. BF stops after one step, Benktander after two: a middle path for a year that is neither young nor mature.`,
        ],
      },
      run: async (ctx) => {
        ep06s6State.eqs.forEach((e) => e.group.remove());
        await sceneFadeIn(ctx, ep06s6State.stairs, 800);
      },
    },
    {
      caption: `Totals: ELR method ${ep06M(ep06Em.total_reserve)}, chain ladder ${ep06M(ep06Cl.total_reserve)}, Benktander ${ep06M(ep06Bk.total_reserve)}, BF ${ep06M(ep06Bf.total_reserve)}. The last three part mainly on AY2024; the ELR method differs everywhere.`,
      run: async (ctx) => {
        ep06s6State.stairs.remove();
        await sceneFadeIn(ctx, ep06s6State.chart, 800);
      },
    },
  ],
};

/** The repeated ultimates as a list. @returns {string} */
function ep06List5() { return ep06s6Steps.map((s) => ep06M(s.ultimate)).join(", "); }

const ep06s7Circ = ep06X.circular;
const ep06s7Exp = ep06X.experience;
const ep06s7Shift = ep06X.shift;
const ep06s7State = { cards: [] };
const ep06s7Cards = [
  ["1. The ELR drives the answer", `ELR ${ep06s7Shift.from_pct}% → ${ep06s7Shift.to_pct}%: BF total +${ep06M(ep06s7Shift.bf_total)} · ELR method total +${ep06M(ep06s7Shift.elr_total)} · chain ladder +0.00`],
  ["2. An ELR taken from the same data", `ELR ${ep06M(ep06s7Circ.prior)} ÷ ${ep06Prem["2024"]} = ${ep06s7Circ.elr_pct}%: BF reserve ${ep06F(ep06s7Circ.unpaid)} × ${ep06M(ep06s7Circ.prior)} = ${ep06M(ep06s7Circ.reserve)}, the chain ladder's own`],
  ["3. BF ignores the year's experience to date", `AY2024 paid ${ep06s7Exp.paid}: BF reserve still ${ep06M(ep06s7Exp.bf_reserve)}, ultimate ${ep06M(ep06s7Exp.bf_ultimate)} · chain ladder ${ep06M(ep06s7Exp.cl_ultimate)}`],
];

/** Episode 6, scene 7: three traps. */
export const ep06Scene7 = {
  id: "ep06-s7",
  title: "Three traps",
  kind: "film",
  setup(ctx) {
    ep06s7State.cards = ep06s7Cards.map(([head, line], i) => {
      const g = ctx.el("g", { style: "opacity:0" });
      const y = 110 + i * 180;
      ctx.el("rect", { x: 160, y, width: 1280, height: 150, rx: 18, style: "fill:rgba(0,0,0,0.25);stroke:var(--tone-accent);stroke-opacity:0.5;stroke-width:2" }, g);
      sceneText(ctx, g, head, 200, y + 56, { size: 32, tone: "accent" });
      sceneText(ctx, g, line, 200, y + 110, { size: 25 });
      return g;
    });
  },
  beats: [
    {
      caption: `Trap one: an ELR that silently drives the answer. From ${ep06s7Shift.from_pct}% to ${ep06s7Shift.to_pct}% the BF total rises ${ep06M(ep06s7Shift.bf_total)}. Say where the ELR came from; show what another would do.`,
      run: (ctx) => sceneFadeIn(ctx, ep06s7State.cards[0], 700),
    },
    {
      caption: `Trap two: an ELR read off the same triangle. AY2024's chain ladder implies ${ep06s7Circ.elr_pct}%; used as the prior, BF just returns the chain ladder. The second opinion is an echo.`,
      more: {
        title: "Why a circular ELR is no prior at all",
        text: [
          `BF is worth having because its prior is independent of the year's own claims. Suppose the ELR were taken from this triangle's chain ladder: ${ep06M(ep06s7Circ.prior)} ÷ ${ep06Prem["2024"]} = ${ep06s7Circ.elr_pct}%, so the expected ultimate is ${ep06M(ep06s7Circ.prior)} itself.`,
          `Then BF reserve = ${ep06F(ep06s7Circ.unpaid)} × ${ep06M(ep06s7Circ.prior)} = ${ep06M(ep06s7Circ.reserve)}, exactly the chain ladder's reserve. The noisy cell is back in charge, dressed up as a second method. Take the ELR from pricing, plans, older years or benchmarks, never from the year you are estimating.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s7State.cards[1], 700),
    },
    {
      caption: `Trap three: BF ignores the year's own experience to date. Had AY2024 paid ${ep06s7Exp.paid}, its BF reserve would still be ${ep06M(ep06s7Exp.bf_reserve)}. Compare paid with what the ELR expected by now.`,
      more: {
        title: "When the year itself is telling you something",
        text: [
          `BF's reserve is percentage unpaid × ELR × premium: AY2024's paid amount is not in it. With ${ep06s7Exp.paid} paid instead of ${ep06ClRow(2024).latest}, BF's ultimate is ${ep06s7Exp.paid} + ${ep06M(ep06s7Exp.bf_reserve)} = ${ep06M(ep06s7Exp.bf_ultimate)}; the chain ladder's is ${ep06s7Exp.paid} × ${ep06F(ep06ClRow(2024).cdf)} = ${ep06M(ep06s7Exp.cl_ultimate)}.`,
          `If a year is running well above its expected paid by this age, that may be a bad year, not noise, and its unpaid part may be bad too. Check: the ELR expects ${ep06F(ep06BfRow(2024).z)} × ${ep06M(ep06BfRow(2024).expected)} = ${ep06M(ep06BfRow(2024).z * ep06BfRow(2024).expected)} paid by 12 months. A large gap is a reason to revisit the ELR, at ${ep06Pct(ep06Elr)} here.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s7State.cards[2], 700),
    },
  ],
};
