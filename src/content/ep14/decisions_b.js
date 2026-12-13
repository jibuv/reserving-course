/**
 * decisions_b.js — episode 14's other three repair tickets as decisions: Ticket 5 (a calendar-year
 * effect: a lit diagonal), Ticket 6 (paid goes down: salvage and subrogation) and Ticket 8
 * (totals that disagree: a duplicated transaction).
 */

import { ep14X, ep14M, ep14F, ep14Tri, ep14Notes, ep14Bars, ep14Link, ep14Int } from "./ep14_world.js";
import { ep14Decide } from "./ep14_decide.js";

const ep14d4C = ep14X.calendar;

/** Decision 4: Ticket 5, a diagonal lights up. */
export const ep14Decision4 = ep14Decide({
  id: "ep14-d4",
  title: "Ticket 5: a diagonal lights up",
  build(ctx) {
    const tri = ep14Tri(ctx, ep14d4C.paid, { x: 260, y: 190, cellW: 120, cellH: 54, size: 26, ill: true, title: "Paid claims, one update" });
    tri.light("diag", 2024, "accent", 0.3);
    const lk = (y, j) => ep14F(ep14Link(ep14d4C.paid, y, j));
    const links = [
      "Link ratios 24→36:", `AY2021 ${lk(2021, 1)}, AY2022 ${lk(2022, 1)}`,
      "Link ratios 12→24:", `AY2021 ${lk(2021, 0)}, AY2022 ${lk(2022, 0)},`, `AY2023 ${lk(2023, 0)}`,
    ];
    ep14Notes(ctx, ["The latest diagonal, calendar 2024, is lit.", ...links.map((l) => [l, "factor"])], { x: 860, y: 150, size: 24, step: 36, parent: tri.group }).style.opacity = "1";
    const evidence = ep14Notes(ctx, [
      "Operations note: a new claims system went live",
      ["in 2024 and released a backlog of approved", "accent"],
      ["payments, all in 2024.", "accent"],
    ], { x: 860, y: 380, size: 26, step: 40, parent: ctx.root });
    const g = ctx.el("g", {});
    const bars = ep14Bars(ctx, g, {
      x0: 1100, y: 330, fit: 300, step: 56,
      rows: [
        { label: "Chain ladder, as is", value: ep14d4C.cl.total_reserve, tone: "factor" },
        { label: `Allowing for ${ep14d4C.extra} paid early`, value: ep14d4C.right, tone: "paid" },
        { label: "Overstated by", value: ep14d4C.overstated, tone: "accent" },
      ],
    });
    return { symptom: tri.group, evidence, reveal: bars };
  },
  symptom: {
    caption: `Ticket 5. On the lit diagonal, calendar 2024, every link ratio jumps together: ${ep14F(ep14Link(ep14d4C.paid, 2022, 1))} at 24→36 and ${ep14F(ep14Link(ep14d4C.paid, 2023, 0))} at 12→24, each above the older year in its column.`,
  },
  evidence: { caption: "Operations confirm a new claims system in 2024 that released a backlog of approved payments. Every open year received its share in the same calendar year." },
  ask: {
    caption: "A whole diagonal moved, and a system change explains why. What kind of effect is this?",
    choice: {
      prompt: "What kind of effect?", answer: "cal",
      options: [
        { id: "cal", label: "A calendar-year effect" },
        { id: "bad", label: "AY2023 is a worse accident year", hint: "A bad accident year lifts one row. Here the jump runs across rows, AY2022, AY2023 and AY2024, all in calendar 2024." },
        { id: "infl", label: "Steady claims inflation of 5%", hint: "Steady inflation lifts every diagonal a little and grows with time. This is one diagonal, once, caused by a system event." },
        { id: "avg", label: "Nothing: the average will absorb it", hint: "The volume average does absorb it, into every factor, for good. A one-off timing change then becomes a permanent rise in the reserve." },
      ],
    },
  },
  reveal: {
    caption: `Ahead of time, ${ep14d4C.extra} was paid early. The ladder reads it as growth and reserves ${ep14M(ep14d4C.cl.total_reserve)}; the true figure is ${ep14M(ep14d4C.right)}. It overstates by ${ep14M(ep14d4C.overstated)}.`,
    more: {
      title: "Calendar-year effects",
      text: [
        `A calendar-year effect hits one diagonal: payments in a given calendar year differ because of something that happened then, such as an inflation spike, a new claims system or a court ruling that changed settlements. Early payments are paid once: ${ep14d4C.extra} paid early now means ${ep14d4C.extra} less to pay later.`,
        `The ladder treats it as growth: total ${ep14M(ep14d4C.cl.total_reserve)}, up ${ep14M(ep14d4C.rise)} from ${ep14M(ep14d4C.base)}. But the right reserve falls: ${ep14M(ep14d4C.base)} − ${ep14d4C.extra} = ${ep14M(ep14d4C.right)}. The error is ${ep14M(ep14d4C.cl.total_reserve)} − ${ep14M(ep14d4C.right)} = ${ep14M(ep14d4C.overstated)}.`,
        "The repair: spot the lit diagonal on the link-ratio heatmap, find its cause, then drop that diagonal from the factors or adjust the cells for it, and say so in the report.",
      ],
    },
  },
});

