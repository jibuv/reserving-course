/**
 * questions_new_b.js — episode 12's second five new quiz generators: the paid-to-paid ratio,
 * technical provisions built from their parts, the claims development table, a spotted error in
 * a present value, and the steps from projection to liability.
 */

import { resText, resMoney, resFactor } from "../shared/reserving_math.js";
import { ep12qPv } from "./questions_new.js";

/** Q6: the paid-to-paid ratio. */
export function ep12Q06(rng) {
  const claims = [rng.int(150, 190), rng.int(190, 230), rng.int(230, 280)];
  const ulae = claims.map((c) => resMoney(c * rng.int(40, 60) / 1000));
  const sumU = resMoney(ulae.reduce((s, v) => s + v, 0));
  const sumC = claims.reduce((s, v) => s + v, 0);
  const pct = resMoney(sumU / sumC * 100);
  return {
    id: "ep12-q06", concept: "Paid-to-paid ratio for ULAE", fromEpisode: 12, format: "numeric",
    prompt: `Over three calendar years the claims paid were ${claims.join(", ")} and the ULAE paid ${ulae.map((v) => resText(v, 2)).join(", ")} (AED thousands). What is the paid-to-paid ratio on the three-year totals, as a percentage? Give 2 decimals.`,
    answer: pct, tolerance: 0.005, unit: "%",
    picture: { kind: "table", title: "Calendar-year payments", header: ["Year", "Claims", "ULAE"], rows: claims.map((c, i) => [`Year ${i + 1}`, String(c), resText(ulae[i], 2)]) },
    explain: `Add each column: ULAE ${ulae.map((v) => resText(v, 2)).join(" + ")} = ${resText(sumU, 2)}; claims ${claims.join(" + ")} = ${sumC}. Ratio = ${resText(sumU, 2)} ÷ ${sumC} = ${resText(sumU / sumC, 4)}, or ${resText(pct, 2)}%.`,
  };
}

/** Q7: the liability from its parts. */
export function ep12Q07(rng) {
  const claims = rng.int(120, 190) + rng.int(0, 99) / 100;
  const ulae = rng.int(5, 12) + rng.int(0, 99) / 100;
  const ra = rng.int(12, 30) + rng.int(0, 99) / 100;
  const be = resMoney(claims + ulae);
  return {
    id: "ep12-q07", concept: "Best estimate and liability from their parts", fromEpisode: 12, format: "table",
    prompt: `The discounted claims are ${resText(claims, 2)}, the discounted ULAE ${resText(ulae, 2)} and the risk adjustment ${resText(ra, 2)} (AED thousands). Find the discounted best estimate and the IFRS 17 liability for incurred claims.`,
    rows: [{ id: "be", label: "Discounted best estimate", value: null }, { id: "lic", label: "Liability for incurred claims", value: null }],
    answer: { be, lic: resMoney(be + ra) }, tolerance: 0.005,
    explain: `Best estimate = claims + ULAE = ${resText(claims, 2)} + ${resText(ulae, 2)} = ${resText(be, 2)}. The liability adds the risk adjustment: ${resText(be, 2)} + ${resText(ra, 2)} = ${resText(be + ra, 2)}.`,
  };
}

const ep12qCdt = [
  { text: "It compares actual claims with previous estimates of the claims.", ok: true, why: "Right: that is its purpose, to show how earlier estimates moved." },
  { text: "The amounts are shown undiscounted.", ok: true, why: "Right: IFRS 17 asks for previous estimates of the undiscounted amount." },
  { text: "It must reconcile with the liability in the accounts.", ok: true, why: "Right: the disclosure is reconciled to the carrying amount." },
  { text: "The amounts must be discounted at the current rate.", ok: false, why: "Wrong: discounting would mix the passing of time into the comparison." },
  { text: "It must always go back at least 20 years.", ok: false, why: "Wrong: it need not start more than 10 years before the end of the period." },
  { text: "It is not needed for any claims, however long they take.", ok: false, why: "Wrong: only claims typically settled within one year are exempt." },
];

