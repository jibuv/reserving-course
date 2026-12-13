/**
 * scenes_noise.js — episode 13, scenes 3 and 4: noise or signal. The year's gap by accident
 * year, a rough yardstick from Mack's standard error (which belongs to the whole reserve),
 * a slider that tries different actual payments against it, and the absolute-versus-relative
 * plant: standard errors rise for younger years, their share of the reserve falls.
 */

import {
  ep13X, ep13Ave, ep13Yard, ep13ByYear, ep13M, ep13S, ep13P, ep13Pc, ep13R, ep13Equation, ep13Table,
} from "./ep13_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep13s3Spec = {
  x: 200, y: 190, widths: [160, 220, 220, 220, 240],
  header: ["AY", "expected", "actual", "A − E", "% of expected"],
  rows: [
    ...ep13ByYear.map((r) => [`${r.year}`, ep13M(r.expected), ep13M(r.actual), ep13S(r.diff), ep13P(r.pct)]),
    ["Total", ep13M(ep13Ave.expected), ep13M(ep13Ave.actual), ep13S(ep13Ave.difference), ep13P(ep13Ave.percent)],
  ],
  tones: [null, "reserve", "paid", "factor", "factor"], step: 50,
};
const ep13s3State = { rows: [], note: null };

/** Episode 13, scene 3: the gap, year by year, and a yardstick. */
export const ep13Scene3 = {
  id: "ep13-s3",
  title: "Is a gap big?",
  kind: "film",
  setup(ctx) {
    const g = ctx.el("g", {});
    sceneText(ctx, g, "2025 payments by accident year, AED thousands", 200, 140, { size: 28 });
    ep13s3State.rows = ep13Table(ctx, g, ep13s3Spec);
    ep13s3State.rows.forEach((row) => { row.style.opacity = "0"; });
    ep13s3State.note = sceneText(ctx, g, "Actual payments by year are illustrative; they add to the 120.00 of the year.", 200, 490, { size: 22, cls: "scene-note" });
    ep13s3State.note.style.opacity = "0";
  },
  beats: [
    {
      caption: `By accident year the gaps are ${ep13ByYear.map((r) => ep13S(r.diff)).join(", ").replace(/, ([^,]+)$/, " and $1")}. As percentages: ${ep13ByYear.map((r) => ep13P(r.pct)).join(", ").replace(/, ([^,]+)$/, " and $1")}. The smallest year shows the biggest percentage.`,
      more: {
        title: "A percentage depends on its base",
        text: [
          `AY2022 was expected to pay ${ep13M(ep13ByYear[0].expected)}; ${ep13M(ep13ByYear[0].actual)} arrived. A − E = ${ep13M(ep13ByYear[0].actual)} − ${ep13M(ep13ByYear[0].expected)} = ${ep13S(ep13ByYear[0].diff)}, which is ${ep13S(ep13ByYear[0].diff)} ÷ ${ep13M(ep13ByYear[0].expected)} = ${ep13P(ep13ByYear[0].pct)}.`,
          `AY2024 was expected to pay ${ep13M(ep13ByYear[2].expected)}; ${ep13M(ep13ByYear[2].actual)} arrived: ${ep13S(ep13ByYear[2].diff)}, or ${ep13P(ep13ByYear[2].pct)}. The gap in money is larger, the gap in percent smaller.`,
          "Small expected payments make large percentages out of small amounts. The actual payments by year here are an illustration; together they make the 120.00 of the year.",
        ],
      },
      run: async (ctx) => {
        for (const row of ep13s3State.rows) await sceneFadeIn(ctx, row, 300);
        await sceneFadeIn(ctx, ep13s3State.note, 400);
      },
    },
    {
      caption: `Mack's standard error, ${ep13M(ep13Yard.total_se)}, is for the whole reserve of ${ep13M(ep13Yard.total_reserve)}, not one year's payments. As a rough guide for 2025, keep its ${ep13Pc(ep13Yard.total_cv)} share.`,
      more: {
        title: "A rough yardstick, honestly labelled",
        text: [
          `Mack's standard error measures how far the total future reserve could be from its estimate: ${ep13M(ep13Yard.total_se)} on a reserve of ${ep13M(ep13Yard.total_reserve)}, a coefficient of variation of ${ep13M(ep13Yard.total_se)} ÷ ${ep13M(ep13Yard.total_reserve)} = ${ep13Pc(ep13Yard.total_cv)}.`,
          `It is not a standard error for one calendar year's payments, and the course does not have one. As a rough guide, apply the same ${ep13Pc(ep13Yard.total_cv)} to the year's expected payments: ${ep13Pc(ep13Yard.total_cv)} × ${ep13M(ep13Ave.expected)} = ${ep13M(ep13Yard.rough)}.`,
          `The year's gap, ${ep13S(ep13Ave.difference)}, is ${ep13M(ep13Ave.difference)} ÷ ${ep13M(ep13Yard.rough)} = ${ep13R(ep13Yard.ratio_rough)} of that yardstick. It is a guide, not a test.`,
        ],
      },
      run: async (ctx) => {
        await ep13Equation(ctx, [[ep13M(ep13Yard.total_se), "accent"], "÷", [ep13M(ep13Yard.total_reserve), "reserve"], "=", [ep13Pc(ep13Yard.total_cv), "accent"]], { x: 200, y: 560 });
        await ep13Equation(ctx, [[ep13Pc(ep13Yard.total_cv), "accent"], "×", [ep13M(ep13Ave.expected), "reserve"], "=", [ep13M(ep13Yard.rough), "accent"], "yardstick"], { x: 200, y: 630, size: 38 });
      },
    },
  ],
};