const ep14d5R = ep14X.recoveries;

/** Decision 5: Ticket 6, when paid goes down. */
export const ep14Decision5 = ep14Decide({
  id: "ep14-d5",
  title: "Ticket 6: when paid goes down",
  build(ctx) {
    const tri = ep14Tri(ctx, ep14d5R.paid, { x: 260, y: 190, cellW: 120, cellH: 54, size: 26, ill: true, title: "Paid claims, cumulative" });
    tri.light("cell", [2021, 3], "accent", 0.35);
    ep14Notes(ctx, [
      [`AY2021 paid: ${ep14d5R.paid["2021"][2]} at 36 months, then ${ep14d5R.paid["2021"][3]} at 48.`, "paid"],
      [`Incremental: ${ep14Int(ep14d5R.paid["2021"][3] - ep14d5R.paid["2021"][2])}, a negative incremental.`, "accent"],
      [`Link ratio 36→48: ${ep14F(ep14Link(ep14d5R.paid, 2021, 2))}`, "factor"],
    ], { x: 860, y: 190, size: 26, parent: tri.group }).style.opacity = "1";
    const evidence = ep14Notes(ctx, [
      `Transactions, AY2021, year 4: paid ${ep14d5R.gross},`,
      `salvage received ${ep14d5R.salvage}, and subrogation`,
      [`recovered ${ep14d5R.subrogation} from the at-fault driver's insurer.`, "accent"],
    ], { x: 860, y: 380, size: 26, step: 40, parent: ctx.root });
    const g = ctx.el("g", {});
    const bars = ep14Bars(ctx, g, {
      x0: 1250, y: 330, fit: 200, step: 56,
      rows: [
        { label: "Gross payments", value: ep14d5R.gross, tone: "paid" },
        { label: "Salvage", value: -ep14d5R.salvage, tone: "premium" },
        { label: "Subrogation", value: -ep14d5R.subrogation, tone: "incurred" },
        { label: "Net incremental", value: ep14d5R.net, tone: "accent" },
      ],
    });
    return { symptom: tri.group, evidence, reveal: bars };
  },
  symptom: {
    caption: `Ticket 6. AY2021's paid claims fall from ${ep14d5R.paid["2021"][2]} to ${ep14d5R.paid["2021"][3]}: the incremental is ${ep14Int(ep14d5R.net)}, and the 36→48 link ratio is ${ep14F(ep14Link(ep14d5R.paid, 2021, 2))}. Money cannot be paid backwards.`,
    more: {
      title: "Cumulative claims that fall",
      text: [
        "A cumulative paid triangle is a running total, and a running total of payments should only rise. When a total falls, the incremental, this period's payments less the last period's, is negative.",
        `Here AY2021 went from ${ep14d5R.paid["2021"][2]} to ${ep14d5R.paid["2021"][3]}: ${ep14d5R.paid["2021"][3]} − ${ep14d5R.paid["2021"][2]} = ${ep14Int(ep14d5R.net)}. The link ratio is ${ep14d5R.paid["2021"][3]} ÷ ${ep14d5R.paid["2021"][2]} = ${ep14F(ep14Link(ep14d5R.paid, 2021, 2))}, below 1.`,
      ],
    },
  },
  evidence: { caption: `Motor claims bring money back. A written-off car is sold for salvage; an at-fault driver's insurer repays by subrogation. Here ${ep14d5R.gross} was paid, ${ep14d5R.salvage} salvaged and ${ep14d5R.subrogation} recovered.` },
  ask: {
    caption: "Paid fell with no error in the data. What explains a negative incremental here?",
    choice: {
      prompt: "What explains the fall?", answer: "recov",
      options: [
        { id: "recov", label: "Salvage and subrogation recoveries" },
        { id: "dup", label: "A duplicated transaction", hint: "A duplicate adds a payment twice, so it can only raise paid. Here the transactions show money coming in." },
        { id: "reopen", label: "A reopened claim", hint: "A reopened claim brings new payments after settlement, the opposite sign. It lifts paid, as in a claim that wakes up years later." },
        { id: "date", label: "A payment with the wrong date", hint: "A wrong date moves a payment between cells; it does not make a year's running total smaller than the sum of its transactions." },
      ],
    },
  },
  reveal: {
    caption: `Net incremental: ${ep14d5R.gross} − ${ep14d5R.salvage} − ${ep14d5R.subrogation} = ${ep14Int(ep14d5R.net)}. Fed through the ladder, ${ep14F(ep14d5R.cl.factors[2])} cuts the reserve to ${ep14M(ep14d5R.cl.total_reserve)}, ${ep14M(ep14d5R.fall)} below ${ep14M(ep14d5R.gross_total)}.`,
    more: {
      title: "Recoveries, and reopened claims",
      text: [
        `Salvage is what a written-off car sells for; subrogation is the amount recovered from the at-fault driver's insurer. Both are real money back, ${ep14d5R.salvage} + ${ep14d5R.subrogation} = ${ep14d5R.recovered}, against ${ep14d5R.gross} paid.`,
        `A single AY2021 factor of ${ep14F(ep14d5R.cl.factors[2])} becomes the CDF of ${ep14F(ep14d5R.cl.cdf[2])} at 36 months, so AY2022 gets a negative reserve of ${ep14M(ep14d5R.cl.rows[1].reserve)}. Recoveries are not a trend.`,
        "The repair: keep a gross triangle and a recoveries triangle, develop each, and net them at the end. A reopened claim is the mirror image: a closed claim comes back and pays again, so a claim count that once fell can rise.",
      ],
    },
  },
});

