/**
 * scenes_python.js — episode 10, scene 11: Mack's model in Python, written from scratch and
 * then checked with the chainladder package (MackChainladder).
 */

import { ep10Mack, ep10Mse, ep10A, ep10F, ep10CodeCard } from "./ep10_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep10Scratch = [
  "C = tri.to_numpy(); n = 4                 # 4 years, 4 ages",
  "f = [C[:n-1-k, k+1].sum() / C[:n-1-k, k].sum() for k in range(n-1)]",
  "# sigma^2: weighted squared gaps of the link ratios from the factor",
  "s2 = [(C[:n-1-k, k] * (C[:n-1-k, k+1] / C[:n-1-k, k] - f[k])**2).sum() / (n-2-k)",
  "      for k in range(n-2)]",
  "s2.append(min(s2[-1]**2 / s2[-2], s2[-2], s2[-1]))   # Mack's rule, last step",
  "full = C.copy()                           # fill the lower triangle",
  "for i in range(n):",
  "    for k in range(n-1-i, n-1): full[i, k+1] = full[i, k] * f[k]",
  "mse = [full[i, -1]**2 * sum(s2[k] / f[k]**2 * (1 / full[i, k] + 1 / C[:n-1-k, k].sum())",
  "       for k in range(n-1-i, n-1)) for i in range(1, n)]",
  "print(np.sqrt(mse).round(2))              # [ 9.96 15.41 20.59]",
];
const ep10Package = [
  "import chainladder as cl",
  "tri = cl.Triangle(df, origin='origin', development='valuation',",
  "                  columns=['paid'], cumulative=True)",
  "dev = cl.Development(sigma_interpolation='mack').fit_transform(tri)   # Mack's rule",
  "m = cl.MackChainladder().fit(dev)",
  "m.summary_              # latest, ultimate, IBNR, Mack std err, by year",
  "m.mack_std_err_         # standard error by year and age",
  "m.total_mack_std_err_   # the total",
];
const ep10s11State = { scratch: null, pack: null, out: null };
const ep10s11Rows = [2022, 2023, 2024].map((y) => ep10Mse(y));

/** Episode 10, scene 11: Mack in Python. */
export const ep10Scene11 = {
  id: "ep10-s11",
  title: "Mack in Python",
  kind: "film",
  setup(ctx) {
    ep10s11State.scratch = ep10CodeCard(ctx, ep10Scratch, { x: 100, y: 110, width: 1400, size: 22 });
    ep10s11State.pack = ep10CodeCard(ctx, ep10Package, { x: 100, y: 110, width: 1400, size: 22 });
    const out = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, out, `σ² ${ep10Mack.sigma2.map(ep10F).join(" · ")}`, 120, 480, { size: 30 });
    sceneText(ctx, out, `standard errors ${ep10s11Rows.map((r) => ep10A(r.se)).join(" · ")}`, 120, 540, { size: 30 });
    sceneText(ctx, out, `total ${ep10A(ep10Mack.total_se)}  (${ep10A(ep10Mack.total_reserve)} reserve)  ✓`, 120, 600, { size: 34, tone: "right" });
    ep10s11State.out = out;
  },
  beats: [
    {
      caption: `In the notebook you write Mack from scratch: factors, σ², the filled-in triangle, then the formula for each year. It prints ${ep10s11Rows.map((r) => ep10A(r.se)).join(", ").replace(/, ([^,]+)$/, " and $1")}.`,
      more: {
        title: "The code, piece by piece",
        text: [
          "Line 2 is the volume-weighted factor from column sums. Lines 3 to 5 are σ²: each year's current value times the squared gap between its link ratio and the factor, summed and divided by n − 1. Line 6 is Mack's rule for the last step.",
          "Lines 7 to 9 fill the lower triangle by climbing the ladder, so full[i, k] holds each year's value at age k, projected where needed. Lines 10 and 11 are the formula: ultimate squared times, for each future step, the weight σ² ÷ f² times (1 ÷ the year's own value + 1 ÷ the column sum over the years that have the next age).",
          "The code runs at full precision, which is why it prints 36.03 and not a figure a rounded hand calculation would give: Mack's formula is the one place the course lets the computer keep every digit.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s11State.scratch, 800),
    },
    {
      caption: `Then chainladder checks you: MackChainladder gives the same σ², the same standard errors and a total of ${ep10A(ep10Mack.total_se)}. Always read the residual plots too.`,
      more: {
        title: "What the package does, and one setting",
        text: [
          "cl.Development(sigma_interpolation='mack') asks for Mack's rule for the last step, the smallest of the three candidates you met. summary_ lists each year's latest, ultimate, IBNR and Mack standard error; mack_std_err_ gives standard errors by age; total_mack_std_err_ is the total.",
          `The package's default extrapolates the last σ² along a straight line on the log scale instead. On the Tiny Triangle both settings give ${ep10A(ep10Mack.total_se)}, so the choice does not show here; on other triangles it can. Always say which you used.`,
          "A table of standard errors says nothing about whether the model fits. Plot the residuals against current value and calendar year, as in the earlier pages, and only then quote the figures.",
        ],
      },
      run: async (ctx) => {
        ep10s11State.scratch.remove();
        await sceneFadeIn(ctx, ep10s11State.pack, 700);
        await sceneFadeIn(ctx, ep10s11State.out, 700);
      },
    },
  ],
};
