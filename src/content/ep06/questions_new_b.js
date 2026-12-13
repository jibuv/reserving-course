/**
 * questions_new_b.js — episode 6's new quiz generators 6–10: how an ELR change moves each
 * method, true statements about BF, a Benktander ultimate, choosing a method by maturity,
 * and spotting the error in a BF calculation.
 */

import { resBf, resText, resMoney } from "../shared/reserving_math.js";
import { ep06qYear, ep06qE } from "./questions_new.js";

/** Q6: how a rise in the ELR moves the BF ultimate. */
export function ep06Q06(rng) {
  const y = ep06qYear(rng);
  const b = resBf([y.cdf], [y.premium], y.elr)[0];
  const pts = rng.pick([5, 10, 15]);
  const dElr = resMoney((pts / 100) * y.premium);
  const dBf = resMoney(b.unpaid * dElr);
  const dZ = resMoney(b.z * dElr);
  const options = [
    { id: "bf", text: resText(dBf, 2), why: `Right: BF applies the ELR only to the unpaid share: ${resText(b.unpaid, 4)} × ${resText(dElr, 2)}.` },
    { id: "elr", text: resText(dElr, 2), why: "Wrong: that is how far the ELR method's ultimate moves, one for one with ELR × premium." },
    { id: "z", text: resText(dZ, 2), why: "Wrong: that uses the developed share Z. The ELR drives the unpaid share, 1 − Z." },
    { id: "zero", text: "0.00", why: "Wrong: that is the chain ladder, which has no ELR in it. BF's reserve does use the ELR." },
  ];
  const cl = resMoney(y.latest * y.cdf);
  return {
    id: "ep06-q06", concept: "How an ELR change moves each method", fromEpisode: 6, format: "choice",
    prompt: `A year at ${y.age} months has CDF ${resText(y.cdf, 4)} and premium ${y.premium}. The ELR rises by ${pts} points, from ${ep06qE(y.elr)} to ${ep06qE(y.elr + pts / 100)}. By how much does its BF ultimate rise?`,
    answer: "bf", options: rng.shuffle(options.filter((o, i) => options.findIndex((p) => p.text === o.text) === i)),
    picture: {
      kind: "bars", title: `Ultimates before the change (ELR ${ep06qE(y.elr)})`,
      rows: [
        { label: "Chain ladder", value: cl, tone: "factor" },
        { label: "BF", value: resMoney(y.latest + b.reserve), tone: "accent" },
        { label: "ELR method", value: b.expected, tone: "premium" },
      ],
    },
    explain: `Unpaid share = 1 − 1 ÷ ${resText(y.cdf, 4)} = ${resText(b.unpaid, 4)}. The expected ultimate rises ${resText(pts / 100, 2)} × ${y.premium} = ${resText(dElr, 2)}; BF takes ${resText(b.unpaid, 4)} of that: ${resText(dBf, 2)}. The chain ladder does not move.`,
  };
}

/** Q7: true statements about Bornhuetter-Ferguson. */
export function ep06Q07(rng) {
  const options = [
    { id: "a", text: "Its reserve does not depend on what the year has paid so far", why: "True: reserve = (1 − 1 ÷ CDF) × ELR × premium has no paid amount in it." },
    { id: "b", text: "It equals Z × chain-ladder ultimate + (1 − Z) × ELR ultimate, with Z = 1 ÷ CDF", why: "True: Z × chain-ladder ultimate is the paid amount, and (1 − Z) × ELR ultimate is the BF reserve." },
    { id: "c", text: "For a fully developed year it gives the chain-ladder ultimate", why: "True: the CDF is 1, so Z = 1 and the unpaid share is 0." },
    { id: "d", text: "Its reserve moves one for one with ELR × premium", why: "False: only the unpaid share of a change in ELR × premium reaches the BF reserve." },
    { id: "e", text: "It uses the chain-ladder ultimate as its prior", why: "False: its prior is ELR × premium. Using the chain-ladder ultimate would return the chain ladder." },
    { id: "f", text: "The best ELR is the year's own chain-ladder loss ratio", why: "False: that is circular. BF then simply repeats the chain ladder." },
  ];
  return {
    id: "ep06-q07", concept: "What Bornhuetter-Ferguson does and does not do", fromEpisode: 6, format: "multiSelect",
    prompt: "Which statements about the Bornhuetter-Ferguson method are true? Choose all that apply.",
    options: rng.shuffle(options), answer: ["a", "b", "c"],
    explain: "BF keeps paid, adds (1 − 1 ÷ CDF) × ELR × premium, and is the credibility blend with Z = 1 ÷ CDF. Its prior must come from outside the year's own data.",
  };
}

