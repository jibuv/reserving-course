/**
 * questions_new.js — episode 3's quiz generators 1–5, `(rng) => Question`: a link ratio,
 * a cell's calendar year, naming a pattern, a paid-to-incurred ratio, and the cells on one
 * diagonal. Fresh figures each sitting; answers use the course's rounding rule.
 */

import { resRandomTriangle, resFactor, resText } from "../shared/reserving_math.js";

const ep03qYears = [2021, 2022, 2023, 2024];
const ep03qAges = [12, 24, 36, 48];

/** A triangle as a quiz picture table. */
export function ep03qTable(tri, title = "Paid claims, cumulative, AED thousands") {
  return {
    kind: "table", title,
    header: ["AY", ...ep03qAges.map(String)],
    rows: tri.map((row, i) => [String(ep03qYears[i]), ...ep03qAges.map((_, j) => (row[j] === undefined ? "" : String(row[j])))]),
  };
}

/** Q1: a link ratio. */
export function ep03Q01(rng) {
  const tri = resRandomTriangle(rng);
  const i = rng.int(0, 2);
  const j = rng.int(0, 2 - i);
  const r = resFactor(tri[i][j + 1] / tri[i][j]);
  return {
    id: "ep03-q01", concept: "Computing a link ratio", fromEpisode: 3, format: "numeric",
    prompt: `What is AY${ep03qYears[i]}'s link ratio from ${ep03qAges[j]} to ${ep03qAges[j + 1]} months? Give 4 decimals.`,
    answer: r, tolerance: 0.00005, unit: "", picture: ep03qTable(tri),
    explain: `Link ratio = later ÷ earlier, in the same row: ${tri[i][j + 1]} ÷ ${tri[i][j]} = ${resText(r, 4)}.`,
  };
}

/** Q2: the calendar year of a cell. */
export function ep03Q02(rng) {
  const ay = rng.int(2018, 2023);
  const age = rng.pick([12, 24, 36, 48, 60].filter((a) => ay + a / 12 - 1 <= 2024));
  const cy = ay + age / 12 - 1;
  return {
    id: "ep03-q02", concept: "Which diagonal a cell is on", fromEpisode: 3, format: "numeric",
    prompt: `A cell holds accident year ${ay}'s cumulative paid at ${age} months. In which calendar year does that cell's diagonal fall?`,
    answer: cy, tolerance: 0, unit: "",
    explain: `Calendar year = accident year + age in years − 1 = ${ay} + ${age / 12} − 1 = ${cy}. The cell shows where AY${ay} stood at the end of ${cy}.`,
  };
}

const ep03qBase = [1.48, 1.085, 1.043, 1.022];
const ep03qSteps = ["12–24", "24–36", "36–48", "48–60"];

/** Q3: name the pattern in a ratio triangle. */
export function ep03Q03(rng) {
  const kind = rng.pick(["cy", "ay", "dev"]);
  const ratios = [0, 1, 2, 3, 4].map((i) => ep03qBase.slice(0, 4 - i).map((b) => b + rng.int(-5, 5) / 1000));
  const s = rng.int(2, 3);
  const row = rng.int(0, 1);
  const cell = [rng.int(0, 2), 0];
  cell[1] = rng.int(0, 3 - cell[0]);
  ratios.forEach((r, i) => r.forEach((_, j) => {
    const hit = (kind === "cy" && i + j === s) || (kind === "ay" && i === row) || (kind === "dev" && i === cell[0] && j === cell[1]);
    if (hit) r[j] += 0.06;
  }));
  const rows = ratios.map((r, i) => [String(2019 + i), ...ep03qSteps.map((_, j) => (j < r.length ? resText(resFactor(r[j]), 4) : ""))]);
  const where = { cy: `every ratio ending in calendar year ${2020 + s}`, ay: `every ratio of AY${2019 + row}`, dev: `one cell only, AY${2019 + cell[0]} at ${ep03qSteps[cell[1]]}` };
  return {
    id: "ep03-q03", concept: "Calendar-year versus origin-year effects", fromEpisode: 3, format: "choice",
    prompt: "This illustration triangle shows link ratios. One pattern stands out. What is it most likely to be?",
    answer: kind,
    picture: { kind: "table", title: "Illustration: link ratios", header: ["AY", ...ep03qSteps], rows },
    options: rng.shuffle([
      { id: "cy", text: "A calendar-year effect", why: "A calendar-year effect raises every ratio on one diagonal: the ratios that end in the same calendar year." },
      { id: "ay", text: "An origin-year effect", why: "An origin-year effect raises one accident year's row at every age." },
      { id: "dev", text: "Normal development with one unusual cell", why: "One high cell, with its row and diagonal calm, is most likely one unusual payment: note it, do not over-react." },
    ]),
    explain: `The high ratios are ${where[kind]}. A diagonal points to a calendar year, a row to an accident year, a single cell to one payment.`,
  };
}

/** Q4: a paid-to-incurred ratio. */
export function ep03Q04(rng) {
  const inc = rng.int(150, 260);
  const paid = inc - rng.int(4, 45);
  const r = resFactor(paid / inc);
  return {
    id: "ep03-q04", concept: "Paid-to-incurred ratio", fromEpisode: 3, format: "numeric",
    prompt: `An accident year's latest paid is ${paid} and its latest incurred ${inc} (AED thousands). What is its paid-to-incurred ratio? Give 4 decimals.`,
    answer: r, tolerance: 0.00005, unit: "",
    picture: { kind: "bars", title: "Latest values, AED thousands", rows: [{ label: "Incurred", value: inc, text: String(inc), tone: "incurred" }, { label: "Paid", value: paid, text: String(paid), tone: "paid" }] },
    explain: `Paid ÷ incurred = ${paid} ÷ ${inc} = ${resText(r, 4)}. The rest, ${inc - paid}, is case reserves still open.`,
  };
}

/** Q5: which cells lie on one calendar-year diagonal. */
export function ep03Q05(rng) {
  const cy = rng.pick([2022, 2023, 2024]);
  const cells = [];
  for (const ay of [2020, 2021, 2022, 2023, 2024]) for (const age of [12, 24, 36, 48]) if (ay + age / 12 - 1 <= 2024) cells.push({ ay, age });
  const on = cells.filter((c) => c.ay + c.age / 12 - 1 === cy);
  const off = rng.shuffle(cells.filter((c) => c.ay + c.age / 12 - 1 !== cy)).slice(0, 6 - Math.min(3, on.length));
  const picked = rng.shuffle([...rng.shuffle(on).slice(0, 3), ...off]);
  const options = picked.map((c) => {
    const y = c.ay + c.age / 12 - 1;
    return { id: `c${c.ay}_${c.age}`, text: `AY${c.ay} at ${c.age} months`, why: `${c.ay} + ${c.age / 12} − 1 = ${y}${y === cy ? ": on the diagonal." : ", not " + cy + "."}` };
  });
  const answer = picked.filter((c) => c.ay + c.age / 12 - 1 === cy).map((c) => `c${c.ay}_${c.age}`);
  return {
    id: "ep03-q05", concept: "Cells on one diagonal", fromEpisode: 3, format: "multiSelect",
    prompt: `Which of these cells lie on the calendar-year ${cy} diagonal? Choose all that do.`,
    options, answer,
    explain: `A cell's calendar year is accident year + age in years − 1. Those that give ${cy} lie on its diagonal.`,
  };
}
