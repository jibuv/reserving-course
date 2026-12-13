/**
 * decisions.js — episode 10's first two decision points: σ² for the step from 24 to 36
 * months, and which part of AY2022's mean squared error (process or parameter) is larger.
 */

import { ep10X, ep10F, ep10A, ep10Pct, ep10Equation, ep10Mse, ep10Tones, ep10Table } from "./ep10_world.js";
import { ep10SigmaTable } from "./scenes_model.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep10d1W = ep10X.sigma[1];
const ep10d1T = ep10d1W.terms;
const ep10d1State = { table: null, widget: null };

/** Decision 1: σ² from 24 to 36 months. */
export const ep10Decision1 = {
  id: "ep10-d1",
  title: "Your turn: σ² from 24 to 36",
  kind: "decision",
  setup(ctx) {
    ep10d1State.table = ep10SigmaTable(ctx, 1, 220);
    ep10d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `From 24 to 36 months the factor is ${ep10F(ep10d1W.f)}, and two years have both ages: ${ep10d1T.map((t) => `${t.c} → ${t.next}`).join(" and ")}. Which is σ² for this step?`,
      run: (ctx) => decisionChoice(ctx, ep10d1State.widget, {
        prompt: "Which is σ² from 24 to 36 months?", answer: "right",
        options: [
          { id: "n", label: ep10F(ep10d1W.wrong_divide_n), hint: `That divides by n = ${ep10d1W.n}. The factor was estimated from the same years, so divide by n − 1 = ${ep10d1W.divisor}.` },
          { id: "right", label: ep10F(ep10d1W.sigma2) },
          { id: "noc", label: ep10A(ep10d1W.wrong_no_c), hint: "Those are the squared misses added up. Divide each by its year's current value first." },
          { id: "one", label: ep10F(ep10d1W.wrong_one_year), hint: "That is AY2021's term alone. Add every year's term before dividing." },
        ],
        y: 520, width: 300,
      }),
    },
    {
      caption: `Misses ${ep10d1T.map((t) => ep10A(t.miss)).join(" and ")}: ${ep10d1T.map((t) => `${ep10A(t.miss_sq)} ÷ ${t.c} = ${ep10F(t.term)}`).join(" and ")}. Divide by ${ep10d1W.n} − 1 = ${ep10d1W.divisor}: σ² is ${ep10F(ep10d1W.sigma2)}.`,
      run: async (ctx) => {
        ep10d1State.widget.replaceChildren();
        await sceneFadeIn(ctx, ep10d1State.table.expected, 400);
        await sceneFadeIn(ctx, ep10d1State.table.misses, 400);
        await ep10Equation(ctx, ["σ²₂₄₋₃₆", "=", "(", ep10F(ep10d1T[0].term), "+", ep10F(ep10d1T[1].term), ")", "÷", `${ep10d1W.divisor}`, "=", [ep10F(ep10d1W.sigma2), "accent"]], { x: 120, y: 540 });
      },
    },
  ],
};

const ep10d2Row = ep10Mse(2022);
const ep10d2Step = ep10d2Row.steps[0];
const ep10d2State = { widget: null, bars: null };
const ep10d2Hand = {
  process: resMoney(ep10d2Row.ult_sq * ep10d2Step.w / ep10d2Step.c),
  parameter: resMoney(ep10d2Row.ult_sq * ep10d2Step.w / ep10d2Step.col),
};

/** The AY2022 working lines (drawn in setup) and the two-part bar (hidden). */
function ep10d2Picture(ctx) {
  const g = ctx.el("g", {});
  sceneText(ctx, g, `AY2022: one future step, ${ep10d2Step.from} → ${ep10d2Step.to} months (inputs rounded)`, 120, 140, { size: 28 });
  const lines = [
    [`Ĉ² = ${ep10A(ep10d2Row.ultimate)}² = ${ep10A(ep10d2Row.ult_sq)}`, "ultimate"],
    [`σ² ÷ f² = ${ep10F(ep10d2Step.sigma2)} ÷ ${ep10F(ep10d2Step.f_sq)} = ${ep10F(ep10d2Step.w)}`, "accent"],
    [`process: 1 ÷ ${ep10d2Step.c}, AY2022's own value at ${ep10d2Step.from} months`, ep10Tones.process],
    [`parameter: 1 ÷ ${ep10d2Step.col}, the ${ep10d2Step.from}-month column of the years seen at ${ep10d2Step.to}`, ep10Tones.parameter],
  ];
  lines.forEach(([text, tone], i) => sceneText(ctx, g, text, 120, 210 + i * 56, { size: 28, tone }));
  const bars = ctx.el("g", { style: "opacity:0" });
  const scale = 7;
  const p = ep10d2Row.process_mse * scale;
  ctx.el("rect", { x: 120, y: 450, width: p, height: 56, rx: 8, style: `fill:var(--tone-${ep10Tones.process})` }, bars);
  ctx.el("rect", { x: 120 + p, y: 450, width: ep10d2Row.parameter_mse * scale, height: 56, rx: 8, style: `fill:var(--tone-${ep10Tones.parameter})` }, bars);
  sceneText(ctx, bars, `process ${ep10A(ep10d2Row.process_mse)}`, 130, 540, { size: 24, tone: ep10Tones.process });
  sceneText(ctx, bars, `parameter ${ep10A(ep10d2Row.parameter_mse)}`, 130 + p, 540, { size: 24, tone: ep10Tones.parameter });
  sceneText(ctx, bars, `= ${ep10A(ep10d2Row.mse)}`, 140 + p + ep10d2Row.parameter_mse * scale, 488, { size: 28 });
  return { g, bars };
}

