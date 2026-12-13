/**
 * questions_new_b.js — episode 14's new quiz generators 6–10: a link ratio with and without a
 * large claim, spotting the trap in a memo, the steps of a sensitivity test in order, the
 * paid-against-incurred diagnosis (the plant, paid off), and a cost per claim against inflation.
 */

import { resText, resMoney, resFactor } from "../shared/reserving_math.js";
import { ep14X, ep14M } from "./ep14_world.js";

/** Q6: a link ratio with a large claim, and without it. */
export function ep14Q06(rng) {
  const c12 = rng.int(100, 140);
  const base24 = Math.round(c12 * (1.4 + rng.int(0, 10) / 100));
  const big = rng.int(20, 40);
  const total = base24 + big;
  const withBig = resFactor(total / c12);
  const without = resFactor(base24 / c12);
  return {
    id: "ep14-q06", concept: "Treating a large loss separately", fromEpisode: 14, format: "table",
    prompt: `A year has ${c12} paid at 12 months and ${total} at 24 months, including one large claim of ${big}. Fill in its 12→24 link ratio as reported, and with the large claim taken out (4 decimals).`,
    rows: [{ id: "with", label: "As reported", value: null }, { id: "without", label: "Large claim out", value: null }],
    answer: { with: withBig, without }, tolerance: 0.00005,
    explain: `As reported: ${total} ÷ ${c12} = ${resText(withBig, 4)}. Without the claim: (${total} − ${big}) ÷ ${c12} = ${base24} ÷ ${c12} = ${resText(without, 4)}. The large claim is reserved on its own.`,
  };
}

/** Q7: the trap in a reserve memo. */
export function ep14Q07(rng) {
  const best = rng.int(1400, 1700) / 10;
  const lo = resMoney(best - rng.int(60, 120) / 10);
  const hi = resMoney(best + rng.int(80, 160) / 10);
  const move = rng.int(40, 120) / 10;
  const kind = rng.pick(["several", "one"]);
  const lines = [
    { id: "a", text: `Best estimate: ${resText(best, 2)}.` },
    { id: "b", text: kind === "one" ? `Range: none needed; the reserve is ${resText(best, 2)}.` : `Range: ${resText(lo, 2)} to ${resText(hi, 2)}, from the tests and the methods.` },
    { id: "c", text: kind === "several" ? `Sensitivity: I raised the 12→24 factor and the ELR together; the reserve rose ${resText(move, 2)}.` : `Sensitivity: I raised the 12→24 factor alone; the reserve rose ${resText(move, 2)}.` },
    { id: "d", text: "Key judgement: the ELR comes from the plan, and it is tested at both ends." },
  ];
  const answer = kind === "one" ? "b" : "c";
  return {
    id: "ep14-q07", concept: "The traps: one number, several changes", fromEpisode: 14, format: "spotError",
    prompt: "One line of this reserve memo commits a trap of the Repair Shop. Which?", lines, answer,
    explain: kind === "one"
      ? "A memo that gives one number with no range hides how far the answer can move. Show the range and the tests behind it."
      : "Changing two assumptions at once means nobody can say which one moved the reserve. Change one, record the move, reset, then change the next.",
  };
}

/** Q8: the steps of a sensitivity test, in order. */
export function ep14Q08(rng) {
  const items = [
    { id: "a", text: "Pick one input, such as the 12→24 factor" },
    { id: "b", text: "Change it by a stated amount, leaving the rest" },
    { id: "c", text: "Recompute the reserve" },
    { id: "d", text: "Record the move from the base reserve" },
    { id: "e", text: "Reset the input, then pick the next one" },
  ];
  return {
    id: "ep14-q08", concept: "Running a sensitivity test", fromEpisode: 14, format: "order",
    prompt: "Put the steps of one sensitivity test in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "One input, one stated change, a recompute, a recorded move, then a reset. The reset is what keeps every test a single change.",
  };
}

/** Q9: the paid-against-incurred diagnosis. */
export function ep14Q09(rng) {
  const g = ep14X.gap;
  const row = g.rows[3];
  return {
    id: "ep14-q09", concept: "Paid against incurred as a diagnosis", fromEpisode: 14, format: "choice",
    prompt: `The paid chain ladder reserves ${ep14M(g.paid_total)} and the incurred-based reserve is ${ep14M(g.incurred_total)}. AY2024 holds ${ep14M(row.difference)} of the gap and its paid ÷ incurred at 12 months is the highest yet. What do you do first?`,
    answer: "look",
    options: rng.shuffle([
      { id: "look", text: "Check settlement speed and case reserves for AY2024", why: "Right: a higher paid share at 12 months means payments came earlier or case reserves are lower, so the paid pattern may not fit." },
      { id: "avg", text: "Average the two reserves without a second look", why: "Wrong: the gap is a clue to a changed pattern; averaging hides it." },
      { id: "high", text: "Take the higher reserve to be safe", why: "Wrong: the higher figure may simply be the paid pattern misreading early payments." },
      { id: "drop", text: "Delete AY2024 from the triangle", why: "Wrong: the year's payments are real; the question is how to project them." },
    ]),
    picture: {
      kind: "bars", title: "Total reserve, AED thousands",
      rows: [
        { label: "Paid chain ladder", value: g.paid_total, text: ep14M(g.paid_total), tone: "paid" },
        { label: "Incurred-based", value: g.incurred_total, text: ep14M(g.incurred_total), tone: "incurred" },
      ],
    },
    explain: `Total ${ep14M(g.paid_total)} against ${ep14M(g.incurred_total)}: a gap of ${ep14M(g.difference)}, of which ${ep14M(row.difference)} is AY2024. Methods disagree for a reason; find it before choosing or averaging.`,
  };
}

/** Q10: cost per claim against claims inflation. */
export function ep14Q10(rng) {
  const base = rng.int(55, 80) / 10;
  const n = rng.int(2, 4);
  const index = resFactor(1.05 ** n);
  const expected = resMoney(base * index);
  const seen = resMoney(expected + rng.int(30, 90) / 100);
  return {
    id: "ep14-q10", concept: "Cost per claim against claims inflation", fromEpisode: 14, format: "numeric",
    prompt: `AY2021's cost per claim was ${resText(base, 2)}. Claims inflation runs at 5% a year. What should AY${2021 + n}'s cost per claim be from inflation alone? Give 2 decimals.`,
    answer: expected, tolerance: 0.005, unit: "",
    picture: {
      kind: "bars", title: "Average cost per claim, AED thousands",
      rows: [
        { label: "AY2021", value: base, text: resText(base, 2), tone: "paid" },
        { label: `AY${2021 + n} seen`, value: seen, text: resText(seen, 2), tone: "accent" },
      ],
    },
    explain: `${n} years at 5% multiply costs by 1.05^${n} = ${resText(index, 4)}. ${resText(base, 2)} × ${resText(index, 4)} = ${resText(expected, 2)}. The seen ${resText(seen, 2)} sits ${resText(resMoney(seen - expected), 2)} above: that gap is what inflation does not explain.`,
  };
}
