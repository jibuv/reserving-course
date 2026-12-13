/**
 * scenes_life.js — episode 1, scene 4: the insurer's view of the crash on 31 December 2023
 * split into paid, case reserve and IBNR (IBNER and pure IBNR), with ultimate = paid + case +
 * IBNR and incurred = paid + case, and the honest caveat that the split used hindsight.
 */

import { ep01Inj, ep01Snap, ep01Crash, ep01Aed, ep01Bar, ep01Legend, ep01Bracket, ep01Equation, ep01UltPieces } from "./ep01_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep01Dec23 = ep01Snap["2023-12-31"];
const ep01s4State = {};
const ep01s4Bar = { x: 200, y: 260, width: 1200 };

/** Episode 1, scene 4: the three parts of the insurer's view on 31 December 2023. */
export const ep01Scene4 = {
  id: "ep01-s4",
  title: "Three parts of the insurer's view",
  kind: "film",
  setup(ctx) {
    sceneText(ctx, ctx.root, "The crash, as at 31 December 2023 (AED)", 200, 120, { size: 32, tone: "accent" });
    const bar = ep01Bar(ctx, ep01Dec23, ep01s4Bar);
    ep01s4State.bar = bar;
    ep01s4State.legend = ep01Legend(ctx, ep01Dec23, 410);
    ep01s4State.split = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, ep01s4State.split, `= IBNER ${ep01Aed(ep01Dec23.ibner)} + pure IBNR ${ep01Aed(ep01Dec23.pure_ibnr)}`, 1040, 452, { size: 24, tone: "ibnr" });
    const xCase = ep01s4Bar.x + (ep01Dec23.paid + ep01Dec23.case) * bar.scale;
    ep01s4State.incurred = ep01Bracket(ctx, ep01s4Bar.x, xCase, 232, "Incurred", "incurred");
    ep01s4State.ultimate = ep01Bracket(ctx, ep01s4Bar.x, ep01s4Bar.x + ep01s4Bar.width, 180, "Ultimate", "ultimate");
  },
  beats: [
    {
      caption: `Stop the clock at 31 December 2023, the insurer's year end. For this crash it has paid ${ep01Aed(ep01Dec23.paid)} so far: the whole own-damage claim plus the medical bills.`,
      more: {
        title: "Paid so far",
        text: [
          `By 31 December 2023 the own-damage claim is closed: ${ep01Aed(ep01Dec23.parts.own_damage.paid)} paid. The injury claim has had one payment, the medical bills: ${ep01Aed(ep01Dec23.parts.injury.paid)}.`,
          `Paid so far = ${ep01Aed(ep01Dec23.parts.own_damage.paid)} + ${ep01Aed(ep01Dec23.parts.injury.paid)} = ${ep01Aed(ep01Dec23.paid)}. This part is a fact: the money has left the insurer's bank account.`,
        ],
      },
      run: (ctx) => Promise.all([sceneFadeIn(ctx, ep01s4State.bar.paid, 700), sceneFadeIn(ctx, ep01s4State.legend.paid, 700)]),
    },
    {
      caption: `It also holds a case reserve of ${ep01Aed(ep01Dec23.case)}: the handler's estimate of what is still to pay on the injury claim it knows about.`,
      run: (ctx) => Promise.all([sceneFadeIn(ctx, ep01s4State.bar.case, 700), sceneFadeIn(ctx, ep01s4State.legend.case, 700)]),
    },
    {
      caption: `With hindsight, the injury cost ${ep01Aed(ep01Dec23.ibner)} more than paid plus case reserve. Extra cost still to come on a reported claim is IBNER: incurred but not enough reported.`,
      more: {
        title: "IBNER, worked",
        text: [
          `The injury finally cost ${ep01Aed(ep01Inj.ultimate)}. On 31 December 2023 the insurer had paid ${ep01Aed(ep01Dec23.parts.injury.paid)} and held ${ep01Aed(ep01Dec23.parts.injury.case)} in the case reserve.`,
          `Still to come beyond both: ${ep01Aed(ep01Inj.ultimate)} − ${ep01Aed(ep01Dec23.parts.injury.paid)} − ${ep01Aed(ep01Dec23.parts.injury.case)} = ${ep01Aed(ep01Dec23.ibner)}. The claim was reported, but not enough of its cost was: that shortfall is IBNER, incurred but not enough reported.`,
          "IBNER can also be negative when handlers' estimates turn out too high. On a large group of claims it is the growth, or shrinkage, of known claims between now and settlement.",
        ],
      },
      run: (ctx) => Promise.all([sceneFadeIn(ctx, ep01s4State.bar.ibnr, 700), sceneFadeIn(ctx, ep01s4State.legend.ibnr, 700)]),
    },
    {
      caption: "A claim nobody has reported yet is pure IBNR: incurred but not reported, like this injury before its letter came. In practice IBNR means IBNER plus pure IBNR.",
      more: {
        title: "Two kinds of IBNR",
        text: [
          "Pure IBNR is for claims from crashes that have happened but that nobody has reported by the valuation date. The insurer has no file, no handler and no case reserve for them, yet it owes for them.",
          `On 31 December 2023 this crash has no unreported claim left, so its pure IBNR is ${ep01Aed(ep01Dec23.pure_ibnr)} and its IBNR is all IBNER: ${ep01Aed(ep01Dec23.ibner)} + ${ep01Aed(ep01Dec23.pure_ibnr)} = ${ep01Aed(ep01Dec23.ibnr)}.`,
          "Most reserving methods estimate the two together, and reports usually call the sum simply IBNR. When someone says IBNR, ask which they mean.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s4State.split, 600),
    },
    {
      caption: `Add the three parts and you have the ultimate: paid + case reserve + IBNR = ${ep01Aed(ep01Dec23.ultimate)}, the crash's final cost.`,
      more: {
        title: "Ultimate and the reserve",
        text: [
          `Ultimate = paid + case reserve + IBNR = ${ep01Aed(ep01Dec23.paid)} + ${ep01Aed(ep01Dec23.case)} + ${ep01Aed(ep01Dec23.ibnr)} = ${ep01Aed(ep01Dec23.ultimate)}.`,
          `The reserve is the part not yet paid: case reserve + IBNR = ${ep01Aed(ep01Dec23.case)} + ${ep01Aed(ep01Dec23.ibnr)} = ${ep01Aed(ep01Dec23.reserve)}. So ultimate = paid + reserve as well: ${ep01Aed(ep01Dec23.paid)} + ${ep01Aed(ep01Dec23.reserve)} = ${ep01Aed(ep01Dec23.ultimate)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s4State.ultimate, 500);
        await ep01Equation(ctx, ["Ultimate", "=", ...ep01UltPieces(ep01Dec23)], { x: 200, y: 540 });
      },
    },
    {
      caption: `Paid plus case reserves is incurred: ${ep01Aed(ep01Dec23.incurred)}. Incurred is not ultimate. It leaves out IBNR, the cost nobody has written down yet.`,
      more: {
        title: "Incurred is not ultimate",
        text: [
          `Incurred = paid + case reserve = ${ep01Aed(ep01Dec23.paid)} + ${ep01Aed(ep01Dec23.case)} = ${ep01Aed(ep01Dec23.incurred)}. It is everything the insurer has paid or written down on its claim files.`,
          `The ultimate is ${ep01Aed(ep01Dec23.ultimate)}. The gap, ${ep01Aed(ep01Dec23.ultimate)} − ${ep01Aed(ep01Dec23.incurred)} = ${ep01Aed(ep01Dec23.ibnr)}, is IBNR. Reading incurred as the final cost forgets both the claims nobody has reported and the growth of the ones already known.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s4State.incurred, 500);
        await ep01Equation(ctx, ["Incurred", "=", [ep01Aed(ep01Dec23.paid), "paid"], "+", [ep01Aed(ep01Dec23.case), "case"], "=", [ep01Aed(ep01Dec23.incurred), "incurred"]], { x: 200, y: 625 });
      },
    },
    {
      caption: `This split used hindsight. On the real 31 December nobody knows the ${ep01Aed(ep01Dec23.ibnr)}: IBNR has to be estimated from how many similar past claims grew. That is the work ahead.`,
      more: {
        title: "Estimating what nobody knows yet",
        text: [
          "Paid is a fact and the case reserve is written in the claim file, but IBNR is in nobody's file. For one crash it cannot be predicted at all: the medical report of March 2024 had not been written.",
          "For thousands of claims it can. If past injury claims, taken together, grew on average by a steady share after their first year, that share can be applied to today's open claims, and the typical number of late reports can be allowed for too.",
          `So the actuary does not estimate this crash's ${ep01Aed(ep01Dec23.ibnr)}. They estimate the IBNR of a whole year's claims at once, from a book like the small motor insurer's four years. Every later station of the course is a way of doing that.`,
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
  ],
};

/** For tests: the crash's own ultimate. */
export const ep01CrashUltimate = ep01Crash.ultimate;
