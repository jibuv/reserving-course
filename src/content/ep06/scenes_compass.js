/**
 * scenes_compass.js — episode 6, scene 5, the showpiece: The Compass. A slider moves the ELR
 * and another moves the year's maturity; three bars show the chain-ladder, BF and ELR-method
 * ultimates, and a needle shows where BF sits between the ELR and the chain ladder (Z of the
 * way). Every figure comes from the plug-in grid (bibleFigures.ep06.elr_grid).
 */

import { ep06X, ep06F, ep06M, ep06Pct, ep06Elr } from "./ep06_world.js";
import { sceneText } from "../shared/scene_draw.js";

const ep06s5Grid = ep06X.elr_grid;
const ep06s5Base = Math.round(ep06Elr * 100);
const ep06s5Ages = { 12: 2024, 24: 2023, 36: 2022, 48: 2021 };
const ep06s5Left = 350;
const ep06s5Scale = 2.6;
const ep06s5G = { x1: 450, x2: 1150, y: 450 };
const ep06s5Methods = [
  { key: "cl_ultimate", label: "Chain ladder", tone: "factor" },
  { key: "bf_ultimate", label: "Bornhuetter-Ferguson", tone: "accent" },
  { key: "elr_ultimate", label: "ELR method", tone: "premium" },
];
const ep06s5State = { elr: ep06s5Base, age: 12, bars: [], values: [], paidLine: null, paidText: null, head: null, needle: null, needleText: null, widget: null };

/** The figures for an ELR (percent) and an age. */
export function ep06s5Row(elr, age) {
  const stop = ep06s5Grid.find((g) => g.elr_pct === elr) || ep06s5Grid.find((g) => g.elr_pct === ep06s5Base);
  return stop.rows.find((r) => r.year === ep06s5Ages[age]);
}

/** Draw the bars, the paid marker, the compass gauge and its needle (positions set by redraw). */
function ep06s5Draw(ctx) {
  ep06s5State.head = sceneText(ctx, ctx.root, "", 120, 110, { size: 30, tone: "accent" });
  ep06s5State.bars = [];
  ep06s5State.values = [];
  ep06s5Methods.forEach((m, i) => {
    const y = 150 + i * 80;
    sceneText(ctx, ctx.root, m.label, ep06s5Left - 16, y + 38, { anchor: "end", size: 24, tone: m.tone });
    ep06s5State.bars.push(ctx.el("rect", { x: ep06s5Left, y, width: 10, height: 56, rx: 8, style: `fill:var(--tone-${m.tone});fill-opacity:0.8` }));
    ep06s5State.values.push(sceneText(ctx, ctx.root, "", 1230, y + 38, { size: 26, tone: m.tone }));
  });
  ep06s5State.paidLine = ctx.el("line", { x1: 0, y1: 138, x2: 0, y2: 380, style: "stroke:var(--tone-paid);stroke-width:4;stroke-dasharray:8 6" });
  ep06s5State.paidText = sceneText(ctx, ctx.root, "", 0, 408, { anchor: "middle", size: 22, tone: "paid" });
  const g = ep06s5G;
  ctx.el("line", { x1: g.x1, y1: g.y, x2: g.x2, y2: g.y, style: "stroke:rgba(255,255,255,0.5);stroke-width:4" });
  sceneText(ctx, ctx.root, "ELR method", g.x1, g.y + 40, { anchor: "middle", size: 22, tone: "premium" });
  sceneText(ctx, ctx.root, "chain ladder", g.x2, g.y + 40, { anchor: "middle", size: 22, tone: "factor" });
  ep06s5State.needle = ctx.el("path", { d: "M 0 -26 L 12 8 L -12 8 Z", style: "fill:var(--tone-accent)" });
  ep06s5State.needleText = sceneText(ctx, ctx.root, "", g.x2 + 40, g.y + 10, { size: 22, tone: "accent" });
  ep06s5State.widget = ctx.el("g", {});
}

/** Put the current ELR and age on screen. */
function ep06s5Redraw() {
  const s = ep06s5State;
  const r = ep06s5Row(s.elr, s.age);
  s.head.textContent = `AY${r.year} · ${s.age} months · Z = ${ep06F(r.z)} · ELR ${s.elr}% · AED thousands`;
  ep06s5Methods.forEach((m, i) => {
    s.bars[i].setAttribute("width", String(Math.max(4, r[m.key] * ep06s5Scale)));
    s.values[i].textContent = `${ep06M(r[m.key])} (reserve ${ep06M(r[m.key] - r.paid)})`;
  });
  const px = ep06s5Left + r.paid * ep06s5Scale;
  s.paidLine.setAttribute("x1", String(px));
  s.paidLine.setAttribute("x2", String(px));
  s.paidText.setAttribute("x", String(px));
  s.paidText.textContent = `paid ${r.paid}`;
  const nx = ep06s5G.x1 + r.z * (ep06s5G.x2 - ep06s5G.x1);
  s.needle.setAttribute("transform", `translate(${nx} ${ep06s5G.y})`);
  s.needleText.textContent = `BF: Z = ${ep06F(r.z)} of the way`;
}

/** Ask for the ELR on the slider. */
function ep06s5AskElr(ctx) {
  ep06s5State.widget.replaceChildren();
  const stops = ep06X.elr_stops.map((v) => ({ value: v, label: v % 10 === 0 ? `${v}%` : "" }));
  return ctx.ask({
    type: "slider", root: ep06s5State.widget, prompt: "Move the ELR", x1: ep06s5Left, x2: 1150, y: 600,
    min: ep06X.elr_stops[0], max: ep06X.elr_stops.at(-1), step: 5, value: ep06s5State.elr, stops,
    format: (v) => `ELR ${v}%`, answer: ep06s5Base,
    onChange: (v) => { ep06s5State.elr = v; ep06s5Redraw(); },
    until: (v, visited) => visited.size >= 3,
  });
}

