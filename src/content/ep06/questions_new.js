/**
 * questions_new.js — episode 6's new quiz generators 1–5, `(rng) => Question`: a BF reserve,
 * the percentage unpaid, credibility, the ELR-method reserve, and BF ultimates in a table.
 * Every sitting draws fresh figures; answers use the course's rounding rule
 * (shared/reserving_math.js), so a learner checking by hand gets exactly the marked answer.
 */

import { resRandomTriangle, resChainLadder, resBf, resText, resMoney, resFactor } from "../shared/reserving_math.js";

const ep06qAges = [12, 24, 36, 48];
const ep06qElrs = [0.65, 0.7, 0.75, 0.8, 0.85, 0.9];

/**
 * A fresh accident year for a question: its age, latest paid, CDF, premium and an ELR.
 *
 * @param {{int: function, pick: function}} rng Seeded source.
 * @param {number} [row] Which row of a random triangle (1–3: not fully developed).
 * @returns {{age: number, latest: number, cdf: number, premium: number, elr: number}} The year.
 */
export function ep06qYear(rng, row) {
  const cl = resChainLadder(resRandomTriangle(rng));
  const r = cl.rows[row === undefined ? rng.int(1, 3) : row];
  return { age: ep06qAges[r.age], latest: r.latest, cdf: r.cdf, premium: rng.int(20, 40) * 10, elr: rng.pick(ep06qElrs) };
}

/** The ELR as text, 2 dp. @param {number} elr @returns {string} */
export function ep06qE(elr) { return resText(elr, 2); }

/** Q1: a BF reserve. */
export function ep06Q01(rng) {
  const y = ep06qYear(rng);
  const b = resBf([y.cdf], [y.premium], y.elr)[0];
  return {
    id: "ep06-q01", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `An accident year sits at ${y.age} months, where the CDF is ${resText(y.cdf, 4)}. Its premium is ${y.premium} and the ELR ${ep06qE(y.elr)}. What is its BF reserve? Give 2 decimals.`,
    answer: b.reserve, tolerance: 0.005, unit: "",
    explain: `Percentage unpaid = 1 − 1 ÷ ${resText(y.cdf, 4)} = 1 − ${resText(b.z, 4)} = ${resText(b.unpaid, 4)}. Expected ultimate = ${ep06qE(y.elr)} × ${y.premium} = ${resText(b.expected, 2)}. BF reserve = ${resText(b.unpaid, 4)} × ${resText(b.expected, 2)} = ${resText(b.reserve, 2)}.`,
  };
}

/** Q2: the percentage unpaid. */
export function ep06Q02(rng) {
  const y = ep06qYear(rng);
  const b = resBf([y.cdf], [100], 1)[0];
  return {
    id: "ep06-q02", concept: "Percentage unpaid = 1 − 1 ÷ CDF", fromEpisode: 6, format: "numeric",
    prompt: `A year's CDF at its latest age is ${resText(y.cdf, 4)}. What share of its ultimate is still unpaid? Give 4 decimals (e.g. 0.2500).`,
    answer: b.unpaid, tolerance: 0.00005, unit: "",
    explain: `Share developed = 1 ÷ ${resText(y.cdf, 4)} = ${resText(b.z, 4)}. Percentage unpaid = 1 − ${resText(b.z, 4)} = ${resText(b.unpaid, 4)}.`,
  };
}

/** Q3: the credibility BF gives the chain ladder. */
export function ep06Q03(rng) {
  const y = ep06qYear(rng);
  const z = resFactor(1 / y.cdf);
  return {
    id: "ep06-q03", concept: "Credibility Z = 1 ÷ CDF", fromEpisode: 6, format: "numeric",
    prompt: `BF can be written as Z × chain-ladder ultimate + (1 − Z) × ELR ultimate. For a year whose CDF is ${resText(y.cdf, 4)}, what is Z? Give 4 decimals.`,
    answer: z, tolerance: 0.00005, unit: "",
    explain: `Z is the percentage developed: 1 ÷ ${resText(y.cdf, 4)} = ${resText(z, 4)}. The ELR gets the rest, 1 − Z = ${resText(1 - z, 4)}.`,
  };
}

/** Q4: the ELR-method reserve. */
export function ep06Q04(rng) {
  const y = ep06qYear(rng, rng.int(0, 3));
  const ult = resMoney(y.elr * y.premium);
  const res = resMoney(ult - y.latest);
  return {
    id: "ep06-q04", concept: "ELR method: ultimate = ELR × premium", fromEpisode: 6, format: "numeric",
    prompt: `An accident year has premium ${y.premium} and ${y.latest} paid to date. With an ELR of ${ep06qE(y.elr)}, what reserve does the ELR method give? Give 2 decimals (it can be negative).`,
    answer: res, tolerance: 0.005, unit: "",
    picture: {
      kind: "bars", title: "AED thousands",
      rows: [
        { label: "Premium", value: y.premium, text: String(y.premium), tone: "premium" },
        { label: "Paid to date", value: y.latest, text: String(y.latest), tone: "paid" },
      ],
    },
    explain: `ELR ultimate = ${ep06qE(y.elr)} × ${y.premium} = ${resText(ult, 2)}. Reserve = ${resText(ult, 2)} − ${y.latest} = ${resText(res, 2)}. The paid amount plays no part in the ultimate.`,
  };
}

/** Q5: BF ultimates for two years, in a table. */
export function ep06Q05(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  const elr = rng.pick(ep06qElrs);
  const rows = [2, 3].map((i) => ({ ...cl.rows[i], premium: rng.int(20, 40) * 10, year: 2021 + i }));
  const bf = resBf(rows.map((r) => r.cdf), rows.map((r) => r.premium), elr);
  const ults = bf.map((b, i) => resMoney(rows[i].latest + b.reserve));
  return {
    id: "ep06-q05", concept: "Bornhuetter-Ferguson ultimate = paid + BF reserve", fromEpisode: 6, format: "table",
    prompt: `With an ELR of ${ep06qE(elr)}, fill in each year's BF ultimate (2 decimals). ${rows.map((r) => `AY${r.year}: paid ${r.latest} at ${ep06qAges[r.age]} months, CDF ${resText(r.cdf, 4)}, premium ${r.premium}.`).join(" ")}`,
    rows: rows.map((r) => ({ id: `y${r.year}`, label: `AY${r.year} BF ultimate`, value: null })),
    answer: { [`y${rows[0].year}`]: ults[0], [`y${rows[1].year}`]: ults[1] }, tolerance: 0.005,
    explain: rows.map((r, i) => `AY${r.year}: (1 − 1 ÷ ${resText(r.cdf, 4)}) = ${resText(bf[i].unpaid, 4)}; × ${resText(bf[i].expected, 2)} = ${resText(bf[i].reserve, 2)}; ultimate ${r.latest} + ${resText(bf[i].reserve, 2)} = ${resText(ults[i], 2)}.`).join(" "),
  };
}
