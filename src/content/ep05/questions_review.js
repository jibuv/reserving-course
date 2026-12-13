/**
 * questions_review.js — episode 5's five review generators, on ideas from episodes 2–4: a
 * volume-weighted factor, a CDF, a chain-ladder reserve, a paid-to-incurred ratio, and the
 * calendar year a cell belongs to.
 */

import { resRandomTriangle, resFactors, resCdfs, resChainLadder, resFactor, resText } from "../shared/reserving_math.js";

/** Q11 (ep 4): a volume-weighted factor from column sums. */
export function ep05Q11(rng) {
  const tri = resRandomTriangle(rng);
  const f = resFactors(tri)[1];
  const rows = tri.filter((r) => r.length > 2);
  return {
    id: "ep05-q11", concept: "Volume-weighted age-to-age factor", fromEpisode: 4, format: "numeric",
    prompt: `Paid at 24 and 36 months: ${rows.map((r, i) => `AY${2021 + i}: ${r[1]} → ${r[2]}`).join("; ")}. What is the volume-weighted factor from 24 to 36 months? Give 4 decimals.`,
    answer: f.f, tolerance: 0.00005, unit: "",
    explain: `Column sums: ${rows.map((r) => r[2]).join(" + ")} = ${f.num}, over ${rows.map((r) => r[1]).join(" + ")} = ${f.den}. ${f.num} ÷ ${f.den} = ${resText(f.f, 4)}.`,
  };
}

/** Q12 (ep 4): the CDF at 24 months. */
export function ep05Q12(rng) {
  const f = [rng.int(13000, 17000), rng.int(10400, 11600), rng.int(10100, 10600)].map((u) => u / 10000);
  const cdf = resCdfs(f);
  return {
    id: "ep05-q12", concept: "Cumulative development factor", fromEpisode: 4, format: "numeric",
    prompt: `The factors are ${f.map((x) => resText(x, 4)).join(", ")} for 12→24, 24→36 and 36→48 months, with no tail. What is the CDF at 24 months? Give 4 decimals.`,
    answer: cdf[1], tolerance: 0.00005, unit: "",
    explain: `The CDF at 24 months multiplies the steps still to come: ${resText(f[1], 4)} × ${resText(f[2], 4)} = ${resText(cdf[1], 4)}. The 12→24 factor is already behind a year at 24 months.`,
  };
}

/** Q13 (ep 4): a chain-ladder reserve for one year. */
export function ep05Q13(rng) {
  const cl = resChainLadder(resRandomTriangle(rng));
  const r = cl.rows[rng.int(1, 3)];
  return {
    id: "ep05-q13", concept: "Reserve = latest × CDF − latest", fromEpisode: 4, format: "numeric",
    prompt: `An accident year has paid ${r.latest} to date, and the CDF at its latest age is ${resText(r.cdf, 4)}. What is its chain-ladder reserve? Give 2 decimals.`,
    answer: r.reserve, tolerance: 0.005, unit: "",
    explain: `Ultimate = ${r.latest} × ${resText(r.cdf, 4)} = ${resText(r.ultimate, 2)}. Reserve = ${resText(r.ultimate, 2)} − ${r.latest} = ${resText(r.reserve, 2)}.`,
  };
}

/** Q14 (ep 3): a paid-to-incurred ratio. */
export function ep05Q14(rng) {
  const incurred = rng.int(150, 300);
  const paid = incurred - rng.int(5, 60);
  const ratio = resFactor(paid / incurred);
  return {
    id: "ep05-q14", concept: "Paid-to-incurred ratio", fromEpisode: 3, format: "numeric",
    prompt: `An accident year has paid ${paid} and incurred ${incurred}. What is its paid-to-incurred ratio? Give 4 decimals.`,
    answer: ratio, tolerance: 0.00005, unit: "",
    explain: `Paid ÷ incurred = ${paid} ÷ ${incurred} = ${resText(ratio, 4)}. The rest of incurred, ${incurred - paid}, is case reserves still open.`,
  };
}

/** Q15 (ep 2): the calendar year of a cell. */
export function ep05Q15(rng) {
  const ay = rng.int(2019, 2023);
  const age = rng.pick([12, 24, 36]);
  const cy = ay + age / 12 - 1;
  const options = [cy - 1, cy, cy + 1, ay].filter((v, i, all) => all.indexOf(v) === i);
  return {
    id: "ep05-q15", concept: "Accident year, development age and calendar year", fromEpisode: 2, format: "choice",
    prompt: `A cumulative paid cell belongs to accident year ${ay} at a development age of ${age} months. On which calendar year's diagonal does it sit (the year whose end it is valued at)?`,
    answer: String(cy),
    options: rng.shuffle(options.map((v) => ({
      id: String(v), text: String(v),
      why: v === cy ? `Right: ${age} months after 1 January ${ay} ends on 31 December ${cy}.` : `Wrong: ${age} months from the start of ${ay} ends at the close of ${cy}, not ${v}.`,
    }))),
    explain: `Calendar year = accident year + age ÷ 12 − 1 = ${ay} + ${age / 12} − 1 = ${cy}.`,
  };
}