const ep13s4Scale = { x1: 340, x2: 1260, y: 330, perUnit: 920 / 6 };
const ep13s4State = { widget: null, scale: null, bars: null, mark: null, line: null, verdict: null, ratio: 0 };
const ep13s4Grid = ep13X.grid;

/** x for a ratio of A − E to the yardstick, clipped to the scale. */
function ep13s4X(r) {
  const mid = (ep13s4Scale.x1 + ep13s4Scale.x2) / 2;
  return mid + Math.max(-3, Math.min(3, r)) * ep13s4Scale.perUnit;
}

/** The verdict for a ratio. */
function ep13s4Verdict(r) {
  const a = Math.abs(r);
  if (a < 1) return ["ordinary noise: wait and watch", "right"];
  if (a < ep13Yard.signal_line) return ["worth a look: ask what is behind it", "factor"];
  return ["a signal: investigate and re-examine the pattern", "wrong"];
}

/** Move the marker to the grid row for a payment. */
function ep13s4Show(actual) {
  const row = ep13s4Grid.find((r) => r.actual === actual) || ep13s4Grid[3];
  const x = ep13s4X(row.ratio);
  ep13s4State.mark.setAttribute("cx", String(x));
  ep13s4State.line.textContent = `actual ${ep13M(row.actual)} · A − E ${ep13S(row.diff)} · ${ep13P(row.pct)} · ${ep13R(Math.abs(row.ratio))} yardsticks`;
  const [text, tone] = ep13s4Verdict(row.ratio);
  ep13s4State.verdict.textContent = text;
  ep13s4State.verdict.style.fill = `var(--tone-${tone})`;
}

/** Draw the number line, the zones and the second picture (hidden). */
function ep13s4Draw(ctx) {
  const s = ep13s4Scale;
  const g = ctx.el("g", {});
  ep13s4State.scale = g;
  const mid = (s.x1 + s.x2) / 2;
  [[-3, -2, "signal"], [-2, -1, "look"], [-1, 1, "noise"], [1, 2, "look"], [2, 3, "signal"]].forEach(([a, b, k]) => {
    const tone = k === "noise" ? "right" : k === "look" ? "factor" : "wrong";
    ctx.el("rect", { x: mid + a * s.perUnit, y: s.y - 34, width: (b - a) * s.perUnit, height: 68, style: `fill:var(--tone-${tone});fill-opacity:0.18` }, g);
  });
  [-3, -2, -1, 0, 1, 2, 3].forEach((t) => {
    ctx.el("line", { x1: mid + t * s.perUnit, y1: s.y - 34, x2: mid + t * s.perUnit, y2: s.y + 34, style: "stroke:rgba(255,255,255,0.4);stroke-width:2" }, g);
    sceneText(ctx, g, t === 0 ? "0" : `${t > 0 ? "+" : "−"}${Math.abs(t)}`, mid + t * s.perUnit, s.y + 66, { anchor: "middle", size: 24 });
  });
  sceneText(ctx, g, `A − E in yardsticks (one yardstick = ${ep13M(ep13Yard.rough)})`, mid, 220, { anchor: "middle", size: 28 });
  sceneText(ctx, g, "noise", mid, s.y - 46, { anchor: "middle", size: 22, tone: "right" });
  sceneText(ctx, g, "a look", mid + 1.5 * s.perUnit, s.y - 46, { anchor: "middle", size: 22, tone: "factor" });
  sceneText(ctx, g, "a look", mid - 1.5 * s.perUnit, s.y - 46, { anchor: "middle", size: 22, tone: "factor" });
  sceneText(ctx, g, "signal", mid + 2.5 * s.perUnit, s.y - 46, { anchor: "middle", size: 22, tone: "wrong" });
  sceneText(ctx, g, "signal", mid - 2.5 * s.perUnit, s.y - 46, { anchor: "middle", size: 22, tone: "wrong" });
  ep13s4State.mark = ctx.el("circle", { cx: mid, cy: s.y, r: 16, style: "fill:var(--tone-accent);stroke:#fff;stroke-width:3" }, g);
  ep13s4State.line = sceneText(ctx, g, "", mid, 440, { anchor: "middle", size: 30, tone: "paid" });
  ep13s4State.verdict = sceneText(ctx, g, "", mid, 490, { anchor: "middle", size: 30 });
  ep13s4Show(ep13Ave.actual);
}

