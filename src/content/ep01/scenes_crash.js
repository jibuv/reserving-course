/**
 * scenes_crash.js — episode 1, scene 2 (the showpiece's first half): the crash of 3 March
 * 2023 on a timeline, its own-damage claim settling within two months and its injury claim
 * running for almost three years, with the insurer's running paid and case reserve below.
 */

import { ep01Crash, ep01Od, ep01Inj, ep01Aed, ep01Date, ep01Event } from "./ep01_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { ep01TlX, ep01Running, ep01LaneOd, ep01LaneInj, ep01s2Axis, ep01s2Junction, ep01s2Mark, ep01s2Life, ep01s2Panel } from "./timeline.js";

const ep01s2State = { panel: null, marks: {} };

/** Write the card for a date. */
function ep01s2Card(dateText, what, iso) {
  const p = ep01s2State.panel;
  const r = ep01Running(iso);
  p.date.textContent = dateText;
  p.what.textContent = what;
  p.paid.textContent = `Paid so far: ${ep01Aed(r.paid)}`;
  p.open.textContent = `Case reserves open: ${ep01Aed(r.case)}`;
}

const ep01OdEst = ep01Event("own_damage", "estimate");
const ep01InjEst = ep01Event("injury", "estimate");
const ep01InjRaise = ep01Event("injury", "estimate", 1);
const ep01InjPay = ep01Crash.events.filter((e) => e.part === "injury" && e.paid > 0);
const ep01InjRaisedTotal = ep01InjRaise.case + ep01InjPay[0].paid;

