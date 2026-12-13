/**
 * questions_new_b.js — episode 11's quiz generators 6–10: a percentile read off simulated
 * reserves, how many simulations lie above one, the steps of a bootstrap in order, which
 * statements about the distribution are true, and an error in a worked bootstrap.
 */

import { resFactor, resMoney, resText } from "../shared/reserving_math.js";

/** Q6: a percentile of twenty simulated reserves (nearest rank). */
export function ep11Q06(rng) {
  const seen = new Set();
  while (seen.size < 20) seen.add(rng.int(600, 1400));
  const values = rng.shuffle([...seen]);
  const sorted = [...values].sort((a, b) => a - b);
  const pct = rng.pick([25, 50, 75, 90]);
  const rank = Math.ceil((pct / 100) * 20);
  return {
    id: "ep11-q06", concept: "Reading a percentile from simulations", fromEpisode: 11, format: "numeric",
    prompt: `Twenty simulated reserves are shown. The ${pct}th percentile is the smallest value with at least ${pct}% of the simulations at or below it. What is the ${pct}th percentile?`,
    answer: sorted[rank - 1], tolerance: 0.5, unit: "",
    picture: { kind: "table", title: "20 simulated reserves", header: ["", "", "", "", ""], rows: [0, 1, 2, 3].map((k) => values.slice(k * 5, k * 5 + 5).map(String)) },
    explain: `Sort them: ${sorted.join(", ")}. ${pct}% of 20 = ${(pct * 20) / 100}, so take the ${rank}th smallest: ${sorted[rank - 1]}.`,
  };
}

/** Q7: how many simulations lie above a percentile. */
export function ep11Q07(rng) {
  const n = rng.pick([2000, 5000, 10000, 20000]);
  const pct = rng.pick([75, 90, 99, 99.5]);
  const above = Math.round((n * (100 - pct)) / 100);
  return {
    id: "ep11-q07", concept: "Percentile and the simulations above it", fromEpisode: 11, format: "numeric",
    prompt: `A bootstrap runs ${n} simulations. About how many of them are larger than the ${pct}th percentile?`,
    answer: above, tolerance: 0.5, unit: "",
    explain: `${pct}% fall at or below it, so ${resText(100 - pct, 1)}% lie above: ${n} × ${resText((100 - pct) / 100, 3)} = ${above}. The higher the percentile, the fewer simulations it rests on.`,
  };
}

/** Q8: the steps of one simulation, in order. */
export function ep11Q08(rng) {
  const items = [
    { id: "a", text: "Fit the ODP model and find the Pearson residuals" },
    { id: "b", text: "Resample the residuals with replacement" },
    { id: "c", text: "Rebuild a pseudo-triangle from the fitted values and the drawn residuals" },
    { id: "d", text: "Refit the chain ladder to the pseudo-triangle" },
    { id: "e", text: "Add process variance to each future cell and total them" },
  ];
  return {
    id: "ep11-q08", concept: "The steps of a bootstrap simulation", fromEpisode: 11, format: "order",
    prompt: "Put the steps of the bootstrap in order. Steps 2 to 5 repeat for every simulation.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Fit and find residuals once; then for each simulation: resample, rebuild, refit, add process variance and total. Thousands of totals make the distribution.",
  };
}

/** Q9: which statements about a distribution of reserves are true. */
export function ep11Q09(rng) {
  const right = [
    { id: "t1", text: "The 99.5th percentile is the value that 199 of every 200 simulated futures do not exceed", why: "True: 99.5% fall at or below it." },
    { id: "t2", text: "A reserve set at the mean falls short in roughly half the futures", why: "True: about half the simulated reserves lie above the mean." },
    { id: "t3", text: "More simulations make a tail percentile steadier", why: "True: a tail percentile rests on the few simulations beyond it, so it needs many." },
    { id: "t4", text: "The 50th percentile and the mean are close when the histogram is nearly symmetric", why: "True: for a symmetric hill the middle value and the average coincide." },
  ];
  const wrong = [
    { id: "f1", text: "The 99.5th percentile is the mean plus 0.5%", why: "False: it is read off the sorted simulations, not computed as an uplift to the mean." },
    { id: "f2", text: "Ten simulations are enough if the seed is fixed", why: "False: a fixed seed repeats the result but does not make ten simulations representative." },
    { id: "f3", text: "The standard deviation tells you the reserve that is enough in 99.5% of futures", why: "False: a standard deviation is a typical distance from the mean, not a level of confidence." },
    { id: "f4", text: "The bootstrap gives a new central figure that replaces the chain ladder", why: "False: its mean sits on the chain-ladder reserve; what it adds is the spread and the percentiles." },
  ];
  const chosen = [...rng.shuffle(right).slice(0, 2), ...rng.shuffle(wrong).slice(0, 2)];
  return {
    id: "ep11-q09", concept: "Interpreting the distribution of reserves", fromEpisode: 11, format: "multiSelect",
    prompt: "Which of these statements are true? Select all that apply.",
    options: rng.shuffle(chosen), answer: chosen.filter((o) => o.id.startsWith("t")).map((o) => o.id),
    explain: "The distribution shows how likely each reserve is. A percentile is a level of confidence read off the simulations; the mean is a middle, not a safe figure.",
  };
}

/** Q10: spot the error in a worked bootstrap. */
export function ep11Q10(rng) {
  const m = rng.int(4, 6);
  const cells = (m * (m + 1)) / 2;
  const p = 2 * m - 1;
  const dof = cells - p;
  const sum = rng.int(300, 1200) / 100;
  const e = rng.int(30, 150);
  const r = rng.int(30, 150) / 100;
  const s = resFactor(Math.sqrt(e));
  const kind = rng.pick(["dof", "root"]);
  const phiOk = resFactor(sum / dof);
  const phiBad = resFactor(sum / cells);
  const cellOk = resMoney(e + r * s);
  const cellBad = resMoney(e + r * e);
  const lines = [
    { id: "a", text: `${cells} cells and ${p} parameters leave ${dof} degrees of freedom.` },
    { id: "b", text: kind === "dof" ? `φ = ${resText(sum, 2)} ÷ ${cells} = ${resText(phiBad, 4)}.` : `φ = ${resText(sum, 2)} ÷ ${dof} = ${resText(phiOk, 4)}.` },
    { id: "c", text: "Each cell draws a residual from the pool, with replacement." },
    { id: "d", text: kind === "dof" ? `Pseudo cell = ${e} + ${resText(r, 2)} × ${resText(s, 4)} = ${resText(cellOk, 2)}.` : `Pseudo cell = ${e} + ${resText(r, 2)} × ${e} = ${resText(cellBad, 2)}.` },
  ];
  return {
    id: "ep11-q10", concept: "Spotting an error in a bootstrap", fromEpisode: 11, format: "spotError",
    prompt: "One line of this working is wrong. Which?", lines, answer: kind === "dof" ? "b" : "d",
    explain: kind === "dof"
      ? `φ divides by the degrees of freedom, ${dof}, not the number of cells: ${resText(sum, 2)} ÷ ${dof} = ${resText(phiOk, 4)}.`
      : `A residual was divided by √expected, so rebuilding multiplies by √expected = ${resText(s, 4)}, not by ${e}: ${e} + ${resText(r, 2)} × ${resText(s, 4)} = ${resText(cellOk, 2)}.`,
  };
}