/** Draw the standard error and share-of-reserve bars (hidden). */
function ep13s4Bars(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ep13s4State.bars = g;
  const base = 520;
  sceneText(ctx, g, "Mack standard error by year, AED thousands", 180, 140, { size: 26, tone: "accent" });
  sceneText(ctx, g, "…as a share of each year's reserve", 900, 140, { size: 26, tone: "premium" });
  ep13ByYear.forEach((r, i) => {
    const x = 200 + i * 220;
    const h = r.se * 11;
    ctx.el("rect", { x, y: base - h, width: 130, height: h, rx: 8, style: "fill:var(--tone-accent);fill-opacity:0.8" }, g);
    sceneText(ctx, g, ep13M(r.se), x + 65, base - h - 12, { anchor: "middle", size: 26, tone: "accent" });
    sceneText(ctx, g, `AY${r.year}`, x + 65, base + 36, { anchor: "middle", size: 24 });
    const x2 = 900 + i * 200;
    const h2 = r.cv * 2.2;
    ctx.el("rect", { x: x2, y: base - h2, width: 130, height: h2, rx: 8, style: "fill:var(--tone-premium);fill-opacity:0.8" }, g);
    sceneText(ctx, g, ep13Pc(r.cv), x2 + 65, base - h2 - 12, { anchor: "middle", size: 26, tone: "premium" });
    sceneText(ctx, g, `AY${r.year}`, x2 + 65, base + 36, { anchor: "middle", size: 24 });
  });
  sceneText(ctx, g, `Year's gap ÷ its standard error: ${ep13ByYear.map((r) => ep13R(r.ratio)).join(" · ")}`, 200, 610, { size: 28, tone: "factor" });
}

/** Episode 13, scene 4: noise or signal. */
export const ep13Scene4 = {
  id: "ep13-s4",
  title: "Noise or signal?",
  kind: "film",
  setup(ctx) {
    ep13s4Draw(ctx);
    ep13s4Bars(ctx);
    ep13s4State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Move 2025's actual payments. A gap under one yardstick is ordinary noise, up to two is worth a look, and beyond two points to a cause.",
      more: {
        title: "A rule of thumb, not a test",
        text: [
          `The yardstick is ${ep13M(ep13Yard.rough)}, so two yardsticks are ${ep13M(ep13Yard.signal_amount)}: actual payments would have to reach about ${ep13M(ep13Ave.expected + ep13Yard.signal_amount)} before the gap passes the line. At 120.00 the gap is only ${ep13R(ep13Yard.ratio_rough)} of a yardstick.`,
          "The bands are a convention for deciding how much attention a gap deserves, not a statistical test. A gap that sits in the middle band for several periods running deserves more attention than one quarter's single reading.",
          "Direction matters too: a signal in the favourable direction is still a signal, and the pattern may need changing in either direction.",
        ],
      },
      run: (ctx) => {
        ep13s4State.widget.replaceChildren();
        const stops = ep13X.grid_stops.map((v) => ({ value: v, label: v % 20 === 0 ? `${v}` : "" }));
        return ctx.ask({
          type: "slider", root: ep13s4State.widget, prompt: "Move 2025's actual payments", x1: 340, x2: 1260, y: 620,
          min: ep13X.grid_stops[0], max: ep13X.grid_stops.at(-1), step: 10, value: ep13Ave.actual, stops,
          format: (v) => `actual ${v}`, answer: ep13Ave.actual,
          onChange: (v) => ep13s4Show(v),
          until: (v, visited) => visited.size >= 3,
        });
      },
    },
    {
      caption: `Look by year. Mack's standard error rises as years get younger, ${ep13ByYear.map((r) => ep13M(r.se)).join(", ").replace(/, ([^,]+)$/, " and $1")}, yet its share of each reserve falls: ${ep13ByYear.map((r) => ep13Pc(r.cv)).join(", ").replace(/, ([^,]+)$/, " and $1")}.`,
      more: {
        title: "Absolute against relative uncertainty",
        text: [
          `Older years have small reserves, so their standard errors are small in money, ${ep13M(ep13ByYear[0].se)} for AY2022, but large against the reserve: ${ep13M(ep13ByYear[0].se)} ÷ ${ep13M(ep13ByYear[0].reserve)} = ${ep13Pc(ep13ByYear[0].cv)}. AY2024 has ${ep13M(ep13ByYear[2].se)} on ${ep13M(ep13ByYear[2].reserve)}: ${ep13Pc(ep13ByYear[2].cv)}.`,
          `So AY2022's +22.2% looks dramatic but its gap, ${ep13S(ep13ByYear[0].diff)}, is only ${ep13R(ep13ByYear[0].ratio)} of its standard error. Judge a year's gap against its own spread in money, not by the percentage alone.`,
          "The standard errors are again for each year's whole reserve, so these ratios, like the yardstick, are rough.",
        ],
      },
      run: async (ctx) => {
        ep13s4State.widget.replaceChildren();
        await sceneFadeOut(ctx, ep13s4State.scale, 400);
        await sceneFadeIn(ctx, ep13s4State.bars, 800);
      },
    },
  ],
};
