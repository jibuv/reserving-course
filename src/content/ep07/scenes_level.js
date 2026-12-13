/**
 * scenes_level.js — episode 7, scenes 6 to 8: the same rate level before pooling (an
 * illustrative 5% rate rise in 2023, on-level premium, the bias of unadjusted pooling, claim
 * costs brought to today's level), and the trap of one bad year dragging the ELR.
 */

import {
  ep07Years, ep07Premium, ep07Cc, ep07X, ep07F, ep07M, ep07Pct, ep07Paid,
  ep07BarChart, ep07Row, ep07Equation,
} from "./ep07_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resFactor, resText } from "../shared/reserving_math.js";

const ep07Ol = ep07X.on_level;
const ep07Tr = ep07X.trend;
const ep07Bad = ep07X.bad_year;
const ep07LvLatest = Object.fromEntries(ep07Years.map((y) => [y, ep07Paid(y)]));
const ep07RisePct = `${Math.round(ep07Ol.change * 100)}%`;
const ep07TrendPct = `${Math.round(ep07Tr.rate * 100)}%`;
const ep07Old = ep07Years.filter((y) => y < ep07Ol.year);
const ep07s6State = { rows: [], note: null };

/** Episode 7, scene 6: a rate rise. */
export const ep07Scene6 = {
  id: "ep07-s6",
  title: "Same rate level first",
  kind: "film",
  setup(ctx) {
    ep07BarChart(ctx, { paid: ep07LvLatest, title: "Premium and paid (illustration: a rate rise)" });
    ep07s6State.rows = [
      ep07Row(ctx, ctx.root, 0, "Premium", ep07Years.map((y) => `${ep07Premium[y]}`), "premium"),
      ep07Row(ctx, ctx.root, 1, "Prices", ep07Years.map((y) => (y < ep07Ol.year ? "old" : "today's")), "accent"),
    ];
    ep07s6State.rows[0].group.style.opacity = "1";
    const note = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, note, "Illustration", 1080, 230, { size: 26, tone: "accent" });
    sceneText(ctx, note, `Rates +${ep07RisePct}`, 1080, 290, { size: 34, tone: "premium" });
    sceneText(ctx, note, `from 1 January ${ep07Ol.year}`, 1080, 334, { size: 28 });
    ep07s6State.note = note;
  },
  beats: [
    {
      caption: `An illustration: suppose rates rose ${ep07RisePct} on 1 January ${ep07Ol.year}. The ${ep07Old.join(" and ")} policies were sold at the old, lower prices.`,
      more: {
        title: "Why the price level matters",
        text: [
          `A loss ratio is claims ÷ premium. If the same cars with the same accidents had been insured after the rise, their claims would be the same but their premium ${ep07RisePct} higher. So AY${ep07Old[0]} and AY${ep07Old[1]} show loss ratios that look worse than the same business would show at today's prices.`,
          "The Cape Cod pools every year into one ELR and then applies it to every year, including AY2024, which was sold at today's prices. Pooling years sold at different price levels mixes two different things, and the mixture is too high for today's business.",
          "This rise is an illustration on the Tiny Triangle, not part of its data.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s6State.rows[1].group, 600);
        await sceneFadeIn(ctx, ep07s6State.note, 600);
      },
    },
  ],
};

const ep07s7State = { chart: null, rows: [], panel: null };

