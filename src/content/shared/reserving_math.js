/**
 * reserving_math.js — the course's reserving arithmetic for quiz generators and scenes:
 * half-up rounding at every shown step (the course bible's rounding rule, the same as
 * tools/bible/rounding.py), development factors, CDFs, the chain ladder and Bornhuetter-
 * Ferguson on small triangles. Pure functions; a triangle is an array of rows, each row the
 * cumulative values seen so far (row i has n - i values).
 */

/**
 * Round half-up to `places` decimals, as a learner does on paper (1.09725 → 1.0973).
 * Works through the decimal string so binary floating point cannot tip a half the wrong way.
 *
 * @param {number} value Any finite number.
 * @param {number} places Decimals to keep.
 * @returns {number} The rounded value.
 */
export function resRound(value, places) {
  const sign = value < 0 ? -1 : 1;
  const shifted = Number(`${Math.abs(value)}e${places}`);
  const fixed = Math.round(Number(shifted.toPrecision(15)));
  return sign * Number(`${fixed}e-${places}`);
}

/** A factor or ratio to 4 dp. @param {number} v @returns {number} */
export function resFactor(v) { return resRound(v, 4); }

/** An amount to 2 dp. @param {number} v @returns {number} */
export function resMoney(v) { return resRound(v, 2); }

/** Text with fixed decimals: 1.5 → "1.5000". @param {number} v @param {number} places @returns {string} */
export function resText(v, places) {
  return resRound(v, places).toFixed(places).replace("-", "−");
}

/**
 * Volume-weighted age-to-age factors: for each step, the sum of the later column over the sum
 * of the earlier column, using only rows that have both.
 *
 * @param {number[][]} tri Cumulative triangle.
 * @returns {{num: number, den: number, f: number}[]} One per step.
 */
export function resFactors(tri) {
  const steps = tri[0].length - 1;
  const out = [];
  for (let j = 0; j < steps; j += 1) {
    const rows = tri.filter((row) => row.length > j + 1);
    const num = resMoney(rows.reduce((s, row) => s + row[j + 1], 0));
    const den = resMoney(rows.reduce((s, row) => s + row[j], 0));
    out.push({ num, den, f: resFactor(num / den) });
  }
  return out;
}

/**
 * Link ratios (later ÷ earlier) for one step, 4 dp, for rows that have both ages.
 *
 * @param {number[][]} tri Cumulative triangle.
 * @param {number} j The step (0 = first age to second).
 * @returns {number[]} One ratio per row.
 */
export function resLinkRatios(tri, j) {
  return tri.filter((row) => row.length > j + 1).map((row) => resFactor(row[j + 1] / row[j]));
}

/** Simple average of shown ratios, 4 dp. @param {number[]} ratios @returns {number} */
export function resSimpleAverage(ratios) {
  return resFactor(ratios.reduce((s, r) => s + r, 0) / ratios.length);
}

/**
 * Cumulative development factors at each age, from the oldest age down, each product rounded.
 *
 * @param {number[]} f Selected factors, one per step.
 * @returns {number[]} CDF per age (last = 1).
 */
export function resCdfs(f) {
  const out = new Array(f.length + 1).fill(1);
  for (let j = f.length - 1; j >= 0; j -= 1) out[j] = resFactor(f[j] * out[j + 1]);
  return out;
}

/**
 * The chain ladder: factors, CDFs, and per row latest × CDF = ultimate, reserve = ultimate − latest.
 *
 * @param {number[][]} tri Cumulative triangle.
 * @returns {{factors: Object[], cdf: number[], rows: Object[], totalReserve: number}} Result.
 */
export function resChainLadder(tri) {
  const factors = resFactors(tri);
  const cdf = resCdfs(factors.map((x) => x.f));
  const rows = tri.map((row) => {
    const age = row.length - 1;
    const latest = row[age];
    const ultimate = resMoney(latest * cdf[age]);
    return { age, latest, cdf: cdf[age], ultimate, reserve: resMoney(ultimate - latest), developed: resFactor(1 / cdf[age]) };
  });
  return { factors, cdf, rows, totalReserve: resMoney(rows.reduce((s, r) => s + r.reserve, 0)) };
}

/**
 * Project the lower triangle one step at a time (each cell = previous shown cell × factor, 2 dp).
 *
 * @param {number[][]} tri Cumulative triangle.
 * @param {number[]} f Factors.
 * @returns {number[][]} Full square.
 */
export function resLadder(tri, f) {
  return tri.map((row) => {
    const out = row.slice();
    for (let j = row.length - 1; j < f.length; j += 1) out.push(resMoney(out[j] * f[j]));
    return out;
  });
}

/**
 * Bornhuetter-Ferguson per row: Z = 1/CDF (4 dp), unpaid = 1 − Z, reserve = unpaid × ELR × premium.
 *
 * @param {number[]} cdfByRow CDF applying to each row's latest age.
 * @param {number[]} premium Premium per row.
 * @param {number} elr Prior loss ratio, e.g. 0.8.
 * @returns {{z: number, unpaid: number, expected: number, reserve: number}[]} Rows.
 */
export function resBf(cdfByRow, premium, elr) {
  return cdfByRow.map((cdf, i) => {
    const z = resFactor(1 / cdf);
    const unpaid = resFactor(1 - z);
    const expected = resMoney(elr * premium[i]);
    return { z, unpaid, expected, reserve: resMoney(unpaid * expected) };
  });
}

/**
 * A random cumulative triangle for quiz questions: n rows, first column between lo and hi,
 * development by rough factors with noise, whole numbers.
 *
 * @param {{int: function(number, number): number}} rng Seeded source.
 * @param {{n?: number, lo?: number, hi?: number, steps?: number[][]}} [opts] Shape.
 * @returns {number[][]} Triangle.
 */
export function resRandomTriangle(rng, opts = {}) {
  const n = opts.n || 4;
  const steps = opts.steps || [[130, 170], [104, 116], [101, 106], [100, 103]];
  const tri = [];
  for (let i = 0; i < n; i += 1) {
    const row = [rng.int(opts.lo || 80, opts.hi || 200)];
    for (let j = 1; j < n - i; j += 1) row.push(Math.round(row[j - 1] * rng.int(steps[j - 1][0], steps[j - 1][1]) / 100));
    tri.push(row);
  }
  return tri;
}