/** Episode 1, scene 2: the crash on a timeline. */
export const ep01Scene2 = {
  id: "ep01-s2",
  title: "The crash",
  kind: "film",
  setup(ctx) {
    ep01s2Axis(ctx);
    ep01s2State.junction = ep01s2Junction(ctx);
    ep01s2State.lifeOd = ep01s2Life(ctx, ep01LaneOd, ep01Od.settled, "accent");
    ep01s2State.lifeInj = ep01s2Life(ctx, ep01LaneInj, ep01Inj.settled, "accent");
    const m = ep01s2State.marks;
    m.crash = ctx.el("g", { style: "opacity:0" });
    [ep01LaneOd, ep01LaneInj].forEach((lane) => ctx.el("circle", { cx: ep01TlX(ep01Crash.date), cy: lane, r: 14, style: "fill:var(--tone-accent)" }, m.crash));
    sceneText(ctx, m.crash, `Crash, ${ep01Date(ep01Crash.date, true)}`, 140, ep01LaneInj + 44, { size: 22, tone: "accent" });
    m.odEst = ep01s2Mark(ctx, ep01OdEst.date, ep01LaneOd, `Reported, estimate ${ep01Aed(ep01OdEst.case)}`, "above", "case");
    m.odDone = ep01s2Mark(ctx, ep01Od.settled, ep01LaneOd, `Paid ${ep01Aed(ep01Od.ultimate)}, closed`, "below", "paid");
    m.injRep = ep01s2Mark(ctx, ep01Inj.reported, ep01LaneInj, `Reported ${ep01Date(ep01Inj.reported, true)}`, "above");
    m.injPay1 = ep01s2Mark(ctx, ep01InjPay[0].date, ep01LaneInj, `Paid ${ep01Aed(ep01InjPay[0].paid)}`, "below", "paid");
    m.injRaise = ep01s2Mark(ctx, ep01InjRaise.date, ep01LaneInj, `Estimate raised to ${ep01Aed(ep01InjRaisedTotal)}`, "above", "case", "start");
    m.injPay2 = ep01s2Mark(ctx, ep01InjPay[1].date, ep01LaneInj, `Paid ${ep01Aed(ep01InjPay[1].paid)}`, "below", "paid");
    m.injDone = ep01s2Mark(ctx, ep01Inj.settled, ep01LaneInj, `Paid ${ep01Aed(ep01InjPay[2].paid)}, closed`, "above", "paid");
    ep01s2State.panel = ep01s2Panel(ctx);
  },
  beats: [
    {
      caption: `${ep01Date(ep01Crash.date)}, ${ep01Crash.place}. A car insured by our small motor insurer is hit. Two claims follow: repairs to its own car, and the other driver's injury.`,
      more: {
        title: "One crash, two claims",
        text: [
          "Motor insurance covers more than one kind of loss. Own damage pays to repair the policyholder's own car. Third-party cover pays for harm the policyholder causes to others: their car, their property and, most expensive of all, their bodies.",
          "So one crash can open several claims, each with its own handler, its own estimate and its own timetable. This crash opens two. Their amounts are an illustration in whole dirhams (AED), chosen to be plausible, and the dates are the story's own.",
        ],
      },
      run: async (ctx) => {
        ep01s2Card(ep01Date(ep01Crash.date), "The crash. Nothing reported, nothing paid.", ep01Crash.date);
        await Promise.all([sceneFadeIn(ctx, ep01s2State.junction, 800), sceneFadeIn(ctx, ep01s2State.marks.crash, 800)]);
      },
    },
    {
      caption: `The policyholder reports the damage the next day. On ${ep01Date(ep01OdEst.date, true)} a claims handler sets a first estimate of ${ep01Aed(ep01OdEst.case)} dirhams: a case reserve on a known claim.`,
      more: {
        title: "The case reserve",
        text: [
          `A case reserve is the claims handler's estimate of what is still to pay on one claim the insurer knows about. Here the handler looks at photos and a garage quote and writes down ${ep01Aed(ep01OdEst.case)}.`,
          "Nothing has been paid yet, but the insurer already owes this money, so it is held as a reserve from the day the estimate is set. Each payment later reduces the case reserve; new information can raise or lower it.",
        ],
      },
      run: async (ctx) => {
        ep01s2Card(`${ep01Date(ep01Od.reported, true)} and ${ep01Date(ep01OdEst.date)}`, "Own damage reported; the handler sets a first estimate.", ep01OdEst.date);
        await sceneFadeIn(ctx, ep01s2State.marks.odEst, 600);
      },
    },
    {
      caption: `The garage is paid ${ep01Aed(ep01Od.payments[0].paid)} on ${ep01Date(ep01Od.payments[0].date, true)}. On ${ep01Date(ep01Od.settled, true)} car hire of ${ep01Aed(ep01Od.payments[1].paid)} is paid and the claim closes: ${ep01Aed(ep01Od.ultimate)} in all, two months after the crash.`,
      run: async (ctx) => {
        ep01s2Card(`${ep01Date(ep01Od.payments[0].date, true)} and ${ep01Date(ep01Od.settled)}`, "Own damage paid in two bills and closed.", ep01Od.settled);
        await Promise.all([sceneFadeIn(ctx, ep01s2State.lifeOd, 700), sceneFadeIn(ctx, ep01s2State.marks.odDone, 700)]);
      },
    },
    {
      caption: `The injury claim reaches the insurer only on ${ep01Date(ep01Inj.reported, true)}, in a lawyer's letter: ${ep01Inj.reporting_delay_days} days after the crash. Until then the insurer did not know it existed.`,
      more: {
        title: "Owed before it is known",
        text: [
          `The other driver was hurt on ${ep01Date(ep01Crash.date)}, so the insurer owed for that injury from that day. But nobody told it until ${ep01Date(ep01Inj.reported)}. For ${ep01Inj.reporting_delay_days} days the debt was real and invisible.`,
          "Late reports are normal for injuries: the injured person sees doctors first, then a lawyer, and only then writes to the insurer. Any reserve set on a day in between must still allow for claims like this one, which is the hardest part of reserving.",
        ],
      },
      run: async (ctx) => {
        ep01s2Card(ep01Date(ep01Inj.reported), "The injury claim is reported, months after the crash.", ep01Inj.reported);
        await sceneFadeIn(ctx, ep01s2State.marks.injRep, 600);
      },
    },
    {
      caption: `A first estimate of ${ep01Aed(ep01InjEst.case)} is set on ${ep01Date(ep01InjEst.date, true)}. Medical bills of ${ep01Aed(ep01InjPay[0].paid)} are paid in October, leaving ${ep01Aed(ep01InjPay[0].case)} in the case reserve.`,
      more: {
        title: "A payment moves money from case reserve to paid",
        text: [
          `Before the payment: paid ${ep01Aed(0)}, case reserve ${ep01Aed(ep01InjEst.case)}. The handler pays the medical bills, ${ep01Aed(ep01InjPay[0].paid)}.`,
          `After it: paid ${ep01Aed(ep01InjPay[0].paid)}, case reserve ${ep01Aed(ep01InjEst.case)} − ${ep01Aed(ep01InjPay[0].paid)} = ${ep01Aed(ep01InjPay[0].case)}. The total the handler expects, ${ep01Aed(ep01InjEst.case)}, has not changed; part of it has simply moved from owed to paid.`,
        ],
      },
      run: async (ctx) => {
        ep01s2Card(ep01Date(ep01InjPay[0].date), "Injury estimate set in June; medical bills paid.", ep01InjPay[0].date);
        await sceneFadeIn(ctx, ep01s2State.marks.injPay1, 600);
      },
    },
    {
      caption: `March 2024: a medical report shows a slower recovery, and the handler raises the estimate to ${ep01Aed(ep01InjRaisedTotal)} in all. Loss of earnings, ${ep01Aed(ep01InjPay[1].paid)}, is paid in August.`,
      more: {
        title: "Estimates move",
        text: [
          `Raising the estimate to ${ep01Aed(ep01InjRaisedTotal)} in all means a case reserve of ${ep01Aed(ep01InjRaisedTotal)} − ${ep01Aed(ep01InjPay[0].paid)} already paid = ${ep01Aed(ep01InjRaise.case)}. After the August payment it is ${ep01Aed(ep01InjRaise.case)} − ${ep01Aed(ep01InjPay[1].paid)} = ${ep01Aed(ep01InjPay[1].case)}.`,
          "A handler's estimate is a judgement made with what is known that day. Injury estimates usually rise as the medical picture becomes clear, which is why the insurer cannot simply trust today's case reserves to be the final word.",
        ],
      },
      run: async (ctx) => {
        ep01s2Card(`${ep01Date(ep01InjRaise.date, true)} and ${ep01Date(ep01InjPay[1].date)}`, "Injury estimate raised; loss of earnings paid.", ep01InjPay[1].date);
        await sceneFadeIn(ctx, ep01s2State.marks.injRaise, 500);
        await sceneFadeIn(ctx, ep01s2State.marks.injPay2, 500);
      },
    },
    {
      caption: `${ep01Date(ep01Inj.settled)}: the court's award, ${ep01Aed(ep01InjPay[2].paid)}, is paid and the claim closes. The injury cost ${ep01Aed(ep01Inj.ultimate)}, almost three years after the crash.`,
      more: {
        title: "Only now is the final cost a fact",
        text: [
          `Injury payments: ${ep01InjPay.map((e) => ep01Aed(e.paid)).join(" + ")} = ${ep01Aed(ep01Inj.ultimate)}. Own damage: ${ep01Od.payments.map((e) => ep01Aed(e.paid)).join(" + ")} = ${ep01Aed(ep01Od.ultimate)}. The whole crash: ${ep01Aed(ep01Od.ultimate)} + ${ep01Aed(ep01Inj.ultimate)} = ${ep01Aed(ep01Crash.ultimate)}.`,
          `That final cost is the crash's ultimate. Nobody could know it on any earlier day: on ${ep01Date(ep01InjEst.date)} the handler thought ${ep01Aed(ep01InjEst.case)}. The final payment, ${ep01Aed(ep01InjPay[2].paid)}, was also more than the ${ep01Aed(ep01InjPay[1].case)} still held in the case reserve.`,
        ],
      },
      run: async (ctx) => {
        ep01s2Card(ep01Date(ep01Inj.settled), "Court award paid; the injury claim closes.", ep01Inj.settled);
        await Promise.all([sceneFadeIn(ctx, ep01s2State.lifeInj, 900), sceneFadeIn(ctx, ep01s2State.marks.injDone, 700)]);
      },
    },
  ],
};
