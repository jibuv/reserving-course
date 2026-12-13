/**
 * questions_new_b.js — episode 8's quiz generators 6–10: a Berquist-Sherman restated cell,
 * spot the error (an old case cell counted, or two answers averaged), the totals after a
 * strengthening, the steps of the restatement, and which years a comparison flags.
 */

import { resText, resMoney } from "../shared/reserving_math.js";

const ep08qbYears = [2021, 2022, 2023, 2024];

/** Q6: a restated incurred cell. */
export function ep08Q06(rng) {
  const paid = rng.int(90, 220);
  const caseRes = rng.int(8, 45);
  const k = rng.pick([1.05, 1.08, 1.1, 1.12, 1.15, 1.2]);
  const restatedCase = resMoney(caseRes * k);
  const cell = resMoney(paid + restatedCase);
  return {
    id: "ep08-q06", concept: "Berquist-Sherman: restating a cell to today's adequacy", fromEpisode: 8, format: "numeric",
    prompt: `Today's case reserves are ${resText(k, 2)} times what the old policy set. An older cell has paid ${paid} and case reserves ${caseRes}. What is its restated incurred? Give 2 decimals.`,
    answer: cell, tolerance: 0.005, unit: "",
    explain: `Restate the case reserve and leave paid alone: ${caseRes} × ${resText(k, 2)} = ${resText(restatedCase, 2)}; restated incurred = ${paid} + ${resText(restatedCase, 2)} = ${resText(cell, 2)}.`,
  };
}

/** Q7: spot the error in a two-ledger working. */
export function ep08Q07(rng) {
  const kind = rng.pick(["old", "avg"]);
  if (kind === "old") {
    const p12 = rng.int(100, 140);
    const c12 = rng.int(20, 40);
    const p36 = p12 + rng.int(60, 100);
    const c36 = rng.int(4, 12);
    const p24 = rng.int(170, 230);
    const c24 = rng.int(10, 20);
    return {
      id: "ep08-q07", concept: "Spotting an error in case reserves or a comparison", fromEpisode: 8, format: "spotError",
      prompt: "A colleague totals the case reserves open today for AY2022 and AY2023. One line is wrong. Which?",
      lines: [
        { id: "a", text: `AY2023 is at 24 months: incurred ${p24 + c24} − paid ${p24} = ${c24}.` },
        { id: "b", text: `AY2022 is at 36 months: incurred ${p36 + c36}, paid ${p36}.` },
        { id: "c", text: `AY2022's case reserve: its 12-month cell, ${p12 + c12} − ${p12} = ${c12}.` },
        { id: "d", text: `Total open: ${c24} + ${c12} = ${c24 + c12}.` },
      ],
      answer: "c",
      explain: `A case reserve is a balance: only the latest cell is still held. AY2022's open reserve is ${p36 + c36} − ${p36} = ${c36}, so the total is ${c24} + ${c36} = ${c24 + c36}.`,
    };
  }
  const paidRes = resMoney(rng.int(14000, 19000) / 100);
  const ibnr = resMoney(rng.int(7000, 10000) / 100);
  const caseRes = rng.int(40, 70);
  const incRes = resMoney(ibnr + caseRes);
  const avg = resMoney((paidRes + incRes) / 2);
  return {
    id: "ep08-q07", concept: "Spotting an error in case reserves or a comparison", fromEpisode: 8, format: "spotError",
    prompt: "A colleague compares the two ledgers for the reserve report. One line is a mistake. Which?",
    lines: [
      { id: "a", text: `Paid chain-ladder reserve: ${resText(paidRes, 2)}.` },
      { id: "b", text: `Incurred-based reserve: IBNR ${resText(ibnr, 2)} + case ${caseRes} = ${resText(incRes, 2)}.` },
      { id: "c", text: `Gap: ${resText(resMoney(paidRes - incRes), 2)}.` },
      { id: "d", text: `So we report the average, ${resText(avg, 2)}.` },
    ],
    answer: "d",
    explain: "Averaging without asking why the ledgers differ hides the cause. Faster settlement or a change in case reserving distorts one ledger; find out which, restate it, then choose.",
  };
}