/** Q8: the claims development table. */
export function ep12Q08(rng) {
  const yes = rng.shuffle(ep12qCdt.filter((o) => o.ok)).slice(0, rng.int(2, 3));
  const no = rng.shuffle(ep12qCdt.filter((o) => !o.ok)).slice(0, 2);
  const options = rng.shuffle([...yes, ...no].map((o) => ({ id: `c${ep12qCdt.indexOf(o)}`, text: o.text, why: o.why })));
  return {
    id: "ep12-q08", concept: "What the claims development table shows", fromEpisode: 12, format: "multiSelect",
    prompt: "Which statements about the IFRS 17 claims development table are right? Select all that apply.",
    answer: yes.map((o) => `c${ep12qCdt.indexOf(o)}`), options,
    explain: "The claims development table compares actual claims with previous estimates of the undiscounted amount, need not start more than 10 years back, leaves out claims typically settled within a year, and reconciles to the liability in the accounts.",
  };
}

/** Q9: spot the error in a present value. */
export function ep12Q09(rng) {
  const flows = [rng.int(90, 130), rng.int(25, 50), rng.int(8, 20)];
  const rate = rng.pick([0.03, 0.04, 0.05]);
  const f = [1, 2, 3].map((t) => resFactor((1 + rate) ** t));
  const kind = rng.pick(["multiply", "time", "simple"]);
  const pv = flows.map((v, i) => ep12qPv(v, rate, i + 1));
  const lines = [
    { id: "a", text: `Payments at the end of 2025, 2026, 2027: ${flows.join(", ")}.` },
    { id: "b", text: kind === "time" ? "Years from 31 December 2024: t = 0, 1, 2." : "Years from 31 December 2024: t = 1, 2, 3." },
    { id: "c", text: kind === "simple" ? `Factors: ${resText(1 + rate, 4)}, ${resText(1 + 2 * rate, 4)}, ${resText(1 + 3 * rate, 4)}.` : `Factors (1 + ${rate})^t: ${f.map((x) => resText(x, 4)).join(", ")}.` },
    { id: "d", text: kind === "multiply" ? `Present values: ${flows.map((v, i) => resText(resMoney(v * f[i]), 2)).join(", ")}.` : `Present values: ${pv.map((x) => resText(x, 2)).join(", ")}.` },
  ];
  const answer = { multiply: "d", time: "b", simple: "c" }[kind];
  const explain = {
    multiply: "Discounting divides by the factor; this line multiplied, which grows each payment instead of shrinking it.",
    time: "The first payment is made a full year after 31 December 2024, so t = 1, 2, 3. t = 0 would treat the 2025 payment as if it were already due.",
    simple: `Interest earns interest: the factor is (1 + ${rate})^t, so ${resText(f[1], 4)} for two years, not 1 + 2 × ${rate}.`,
  }[kind];
  return {
    id: "ep12-q09", concept: "Spotting an error in a present value", fromEpisode: 12, format: "spotError",
    prompt: "A colleague discounts three payments (AED thousands). Which line is the first wrong one?",
    lines, answer, explain,
  };
}

/** Q10: the steps from projection to liability. */
export function ep12Q10(rng) {
  const items = [
    { id: "a", text: "Project the triangle and take differences to get each payment" },
    { id: "b", text: "Add the payments by calendar year" },
    { id: "c", text: "Add ULAE with the paid-to-paid ratio" },
    { id: "d", text: "Discount each year's amount to the valuation date" },
    { id: "e", text: "Add the risk adjustment" },
  ];
  return {
    id: "ep12-q10", concept: "From projection to the liability in the accounts", fromEpisode: 12, format: "order",
    prompt: "Put the steps from a projected triangle to the liability for incurred claims in order.",
    items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Payments come from differences in the projection; the calendar-year totals are the cash flows; expenses are added to the cash flows before discounting; the sum is discounted; the risk adjustment is added to the discounted best estimate.",
  };
}