/** Episode 7, scene 7: what the adjustment changes. */
export const ep07Scene7 = {
  id: "ep07-s7",
  title: "Pooling at today's level",
  kind: "film",
  setup(ctx) {
    ep07s7State.chart = ep07BarChart(ctx, { premium: ep07Ol.premium, paid: ep07LvLatest, title: "On-level premium, used up (illustration)" });
    ep07s7State.rows = [
      ep07Row(ctx, ctx.root, 0, "On-level", ep07Years.map((y) => ep07M(ep07Ol.premium[y])), "premium"),
      ep07Row(ctx, ctx.root, 1, "Used-up", ep07Years.map((y) => ep07M(ep07Ol.used[y])), "premium"),
      ep07Row(ctx, ctx.root, 2, "Paid to date", ep07Years.map((y) => `${ep07Paid(y)}`), "paid"),
      ep07Row(ctx, ctx.root, 3, "At 2024 costs", ep07Years.map((y) => ep07M(ep07Tr.paid[y])), "paid"),
    ];
    ep07s7State.rows[0].group.style.opacity = "1";
    ep07s7State.rows[2].group.style.opacity = "1";
    ep07s7State.panel = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Pooled at today's prices: ${ep07Cc.total_paid} ÷ ${ep07M(ep07Ol.total_used)} = ${ep07F(ep07Ol.elr)}, against ${ep07F(ep07Ol.elr_unadjusted)} unadjusted. Unadjusted pooling put today's loss ratio ${ep07Pct(ep07Ol.bias).replace("%", "")} points too high.`,
      more: {
        title: "On-level pooling, worked",
        text: [
          `On-level premium: ${ep07Old.map((y) => `${ep07Premium[y]} × ${ep07F(ep07Ol.factor[y])} = ${ep07M(ep07Ol.premium[y])}`).join("; ")}; AY2023 and AY2024 stay as they are. Used-up: divide each by its CDF as before: ${ep07Years.map((y) => ep07M(ep07Ol.used[y])).join(" + ")} = ${ep07M(ep07Ol.total_used)}.`,
          `ELR at today's prices: ${ep07Cc.total_paid} ÷ ${ep07M(ep07Ol.total_used)} = ${ep07F(ep07Ol.elr)}. Unadjusted it was ${ep07F(ep07Ol.elr_unadjusted)}: ${ep07F(ep07Ol.bias)} higher.`,
          `It matters for the young years. AY2024: expected ${ep07F(ep07Ol.elr)} × ${ep07Ol.premium[2024]} = ${ep07M(ep07Ol.expected)}, reserve ${ep07F(1 - ep07X.developed["2024"])} × ${ep07M(ep07Ol.expected)} = ${ep07M(ep07Ol.reserve)}, against ${ep07M(ep07Ol.reserve_unadjusted)} unadjusted: ${ep07M(ep07Ol.reserve_change)} too much.`,
        ],
      },
      run: async (ctx) => {
        await ep07s7State.chart.shrink(ep07Ol.used, 1200);
        await sceneFadeIn(ctx, ep07s7State.rows[1].group, 500);
        sceneText(ctx, ep07s7State.panel, `Unadjusted: ${ep07F(ep07Ol.elr_unadjusted)}`, 1080, 230, { size: 28 });
        sceneText(ctx, ep07s7State.panel, "On-level:", 1080, 290, { size: 28 });
        await ep07Equation(ctx, [[`${ep07Cc.total_paid}`, "paid"], "÷", [ep07M(ep07Ol.total_used), "premium"], "=", [ep07F(ep07Ol.elr), "premium"]], { x: 1080, y: 346, size: 32 });
      },
    },
    {
      caption: `Claims need the same care. If claim costs grow ${ep07TrendPct} a year, older years' paid is first raised to 2024 cost level: ${ep07M(ep07Tr.total_paid)} ÷ ${ep07M(ep07Tr.total_used)} = ${ep07F(ep07Tr.elr)}.`,
      more: {
        title: "Bringing claims to today's cost level",
        text: [
          `The same repair costs more in 2024 than it did in 2021. At ${ep07TrendPct} a year the factors to 2024 are ${ep07Years.map((y) => `${ep07F(ep07Tr.factor[y])} for AY${y}`).join(", ")} (${resText(1 + ep07Tr.rate, 2)} multiplied once per year, 4 decimals).`,
          `Paid at 2024 cost level: ${ep07Years.map((y) => `${ep07Paid(y)} × ${ep07F(ep07Tr.factor[y])} = ${ep07M(ep07Tr.paid[y])}`).join("; ")}. Total ${ep07M(ep07Tr.total_paid)}. Over the on-level used-up premium: ${ep07M(ep07Tr.total_paid)} ÷ ${ep07M(ep07Tr.total_used)} = ${ep07F(ep07Tr.elr)}.`,
          `The two adjustments pull opposite ways: the rate rise made old years look worse, rising costs made them look better. Both together give ${ep07F(ep07Tr.elr)} for today's business; AY2024's reserve becomes ${ep07M(ep07Tr.reserve)}. For an older year you would take the ELR back to its own cost level, dividing by its factor. The Price Tag measures how fast costs grow; both figures here are illustrations.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s7State.rows[3].group, 600);
        sceneText(ctx, ep07s7State.panel, "Also at 2024 costs:", 1080, 430, { size: 28 });
        await ep07Equation(ctx, [[ep07M(ep07Tr.total_paid), "paid"], "÷", [ep07M(ep07Tr.total_used), "premium"], "=", [ep07F(ep07Tr.elr), "premium"]], { x: 1080, y: 486, size: 32 });
      },
    },
  ],
};

const ep07s8State = { chart: null, rows: [], panel: null, ratio: null };
const ep07BadPaid = { ...ep07LvLatest, [ep07Bad.year]: ep07Bad.paid };
const ep07BadRatio = resFactor(ep07Bad.paid / ep07Cc.used_premium[ep07Bad.year]);

/** Episode 7, scene 8: one bad year. */
export const ep07Scene8 = {
  id: "ep07-s8",
  title: "One bad year",
  kind: "film",
  setup(ctx) {
    ep07s8State.chart = ep07BarChart(ctx, { used: ep07Cc.used_premium, paid: ep07LvLatest, title: "Used-up premium and paid (illustration: a bad year)" });
    ep07s8State.rows = [
      ep07Row(ctx, ctx.root, 0, "Used-up", ep07Years.map((y) => ep07M(ep07Cc.used_premium[y])), "premium"),
      ep07Row(ctx, ctx.root, 1, "Paid to date", ep07Years.map((y) => `${ep07LvLatest[y]}`), "paid"),
      ep07Row(ctx, ctx.root, 2, "Ratio", ep07Years.map((y) => ep07F(resFactor(ep07BadPaid[y] / ep07Cc.used_premium[y])))),
    ];
    ep07s8State.rows[0].group.style.opacity = "1";
    ep07s8State.rows[1].group.style.opacity = "1";
    ep07s8State.panel = ctx.el("g", {});
  },
  beats: [
    {
      caption: `A trap: one bad year. Suppose AY${ep07Bad.year} had paid ${ep07Bad.extra} more, ${ep07Bad.paid}. The ELR jumps from ${ep07F(ep07Cc.elr)} to ${ep07F(ep07Bad.elr)}, and AY2024's reserve from ${ep07M(ep07Cc.rows[3].reserve)} to ${ep07M(ep07Bad.reserve)}.`,
      more: {
        title: "How one year moves every year",
        text: [
          `New total paid: ${ep07Cc.total_paid} + ${ep07Bad.extra} = ${ep07Bad.total_paid}. ELR: ${ep07Bad.total_paid} ÷ ${ep07M(ep07Bad.total_used)} = ${ep07F(ep07Bad.elr)}, up ${ep07F(ep07Bad.elr_change)}.`,
          `AY${ep07Bad.year} itself is finished, so its own reserve stays 0. But the ELR is shared: AY2024's expected claims become ${ep07F(ep07Bad.elr)} × ${ep07Premium[2024]} = ${ep07M(ep07Bad.expected)} and its reserve ${ep07F(1 - ep07X.developed["2024"])} × ${ep07M(ep07Bad.expected)} = ${ep07M(ep07Bad.reserve)}.`,
          `The year that moved is the one the method trusts most: fully developed, all ${ep07M(ep07Cc.used_premium[ep07Bad.year])} of its premium used up. Whatever made it bad, perhaps one unlucky claim, is spread to every younger year.`,
        ],
      },
      run: async (ctx) => {
        const bar = ep07s8State.chart.bars[ep07Bad.year].paid;
        bar.style.stroke = "var(--tone-accent)";
        bar.style.strokeWidth = "4";
        await ep07s8State.chart.pour(ep07BadPaid, 1000, [ep07Bad.year]);
        ep07s8State.rows[1].cells[0].textContent = `${ep07Bad.paid}`;
        sceneText(ctx, ep07s8State.panel, "ELR", 1080, 230, { size: 26 });
        await ep07Equation(ctx, [[ep07F(ep07Cc.elr), "premium"], "→", [ep07F(ep07Bad.elr), "premium"]], { x: 1080, y: 286, size: 34 });
        sceneText(ctx, ep07s8State.panel, "AY2024 reserve", 1080, 370, { size: 26 });
        await ep07Equation(ctx, [[ep07M(ep07Cc.rows[3].reserve), "reserve"], "→", [ep07M(ep07Bad.reserve), "reserve"]], { x: 1080, y: 426, size: 34 });
      },
    },
    {
      caption: "So look at each year's ratio before pooling. A year out of line can be explained, adjusted or left out, with the reason written down; or nearby years can count more.",
      more: {
        title: "What to do about a bad year",
        text: [
          `With the extra ${ep07Bad.extra}, AY${ep07Bad.year}'s own ratio is ${ep07Bad.paid} ÷ ${ep07M(ep07Cc.used_premium[ep07Bad.year])} = ${ep07F(ep07BadRatio)}, out of line with its neighbours. Lay the year ratios out first, as on this page, and ask why before pooling.`,
          "If one unusual claim explains it, you can pool without that claim and treat it on its own. If the year is simply different, you can leave it out of the pool, or give it less weight. Whatever you choose, write the reason down: a reviewer will ask.",
          "The decay factor, coming up, is a built-in way to let each year listen most to its neighbours.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s8State.rows[2].group, 600);
        const cell = ep07s8State.rows[2].cells[0];
        cell.style.fill = "var(--tone-accent)";
        await ctx.animate(cell, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 1000 });
      },
    },
  ],
};
