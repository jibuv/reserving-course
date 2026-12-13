/**
 * reserving_math.test.js — the JavaScript reserving arithmetic used by quiz generators gives
 * exactly the figures the Python course bible computes for the Tiny Triangle, rounds half-up
 * like a learner, and makes valid random triangles.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { bibleFigures } from "../../../../src/content/bible/figures.js";
import {
  resRound, resChainLadder, resLadder, resLinkRatios, resSimpleAverage, resBf, resRandomTriangle,
} from "../../../../src/content/shared/reserving_math.js";
import { rngCreate } from "../../../../src/domain/rng.js";

const T = bibleFigures.tiny;
const years = T.years.map(String);
const tri = (data) => years.map((y) => data[y]);

test("rounds half-up through the decimal value", () => {
  assert.equal(resRound(1.09725, 4), 1.0973);
  assert.equal(resRound(0.0476 * 224, 2), 10.66);
  assert.equal(resRound(2.675, 2), 2.68);
  assert.equal(resRound(-1.005, 2), -1.01);
});

test("the chain ladder matches the bible for paid, incurred and counts", () => {
  for (const [data, key] of [[T.data.paid, "paid_cl"], [T.data.incurred, "incurred_cl"], [T.data.counts, "counts_cl"]]) {
    const cl = resChainLadder(tri(data));
    assert.deepEqual(cl.factors.map((f) => f.f), T[key].factors.map((f) => f.f), key);
    assert.deepEqual(cl.cdf, ["12", "24", "36", "48"].map((a) => T[key].cdf[a]), key);
    assert.deepEqual(cl.rows.map((r) => r.ultimate), T[key].rows.map((r) => r.ultimate), key);
    assert.equal(cl.totalReserve, T[key].total_reserve, key);
  }
});

test("the ladder, link ratios and simple averages match the bible", () => {
  const paid = tri(T.data.paid);
  const cl = resChainLadder(paid);
  assert.deepEqual(resLadder(paid, cl.factors.map((f) => f.f)), years.map((y) => T.projected_paid[y]));
  assert.deepEqual(resLinkRatios(paid, 0), T.simple_average["12_24"].ratios);
  assert.equal(resSimpleAverage(resLinkRatios(paid, 1)), T.simple_average["24_36"].average);
});

test("Bornhuetter-Ferguson matches the bible", () => {
  const bf = resBf(T.paid_cl.rows.map((r) => r.cdf), years.map((y) => T.data.premium[y]), 0.8);
  assert.deepEqual(bf.map((r) => r.reserve), T.bf.rows.map((r) => r.reserve));
});

test("random triangles are triangular, positive and repeat for one seed", () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const a = resRandomTriangle(rngCreate(seed));
    assert.deepEqual(a, resRandomTriangle(rngCreate(seed)));
    a.forEach((row, i) => {
      assert.equal(row.length, 4 - i);
      row.forEach((v, j) => assert.ok(v > 0 && (j === 0 || v >= row[j - 1])));
    });
  }
});