/** Decision 2: process or parameter. */
export const ep10Decision2 = {
  id: "ep10-d2",
  title: "Which part is bigger?",
  kind: "decision",
  setup(ctx) {
    ep10d2State.bars = ep10d2Picture(ctx).bars;
    ep10d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Both parts share ${ep10A(ep10d2Row.ultimate)}² and the weight ${ep10F(ep10d2Step.w)}. Which part of AY2022's mean squared error will be larger, and why?`,
      run: (ctx) => decisionChoice(ctx, ep10d2State.widget, {
        prompt: "Which part of AY2022's mean squared error is larger?", answer: "par",
        options: [
          { id: "par", label: `Parameter: 1 ÷ ${ep10d2Step.col} beats 1 ÷ ${ep10d2Step.c}` },
          { id: "future", label: "Process: the future is the bigger risk", hint: `Both parts share ${ep10A(ep10d2Row.ultimate)}² and ${ep10F(ep10d2Step.w)}; only the fractions differ. Compare 1 ÷ ${ep10d2Step.c} with 1 ÷ ${ep10d2Step.col}.` },
          { id: "equal", label: "Equal: both use the same σ²", hint: "They share σ², but not the fraction in the bracket. Compare the two fractions." },
          { id: "big", label: `Process: ${ep10d2Step.c} is bigger than ${ep10d2Step.col}`, hint: `A bigger number underneath makes a smaller fraction: 1 ÷ ${ep10d2Step.c} is less than 1 ÷ ${ep10d2Step.col}.` },
        ],
        y: 470, width: 620, height: 76, perRow: 2,
      }),
    },
    {
      caption: `Parameter: ${ep10A(ep10d2Row.parameter_mse)} against process ${ep10A(ep10d2Row.process_mse)}, Mack's full-precision figures. Together the mean squared error is ${ep10A(ep10d2Row.mse)}, and √${ep10A(ep10d2Row.mse)} = ${ep10A(ep10d2Row.se)} is AY2022's standard error.`,
      more: {
        title: "Why parameter error wins here",
        text: [
          `Process part: ${ep10A(ep10d2Row.ult_sq)} × ${ep10F(ep10d2Step.w)} × (1 ÷ ${ep10d2Step.c}). Parameter part: ${ep10A(ep10d2Row.ult_sq)} × ${ep10F(ep10d2Step.w)} × (1 ÷ ${ep10d2Step.col}). With these rounded inputs a calculator gives about ${ep10A(ep10d2Hand.process)} and ${ep10A(ep10d2Hand.parameter)}; Mack's full-precision figures are ${ep10A(ep10d2Row.process_mse)} and ${ep10A(ep10d2Row.parameter_mse)}. The last digit differs because the inputs were rounded, not because the method differs.`,
          `The factor from ${ep10d2Step.from} to ${ep10d2Step.to} months rests on a single year, AY2021, with ${ep10d2Step.col} at ${ep10d2Step.from} months. AY2022 itself is larger, ${ep10d2Step.c}. Little evidence behind a factor means a large parameter error.`,
          `Mean squared error ${ep10A(ep10d2Row.process_mse)} + ${ep10A(ep10d2Row.parameter_mse)} = ${ep10A(ep10d2Row.mse)}; standard error √${ep10A(ep10d2Row.mse)} = ${ep10A(ep10d2Row.se)}. Add the parts as squares, never the standard errors.`,
        ],
      },
      run: async (ctx) => {
        ep10d2State.widget.replaceChildren();
        await sceneFadeIn(ctx, ep10d2State.bars, 800);
        await ep10Equation(ctx, ["standard error", "=", `√${ep10A(ep10d2Row.mse)}`, "=", [ep10A(ep10d2Row.se), "accent"]], { x: 120, y: 630 });
      },
    },
  ],
};

