/**
 * questions_new.js — episode 4's ten new quiz generators, `(rng) => Question`. Each sitting
 * draws a fresh triangle (shared/reserving_math.js) and computes the answer with the course's
 * rounding rule, so a learner checking by hand gets exactly the marked answer.
 */

import {
  resRandomTriangle, resChainLadder, resFactors, resCdfs, resLinkRatios, resSimpleAverage, resText, resFactor,
} from "../shared/reserving_math.js";

const ep04qYears = [2021, 2022, 2023, 2024];
const ep04qAges = [12, 24, 36, 48];

/** A triangle as a quiz picture table. */
function ep04qTable(tri, title = "Paid claims, AED thousands") {
  return {
    kind: "table", title,
    header: ["AY", ...ep04qAges.map(String)],
    rows: tri.map((row, i) => [String(ep04qYears[i]), ...ep04qAges.map((_, j) => (row[j] === undefined ? "" : String(row[j])))]),
  };
}

/** A random factor between lo and hi (4 dp). */
function ep04qFactor(rng, lo, hi) { return resFactor(rng.int(lo, hi) / 10000); }

/** Q1: a volume-weighted factor. */
export function ep04Q01(rng) {
  const tri = resRandomTriangle(rng);
  const j = rng.int(0, 1);
  const f = resFactors(tri)[j];
  const rows = tri.filter((r) => r.length > j + 1);
  return {
    id: "ep04-q01", concept: "Volume-weighted age-to-age factor", fromEpisode: 4, format: "numeric",
    prompt: `Using column sums, what is the age-to-age factor from ${ep04qAges[j]} to ${ep04qAges[j + 1]} months? Give 4 decimals.`,
    answer: f.f, tolerance: 0.00005, unit: "", picture: ep04qTable(tri),
    explain: `Add the later column over the rows that have both ages: ${rows.map((r) => r[j + 1]).join(" + ")} = ${f.num}. Add the earlier column over the same rows: ${rows.map((r) => r[j]).join(" + ")} = ${f.den}. Factor = ${f.num} ÷ ${f.den} = ${resText(f.f, 4)}.`,
  };
}

/** Q2: a CDF from three factors. */
export function ep04Q02(rng) {
  const f = [ep04qFactor(rng, 13000, 17000), ep04qFactor(rng, 10400, 11600), ep04qFactor(rng, 10100, 10600)];
  const cdf = resCdfs(f);
  return {
    id: "ep04-q02", concept: "Cumulative development factor", fromEpisode: 4, format: "numeric",
    prompt: `The factors are ${f.map((x) => resText(x, 4)).join(", ")} for 12→24, 24→36 and 36→48 months, with no tail. What is the CDF at 12 months? Give 4 decimals.`,
    answer: cdf[0], tolerance: 0.00005, unit: "",
    explain: `Build from the oldest age down, rounding each product to 4 decimals: CDF(36) = ${resText(cdf[2], 4)}; CDF(24) = ${resText(f[1], 4)} × ${resText(cdf[2], 4)} = ${resText(cdf[1], 4)}; CDF(12) = ${resText(f[0], 4)} × ${resText(cdf[1], 4)} = ${resText(cdf[0], 4)}.`,
  };
}

/** Q3: ultimate = latest × CDF at the right age. */
export function ep04Q03(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  const i = rng.int(1, 3);
  const r = cl.rows[i];
  return {
    id: "ep04-q03", concept: "Ultimate from latest × CDF", fromEpisode: 4, format: "numeric",
    prompt: `The CDFs at 12, 24, 36 and 48 months are ${cl.cdf.map((c) => resText(c, 4)).join(", ")}. AY${ep04qYears[i]}'s latest paid is ${r.latest} at ${ep04qAges[r.age]} months. What is its ultimate? Give 2 decimals.`,
    answer: r.ultimate, tolerance: 0.005, unit: "",
    explain: `Use the CDF at the year's own latest age, ${ep04qAges[r.age]} months: ${r.latest} × ${resText(r.cdf, 4)} = ${resText(r.ultimate, 2)}.`,
  };
}

/** Q4: total reserve. */
export function ep04Q04(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  return {
    id: "ep04-q04", concept: "Total chain-ladder reserve", fromEpisode: 4, format: "numeric",
    prompt: `Chain-ladder ultimates are ${cl.rows.map((r) => resText(r.ultimate, 2)).join(", ")} and the latest paid values ${cl.rows.map((r) => r.latest).join(", ")} for AY2021–AY2024. What is the total reserve? Give 2 decimals.`,
    answer: cl.totalReserve, tolerance: 0.005, unit: "",
    explain: `Reserve = ultimate − latest for each year: ${cl.rows.map((r) => resText(r.reserve, 2)).join(" + ")} = ${resText(cl.totalReserve, 2)}.`,
  };
}

/** Q5: which number is the volume-weighted factor. */
export function ep04Q05(rng) {
  const tri = resRandomTriangle(rng, { steps: [[125, 175], [104, 116], [101, 106], [100, 103]], lo: 60, hi: 240 });
  const ratios = resLinkRatios(tri, 0);
  const vw = resFactors(tri)[0].f;
  const simple = resSimpleAverage(ratios);
  const options = [
    { id: "vw", text: resText(vw, 4), why: "Right: the sum of the 24-month column over the sum of the 12-month column, for the years that have both." },
    { id: "simple", text: resText(simple, 4), why: "Wrong: that is the simple average of the three link ratios, which ignores how big each year is." },
    { id: "first", text: resText(ratios[0], 4), why: "Wrong: that is AY2021's ratio alone." },
    { id: "last", text: resText(ratios[2], 4), why: "Wrong: that is AY2023's ratio alone." },
  ];
  const unique = options.filter((o, i) => options.findIndex((p) => p.text === o.text) === i);
  return {
    id: "ep04-q05", concept: "Volume-weighted versus simple average", fromEpisode: 4, format: "choice",
    prompt: "Which value is the volume-weighted (column-sum) factor from 12 to 24 months?",
    answer: "vw", options: rng.shuffle(unique), picture: ep04qTable(tri),
    explain: `Volume-weighted: ${resFactors(tri)[0].num} ÷ ${resFactors(tri)[0].den} = ${resText(vw, 4)}. Simple average of the link ratios ${ratios.map((r) => resText(r, 4)).join(", ")} = ${resText(simple, 4)}.`,
  };
}

