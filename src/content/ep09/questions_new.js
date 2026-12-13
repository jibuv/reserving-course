/**
 * questions_new.js — episode 9's quiz generators 1–5, `(rng) => Question`: a count factor,
 * an ultimate count, severity, frequency, and inflating an amount. Fresh figures every
 * sitting; answers follow the course's rounding rule (shared/reserving_math.js).
 */

import { resRandomTriangle, resChainLadder, resFactors, resText, resFactor, resMoney, resRound } from "../shared/reserving_math.js";

const ep09qYears = [2021, 2022, 2023, 2024];
const ep09qAges = [12, 24, 36, 48];
const ep09qCountSteps = [[110, 130], [101, 106], [100, 102], [100, 100]];

/** A count triangle as a quiz picture table. */
function ep09qTable(tri, title = "Reported claim counts") {
  return {
    kind: "table", title,
    header: ["AY", ...ep09qAges.map(String)],
    rows: tri.map((row, i) => [String(ep09qYears[i]), ...ep09qAges.map((_, j) => (row[j] === undefined ? "" : String(row[j])))]),
  };
}

/** Q1: a count age-to-age factor from column sums. */
export function ep09Q01(rng) {
  const tri = resRandomTriangle(rng, { lo: 15, hi: 60, steps: ep09qCountSteps });
  const j = rng.int(0, 1);
  const f = resFactors(tri)[j];
  const rows = tri.filter((r) => r.length > j + 1);
  return {
    id: "ep09-q01", concept: "Chain ladder on claim counts", fromEpisode: 9, format: "numeric",
    prompt: `Using column sums, what is the reported-count factor from ${ep09qAges[j]} to ${ep09qAges[j + 1]} months? Give 4 decimals.`,
    answer: f.f, tolerance: 0.00005, unit: "", picture: ep09qTable(tri),
    explain: `Counts develop like amounts. Later column: ${rows.map((r) => r[j + 1]).join(" + ")} = ${f.num}. Earlier column: ${rows.map((r) => r[j]).join(" + ")} = ${f.den}. Factor = ${f.num} ÷ ${f.den} = ${resText(f.f, 4)}.`,
  };
}

/** Q2: an ultimate claim count = latest count × CDF at its age. */
export function ep09Q02(rng) {
  const tri = resRandomTriangle(rng, { lo: 15, hi: 60, steps: ep09qCountSteps });
  const cl = resChainLadder(tri);
  const i = rng.int(2, 3);
  const r = cl.rows[i];
  return {
    id: "ep09-q02", concept: "Ultimate claim count", fromEpisode: 9, format: "numeric",
    prompt: `Count CDFs at 12, 24, 36 and 48 months are ${cl.cdf.map((c) => resText(c, 4)).join(", ")}. AY${ep09qYears[i]} has ${r.latest} claims reported at ${ep09qAges[r.age]} months. What is its ultimate claim count? Give 2 decimals.`,
    answer: r.ultimate, tolerance: 0.005, unit: "claims",
    explain: `Use the CDF at the year's own latest age: ${r.latest} × ${resText(r.cdf, 4)} = ${resText(r.ultimate, 2)}. A fraction of a claim is fine: it is an estimate, not a head count.`,
  };
}

/** Q3: severity = ultimate cost ÷ ultimate count. */
export function ep09Q03(rng) {
  const cost = resMoney(rng.int(15000, 32000) / 100);
  const count = resMoney(rng.int(2000, 4000) / 100);
  const sev = resMoney(cost / count);
  return {
    id: "ep09-q03", concept: "Severity (average cost per claim)", fromEpisode: 9, format: "numeric",
    prompt: `An accident year's ultimate cost is ${resText(cost, 2)} (AED thousands) and its ultimate claim count ${resText(count, 2)}. What is its severity, in AED thousands a claim? Give 2 decimals.`,
    answer: sev, tolerance: 0.005, unit: "",
    explain: `Severity = ultimate cost ÷ ultimate count = ${resText(cost, 2)} ÷ ${resText(count, 2)} = ${resText(sev, 2)}, or AED ${Math.round(sev * 1000).toLocaleString("en-GB")} a claim.`,
  };
}

/** Q4: frequency = claims ÷ exposure, as a percentage. */
export function ep09Q04(rng) {
  const count = resMoney(rng.int(1500, 6000) / 100);
  const exposure = rng.int(30, 90) * 10;
  const f = resFactor(count / exposure);
  const pct = resRound(f * 100, 1);
  return {
    id: "ep09-q04", concept: "Frequency per vehicle-year", fromEpisode: 9, format: "numeric",
    prompt: `An accident year has an ultimate claim count of ${resText(count, 2)} from ${exposure} vehicle-years insured. What is its frequency, as a percentage? Round the ratio to 4 decimals first, then give the percentage to 1 decimal.`,
    answer: pct, tolerance: 0.05, unit: "%",
    explain: `Frequency = claims ÷ exposure = ${resText(count, 2)} ÷ ${exposure} = ${resText(f, 4)}, or ${resText(pct, 1)}% of vehicle-years with a claim.`,
  };
}

/** Q5: inflate an amount to a later year's money. */
export function ep09Q05(rng) {
  const amount = rng.int(50, 220);
  const from = rng.int(2019, 2022);
  const n = 2024 - from;
  const rate = rng.int(3, 8);
  const factor = resFactor((1 + rate / 100) ** n);
  const result = resMoney(amount * factor);
  return {
    id: "ep09-q05", concept: "Inflating a payment to today's money", fromEpisode: 9, format: "numeric",
    prompt: `A payment of ${amount} (AED thousands) was made in ${from}. Claims inflation is ${rate}% a year. What is it in 2024 money? Round the factor to 4 decimals, then give 2 decimals.`,
    answer: result, tolerance: 0.005, unit: "",
    explain: `${n} years of inflation: ${resText(1 + rate / 100, 2)} to the power ${n} = ${resText(factor, 4)}. Then ${amount} × ${resText(factor, 4)} = ${resText(result, 2)}.`,
  };
}
