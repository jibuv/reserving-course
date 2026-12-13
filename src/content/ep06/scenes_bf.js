/**
 * scenes_bf.js — episode 6, scene 3: the Bornhuetter-Ferguson method (keep what has been
 * paid, use the ELR only for what is still to come), year by year, and the percentage unreported.
 */

import {
  ep06T, ep06X, ep06Equation, ep06Table, ep06F, ep06M, ep06Pct, ep06E, ep06ClRow, ep06BfRow, ep06Bf, ep06Prem, ep06List,
} from "./ep06_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep06s3Cl = ep06ClRow(2024);
const ep06s3Bf = ep06BfRow(2024);
const ep06s3Unrep = ep06X.unreported.find((r) => r.year === 2024);
const ep06s3State = { bar: null, rest: null, eqs: [], table: null, rows: [] };
const ep06s3Sc = 3;

/** AY2024's bar: paid (solid) and the part still to come (dashed until BF fills it). */
function ep06s3Bar(ctx) {
  const g = ctx.el("g", {});
  sceneText(ctx, g, "AY2024, AED thousands", 300, 130, { size: 26 });
  ctx.el("rect", { x: 300, y: 150, width: ep06s3Cl.latest * ep06s3Sc, height: 60, rx: 8, style: "fill:var(--tone-paid)" }, g);
  sceneText(ctx, g, `paid ${ep06s3Cl.latest}: keep it`, 300, 244, { size: 24, tone: "paid" });
  const x2 = 300 + ep06s3Cl.latest * ep06s3Sc;
  ctx.el("rect", { x: x2, y: 150, width: ep06s3Bf.reserve * ep06s3Sc, height: 60, rx: 8, style: "fill:none;stroke:var(--tone-reserve);stroke-width:3;stroke-dasharray:10 8" }, g);
  sceneText(ctx, g, "still to come: from the ELR", x2 + 10, 244, { size: 24, tone: "reserve" });
  const rest = ctx.el("g", { style: "opacity:0" }, g);
  ctx.el("rect", { x: x2, y: 150, width: ep06s3Bf.reserve * ep06s3Sc, height: 60, rx: 8, style: "fill:var(--tone-reserve)" }, rest);
  sceneText(ctx, rest, `${ep06M(ep06s3Bf.reserve)}`, x2 + 16, 190, { size: 26 }).style.fill = "#13294B";
  sceneText(ctx, rest, `BF ultimate ${ep06M(ep06s3Bf.ultimate)}`, x2 + ep06s3Bf.reserve * ep06s3Sc + 16, 190, { size: 26, tone: "accent" });
  ep06s3State.bar = g;
  ep06s3State.rest = rest;
}

/** The every-year table (hidden until page 3.4). */
function ep06s3Table(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, `Bornhuetter-Ferguson, ELR ${ep06Pct(ep06T.data.elr)}, AED thousands`, 200, 120, { size: 28 });
  const rows = ep06Bf.rows.map((r) => [`${r.year}`, ep06F(ep06ClRow(r.year).cdf), ep06F(r.unpaid), ep06M(r.expected), ep06M(r.reserve), ep06M(r.ultimate)]);
  rows.push(["Total", "", "", "", ep06M(ep06Bf.total_reserve), ""]);
  ep06s3State.rows = ep06Table(ctx, g, {
    x: 200, y: 180, widths: [130, 180, 200, 260, 220, 240],
    header: ["AY", "CDF", "% unpaid", "ELR × premium", "BF reserve", "BF ultimate"], rows,
    tones: [null, "factor", "reserve", "premium", "reserve", "accent"],
  });
  ep06s3State.rows.forEach((n) => { n.style.opacity = "0"; });
  ep06s3State.table = g;
}

