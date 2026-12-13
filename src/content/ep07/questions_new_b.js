/**
 * questions_new_b.js — episode 7's new quiz generators 6–10: BF against Cape Cod, on-level
 * premium, true statements about the method, spot the error, and a decay-factor weight.
 */

import { resFactor, resMoney, resText } from "../shared/reserving_math.js";
import { ep07qBook, ep07qYears } from "./questions_new.js";

/** Q6: BF against Cape Cod, which way the reserve moves. */
export function ep07Q06(rng) {
  const b = ep07qBook(rng);
  let prior = rng.int(70, 90) / 100;
  if (Math.abs(prior - b.elr) < 0.01) prior = resFactor(b.elr + (b.elr < 0.8 ? 0.05 : -0.05));
  const lower = b.elr < prior;
  return {
    id: "ep07-q06", concept: "Comparing BF and Cape Cod", fromEpisode: 7, format: "choice",
    prompt: `The a priori ELR is ${resText(prior, 4)}; the Cape Cod ELR from the data is ${resText(b.elr, 4)}. For AY2024, compared with BF at the a priori, the Cape Cod reserve is…`,
    answer: lower ? "lower" : "higher",
    options: rng.shuffle([
      { id: "lower", text: "Lower", why: lower ? "Right: same percentage unpaid, a smaller ELR, so a smaller reserve." : "Wrong: the Cape Cod ELR is the larger one here." },
      { id: "higher", text: "Higher", why: lower ? "Wrong: the Cape Cod ELR is the smaller one here." : "Right: same percentage unpaid, a larger ELR, so a larger reserve." },
      { id: "same", text: "The same", why: "Wrong: the two methods share the percentage unpaid but not the ELR." },
      { id: "cdf", text: "It depends on which CDF each method uses", why: "Wrong: both use the same CDF, so the same percentage unpaid; only the ELR differs." },
    ]),
    explain: `Both reserves are percentage unpaid × ELR × premium with the same percentage unpaid. The Cape Cod uses ${resText(b.elr, 4)} instead of ${resText(prior, 4)}, so its reserve is ${lower ? "lower" : "higher"} for every year that still has something unpaid.`,
  };
}

/** Q7: on-level premium after two rate changes. */
export function ep07Q07(rng) {
  const r1 = rng.int(2, 8);
  const r2 = rng.int(2, 8);
  const premium = rng.int(20, 40) * 10;
  const olf = resFactor((1 + r1 / 100) * (1 + r2 / 100));
  const answer = resMoney(premium * olf);
  return {
    id: "ep07-q07", concept: "On-level premium", fromEpisode: 7, format: "numeric",
    prompt: `Rates rose ${r1}% on 1 January 2023 and ${r2}% on 1 January 2024. AY2022's premium was ${premium}. What is its on-level premium at 2024 rates? Round the combined factor to 4 decimals.`,
    answer, tolerance: 0.005, unit: "",
    explain: `AY2022 was sold before both rises, so its factor is ${resText(1 + r1 / 100, 2)} × ${resText(1 + r2 / 100, 2)} = ${resText(olf, 4)}. On-level premium = ${premium} × ${resText(olf, 4)} = ${resText(answer, 2)}.`,
  };
}

/** Q8: true statements about the Cape Cod. */
export function ep07Q08(rng) {
  const pool = [
    { id: "t1", ok: true, text: "It uses one ELR for every accident year", why: "True: one pooled ELR, then BF for each year." },
    { id: "t2", ok: true, text: "Its ELR is total paid ÷ total used-up premium", why: "True: that is the definition." },
    { id: "t3", ok: true, text: "Mature years carry more weight in its ELR", why: "True: their premium is fully used up, so their share of used-up premium is larger." },
    { id: "t4", ok: true, text: "Years at different price levels should be put on one level first", why: "True: otherwise the pooled ELR mixes price levels." },
    { id: "t5", ok: true, text: "With a decay factor of 0 each year keeps its own chain-ladder ratio", why: "True: other years get weight 0." },
    { id: "f1", ok: false, text: "Its ELR is an a priori from the pricing team", why: "False: the Cape Cod measures its ELR from the triangle." },
    { id: "f2", ok: false, text: "Used-up premium is premium × CDF", why: "False: it is premium ÷ CDF, the share already used up." },
    { id: "f3", ok: false, text: "The youngest year carries the most weight", why: "False: its used-up premium is the smallest share, so it carries the least." },
    { id: "f4", ok: false, text: "It gives a finished year a reserve, as the ELR method does", why: "False: like BF, a year with nothing unpaid gets a reserve of 0." },
    { id: "f5", ok: false, text: "One unusual year cannot move the ELR, because it is pooled", why: "False: pooling spreads one year's surprise to every year's reserve." },
  ];
  const trues = rng.shuffle(pool.filter((p) => p.ok)).slice(0, rng.int(2, 3));
  const falses = rng.shuffle(pool.filter((p) => !p.ok)).slice(0, 5 - trues.length);
  const options = rng.shuffle([...trues, ...falses]).map(({ id, text, why }) => ({ id, text, why }));
  return {
    id: "ep07-q08", concept: "What the Cape Cod does", fromEpisode: 7, format: "multiSelect",
    prompt: "Which statements about the Cape Cod method are true? Choose all that are.",
    options, answer: trues.map((t) => t.id),
    explain: "The Cape Cod is BF with one ELR measured from the data: total paid ÷ total used-up premium, with used-up premium = premium ÷ CDF. Mature years weigh more; put the years on one price level first; watch for one year dragging the ELR.",
  };
}

