/**
 * questions_new.js — episode 5's quiz generators 1–5, `(rng) => Question`: averages without
 * the highest and lowest, the latest years, which average fits a situation, good reasons to
 * exclude a link ratio, and a logarithm of the excess development. Fresh figures every
 * sitting; answers use the course's rounding rule (shared/reserving_math.js).
 */

import { resFactor, resText } from "../shared/reserving_math.js";

const ep05qYears = [2018, 2019, 2020, 2021, 2022, 2023];

/** Six link ratios around a base, 4 dp, all different. */
export function ep05qRatios(rng) {
  const base = rng.int(14000, 17000);
  const out = [];
  while (out.length < 6) {
    const r = base + rng.int(-400, 400);
    if (!out.includes(r)) out.push(r);
  }
  return out.map((r) => r / 10000);
}

/** The ratios as a quiz picture table. */
function ep05qTable(ratios, title) {
  return { kind: "table", title, header: ["AY", "Link ratio"], rows: ratios.map((r, i) => [String(ep05qYears[i]), resText(r, 4)]) };
}

/** Mean of 4 dp ratios, 4 dp (integer arithmetic, so no binary rounding slips). */
function ep05qMean(ratios) { return resFactor(ratios.reduce((s, r) => s + Math.round(r * 10000), 0) / ratios.length / 10000); }

/** Q1: average without the highest and lowest. */
export function ep05Q01(rng) {
  let ratios = ep05qRatios(rng);
  const midOf = (list) => [...list].sort((x, y) => x - y).slice(1, -1);
  while (ratios.includes(ep05qMean(midOf(ratios)))) ratios = ep05qRatios(rng);
  const sorted = [...ratios].sort((x, y) => x - y);
  const mid = midOf(ratios);
  const answer = ep05qMean(mid);
  return {
    id: "ep05-q01", concept: "Average excluding the highest and lowest", fromEpisode: 5, format: "numeric",
    prompt: "Leave out the highest and the lowest link ratio, then take the simple average of the rest. Give 4 decimals.",
    answer, tolerance: 0.00005, unit: "", picture: ep05qTable(ratios, "Link ratios, 12 → 24 months"),
    explain: `Highest ${resText(sorted[5], 4)} and lowest ${resText(sorted[0], 4)} go. (${mid.map((r) => resText(r, 4)).join(" + ")}) ÷ 4 = ${resText(answer, 4)}.`,
  };
}

/** Q2: average of the latest three years. */
export function ep05Q02(rng) {
  let ratios = ep05qRatios(rng);
  while (ratios.includes(ep05qMean(ratios.slice(-3)))) ratios = ep05qRatios(rng);
  const last = ratios.slice(-3);
  const answer = ep05qMean(last);
  return {
    id: "ep05-q02", concept: "Average of the latest years", fromEpisode: 5, format: "numeric",
    prompt: "Claims are now paid faster than in the older years, so you average only the latest three accident years. What is that average? Give 4 decimals.",
    answer, tolerance: 0.00005, unit: "",
    picture: { kind: "vector", title: "Link ratios, 12 → 24 months, AY2018 to AY2023", values: ratios, labels: ep05qYears.map(String), places: 4 },
    explain: `The latest three are AY2021, AY2022 and AY2023: (${last.map((r) => resText(r, 4)).join(" + ")}) ÷ 3 = ${resText(answer, 4)}.`,
  };
}

const ep05qSituations = [
  { answer: "latest", text: "Two years ago the claims department moved to a new system that pays claims faster. Nothing else has changed." },
  { answer: "excl", text: "One accident year holds a single very large injury claim, settled in its second year; the claims file documents it." },
  { answer: "all", text: "Volumes are steady, nothing has changed in handling, and no year holds an unusual claim." },
];
const ep05qWhen = {
  all: "All years: every year is a fair sample of the future.",
  latest: "Latest years only: the pattern has changed, so older years no longer describe the future.",
  excl: "Leave out the one year with a stated cause: a one-off that should not shape other years' factors.",
  top: "Leave out the highest only: never right on its own, because it biases the factor down.",
};

/** Q3: which average fits a situation. */
export function ep05Q03(rng) {
  const s = rng.pick(ep05qSituations);
  const labels = { all: "Average all years", latest: "Average the latest years", excl: "Exclude that one year, with the reason recorded", top: "Exclude the highest ratio in every column" };
  return {
    id: "ep05-q03", concept: "When each average is justified", fromEpisode: 5, format: "choice",
    prompt: `${s.text} Which choice of average fits best?`, answer: s.answer,
    options: rng.shuffle(Object.keys(labels).map((id) => ({ id, text: labels[id], why: `${id === s.answer ? "Right" : "Not here"}. ${ep05qWhen[id]}` }))),
    explain: ep05qWhen[s.answer],
  };
}

const ep05qGood = [
  { id: "g1", text: "A single very large claim that will not repeat", why: "A good reason: a one-off should not shape every year's factor." },
  { id: "g2", text: "A data error found in that cell", why: "A good reason: the ratio does not describe real development." },
  { id: "g3", text: "A one-off event, such as a hailstorm", why: "A good reason, recorded: the event will not recur in the same way." },
];
const ep05qBad = [
  { id: "b1", text: "It raises the reserve", why: "Not a reason: removing points because they cost money biases the reserve low." },
  { id: "b2", text: "It is the highest ratio in its column", why: "Not a reason on its own: something has to be highest. Look for a cause first." },
  { id: "b3", text: "A colleague would prefer a lower factor", why: "Not a reason: a preference is not evidence." },
];

/** Q4: good reasons to exclude a link ratio. */
export function ep05Q04(rng) {
  const good = rng.shuffle([...ep05qGood]).slice(0, 2);
  const bad = rng.shuffle([...ep05qBad]).slice(0, 2);
  return {
    id: "ep05-q04", concept: "Documenting exclusions: good and bad reasons", fromEpisode: 5, format: "multiSelect",
    prompt: "Which are good reasons to leave a link ratio out of the average? Choose all that apply.",
    answer: good.map((o) => o.id), options: rng.shuffle([...good, ...bad]),
    explain: "Leave a point out only for a cause you can name and record: a one-off claim or event, or a data error. Never because the point is inconvenient.",
  };
}

/** Q5: the logarithm of the excess development. */
export function ep05Q05(rng) {
  const units = rng.int(200, 6000);
  const f = 1 + units / 10000;
  const excess = units / 10000;
  const answer = resFactor(Math.log(excess));
  return {
    id: "ep05-q05", concept: "Taking the logarithm of f − 1", fromEpisode: 5, format: "numeric",
    prompt: `A development factor is ${resText(f, 4)}. What is ln(f − 1), the natural logarithm of its excess? Give 4 decimals.`,
    answer, tolerance: 0.00005, unit: "",
    explain: `f − 1 = ${resText(f, 4)} − 1 = ${resText(excess, 4)}. ln(${resText(excess, 4)}) = ${resText(answer, 4)}: negative, because the excess is below 1.`,
  };
}