/** Q8: a Benktander ultimate. */
export function ep06Q08(rng) {
  const y = ep06qYear(rng, 3);
  const b = resBf([y.cdf], [y.premium], y.elr)[0];
  const bfUlt = resMoney(y.latest + b.reserve);
  const bkRes = resMoney(b.unpaid * bfUlt);
  const bkUlt = resMoney(y.latest + bkRes);
  return {
    id: "ep06-q08", concept: "Benktander: BF with the BF ultimate as prior", fromEpisode: 6, format: "numeric",
    prompt: `A year at 12 months has paid ${y.latest}, CDF ${resText(y.cdf, 4)}, premium ${y.premium} and ELR ${ep06qE(y.elr)}. Its BF ultimate is ${resText(bfUlt, 2)}. What is its Benktander ultimate? Give 2 decimals.`,
    answer: bkUlt, tolerance: 0.005, unit: "",
    explain: `Unpaid share = ${resText(b.unpaid, 4)}. Benktander reserve = ${resText(b.unpaid, 4)} × ${resText(bfUlt, 2)} = ${resText(bkRes, 2)}. Ultimate = ${y.latest} + ${resText(bkRes, 2)} = ${resText(bkUlt, 2)}.`,
  };
}

/** Q9: choosing a method by maturity. */
export function ep06Q09(rng) {
  const cases = [
    { id: "young", text: "An accident year 12 months old, whose one paid cell is small and noisy and whose CDF is large", answer: "bf" },
    { id: "old", text: "An accident year 48 months old whose claims have finished developing (its CDF is 1)", answer: "cl" },
    { id: "new", text: "An accident year that has just started, with no claims data at all yet", answer: "elr" },
  ];
  const c = rng.pick(cases);
  const why = {
    bf: { young: "Right: BF keeps the paid and uses the ELR for the large unpaid part.", old: "Wrong: with CDF 1 BF gives the chain-ladder answer anyway; the data is complete.", new: "Wrong: with nothing paid, BF's unpaid share is the whole ultimate, which is the ELR method." },
    cl: { young: "Wrong: one noisy cell times a big CDF magnifies chance.", old: "Right: the year's own data is complete; trust it.", new: "Wrong: there is nothing to multiply yet." },
    elr: { young: "Wrong: it ignores what has already been paid.", old: "Wrong: it would keep a reserve for a finished year.", new: "Right: with no data at all, the prior is all there is." },
  };
  const names = { bf: "Bornhuetter-Ferguson", cl: "Chain ladder", elr: "ELR method" };
  return {
    id: "ep06-q09", concept: "Choosing a method by maturity", fromEpisode: 6, format: "choice",
    prompt: `${c.text}. Which method suits it best?`, answer: c.answer,
    options: rng.shuffle(["bf", "cl", "elr"].map((k) => ({ id: k, text: names[k], why: why[k][c.id] }))),
    explain: "Young years: BF. Mature years: the chain ladder. A year with no data yet: the ELR method. As a year matures, BF moves towards the chain ladder.",
  };
}

/** Q10: spot the error in a BF calculation. */
export function ep06Q10(rng) {
  const y = ep06qYear(rng, 3);
  const b = resBf([y.cdf], [y.premium], y.elr)[0];
  const kind = rng.pick(["z", "prem", "ult"]);
  const unpaidLine = kind === "z"
    ? `Percentage unpaid = 1 ÷ ${resText(y.cdf, 4)} = ${resText(b.z, 4)}.`
    : `Percentage unpaid = 1 − 1 ÷ ${resText(y.cdf, 4)} = ${resText(b.unpaid, 4)}.`;
  const share = kind === "z" ? b.z : b.unpaid;
  const base = kind === "prem" ? y.premium : b.expected;
  const res = resMoney(share * base);
  const lines = [
    { id: "a", text: `AY2024: paid ${y.latest} at 12 months, premium ${y.premium}, ELR ${ep06qE(y.elr)}.` },
    { id: "b", text: unpaidLine },
    { id: "c", text: kind === "prem" ? `BF reserve = ${resText(share, 4)} × ${y.premium} = ${resText(res, 2)}.` : `BF reserve = ${resText(share, 4)} × (${ep06qE(y.elr)} × ${y.premium}) = ${resText(res, 2)}.` },
    { id: "d", text: kind === "ult" ? `BF ultimate = ${resText(resMoney(y.latest * y.cdf), 2)} (chain ladder) + ${resText(res, 2)} = ${resText(resMoney(y.latest * y.cdf + res), 2)}.` : `BF ultimate = ${y.latest} + ${resText(res, 2)} = ${resText(resMoney(y.latest + res), 2)}.` },
  ];
  const answer = { z: "b", prem: "c", ult: "d" }[kind];
  const fix = {
    z: `1 ÷ CDF is the share developed. The unpaid share is 1 − ${resText(b.z, 4)} = ${resText(b.unpaid, 4)}, so the reserve is ${resText(b.reserve, 2)}.`,
    prem: `The unpaid share applies to ELR × premium = ${resText(b.expected, 2)}, not to premium: the reserve is ${resText(b.reserve, 2)}.`,
    ult: `BF keeps what has been paid: ultimate = paid + reserve = ${y.latest} + ${resText(b.reserve, 2)} = ${resText(resMoney(y.latest + b.reserve), 2)}, not the chain-ladder ultimate plus reserve.`,
  }[kind];
  return {
    id: "ep06-q10", concept: "Spotting an error in a BF calculation", fromEpisode: 6, format: "spotError",
    prompt: "One line of this Bornhuetter-Ferguson working is wrong. Which?", lines, answer, explain: fix,
  };
}