/** Episode 6, scene 3: Bornhuetter-Ferguson. */
export const ep06Scene3 = {
  id: "ep06-s3",
  title: "Bornhuetter-Ferguson",
  kind: "film",
  setup(ctx) {
    ep06s3State.eqs = [];
    ep06s3Bar(ctx);
    ep06s3Table(ctx);
  },
  beats: [
    {
      caption: "Bornhuetter-Ferguson, BF for short, splits the job. Keep what has been paid: that is fact. Use the ELR only for the part still to come.",
      run: (ctx) => sceneFadeIn(ctx, ep06s3State.bar, 700),
    },
    {
      caption: `How much is still to come? AY2024 is 1 ÷ ${ep06F(ep06s3Cl.cdf)} = ${ep06F(ep06s3Bf.z)} developed, so 1 − ${ep06F(ep06s3Bf.z)} = ${ep06F(ep06s3Bf.unpaid)} is unpaid: the percentage unpaid.`,
      run: async (ctx) => {
        ep06s3State.eqs.push(await ep06Equation(ctx, ["% developed", "=", "1", "÷", [ep06F(ep06s3Cl.cdf), "factor"], "=", [ep06F(ep06s3Bf.z), "paid"]], { x: 300, y: 330 }));
        ep06s3State.eqs.push(await ep06Equation(ctx, ["% unpaid", "=", "1", "−", [ep06F(ep06s3Bf.z), "paid"], "=", [ep06F(ep06s3Bf.unpaid), "reserve"]], { x: 300, y: 400 }));
      },
    },
    {
      caption: `BF reserve = percentage unpaid × ELR × premium = ${ep06F(ep06s3Bf.unpaid)} × ${ep06M(ep06s3Bf.expected)} = ${ep06M(ep06s3Bf.reserve)}. The ultimate is ${ep06s3Cl.latest} + ${ep06M(ep06s3Bf.reserve)} = ${ep06M(ep06s3Bf.ultimate)}.`,
      more: {
        title: "Why the unpaid share is applied to the ELR ultimate",
        text: [
          `The CDF tells you what share of a year's ultimate is usually still unpaid at its age: ${ep06F(ep06s3Bf.unpaid)} at 12 months. BF needs an ultimate to take that share of, and it refuses to use the chain ladder's, ${ep06M(ep06s3Cl.ultimate)}, because that number is built from the one noisy cell.`,
          `So it takes the share of the prior instead: ${ep06E} × ${ep06Prem["2024"]} = ${ep06M(ep06s3Bf.expected)}, and ${ep06F(ep06s3Bf.unpaid)} × ${ep06M(ep06s3Bf.expected)} = ${ep06M(ep06s3Bf.reserve)}. In one line: reserve = (1 − 1 ÷ CDF) × ELR × premium.`,
          `The paid part is kept as it is. The ultimate is paid plus reserve: ${ep06s3Cl.latest} + ${ep06M(ep06s3Bf.reserve)} = ${ep06M(ep06s3Bf.ultimate)}, between the ELR method's ${ep06M(ep06s3Bf.expected)} and the chain ladder's ${ep06M(ep06s3Cl.ultimate)}.`,
        ],
      },
      run: async (ctx) => {
        ep06s3State.eqs.push(await ep06Equation(ctx, ["BF reserve", "=", [ep06F(ep06s3Bf.unpaid), "reserve"], "×", [ep06E, "premium"], "×", [`${ep06Prem["2024"]}`, "premium"], "=", [ep06F(ep06s3Bf.unpaid), "reserve"], "×", [ep06M(ep06s3Bf.expected), "premium"], "=", [ep06M(ep06s3Bf.reserve), "reserve"]], { x: 300, y: 490 }));
        ep06s3State.eqs.push(await ep06Equation(ctx, ["BF ultimate", "=", [`${ep06s3Cl.latest}`, "paid"], "+", [ep06M(ep06s3Bf.reserve), "reserve"], "=", [ep06M(ep06s3Bf.ultimate), "accent"]], { x: 300, y: 570 }));
        await sceneFadeIn(ctx, ep06s3State.rest, 700);
      },
    },
    {
      caption: `Every year the same way: ${ep06List(ep06Bf.rows.map((r) => ep06M(r.reserve)))}, a total of ${ep06M(ep06Bf.total_reserve)}. AY2021, fully paid, now gets nothing: the puzzle is solved.`,
      more: {
        title: "Every year, worked",
        text: [
          ...ep06Bf.rows.map((r) => `AY${r.year}: 1 − 1 ÷ ${ep06F(ep06ClRow(r.year).cdf)} = ${ep06F(r.unpaid)}; ${ep06E} × ${ep06Prem[r.year]} = ${ep06M(r.expected)}; ${ep06F(r.unpaid)} × ${ep06M(r.expected)} = ${ep06M(r.reserve)}.`),
          `Total ${ep06M(ep06Bf.total_reserve)}. AY2022's ${ep06F(ep06Bf.rows[1].unpaid)} × ${ep06M(ep06Bf.rows[1].expected)} is ${resText(ep06Bf.rows[1].unpaid * ep06Bf.rows[1].expected, 4)} before rounding: ${ep06M(ep06Bf.rows[1].reserve)} on screen. Python keeps 1 ÷ ${ep06F(ep06ClRow(2022).cdf)} unrounded and prints ${resText(ep06Bf.rows[1].expected * (1 - 1 / ep06ClRow(2022).cdf), 2)}; both are right.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep06s3State.bar, 400);
        ep06s3State.eqs.forEach((e) => e.group.remove());
        ep06s3State.table.style.opacity = "1";
        for (const row of ep06s3State.rows) await sceneFadeIn(ctx, row, 350);
      },
    },
    {
      caption: `On incurred data the same idea uses incurred CDFs: AY2024 has 1 − 1 ÷ ${ep06F(ep06s3Unrep.cdf)} = ${ep06F(ep06s3Unrep.unreported)} still unreported, its percentage unreported.`,
      more: {
        title: "Percentage unpaid and percentage unreported",
        text: [
          `On paid data, 1 − 1 ÷ CDF is the share of the ultimate not yet paid. On incurred data (paid plus case reserves) the same formula with incurred CDFs gives the share not yet reported: for AY2024, 1 ÷ ${ep06F(ep06s3Unrep.cdf)} = ${ep06F(ep06s3Unrep.reported)}, so ${ep06F(ep06s3Unrep.unreported)} is unreported.`,
          `It is smaller than the ${ep06F(ep06s3Bf.unpaid)} unpaid because case reserves already hold part of the future. BF on incurred data gives IBNR, to sit on top of the case reserves; BF on paid data gives the whole reserve. The episode works on paid.`,
        ],
      },
      run: (ctx) => ep06Equation(ctx, ["% unreported", "=", "1", "−", "1", "÷", [ep06F(ep06s3Unrep.cdf), "factor"], "=", "1", "−", [ep06F(ep06s3Unrep.reported), "incurred"], "=", [ep06F(ep06s3Unrep.unreported), "ibnr"]], { x: 200, y: 560, size: 38 }),
    },
  ],
};