/** Q9: spot the error in a Cape Cod calculation. */
export function ep07Q09(rng) {
  const b = ep07qBook(rng);
  const kind = rng.pick(["times", "premium", "developed"]);
  const wrongUsed = resMoney(b.premium[3] * b.cdf[3]);
  const r = b.rows[3];
  const lines = [
    { id: "a", text: kind === "times" ? `Used-up premium, AY2024: ${b.premium[3]} × ${resText(b.cdf[3], 4)} = ${resText(wrongUsed, 2)}.` : `Used-up premium, AY2024: ${b.premium[3]} ÷ ${resText(b.cdf[3], 4)} = ${resText(b.used[3], 2)}.` },
    { id: "b", text: kind === "premium" ? `ELR = total paid ÷ total premium = ${b.totalPaid} ÷ ${b.totalPremium}.` : `ELR = total paid ÷ total used-up premium = ${b.totalPaid} ÷ ${resText(b.totalUsed, 2)} = ${resText(b.elr, 4)}.` },
    { id: "c", text: `Expected claims, AY2024: ${resText(b.elr, 4)} × ${b.premium[3]} = ${resText(r.expected, 2)}.` },
    { id: "d", text: kind === "developed" ? `Reserve, AY2024: ${resText(r.z, 4)} × ${resText(r.expected, 2)} = ${resText(resMoney(r.z * r.expected), 2)}.` : `Reserve, AY2024: ${resText(r.unpaid, 4)} × ${resText(r.expected, 2)} = ${resText(r.reserve, 2)}.` },
  ];
  const answer = { times: "a", premium: "b", developed: "d" }[kind];
  const explain = {
    times: `Used-up premium divides by the CDF: ${b.premium[3]} ÷ ${resText(b.cdf[3], 4)} = ${resText(b.used[3], 2)}. Multiplying grows the premium instead of shrinking it.`,
    premium: `The ELR divides by total used-up premium, ${resText(b.totalUsed, 2)}, not total premium: paid to date only matches the premium already used up.`,
    developed: `The reserve uses the percentage unpaid, 1 − ${resText(r.z, 4)} = ${resText(r.unpaid, 4)}, not the percentage developed: ${resText(r.unpaid, 4)} × ${resText(r.expected, 2)} = ${resText(r.reserve, 2)}.`,
  }[kind];
  return {
    id: "ep07-q09", concept: "Spotting an error in a Cape Cod calculation", fromEpisode: 7, format: "spotError",
    prompt: `A colleague ran the Cape Cod on a book (total paid ${b.totalPaid}). One line is wrong. Which?`,
    lines, answer, explain,
  };
}

/** Q10: a weight under a decay factor. */
export function ep07Q10(rng) {
  const d = rng.pick([0.25, 0.5, 0.75]);
  const k = rng.int(2, 3);
  const used = resMoney(rng.int(18000, 32000) / 100);
  const power = resFactor(d ** k);
  const answer = resMoney(used * power);
  const year = ep07qYears[3 - k];
  return {
    id: "ep07-q10", concept: "The decay factor (generalised Cape Cod)", fromEpisode: 7, format: "numeric",
    prompt: `Generalised Cape Cod with decay factor D = ${resText(d, 2)}. Estimating AY2024's ELR, AY${year} has used-up premium ${resText(used, 2)}. With what weighted used-up premium does it enter? Round D to the power to 4 decimals.`,
    answer, tolerance: 0.005, unit: "",
    explain: `AY${year} is ${k} years from AY2024, so it counts D to the power ${k}: ${resText(d, 2)}${" × " + resText(d, 2)}${k === 3 ? ` × ${resText(d, 2)}` : ""} = ${resText(power, 4)}. Weighted used-up premium = ${resText(used, 2)} × ${resText(power, 4)} = ${resText(answer, 2)}.`,
  };
}
