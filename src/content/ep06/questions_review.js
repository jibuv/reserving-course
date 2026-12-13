/**
 * questions_review.js — episode 6's five review generators, on ideas from episodes 1–5: the
 * claim lifecycle in order, a chain-ladder reserve, a CDF from factors, a tail factor, and
 * what to do with an outlying link ratio.
 */

import { resRandomTriangle, resChainLadder, resCdfs, resText, resMoney, resFactor } from "../shared/reserving_math.js";

/** Q11 (ep 1): the claim lifecycle in order. */
export function ep06Q11(rng) {
  const items = [
    { id: "a", text: "The accident happens" },
    { id: "b", text: "The claim is reported to the insurer" },
    { id: "c", text: "A claims handler sets a case reserve" },
    { id: "d", text: "Payments are made" },
    { id: "e", text: "The claim is settled and closed" },
  ];
  return {
    id: "ep06-q11", concept: "The claim lifecycle", fromEpisode: 1, format: "order",
    prompt: "Put the stages of a claim's life in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Accident → report (after a reporting delay) → case reserve → payments → settlement (after a settlement delay).",
  };
}

/** Q12 (ep 4): a chain-ladder reserve. */
export function ep06Q12(rng) {
  const cl = resChainLadder(resRandomTriangle(rng));
  const r = cl.rows[rng.int(1, 3)];
  return {
    id: "ep06-q12", concept: "Chain-ladder reserve = latest × CDF − latest", fromEpisode: 4, format: "numeric",
    prompt: `A year's latest paid is ${r.latest} and the CDF at its age is ${resText(r.cdf, 4)}. What is its chain-ladder reserve? Give 2 decimals.`,
    answer: r.reserve, tolerance: 0.005, unit: "",
    explain: `Ultimate = ${r.latest} × ${resText(r.cdf, 4)} = ${resText(r.ultimate, 2)}. Reserve = ${resText(r.ultimate, 2)} − ${r.latest} = ${resText(r.reserve, 2)}.`,
  };
}

/** Q13 (ep 4): a CDF from age-to-age factors. */
export function ep06Q13(rng) {
  const f = [resFactor(rng.int(13000, 17000) / 10000), resFactor(rng.int(10400, 11600) / 10000), resFactor(rng.int(10100, 10600) / 10000)];
  const cdf = resCdfs(f);
  return {
    id: "ep06-q13", concept: "CDF as a product of age-to-age factors", fromEpisode: 4, format: "numeric",
    prompt: `The age-to-age factors are ${f.map((x) => resText(x, 4)).join(", ")} for 12→24, 24→36 and 36→48 months, with no tail. What is the CDF at 24 months? Give 4 decimals.`,
    answer: cdf[1], tolerance: 0.00005, unit: "",
    explain: `From 24 months two steps remain: ${resText(f[1], 4)} × ${resText(f[2], 4)} = ${resText(cdf[1], 4)}.`,
  };
}

/** Q14 (ep 5): applying a tail factor. */
export function ep06Q14(rng) {
  const latest = rng.int(150, 260);
  const tail = resFactor(rng.int(10100, 10400) / 10000);
  const ult = resMoney(latest * tail);
  return {
    id: "ep06-q14", concept: "Tail factor beyond the triangle", fromEpisode: 5, format: "numeric",
    prompt: `A year is at 48 months, the last age in the triangle, with ${latest} paid. A tail factor of ${resText(tail, 4)} is selected. What is its ultimate? Give 2 decimals.`,
    answer: ult, tolerance: 0.005, unit: "",
    explain: `The tail factor carries the year past the triangle's last age: ${latest} × ${resText(tail, 4)} = ${resText(ult, 2)}, a reserve of ${resText(resMoney(ult - latest), 2)}.`,
  };
}

/** Q15 (ep 5): an outlying link ratio. */
export function ep06Q15(rng) {
  const usual = rng.int(14500, 15500) / 10000;
  const odd = resFactor(usual + rng.int(3000, 5000) / 10000);
  return {
    id: "ep06-q15", concept: "Outliers and the selected factor", fromEpisode: 5, format: "choice",
    prompt: `Most 12→24 link ratios are close to ${resText(usual, 2)}, but one year's is ${resText(odd, 4)}. What should you do?`,
    answer: "look",
    options: rng.shuffle([
      { id: "look", text: "Treat it as an outlier: find out why before deciding whether it shapes the selected factor", why: "Right: an outlier is investigated, then kept, reduced or left out with a stated reason." },
      { id: "keep", text: "Average it in like any other year, without a second look", why: "Wrong: one unusual year can pull an average a long way; it needs a reason first." },
      { id: "delete", text: "Delete it from the triangle's data", why: "Wrong: the data stays as it is; only the factor selection may leave it out." },
      { id: "max", text: "Use it as the selected factor, to be safe", why: "Wrong: a selected factor is a best judgement of the pattern, not the largest ratio." },
    ]),
    explain: "An outlier is a link ratio far from the rest. Look for its cause (a large claim, a change in handling), then decide how it affects the selected factor, and say why.",
  };
}