const ep10d3Rows = [2022, 2023, 2024].map((y) => ep10Mse(y));
const ep10d3Max = ep10d3Rows.reduce((a, b) => (b.se > a.se ? b : a));
const ep10d3MaxCv = ep10d3Rows.reduce((a, b) => (b.cv > a.cv ? b : a));
const ep10d3State = { widget: null, cv: null };

/** The table of reserves and standard errors; the CV column starts hidden. */
function ep10d3Picture(ctx) {
  const cols = [{ x: 380, label: "accident year" }, { x: 720, label: "reserve" }, { x: 1060, label: "standard error" }];
  ep10Table(ctx, ctx.root, { y: 160, cols, rows: ep10d3Rows.map((r) => [`AY${r.year}`, ep10A(r.reserve), ep10A(r.se)]) });
  const cv = ctx.el("g", { style: "opacity:0" });
  ep10Table(ctx, cv, { y: 160, cols: [{ x: 1400, label: "s.e. ÷ reserve", tone: "accent" }], rows: ep10d3Rows.map((r) => [ep10Pct(r.cv)]) });
  return cv;
}

/** Decision 3: largest standard error, largest coefficient of variation. */
export const ep10Decision3 = {
  id: "ep10-d3",
  title: "Error versus uncertainty",
  kind: "decision",
  setup(ctx) {
    ep10d3State.cv = ep10d3Picture(ctx);
    ep10d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Here are the reserves and Mack standard errors for the three open years. Which year has the largest standard error, the most dirhams of doubt?",
      run: (ctx) => decisionChoice(ctx, ep10d3State.widget, {
        prompt: "Which year has the largest standard error?", answer: `${ep10d3Max.year}`,
        options: ep10d3Rows.map((r) => (r.year === ep10d3Max.year ? { id: `${r.year}`, label: `AY${r.year}` }
          : { id: `${r.year}`, label: `AY${r.year}`, hint: `AY${r.year}'s standard error is ${ep10A(r.se)}, below AY${ep10d3Max.year}'s ${ep10A(ep10d3Max.se)}. The standard error is in dirhams, so look for the biggest figure in that column.` })),
        y: 470, width: 330,
      }),
    },
    {
      caption: "Now divide each standard error by its reserve. Which year has the largest coefficient of variation: the most doubt in proportion to what it is estimating?",
      run: (ctx) => decisionChoice(ctx, ep10d3State.widget, {
        prompt: "Which year has the largest coefficient of variation?", answer: `${ep10d3MaxCv.year}`,
        options: ep10d3Rows.map((r) => (r.year === ep10d3MaxCv.year ? { id: `${r.year}`, label: `AY${r.year}` }
          : { id: `${r.year}`, label: `AY${r.year}`, hint: `${ep10A(r.se)} ÷ ${ep10A(r.reserve)} = ${ep10Pct(r.cv)}. Do the same sum for every year; the coefficient of variation divides by the reserve, so a big reserve can shrink it.` })),
        y: 470, width: 330,
      }),
    },
    {
      caption: `AY2024 has the most dirhams of doubt, ${ep10A(ep10d3Max.se)}, but AY2022 the most in proportion: ${ep10A(ep10Mse(2022).se)} on a reserve of only ${ep10A(ep10Mse(2022).reserve)}. The two measures answer different questions.`,
      more: {
        title: "Why the two rankings differ",
        text: [
          `Standard error: ${ep10d3Rows.map((r) => `AY${r.year} ${ep10A(r.se)}`).join(", ")}. It grows as years get younger, because a younger year has more future steps, each adding its own error.`,
          `Coefficient of variation = standard error ÷ reserve: ${ep10d3Rows.map((r) => `${ep10A(r.se)} ÷ ${ep10A(r.reserve)} = ${ep10Pct(r.cv)}`).join("; ")}. The reserve grows faster than the error as years get younger, so the ratio falls.`,
          "So ask which is meant. For how many dirhams of capital to hold against doubt, use the standard error. For how much to trust one year's estimate, use the coefficient of variation. A standard error is never a maximum: bigger misses happen.",
        ],
      },
      run: async (ctx) => {
        ep10d3State.widget.replaceChildren();
        await sceneFadeIn(ctx, ep10d3State.cv, 800);
        await ep10Equation(ctx, ["CV of AY2022", "=", ep10A(ep10Mse(2022).se), "÷", ep10A(ep10Mse(2022).reserve), "=", [ep10Pct(ep10Mse(2022).cv), "accent"]], { x: 380, y: 500, size: 40 });
      },
    },
  ],
};
