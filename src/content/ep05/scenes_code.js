/**
 * scenes_code.js — episode 5, scene 10: hand, code, package. The tail fit with np.log and
 * np.polyfit, a plot of fitted against actual, a function that returns selected factors with
 * a record of the choices, and the chainladder package's TailCurve as the check.
 */

import { ep05Cl, ep05Ls, ep05Tail, ep05Effect, ep05Big, ep05Sel, ep05F, ep05M } from "./ep05_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep05CodeFs = ep05Cl.factors.map((f) => f.f);
const ep05Py = (v) => String(v);
const ep05S5 = Object.values(ep05Sel.steps[4].ratios);
const ep05Half = resText(ep05S5.reduce((s, r) => s + r, 0) / ep05S5.length, 5);

/** The same model at full precision, as Python computes it (no rounding until the end). */
function ep05FullPrecision() {
  const ys = ep05CodeFs.map((f) => Math.log(f - 1));
  const my = ys.reduce((s, y) => s + y, 0) / ys.length;
  const b = ys.reduce((s, y, i) => s + (i - 1) * (y - my), 0) / 2;
  const a = my - 2 * b;
  let tail = 1;
  for (let k = 4; k < 104; k += 1) tail *= 1 + Math.exp(a + b * k);
  const reserve = ep05Cl.rows.reduce((s, r) => s + r.latest * r.cdf * tail - r.latest, 0);
  return { tail, reserve };
}
const ep05Full = ep05FullPrecision();

/** A code line with its comment starting at column `col`. */
function ep05C(code, comment, col) { return `${code.padEnd(col)}# ${comment}`; }

/** The code cards, one per page. */
export const ep05Cards = [
  [
    "k = np.array([1, 2, 3])",
    `f = np.array([${ep05CodeFs.map(ep05Py).join(", ")}])`,
    ep05C("y = np.log(f - 1)", "ln of the excess", 34),
    ep05C("b, a = np.polyfit(k, y, 1)", "slope first, then height", 34),
    ep05C("print(round(a, 4), round(b, 4))", `${ep05F(ep05Ls.a)} ${ep05F(ep05Ls.b)}`, 34),
    ep05C("later = np.arange(4, 104)", "100 more years", 34),
    "tail = np.prod(1 + np.exp(a + b * later))",
    ep05C("print(round(tail, 4))", resText(ep05Full.tail, 4), 34),
  ],
  [
    "import matplotlib.pyplot as plt",
    "ks = np.linspace(1, 8, 50)",
    'plt.scatter(k, y, label="actual ln(f - 1)")',
    'plt.plot(ks, a + b * ks, label="fitted line")',
    'plt.axvline(3.5, linestyle="--", label="edge of the triangle")',
    'plt.xlabel("step k"); plt.legend(); plt.show()',
  ],
  [
    "def select_factors(tri, exclude):",
    "    ratios = (tri.shift(-1, axis=1) / tri).iloc[:, :-1].round(4)",
    "    selected, record = {}, []",
    "    for age in ratios.columns:",
    "        col = ratios[age].dropna()",
    ep05C("        out = exclude.get(age, {})", "{year: reason}", 44),
    "        kept = col.drop(index=list(out))",
    "        selected[age] = round(kept.mean(), 4)",
    '        record.append({"from": age, "used": list(kept.index),',
    '                       "excluded": out, "factor": selected[age]})',
    "    return selected, record",
  ],
  [
    "import chainladder as cl",
    ep05C("dev = cl.Development().fit_transform(tiny)", "the Tiny Triangle", 44),
    'tail = cl.TailCurve(curve="exponential").fit_transform(dev)',
    ep05C("print(tail.tail_)", resText(ep05Full.tail, 4), 44),
    "model = cl.Chainladder().fit(tail)",
    ep05C("print(model.ibnr_.sum())", `about ${ep05M(ep05Full.reserve)}`, 44),
  ],
];

const ep05s10State = { cards: [] };

