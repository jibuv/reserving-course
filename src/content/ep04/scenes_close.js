/**
 * scenes_close.js — episode 4, scenes 7 and 8: the chain ladder on incurred claims, and the
 * same method in Python (by hand, then checked by the chainladder package).
 */

import { ep04T, ep04Triangle, ep04F, ep04M, ep04Inc, ep04Cl } from "./ep04_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep04s7State = { tri: null, totals: null };

/** Episode 4, scene 7: incurred. */
export const ep04Scene7 = {
  id: "ep04-s7",
  title: "The same ladder on incurred",
  kind: "film",
  setup(ctx) {
    ep04s7State.tri = ep04Triangle(ctx, { values: ep04T.data.incurred, tone: "incurred", title: "Incurred claims (paid + case), cumulative" });
    ep04Inc.factors.forEach((f, j) => sceneText(ctx, ctx.root, `× ${ep04F(f.f)}`, 330 + (j + 1) * 170, 516, { anchor: "middle", tone: "factor", size: 26 }));
    const g = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, g, `Incurred: ${ep04M(ep04Inc.case_total)} case + ${ep04M(ep04Inc.total_reserve)} IBNR = ${ep04M(ep04Inc.total_with_case)}`, 330, 580, { size: 32, tone: "incurred" });
    sceneText(ctx, g, `Paid chain ladder reserve: ${ep04M(ep04Cl.total_reserve)}`, 330, 640, { size: 32, tone: "reserve" });
    ep04s7State.totals = g;
  },
  beats: [
    {
      caption: `Run the same steps on incurred claims. The factors are smaller, ${ep04Inc.factors.map((f) => ep04F(f.f)).join(", ").replace(/, ([^,]+)$/, " and $1")}, because case reserves already hold part of the future.`,
      more: {
        title: "Why incurred develops less",
        text: [
          "Incurred = paid + case reserves. A claim reported in the first year usually gets a case estimate at once, so incurred jumps to near its final value early, while paid catches up slowly as the bills are settled.",
          `That is why the incurred factor from 12 to 24 months is ${ep04F(ep04Inc.factors[0].f)} against ${ep04F(ep04Cl.factors[0].f)} for paid. The method is identical: column sums, factors, CDFs, latest × CDF.`,
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `Incurred to ultimate gives ${ep04M(ep04Inc.total_reserve)} of IBNR on top of ${ep04M(ep04Inc.case_total)} of case reserves: ${ep04M(ep04Inc.total_with_case)} in all, against ${ep04M(ep04Cl.total_reserve)} from paid.`,
      more: {
        title: "Two answers from one method",
        text: [
          `The incurred chain ladder projects incurred to ultimate. Its reserve is IBNR: the part not yet in the case reserves. To compare with paid, add the case reserves back: ${ep04M(ep04Inc.case_total)} + ${ep04M(ep04Inc.total_reserve)} = ${ep04M(ep04Inc.total_with_case)}.`,
          `Paid says ${ep04M(ep04Cl.total_reserve)}. The two differ because they rest on different evidence. Which to trust, and why they disagree, is the work of The Two Ledgers. Python at full precision gives 91.55 for the IBNR: the factors here are rounded to four decimals.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s7State.totals, 800),
    },
  ],
};

const ep04Code = [
  "def chain_ladder(tri):",
  "    cols = tri.columns",
  "    f = [tri[b].sum() / tri.loc[tri[b].notna(), a].sum()",
  "         for a, b in zip(cols[:-1], cols[1:])]",
  "    cdf = np.append(np.cumprod(f[::-1])[::-1], 1.0)",
  "    age = tri.notna().sum(axis=1) - 1",
  "    latest = tri.ffill(axis=1).iloc[:, -1]",
  "    ultimate = latest * cdf[age.values]",
  "    return ultimate - latest",
];
const ep04s8State = { code: null, check: null };

/** Episode 4, scene 8: hand, code, package. */
export const ep04Scene8 = {
  id: "ep04-s8",
  title: "Hand, code, package",
  kind: "film",
  setup(ctx) {
    const code = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: 200, y: 120, width: 1200, height: 420, rx: 18, style: "fill:rgba(0,0,0,0.35);stroke:rgba(255,255,255,0.2)" }, code);
    ep04Code.forEach((line, i) => sceneText(ctx, code, line.replace(/ /g, " "), 240, 175 + i * 44, { size: 26, cls: "scene-label ep04-code" }));
    ep04s8State.code = code;
    const check = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, check, `chainladder: factors ${ep04Cl.factors.map((f) => ep04F(f.f)).join(" · ")} · reserve ${ep04M(ep04Cl.total_reserve)} ✓`, 800, 610, { anchor: "middle", size: 30, tone: "right" });
    ep04s8State.check = check;
  },
  beats: [
    {
      caption: "In the notebook you write chain_ladder(triangle): column sums, factors, CDFs, ultimates. A few lines of pandas do what you just did by hand.",
      more: {
        title: "The code, line by line",
        text: [
          "The triangle is a pandas DataFrame: one row per accident year, one column per age, and the empty cells left blank (pandas calls them missing values).",
          "Lines 3 and 4 divide each later column's sum by the earlier column's sum, using only rows where the later cell exists: the volume-weighted factor. Line 5 multiplies the factors from the end backwards to give a CDF per age. Line 6 finds each row's latest age and line 7 its latest value. Lines 8 and 9 give the ultimate and the reserve.",
          `Run it on the Tiny Triangle and it prints a reserve of ${ep04M(ep04Cl.total_reserve)}, the figure you computed.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s8State.code, 800),
    },
    {
      caption: `Then the chainladder package checks you: Development() finds the same factors and Chainladder() the same reserve, ${ep04M(ep04Cl.total_reserve)}. Hand first, code second, package third.`,
      more: {
        title: "What the package calls do",
        text: [
          "chainladder.Triangle holds the data. chainladder.Development().fit(triangle) computes volume-weighted factors by default; its ldf_ attribute shows them. chainladder.Chainladder().fit(triangle) applies them and gives ultimate_ and ibnr_.",
          "The course never uses a package result you could not reproduce: the package is the check on your own code, and both are checks on your hand calculation.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s8State.check, 700),
    },
  ],
};
