/**
 * scenes_open.js — episode 14, scene 1 (The Repair Shop: four reserves for one triangle, the
 * reserve review, the repair tickets) and scene 2 (Ticket 2: the cost per claim rising from
 * 6.72 to 8.48, measured against claims inflation and the incurred-based cost per claim).
 */

import { ep14T, ep14X, ep14Sens, ep14Ticket, ep14Bars, ep14M, ep14F, ep14Years } from "./ep14_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText, scenePill } from "../shared/scene_draw.js";

const ep14s1Tones = ["factor", "incurred", "accent", "premium"];
const ep14s1Names = ["Paid chain ladder", "Incurred chain ladder", "Bornhuetter-Ferguson", "Cape Cod"];
const ep14s1M = ep14Sens.methods;
export const ep14Tickets = [
  "Paid against incurred", "The cost per claim", "A new line in the mix", "One big claim",
  "A diagonal lights up", "When paid goes down", "The plan as ELR", "Totals that disagree",
];
const ep14s1State = { bars: [], bench: null, steps: null, title: null };

/** Episode 14, scene 1: the Repair Shop. */
export const ep14Scene1 = {
  id: "ep14-s1",
  title: "The Repair Shop",
  kind: "film",
  setup(ctx) {
    const title = ctx.el("g", {});
    sceneText(ctx, title, "Total reserve by method, Tiny Triangle, AED thousands", 160, 110, { size: 28 });
    ep14s1State.title = title;
    ep14s1State.bars = ep14Bars(ctx, title, {
      x0: 560, y: 160, scale: 4, step: 80,
      rows: ep14s1M.map((m, i) => ({ label: ep14s1Names[i], value: m.reserve, tone: ep14s1Tones[i] })),
    });
    const bench = ctx.el("g", { style: "opacity:0" });
    ep14Tickets.forEach((t, i) => {
      const x = 130 + (i % 4) * 345;
      const y = 170 + Math.floor(i / 4) * 160;
      ep14Ticket(ctx, { x, y, no: i + 1, title: t, width: 320 }).setAttribute("transform", "");
    });
    // Move the tickets into the bench group so they fade together.
    [...ctx.root.childNodes].slice(-ep14Tickets.length).forEach((n) => bench.appendChild(n));
    ep14s1State.bench = bench;
    const steps = ctx.el("g", { style: "opacity:0" });
    ["symptom", "evidence", "diagnosis", "measured effect"].forEach((s, i) => {
      scenePill(ctx, steps, s, 290 + i * 340, 520, { size: 30, tone: i === 3 ? "accent" : "paid" });
      if (i < 3) sceneText(ctx, steps, "→", 430 + i * 340, 530, { anchor: "middle", size: 36 });
    });
    sceneText(ctx, steps, "every effect measured in AED thousands of reserve", 800, 610, { anchor: "middle", size: 24, tone: "accent" });
    ep14s1State.steps = steps;
  },
  beats: [
    {
      caption: `The Repair Shop. Four reserves for the same Tiny Triangle: paid chain ladder ${ep14M(ep14s1M[0].reserve)}, incurred ${ep14M(ep14s1M[1].reserve)}, Bornhuetter-Ferguson ${ep14M(ep14s1M[2].reserve)}, Cape Cod ${ep14M(ep14s1M[3].reserve)}. Why do they differ?`,
      more: {
        title: "What each method trusts",
        text: [
          `The paid chain ladder trusts the paid pattern alone: ${ep14M(ep14s1M[0].reserve)}. The incurred chain ladder trusts the claims handlers' case reserves as well: its IBNR plus the ${ep14M(ep14T.incurred_cl.case_total)} of case reserves gives ${ep14M(ep14s1M[1].reserve)}.`,
          `Bornhuetter-Ferguson uses an ELR of ${ep14T.data.elr * 100}% for the unpaid part: ${ep14M(ep14s1M[2].reserve)}. Cape Cod estimates the ELR from the data itself, ${ep14F(ep14T.cape_cod.elr)}, and gives ${ep14M(ep14s1M[3].reserve)}.`,
          "Four honest methods, four answers. The differences are not errors to average away: each one is a clue about the data, and this episode reads the clues.",
        ],
      },
      run: async (ctx) => {
        for (const bar of ep14s1State.bars) await sceneFadeIn(ctx, bar, 450);
      },
    },
    {
      caption: "A reserve review asks that question before anyone signs. Each symptom on a triangle becomes a repair ticket: read the evidence, diagnose the cause, then measure its effect.",
      more: {
        title: "The reserve review",
        text: [
          "A reserve review is a second look at a reserving exercise: the data, the method, every selected factor and prior, and the story the numbers tell. It may be done by a colleague, a manager, an external actuary or the regulator.",
          "The eight tickets on the bench are the classic ways reserving goes wrong: a gap between methods, a rising cost per claim, a change in business mix, a large loss, a calendar-year effect, negative payments, a young year leaning on a weak prior, and a data error.",
          "Four of them use the Tiny Triangle itself; the others use small variants of it, each labelled as an illustration, so that one fault at a time can be measured.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s1State.title, 400);
        await sceneFadeIn(ctx, ep14s1State.bench, 800);
      },
    },
    {
      caption: "The rule of the shop: never guess. A cause is named only when the evidence points to it, and every cause is measured in AED thousands of reserve.",
      run: (ctx) => sceneFadeIn(ctx, ep14s1State.steps, 800),
    },
  ],
};

const ep14s2S = ep14X.severity;
const ep14s2State = { paid: null, inc: null };
const ep14s2Base = 600;
const ep14s2Sc = 50;

/** Vertical bars of cost per claim per year, one series. */
function ep14s2Series(ctx, values, tone, dx, label) {
  const g = ctx.el("g", { style: "opacity:0" });
  ep14Years.forEach((y, i) => {
    const v = values[y];
    const x = 330 + i * 250 + dx;
    ctx.el("rect", { x, y: ep14s2Base - v * ep14s2Sc, width: 80, height: v * ep14s2Sc, rx: 6, style: `fill:var(--tone-${tone});fill-opacity:0.8` }, g);
    sceneText(ctx, g, ep14M(v), x + 40, ep14s2Base - v * ep14s2Sc - 12, { anchor: "middle", size: 24, tone });
  });
  sceneText(ctx, g, label, 160, dx === 0 ? 170 : 210, { size: 24, tone });
  return g;
}

/** Episode 14, scene 2: Ticket 2, the cost per claim. */
export const ep14Scene2 = {
  id: "ep14-s2",
  title: "Ticket 2: the cost per claim",
  kind: "film",
  setup(ctx) {
    sceneText(ctx, ctx.root, "Cost per claim = ultimate ÷ ultimate claim count, AED thousands", 160, 110, { size: 28 });
    ctx.el("line", { x1: 280, y1: ep14s2Base, x2: 1300, y2: ep14s2Base, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" });
    ep14Years.forEach((y, i) => sceneText(ctx, ctx.root, `AY${y}`, 410 + i * 250, ep14s2Base + 36, { anchor: "middle", size: 24 }));
    ep14s2State.paid = ep14s2Series(ctx, ep14s2S.paid, "paid", 0, "on paid");
    ep14s2State.inc = ep14s2Series(ctx, ep14s2S.incurred, "incurred", 84, "on incurred");
    const infl = ctx.el("g", { style: "opacity:0" }, ep14s2State.paid);
    const iy = ep14s2Base - ep14s2S.inflated * ep14s2Sc;
    ctx.el("line", { x1: 1060, y1: iy, x2: 1260, y2: iy, style: "stroke:var(--tone-accent);stroke-width:3;stroke-dasharray:8 6" }, infl);
    sceneText(ctx, infl, `5% a year: ${ep14M(ep14s2S.inflated)}`, 1270, iy + 8, { size: 22, tone: "accent" });
    infl.style.opacity = "1";
  },
  beats: [
    {
      caption: `Ticket 2. On paid ultimates the cost per claim climbs from ${ep14M(ep14s2S.paid["2021"])} to ${ep14M(ep14s2S.paid["2024"])}, ${ep14s2S.paid_rate}% a year. Claims inflation ran at ${ep14s2S.rate}%: ${ep14M(ep14s2S.paid["2021"])} × ${ep14F(ep14s2S.index)} = ${ep14M(ep14s2S.inflated)}.`,
      more: {
        title: "Measuring the rise",
        text: [
          `AY2024: paid ultimate ${ep14M(ep14s2S.paid_ultimate["2024"])} ÷ ${ep14M(ep14s2S.counts["2024"])} ultimate claims = ${ep14M(ep14s2S.paid["2024"])}. AY2021: ${ep14M(ep14s2S.paid_ultimate["2021"])} ÷ ${ep14s2S.counts["2021"]} = ${ep14M(ep14s2S.paid["2021"])}.`,
          `Over three years the cost per claim rose by ${ep14M(ep14s2S.paid["2024"])} ÷ ${ep14M(ep14s2S.paid["2021"])} = ${ep14F(ep14s2S.paid["2024"] / ep14s2S.paid["2021"])} times. The yearly rate r solves (1 + r)³ = that ratio: its cube root less one, ${ep14s2S.paid_rate}% a year.`,
          `At ${ep14s2S.rate}% claims inflation, three years multiply costs by 1.05 × 1.05 × 1.05 = ${ep14F(ep14s2S.index)}, so AY2021's ${ep14M(ep14s2S.paid["2021"])} becomes ${ep14M(ep14s2S.inflated)} by AY2024, not ${ep14M(ep14s2S.paid["2024"])}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s2State.paid, 900),
    },
    {
      caption: `On incurred ultimates it climbs from ${ep14M(ep14s2S.incurred["2021"])} to ${ep14M(ep14s2S.incurred["2024"])}, ${ep14s2S.incurred_rate}% a year, close to inflation. The jump to ${ep14M(ep14s2S.paid["2024"])} is Ticket 1's AY2024 paid projection, not dearer claims.`,
      more: {
        title: "Same claims, two measurements",
        text: [
          `Both series divide by the same ultimate claim counts; only the ultimate differs. AY2024: ${ep14M(ep14s2S.paid_ultimate["2024"])} on paid against ${ep14M(ep14s2S.incurred_ultimate["2024"])} on incurred, the same ${ep14M(ep14X.gap.rows[3].difference)} gap as Ticket 1.`,
          `If claims were truly dearer, from superimposed inflation or a costlier mix of injuries, the claims handlers' case reserves would show it too, and the incurred series would climb as fast. It climbs ${ep14s2S.incurred_rate}% a year: ${ep14M(ep14s2S.incurred["2021"])} × ${ep14F(ep14s2S.index)} = ${ep14M(ep14s2S.inflated_incurred)}, near its ${ep14M(ep14s2S.incurred["2024"])}.`,
          "So this ticket closes onto Ticket 1: the symptom is the paid projection of the youngest year. A cost per claim is a check on the ultimates, not a cause on its own.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s2State.inc, 900),
    },
  ],
};
