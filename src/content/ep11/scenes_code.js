/**
 * scenes_code.js — episode 11, scene 8: the bootstrap in Python. numpy's seeded generator and
 * vectorised simulation (dice, then the bootstrap), then the chainladder package's
 * BootstrapODPSample as a cross-check on the real triangle.
 */

import { ep11Real, ep11Sum, ep11Code, ep11K, ep11Pct } from "./ep11_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep11s8Chk = ep11Real.chainladder_check;
const ep11s8Cards = [
  [
    "import numpy as np",
    "rng = np.random.default_rng(2026)              # a seeded generator",
    "throws = rng.integers(1, 7, size=(1000, 2)).sum(axis=1)",
    "counts = np.bincount(throws, minlength=13)[2:]  # totals 2 to 12",
    "np.percentile(throws, 75)                       # the 75th percentile",
    "plt.bar(range(2, 13), counts)                   # the histogram",
  ],
  [
    "pool = resid[mask & ~corner] * np.sqrt(cells / (cells - p))",
    "r = rng.choice(pool, size=(10_000, n, n))   # every draw at once",
    "pseudo = np.where(mask, fitted + r * np.sqrt(fitted), 0.0)",
    "cum = pseudo.cumsum(axis=2)                 # running totals",
    "f = np.stack([cum[:, mask[:, j+1], j+1].sum(axis=1)",
    "              / cum[:, mask[:, j+1], j].sum(axis=1)",
    "              for j in range(n - 1)], axis=1)   # refit all 10,000",
  ],
  [
    "means = project(cum, f)               # future cells, 10,000 triangles",
    "future = rng.gamma(means / phi, phi)  # process variance: mean m, var phi*m",
    "totals = future.sum(axis=(1, 2))      # one reserve per simulation",
    "totals.mean(), totals.std(ddof=1)",
    "np.percentile(totals, [50, 75, 99.5])",
    "plt.hist(totals, bins=31)             # the distribution of reserves",
  ],
  [
    "import chainladder as cl",
    "tri = cl.Triangle(d, origin=\"AccidentYear\", development=\"DevelopmentYear\",",
    "                  columns=\"CumPaidLoss_B\", cumulative=True)",
    "sims = cl.BootstrapODPSample(n_sims=1000, random_state=42).fit_transform(tri)",
    "reserves = cl.Chainladder().fit(sims).ibnr_.sum(\"origin\")",
    "cl.MackChainladder().fit(tri).total_mack_std_err_",
  ],
];
const ep11s8State = { cards: [], table: null };

/** The comparison table: this course's run beside the package's. */
function ep11s8Table(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const rows = [
    ["", `our run (${ep11K(ep11Sum.n)})`, `package (${ep11K(ep11s8Chk.n_sims)})`],
    ["mean", ep11K(ep11Sum.mean), ep11K(ep11s8Chk.mean)],
    ["standard deviation", ep11K(ep11Sum.sd), ep11K(ep11s8Chk.sd)],
    ["50th percentile", ep11K(ep11Pct(50)), ep11K(ep11s8Chk.p50)],
    ["75th percentile", ep11K(ep11Pct(75)), ep11K(ep11s8Chk.p75)],
    ["99.5th percentile", ep11K(ep11Pct(99.5)), ep11K(ep11s8Chk.p995)],
    ["Mack standard error", ep11K(ep11Real.mack_se), ep11K(ep11s8Chk.mack_loglinear)],
  ];
  rows.forEach((r, i) => {
    const y = 420 + i * 36;
    sceneText(ctx, g, r[0], 330, y, { size: 24 });
    sceneText(ctx, g, r[1], 900, y, { anchor: "end", size: 24, tone: i ? "accent" : undefined });
    sceneText(ctx, g, r[2], 1250, y, { anchor: "end", size: 24, tone: i ? "ultimate" : undefined });
  });
  return g;
}

/** Fade one card out and the next in. */
async function ep11s8Swap(ctx, from, to) {
  if (from !== null) await sceneFadeOut(ctx, ep11s8State.cards[from], 300);
  await sceneFadeIn(ctx, ep11s8State.cards[to], 800);
}