/** Q8: totals after a strengthening. */
export function ep08Q08(rng) {
  const cases = [rng.int(2, 8), rng.int(5, 14), rng.int(10, 24), rng.int(20, 40)];
  const pct = rng.pick([5, 10, 15, 20]);
  const after = cases.map((c) => resMoney(c * (1 + pct / 100)));
  const total = resMoney(after.reduce((s, v) => s + v, 0));
  const rise = resMoney(total - cases.reduce((s, c) => s + c, 0));
  return {
    id: "ep08-q08", concept: "Case reserves after a strengthening", fromEpisode: 8, format: "table",
    prompt: `The open case reserves for AY2021–AY2024 are ${cases.join(", ")}. A new policy raises every one by ${pct}%. Fill in the new total and how much incurred rises (2 decimals).`,
    rows: [
      { id: "total", label: "New total case reserves", value: null },
      { id: "rise", label: "Rise in incurred", value: null },
    ],
    answer: { total, rise }, tolerance: 0.005,
    explain: `Each × ${resText(1 + pct / 100, 2)}: ${after.map((v) => resText(v, 2)).join(" + ")} = ${resText(total, 2)}. Paid does not move, so incurred rises by ${resText(total, 2)} − ${cases.reduce((s, c) => s + c, 0)} = ${resText(rise, 2)}, all on the latest diagonal.`,
  };
}

/** Q9: the steps of a Berquist-Sherman case adjustment. */
export function ep08Q09(rng) {
  const items = [
    { id: "a", text: "Split each incurred cell into paid and case reserves" },
    { id: "b", text: "Measure the level of case reserves today" },
    { id: "c", text: "Restate every older case reserve to today's level" },
    { id: "d", text: "Add the restated case reserves back to paid" },
    { id: "e", text: "Run the chain ladder on the restated incurred triangle" },
  ];
  return {
    id: "ep08-q09", concept: "The steps of a Berquist-Sherman adjustment", fromEpisode: 8, format: "order",
    prompt: "Put the steps of a Berquist-Sherman case-reserve adjustment in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Case = incurred − paid → today's level → restate older case reserves → restated incurred = paid + restated case → chain ladder on the restated triangle.",
  };
}

/** Q10: which years does the comparison flag? */
export function ep08Q10(rng) {
  for (;;) {
    const rows = ep08qbYears.map((year) => {
      const inc = rng.int(150, 300);
      let tenths = rng.int(-90, 90);
      if (Math.abs(tenths) >= 40 && Math.abs(tenths) <= 60) tenths = tenths > 0 ? 75 : -25;
      const paid = resMoney(inc * (1 + tenths / 1000));
      const gap = resMoney(paid - inc);
      return { year, inc, paid, gap, pct: resText((gap / inc) * 100, 1), flag: Math.abs(gap) > 0.05 * inc };
    });
    const flagged = rows.filter((r) => r.flag);
    if (flagged.length === 0 || flagged.length === rows.length) continue;
    return {
      id: "ep08-q10", concept: "Flagging large gaps between paid and incurred", fromEpisode: 8, format: "multiSelect",
      prompt: "compare() flags a year when paid and incurred ultimates differ by more than 5% of the incurred ultimate. Which years are flagged?",
      options: rows.map((r) => ({ id: `y${r.year}`, text: `AY${r.year}`, why: `${resText(r.paid, 2)} − ${r.inc} = ${resText(r.gap, 2)}, ${r.pct}% of incurred${r.flag ? ": flagged." : ": within the limit."}` })),
      answer: flagged.map((r) => `y${r.year}`),
      picture: {
        kind: "bars", title: "Ultimates, AED thousands",
        rows: rows.flatMap((r) => [
          { label: `${r.year} paid`, value: r.paid, text: resText(r.paid, 2), tone: "paid" },
          { label: `${r.year} incurred`, value: r.inc, text: String(r.inc), tone: "incurred" },
        ]),
      },
      explain: `Gap ÷ incurred: ${rows.map((r) => `AY${r.year} ${r.pct}%`).join(", ")}. Above 5% either way is flagged. A flag says where to ask why, not which ledger is right.`,
    };
  }
}
