/**
 * scenes_road.js — episode 1, scene 3: the claim lifecycle (with reopening), the reporting
 * and settlement delays of the crash's two claims, and short-tail against long-tail.
 */

import { ep01Od, ep01Inj, ep01Crash } from "./ep01_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep01Stages = ["Occurrence", "Reporting", "First estimate", "Payments", "Settlement"];
const ep01s3State = { road: null, reopen: null, bars: null, tails: null };
const ep01s3PxDay = 1;

/** Five stage chips joined by arrows, and the dashed way back for a reopening. */
function ep01s3Road(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ep01Stages.forEach((name, i) => {
    const x = 125 + i * 280;
    ctx.el("rect", { x, y: 190, width: 230, height: 80, rx: 40, style: "fill:rgba(255,183,71,0.14);stroke:var(--tone-accent);stroke-width:3" }, g);
    sceneText(ctx, g, name, x + 115, 240, { anchor: "middle", size: 28 });
    if (i < 4) ctx.el("path", { d: `M${x + 236} 230 h38 m-12 -10 l12 10 l-12 10`, style: "fill:none;stroke:var(--tone-accent);stroke-width:3" }, g);
  });
  const reopen = ctx.el("g", { style: "opacity:0" });
  ctx.el("path", { d: "M1240 274 C1240 340 1120 350 1000 330", style: "fill:none;stroke:var(--colour-paper);stroke-width:2;stroke-dasharray:8 8;stroke-opacity:0.7" }, reopen);
  sceneText(ctx, reopen, "can be reopened if new facts appear", 990, 336, { anchor: "end", size: 22, cls: "scene-note" });
  return { g, reopen };
}

/** The two delays as bars, one per part, on the same scale of days. */
function ep01s3Bars(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const x0 = 380;
  ctx.el("rect", { x: x0, y: 392, width: 22, height: 22, rx: 4, style: "fill:var(--tone-accent)" }, g);
  sceneText(ctx, g, "reporting delay", x0 + 32, 411, { size: 22 });
  ctx.el("rect", { x: x0 + 260, y: 392, width: 22, height: 22, rx: 4, style: "fill:var(--colour-paper);fill-opacity:0.6" }, g);
  sceneText(ctx, g, "settlement delay", x0 + 292, 411, { size: 22 });
  [[ep01Od, "Own damage", 440], [ep01Inj, "Third-party injury", 530]].forEach(([part, name, y]) => {
    sceneText(ctx, g, name, x0 - 20, y + 27, { anchor: "end", size: 26 });
    const r = part.reporting_delay_days * ep01s3PxDay;
    const s = part.settlement_delay_days * ep01s3PxDay;
    ctx.el("rect", { x: x0, y, width: Math.max(r, 3), height: 36, style: "fill:var(--tone-accent)" }, g);
    ctx.el("rect", { x: x0 + r, y, width: s, height: 36, style: "fill:var(--colour-paper);fill-opacity:0.6" }, g);
  });
  sceneText(ctx, g, `${ep01Od.reporting_delay_days} day to report · ${ep01Od.settlement_delay_days} days to settle`, x0 + 80, 467, { size: 24 });
  sceneText(ctx, g, `${ep01Inj.reporting_delay_days} days to report · ${ep01Inj.settlement_delay_days} days to settle`, x0, 600, { size: 24 });
  const tails = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, tails, "short-tail: settled in months", 1000, 467, { size: 28, tone: "accent" });
  sceneText(ctx, tails, "long-tail: open for years", 1000, 640, { size: 28, tone: "accent" });
  return { g, tails };
}

/** Episode 1, scene 3: the road every claim takes. */
export const ep01Scene3 = {
  id: "ep01-s3",
  title: "The road every claim takes",
  kind: "film",
  setup(ctx) {
    const road = ep01s3Road(ctx);
    ep01s3State.road = road.g;
    ep01s3State.reopen = road.reopen;
    const bars = ep01s3Bars(ctx);
    ep01s3State.bars = bars.g;
    ep01s3State.tails = bars.tails;
  },
  beats: [
    {
      caption: "Every claim travels the same road: occurrence, reporting, a first case estimate, payments, settlement. That road is the claim lifecycle, and a closed claim can still be reopened.",
      more: {
        title: "The claim lifecycle",
        text: [
          "Occurrence is the crash itself: the day the insurer becomes liable. Reporting is the day the insurer hears of it. The first estimate is the handler's opening case reserve. Payments follow, one or many. Settlement is the last payment, when the claim is closed.",
          "Closed is not always final. If the injured driver's condition worsens, or a new bill appears, a closed claim can be reopened and paid again. A reserve for past crashes has to allow for that possibility too, however small.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s3State.road, 900);
        await sceneFadeIn(ctx, ep01s3State.reopen, 500);
      },
    },
    {
      caption: `The wait from crash to report is the reporting delay; from report to settlement, the settlement delay. Own damage: ${ep01Od.reporting_delay_days} and ${ep01Od.settlement_delay_days} days. Injury: ${ep01Inj.reporting_delay_days} and ${ep01Inj.settlement_delay_days} days.`,
      more: {
        title: "Two delays, two kinds of reserve",
        text: [
          `Own damage: crash ${ep01Crash.date}, reported ${ep01Od.reported} (${ep01Od.reporting_delay_days} day), settled ${ep01Od.settled} (${ep01Od.settlement_delay_days} days after the report). Injury: reported ${ep01Inj.reported} (${ep01Inj.reporting_delay_days} days), settled ${ep01Inj.settled} (${ep01Inj.settlement_delay_days} days after the report).`,
          "The reporting delay is why an insurer owes for claims it has never heard of. The settlement delay is why it owes for claims it knows but has not finished paying. A reserve has to cover both, and the longer either delay, the more of the cost is still unknown on any given day.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s3State.bars, 900),
    },
    {
      caption: "Own damage settles in months: short-tail. Bodily injury runs for years through doctors and courts: long-tail. Inside motor insurance, both sit side by side.",
      more: {
        title: "Short-tail and long-tail",
        text: [
          "A line of business is short-tail when its claims are reported and paid quickly: car repairs, windscreens, theft. Within a year or two almost every dirham is known and paid.",
          "It is long-tail when claims take years: bodily injury, where recovery must be watched, lawyers negotiate and courts decide. In the UAE an injury or death can also bring blood money (diya), set by law and sometimes decided only after a court case.",
          "Long-tail claims are harder to reserve: more of their cost is unknown on any valuation date, and more can change before they close. A motor insurer carries both kinds at once, so its reserve mixes quick, well-known amounts with slow, uncertain ones.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s3State.tails, 700),
    },
  ],
};