/** Episode 11, scene 8: hand, code, package. */
export const ep11Scene8 = {
  id: "ep11-s8",
  title: "The bootstrap in Python",
  kind: "film",
  setup(ctx) {
    ep11s8State.cards = ep11s8Cards.map((lines) => ep11Code(ctx, lines, { y: 100, size: 23 }));
    ep11s8State.table = ep11s8Table(ctx);
  },
  beats: [
    {
      caption: "In Python, simulation starts with numpy.random.default_rng and a seed. Two dice, a thousand throws, no loop: one line. bincount counts, percentile reads the 75th.",
      more: {
        title: "A seeded generator, vectorised",
        text: [
          "default_rng(2026) builds a generator. The seed makes the stream repeatable: run it twice, get the same throws. numpy's stream differs from the one behind the screen's dice, so the counts differ; the shape and the percentile read from them agree.",
          "rng.integers(1, 7, size=(1000, 2)) throws 1,000 pairs of dice at once. The high end, 7, is not included. sum(axis=1) adds each pair. This is vectorised simulation: one array operation instead of a Python loop of 1,000 steps, far quicker once there are thousands of triangles.",
          "np.bincount counts how many throws gave each total; slicing from 2 drops the totals 0 and 1, which cannot occur. np.percentile(throws, 75) reads the value 75% of throws fall at or below.",
        ],
      },
      run: (ctx) => ep11s8Swap(ctx, null, 0),
    },
    {
      caption: "The bootstrap is vectorised too: rng.choice draws every residual for all 10,000 pseudo-triangles at once, cumsum makes running totals and column sums refit them all together.",
      more: {
        title: "Resample, rebuild, refit in array form",
        text: [
          "resid and fitted are 10 × 10 arrays from the ODP fit; mask marks the observed cells and corner the two zero-residual corners. The pool is the usable residuals times the stretch √(cells ÷ (cells − p)).",
          "rng.choice(pool, size=(10_000, n, n)) draws a residual for every cell of every simulation, with replacement. Rebuilding is the formula from the page on pseudo-triangles, fitted + r × √fitted, applied to all arrays at once; np.where zeroes the unobserved cells.",
          "cumsum(axis=2) turns each row of incrementals into running totals. The factor for each step is the volume-weighted one from The Ladder: the later column over the earlier, over rows that have both ages, now done for all simulations in one go.",
        ],
      },
      run: (ctx) => ep11s8Swap(ctx, 0, 1),
    },
    {
      caption: "Project each pseudo-triangle's future with its own factors, add process variance with rng.gamma, total each triangle, and read the mean, standard deviation and percentiles of the 10,000 reserves.",
      more: {
        title: "Process variance and the readout",
        text: [
          "project(cum, f) fills each simulation's lower triangle with the chain ladder, as on the Tiny Triangle, and returns the future incrementals: the mean of each future cell.",
          "rng.gamma(shape, scale) with shape = mean ÷ φ and scale = φ has mean = shape × scale = the cell's mean and variance = shape × scale² = φ × mean: exactly the ODP rule. Every future cell in every simulation is drawn in one call.",
          "sum(axis=(1, 2)) totals each triangle's future cells: one reserve per simulation, 10,000 numbers. mean and std(ddof=1) give the centre and spread (ddof=1 divides by n − 1); percentile reads the 50th, 75th and 99.5th; hist draws the histogram.",
        ],
      },
      run: (ctx) => ep11s8Swap(ctx, 1, 2),
    },
    {
      caption: `Finally the chainladder package checks you: BootstrapODPSample resamples, Chainladder refits. Its ${ep11K(ep11s8Chk.n_sims)} simulations give a mean near ${ep11K(ep11s8Chk.mean)} and Mack ${ep11K(ep11s8Chk.mack_loglinear)}.`,
      more: {
        title: "Package against hand",
        text: [
          `cl.BootstrapODPSample(n_sims=${ep11K(ep11s8Chk.n_sims)}, random_state=${ep11s8Chk.random_state}) does the resampling and process variance on the Triangle; Chainladder().fit(sims).ibnr_ gives each simulation's reserve, and sum("origin") adds the accident years. random_state is its seed.`,
          `The package gives mean ${ep11K(ep11s8Chk.mean)}, standard deviation ${ep11K(ep11s8Chk.sd)} and 50th, 75th, 99.5th percentiles ${ep11K(ep11s8Chk.p50)}, ${ep11K(ep11s8Chk.p75)}, ${ep11K(ep11s8Chk.p995)} (version ${ep11s8Chk.version}). Our run gives ${ep11K(ep11Sum.mean)}, ${ep11K(ep11Sum.sd)}, ${ep11K(ep11Pct(50))}, ${ep11K(ep11Pct(75))}, ${ep11K(ep11Pct(99.5))}.`,
          `Different random streams and different simulation counts give figures that differ a little, by less than 1% in the mean and about ${ep11K(Math.abs(ep11s8Chk.p995 - ep11Pct(99.5)))} at the 99.5th percentile: simulation noise, as the traps page warned. The Mack standard error agrees to within ${ep11K(Math.abs(ep11s8Chk.mack_loglinear - ep11Real.mack_se))}; the package extrapolates the last variance estimate by default.`,
        ],
      },
      run: async (ctx) => {
        await ep11s8Swap(ctx, 2, 3);
        await sceneFadeIn(ctx, ep11s8State.table, 800);
      },
    },
  ],
};