const ep14d6D = ep14X.duplicate;

/** Decision 6: Ticket 8, totals that disagree. */
export const ep14Decision6 = ep14Decide({
  id: "ep14-d6",
  title: "Ticket 8: totals that disagree",
  build(ctx) {
    const tri = ep14Tri(ctx, ep14d6D.paid, { x: 260, y: 190, cellW: 120, cellH: 54, size: 26, ill: true, title: "Paid claims, from the ledger" });
    tri.light("cell", [ep14d6D.year, 1], "accent", 0.35);
    ep14Notes(ctx, [
      ["Latest paid, added up:", undefined],
      [`Triangle: ${ep14d6D.triangle_total}`, "paid"],
      [`Ledger: ${ep14d6D.ledger_total}`, "premium"],
      [`Difference: ${ep14d6D.triangle_total - ep14d6D.ledger_total}`, "accent"],
    ], { x: 860, y: 170, size: 28, step: 40, parent: tri.group }).style.opacity = "1";
    const evidence = ep14Notes(ctx, [
      `Ledger search for ${ep14d6D.amount}: id ${ep14d6D.id}`,
      "appears twice, both dated 2024.",
      [`AY2023's 12→24 link ratio is ${ep14F(ep14d6D.link)}.`, "accent"],
    ], { x: 860, y: 380, size: 26, step: 40, parent: ctx.root });
    const g = ctx.el("g", {});
    const bars = ep14Bars(ctx, g, {
      x0: 1100, y: 330, fit: 300, step: 56,
      rows: [
        { label: "With the duplicate", value: ep14d6D.cl.total_reserve, tone: "factor" },
        { label: "Duplicate removed", value: ep14d6D.cl.total_reserve - ep14d6D.rise, tone: "paid" },
        { label: "Overstated by", value: ep14d6D.rise, tone: "accent" },
      ],
    });
    return { symptom: tri.group, evidence, reveal: bars };
  },
  symptom: {
    caption: `Ticket 8. The triangle's latest paid adds to ${ep14d6D.triangle_total}; the ledger says ${ep14d6D.ledger_total}. Totals that do not reconcile are the first sign of bad data.`,
  },
  evidence: { caption: `A search for the ${ep14d6D.amount} finds transaction ${ep14d6D.id} twice. AY2023's link ratio jumps to ${ep14F(ep14d6D.link)}: a duplicate, not a development.` },
  ask: {
    caption: "The data disagrees with its own source. What is the right repair?",
    choice: {
      prompt: "What is the repair?", answer: "remove",
      options: [
        { id: "remove", label: "Remove the duplicate; rebuild and reconcile" },
        { id: "factor", label: "Lower AY2023's factor to compensate", hint: "Adjusting a factor to cancel an error hides it. The data stays wrong, and the next triangle built from it will be wrong again." },
        { id: "trust", label: "Trust the triangle, not the ledger", hint: "The ledger is the source of record; the triangle was built from it. When they disagree, the build has the fault." },
        { id: "drop", label: "Drop AY2023 from the factors", hint: "AY2023's other payments are real. The fault is one transaction, so fix that one and keep the year." },
      ],
    },
  },
  reveal: {
    caption: `The duplicate lifts the ladder's reserve to ${ep14M(ep14d6D.cl.total_reserve)}: ${ep14M(ep14d6D.rise)} too much. Remove it and the triangle reconciles to the ledger at ${ep14d6D.ledger_total}.`,
    more: {
      title: "Data errors and how they show",
      text: [
        `Duplicate transactions add a payment twice: here ${ep14d6D.amount} extra in AY2023, and the triangle total is ${ep14d6D.triangle_total} against the ledger's ${ep14d6D.ledger_total}. The reserve rises from ${ep14M(ep14d6D.cl.total_reserve - ep14d6D.rise)} to ${ep14M(ep14d6D.cl.total_reserve)}.`,
        "Wrong dates move a payment into the wrong year or age; totals still reconcile but a diagonal looks odd. A missing diagonal, a valuation date's payments never loaded, looks like a sudden stop in paid claims.",
        "Check the data before the method: totals reconcile, no dates in the future, claim counts never fall, no duplicated ids. The checks in Python come later in this episode.",
      ],
    },
  },
});
