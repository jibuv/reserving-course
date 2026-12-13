/**
 * scenes_deflate.js — episode 9, scene 8 (the showpiece's second half): deflate the paid
 * incrementals by payment year (coins stretch along the calendar diagonals), re-cumulate, run
 * the chain ladder in 2024 money, project, re-inflate each future payment by its payment year,
 * and compare with the plain chain ladder.
 */

import { ep09T, ep09D, ep09Triangle, ep09F, ep09M, ep09RatePct, ep09List } from "./ep09_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep09Inc = ep09T.incremental_paid;
const ep09Real = ep09D.real_incremental;
const ep09RealCum = ep09D.real_cumulative;
const ep09Proj = ep09D.projected;
const ep09FutureCy = Object.keys(ep09D.real_by_cy);
const ep09s8State = { tri: null, coins: [], notes: {}, panel: null, back: [], backTotal: null, totals: null };
const ep09Geo = { x: 330, y: 180, w: 170, h: 74 };

/** Every observed cell: [year, j]. */
const ep09Observed = ep09T.years.flatMap((y) => ep09Inc[`${y}`].map((_, j) => [y, j]));

/** Count a cell from one value to another and set its outline. */
async function ep09Restate(ctx, tri, year, j, from, to, tone) {
  const c = tri.cell(year, j);
  c.rect.setAttribute("style", `fill:rgba(255,255,255,0.04);stroke:var(--tone-${tone});stroke-width:3`);
  c.value.setAttribute("style", `font-size:32px;fill:var(--tone-${tone})`);
  await ctx.countTo(c.value, from, to, 700, (x) => resText(x, 2));
  c.value.textContent = resText(to, 2);
}

/** Draw the coins (behind the cells), the triangle, the notes and the right-hand panel. */
function ep09s8Draw(ctx) {
  ep09s8State.coins = ep09Observed.map(([y, j]) => {
    const cx = ep09Geo.x + j * ep09Geo.w + ep09Geo.w / 2;
    const cy = ep09Geo.y + (y - 2021) * ep09Geo.h + ep09Geo.h / 2;
    const coin = ctx.el("ellipse", { cx, cy, rx: 62, ry: 30, style: "fill:var(--tone-accent);fill-opacity:0.22;stroke:var(--tone-accent);stroke-opacity:0.6;stroke-width:2;transform-box:fill-box;transform-origin:center" });
    return { coin, f: ep09D.to_base[`${y + j}`] };
  });
  ep09s8State.tri = ep09Triangle(ctx, { values: ep09Inc, tone: "paid", title: "Paid claims", unit: "AED thousands, incremental until re-cumulated" });
  const note = (text, x, y, size = 24, tone = "accent") => {
    const g = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, g, text, x, y, { size, tone });
    return g;
  };
  ep09s8State.notes.real = note("→ in 2024 money", 590, 88, 28);
  ep09s8State.notes.cum = note("→ re-cumulated, in 2024 money", 590, 88, 28, "paper");
  const f = ctx.el("g", { style: "opacity:0" });
  ep09D.factors.forEach((x, j) => {
    sceneText(ctx, f, `× ${ep09F(x.f)}`, ep09Geo.x + (j + 1) * ep09Geo.w, 516, { anchor: "middle", tone: "factor", size: 26 });
    sceneText(ctx, f, `plain ${ep09F(ep09D.plain_factors[j])}`, ep09Geo.x + (j + 1) * ep09Geo.w, 548, { anchor: "middle", size: 20 });
  });
  ep09s8State.notes.factors = f;
  const panel = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, panel, "Future payments, by payment year", 1120, 220, { size: 22 });
  ep09FutureCy.forEach((cy, i) => sceneText(ctx, panel, `${cy}: ${ep09M(ep09D.real_by_cy[cy])}`, 1120, 270 + i * 50, { size: 26, tone: "ultimate" }));
  const realTotal = sceneText(ctx, panel, `Total: ${ep09M(ep09D.real_total)} (2024 money)`, 1120, 270 + ep09FutureCy.length * 50 + 10, { size: 24, tone: "ultimate" });
  ep09s8State.panel = { panel, realTotal };
  ep09s8State.back = ep09FutureCy.map((cy, i) => {
    const g = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, g, `× ${ep09F(ep09D.reinflate[cy])} = ${ep09M(ep09D.nominal_by_cy[cy])}`, 1300, 270 + i * 50, { size: 24, tone: "accent" });
    return g;
  });
  ep09s8State.backTotal = note(`Re-inflated total: ${ep09M(ep09D.total)}`, 1120, 270 + ep09FutureCy.length * 50 + 50, 26, "reserve");
  const totals = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, totals, `Deflate, project, re-inflate: ${ep09M(ep09D.total)}`, 330, 610, { size: 30, tone: "reserve" });
  sceneText(ctx, totals, `Plain chain ladder: ${ep09M(ep09D.plain_total)}`, 330, 656, { size: 30, tone: "reserve" });
  ep09s8State.totals = totals;
}