/** Ask for the age (maturity) on the slider. */
function ep06s5AskAge(ctx) {
  ep06s5State.widget.replaceChildren();
  const stops = Object.keys(ep06s5Ages).map((a) => ({ value: Number(a), label: `AY${ep06s5Ages[a]}` }));
  return ctx.ask({
    type: "slider", root: ep06s5State.widget, prompt: "Move the maturity", x1: ep06s5Left, x2: 1150, y: 600,
    min: 12, max: 48, step: 12, value: ep06s5State.age, stops,
    format: (v) => `${v} months`, answer: 48,
    onChange: (v) => { ep06s5State.age = v; ep06s5Redraw(); },
    until: (v, visited) => visited.size >= 3,
  });
}

const ep06s5Lo = ep06s5Row(ep06X.elr_stops[0], 12);
const ep06s5Hi = ep06s5Row(ep06X.elr_stops.at(-1), 12);
const ep06s5Ay21 = ep06s5Row(ep06s5Base, 48);

/** Episode 6, scene 5: The Compass. */
export const ep06Scene5 = {
  id: "ep06-s5",
  title: "The Compass",
  kind: "film",
  setup(ctx) {
    ep06s5State.elr = ep06s5Base;
    ep06s5State.age = 12;
    ep06s5Draw(ctx);
    ep06s5Redraw();
  },
  beats: [
    {
      caption: `The Compass. Drag the ELR between ${ep06X.elr_stops[0]}% and ${ep06X.elr_stops.at(-1)}% and watch AY2024's three ultimates. The chain ladder stays put; BF moves, but less than the ELR method.`,
      more: {
        title: "AY2024 at both ends of the slider",
        text: [
          `At ELR ${ep06X.elr_stops[0]}%: ELR method ${ep06M(ep06s5Lo.elr_ultimate)}; BF ${ep06s5Lo.paid} + ${ep06F(ep06s5Lo.unpaid)} × ${ep06M(ep06s5Lo.expected)} = ${ep06M(ep06s5Lo.bf_ultimate)}; chain ladder ${ep06M(ep06s5Lo.cl_ultimate)}.`,
          `At ELR ${ep06X.elr_stops.at(-1)}%: ELR method ${ep06M(ep06s5Hi.elr_ultimate)}; BF ${ep06s5Hi.paid} + ${ep06F(ep06s5Hi.unpaid)} × ${ep06M(ep06s5Hi.expected)} = ${ep06M(ep06s5Hi.bf_ultimate)}; chain ladder ${ep06M(ep06s5Hi.cl_ultimate)}.`,
          `Across the whole slider the ELR method moves ${ep06M(ep06s5Hi.elr_ultimate - ep06s5Lo.elr_ultimate)} and BF ${ep06M(ep06s5Hi.bf_ultimate - ep06s5Lo.bf_ultimate)}, which is ${ep06F(ep06s5Lo.unpaid)} of it. The needle does not move: Z depends on the CDF, not on the ELR.`,
        ],
      },
      run: (ctx) => ep06s5AskElr(ctx),
    },
    {
      caption: `Now the ELR is back at ${ep06Pct(ep06Elr)}. Move through the years, from 12 months to 48. As the data matures the needle swings to the chain ladder, and BF follows it.`,
      more: {
        title: `The three ultimates by maturity, ELR ${ep06s5Base}%`,
        text: [
          ...Object.keys(ep06s5Ages).map((a) => {
            const r = ep06s5Row(ep06s5Base, Number(a));
            return `${a} months (AY${r.year}), Z = ${ep06F(r.z)}: chain ladder ${ep06M(r.cl_ultimate)}, BF ${ep06M(r.bf_ultimate)}, ELR method ${ep06M(r.elr_ultimate)}.`;
          }),
          "BF sits Z of the way from the ELR ultimate to the chain-ladder ultimate, so as Z grows towards 1 the gap between BF and the chain ladder closes.",
        ],
      },
      run: (ctx) => {
        ep06s5State.elr = ep06s5Base;
        ep06s5Redraw();
        return ep06s5AskAge(ctx);
      },
    },
    {
      caption: `At 48 months Z = 1: BF and the chain ladder agree at ${ep06M(ep06s5Ay21.cl_ultimate)}. Drag the ELR again: only the ELR method moves. The prior matters most where data is thinnest.`,
      more: {
        title: "Why nothing else moves for AY2021",
        text: [
          `AY2021's CDF is ${ep06F(1 / ep06s5Ay21.z)}, so Z = ${ep06F(ep06s5Ay21.z)} and the percentage unpaid is ${ep06F(ep06s5Ay21.unpaid)}. Its BF reserve is ${ep06F(ep06s5Ay21.unpaid)} × ELR × premium = 0 whatever the ELR.`,
          `The ELR method still moves one for one with the ELR: at ${ep06s5Base}% it says ${ep06M(ep06s5Ay21.elr_ultimate)}, ${ep06M(ep06s5Ay21.elr_reserve)} more than the ${ep06s5Ay21.paid} already paid. At low ELRs it even gives a negative reserve, telling you to expect money back.`,
        ],
      },
      run: (ctx) => {
        ep06s5State.age = 48;
        ep06s5Redraw();
        return ep06s5AskElr(ctx);
      },
    },
  ],
};