/** Draw one code card (hidden). */
function ep05Card(ctx, lines) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: 160, y: 110, width: 1280, height: 520, rx: 18, style: "fill:rgba(0,0,0,0.38);stroke:rgba(255,255,255,0.2)" }, g);
  lines.forEach((line, i) => {
    const node = ctx.el("text", { class: "scene-token", x: 200, y: 170 + i * 42, style: "font-size:24px;fill:var(--colour-paper)" }, g);
    node.textContent = line.replace(/ /g, " ");
  });
  return g;
}

/** Show card i alone. */
function ep05Show(i) {
  return async (ctx) => {
    ep05s10State.cards.forEach((c, j) => { c.style.visibility = j === i ? "visible" : "hidden"; });
    await sceneFadeIn(ctx, ep05s10State.cards[i], 700);
  };
}

/** Episode 5, scene 10: hand, code, package. */
export const ep05Scene10 = {
  id: "ep05-s10",
  title: "Hand, code, package",
  kind: "film",
  setup(ctx) { ep05s10State.cards = ep05Cards.map((lines) => ep05Card(ctx, lines)); },
  beats: [
    {
      caption: `In the notebook, np.log takes the logarithms and np.polyfit fits the line: the same a and b, ${ep05F(ep05Ls.a)} and ${ep05F(ep05Ls.b)}, and the same tail, ${ep05F(ep05Tail.tail)}.`,
      more: {
        title: "The fit, line by line",
        text: [
          "np.log works on a whole array at once, so y holds the three logarithms of f − 1 in one line. np.polyfit(k, y, 1) fits a straight line (a polynomial of degree 1) by least squares, the same sums you worked by hand. It returns the slope first, then the height.",
          "np.arange(4, 104) lists the steps past the edge, 100 more years; np.exp undoes the logarithm for every step; np.prod multiplies the fitted factors into the tail.",
          "Python keeps every decimal, so a and b differ from the screen's after the fourth decimal; the tail still rounds to the same four decimals.",
        ],
      },
      run: ep05Show(0),
    },
    {
      caption: "Always plot fitted against actual. The points should sit close to the line; if they bend away from it, the curve is the wrong shape.",
      run: ep05Show(1),
    },
    {
      caption: "A function returns the selected factors and a record of every choice: the years used, the years left out, and the reason for each.",
      more: {
        title: "The selection, with its record",
        text: [
          `tri is the illustrative triangle as a DataFrame. shift(-1, axis=1) lines each value up with the one after it, so the division gives every link ratio, rounded to four decimals like the screen. exclude says, for each step, which years to leave out and why: here AY${ep05Big.year}, with its claim of ${ep05Big.amount}, at the first four steps.`,
          `The function returns ${ep05F(ep05Sel.steps[0].selected)} from 12 to 24 months, as on screen, and a record you can print or save beside the reserve.`,
          `One small difference: Python's round works in binary, so an average that ends exactly in a 5, such as ${ep05Half} from 60 to 72 months, can show as ${resText(Number(ep05Half) - 0.00005, 4)} where the screen, rounding half up as on paper, shows ${ep05F(ep05Sel.steps[4].selected)}.`,
        ],
      },
      run: ep05Show(2),
    },
    {
      caption: `Then the chainladder package checks you: TailCurve fits the same exponential decay and finds a tail of ${ep05F(ep05Tail.tail)}. Hand first, code second, package third.`,
      more: {
        title: "What the package calls do",
        text: [
          "Development() finds the age-to-age factors. TailCurve(curve=\"exponential\") fits ln(f − 1) against the step with least squares, extends it 100 periods by default, and adds the product as a final factor; tail_ shows it. curve=\"inverse_power\" fits the other curve.",
          `Chainladder() then projects with the tail included. On a paid triangle the package calls the reserve ibnr_; at full precision it is about ${ep05M(ep05Full.reserve)}, against ${ep05M(ep05Effect.total_reserve)} on screen, where every CDF is rounded to four decimals.`,
        ],
      },
      run: ep05Show(3),
    },
  ],
};