/** Episode 9, scene 8: deflate, project, re-inflate. */
export const ep09Scene8 = {
  id: "ep09-s8",
  title: "Deflate, project, re-inflate",
  kind: "film",
  setup(ctx) { ep09s8Draw(ctx); },
  beats: [
    {
      caption: `Deflate: multiply each payment by its diagonal's factor. The oldest payments stretch most: AY2021's first ${ep09Inc["2021"][0]} becomes ${ep09M(ep09Real["2021"][0])}, while the 2024 diagonal stays as it was.`,
      more: {
        title: "Every payment in 2024 money",
        text: [
          ...ep09T.years.map((y) => `AY${y}: ${ep09Inc[`${y}`].map((v, j) => `${v} × ${ep09F(ep09D.to_base[`${y + j}`])} = ${ep09M(ep09Real[`${y}`][j])}`).join("; ")}.`),
          "Each product is rounded to two decimals. The coins stretch by the same factor as their diagonal: the 2021 payment by the most, the 2024 payments not at all.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s8State.notes.real, 400);
        for (const cy of [2021, 2022, 2023, 2024]) {
          const cells = ep09Observed.filter(([y, j]) => y + j === cy);
          await Promise.all(cells.map(async ([y, j]) => {
            const { coin, f } = ep09s8State.coins[ep09Observed.findIndex(([a, b]) => a === y && b === j)];
            const grow = ctx.animate(coin, [{ transform: "scaleX(1)" }, { transform: `scaleX(${f})` }], { duration: 700, easing: "ease-out" }).then(() => { coin.style.transform = `scaleX(${f})`; });
            await Promise.all([grow, ep09Restate(ctx, ep09s8State.tri, y, j, ep09Inc[`${y}`][j], ep09Real[`${y}`][j], "paid")]);
          }));
        }
      },
    },
    {
      caption: `Re-cumulate and run the chain ladder in 2024 money. The factors come out smaller, ${ep09List(ep09D.factors.map((x) => ep09F(x.f)))}, against ${ep09List(ep09D.plain_factors.map(ep09F))}: the price rise is out.`,
      more: {
        title: "Re-cumulating and the new factors",
        text: [
          `Running sums along each row, for example AY2021: ${ep09RealCum["2021"].map(ep09M).join(", ")}.`,
          ...ep09D.factors.map((x) => `${x.from} to ${x.to} months: ${ep09M(x.num)} ÷ ${ep09M(x.den)} = ${ep09F(x.f)}.`),
          `Why smaller? In the plain triangle a later payment was made at higher prices than an earlier one, so part of each step's growth was the price rise. In 2024 money that part is gone, and only real development is left. Here prices took out about ${ep09RatePct} a year.`,
        ],
      },
      run: async (ctx) => {
        await Promise.all(ep09s8State.coins.map(({ coin }) => sceneFadeOut(ctx, coin, 400)));
        await Promise.all(ep09Observed.map(([y, j]) => ep09Restate(ctx, ep09s8State.tri, y, j, ep09Real[`${y}`][j], ep09RealCum[`${y}`][j], "paid")));
        await sceneFadeOut(ctx, ep09s8State.notes.real, 250);
        await sceneFadeIn(ctx, ep09s8State.notes.cum, 400);
        await sceneFadeIn(ctx, ep09s8State.notes.factors, 600);
      },
    },
    {
      caption: `Fill the lower triangle as on The Ladder. Each new cell minus the one before is a future payment, still in 2024 money: ${ep09M(ep09D.real_total)} in all.`,
      more: {
        title: "The future payments in 2024 money",
        text: [
          `AY2024: ${ep09M(ep09Proj["2024"][0])} × ${ep09F(ep09D.factors[0].f)} = ${ep09M(ep09Proj["2024"][1])}, × ${ep09F(ep09D.factors[1].f)} = ${ep09M(ep09Proj["2024"][2])}, × ${ep09F(ep09D.factors[2].f)} = ${ep09M(ep09Proj["2024"][3])}. Its future payments are the steps: ${ep09List(Object.entries(ep09D.future_by_year["2024"]).map(([cy, v]) => `${ep09M(v)} in ${cy}`))}.`,
          `Adding every accident year's step by the year it will be paid: ${ep09FutureCy.map((cy) => `${cy}: ${ep09M(ep09D.real_by_cy[cy])}`).join("; ")}. Total ${ep09M(ep09D.real_total)}, in 2024 prices.`,
        ],
      },
      run: async (ctx) => {
        for (const y of ep09T.years) {
          for (let j = ep09Inc[`${y}`].length; j < 4; j += 1) await ep09s8State.tri.fill(y, j, ep09Proj[`${y}`][j], { ms: 500 });
        }
        await sceneFadeIn(ctx, ep09s8State.panel.panel, 700);
      },
    },
    {
      caption: `Re-inflate each future payment by its own payment year: ${ep09List(ep09FutureCy.map((cy) => `${cy} × ${ep09F(ep09D.reinflate[cy])}`))}. The reserve in the money of the day is ${ep09M(ep09D.total)}.`,
      run: async (ctx) => {
        for (const g of ep09s8State.back) await sceneFadeIn(ctx, g, 450);
        await sceneFadeIn(ctx, ep09s8State.backTotal, 500);
      },
    },
    {
      caption: `Against ${ep09M(ep09D.plain_total)} from the plain chain ladder: close, because the ${ep09RatePct} taken out was put back. The plain factors simply carry past inflation forward.`,
      more: {
        title: "When the longer route is worth it",
        text: [
          `The plain chain ladder assumes inflation carries on as it ran in the past, inside its factors. Taking out ${ep09RatePct} and putting ${ep09RatePct} back makes the same assumption more openly, so the answers are close: ${ep09M(ep09D.total)} against ${ep09M(ep09D.plain_total)}.`,
          "The longer route pays off when the future is expected to differ: re-inflate at a higher rate if repair costs are accelerating, or when past inflation was uneven from year to year, which would bend the plain factors.",
          `The notebook, at full precision, also gives ${ep09M(ep09D.total)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s8State.totals, 800),
    },
  ],
};
