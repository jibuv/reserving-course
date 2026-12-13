/**
 * scenes_spread.js — episode 10, scene 3: from spread to standard error. Dividing by n − 1,
 * the standard error of an estimate, the coefficient of variation, and the trap of reading
 * a standard deviation as a maximum.
 */

import { ep10A, ep10Pct, ep10F, ep10Equation, ep10List } from "./ep10_world.js";
import { ep10Qa, ep10QuotesDraw, ep10Whole } from "./ep10_quotes.js";
import { sceneFadeIn } from "../shared/scene_draw.js";

const ep10s3State = { q: null, eqs: [], band: null };
const ep10Beyond = ep10Qa.values.filter((v, i) => Math.abs(ep10Qa.dist[i]) > ep10Qa.sd_n1);

/** Remove the earlier pages' equations. */
function ep10s3Clear() {
  ep10s3State.eqs.forEach((e) => e.group.remove());
  ep10s3State.eqs = [];
}

/** Episode 10, scene 3: from spread to standard error. */
export const ep10Scene3 = {
  id: "ep10-s3",
  title: "From spread to standard error",
  kind: "film",
  setup(ctx) {
    ep10s3State.q = ep10QuotesDraw(ctx, { shown: true });
    ep10s3State.band = ep10s3State.q.band(ep10Qa.sd_n1);
    ep10s3State.eqs = [];
  },
  beats: [
    {
      caption: `The quotes sit slightly too close to their own mean. Divide by n − 1 = ${ep10Qa.n - 1} to correct that: ${ep10Whole(ep10Qa.square_sum)} ÷ ${ep10Qa.n - 1} = ${ep10A(ep10Qa.var_n1)}, √${ep10A(ep10Qa.var_n1)} = ${ep10A(ep10Qa.sd_n1)}.`,
      more: {
        title: "Why divide by n − 1?",
        text: [
          "The mean was worked out from the same five quotes, so it sits exactly at their balance point. The true average cost of this repair, over every garage in the country, would sit somewhere else, and the quotes would be a little further from it than from their own mean.",
          `So distances measured from the sample's own mean are slightly too small on average. Dividing by one fewer, n − 1 = ${ep10Qa.n - 1} instead of ${ep10Qa.n}, makes up for it exactly: ${ep10Whole(ep10Qa.square_sum)} ÷ ${ep10Qa.n - 1} = ${ep10A(ep10Qa.var_n1)} instead of ${ep10A(ep10Qa.var_n)}, and a standard deviation of ${ep10A(ep10Qa.sd_n1)} instead of ${ep10A(ep10Qa.sd_n)}.`,
          "With many numbers the two hardly differ; with few they do. The Mack model has very few numbers per step, and it divides by n − 1 for exactly this reason.",
        ],
      },
      run: async (ctx) => {
        ep10s3State.eqs.push(await ep10Equation(ctx, ["variance", "=", `${ep10Whole(ep10Qa.square_sum)}`, "÷", `${ep10Qa.n - 1}`, "=", [ep10A(ep10Qa.var_n1), "accent"]], { x: 330, y: 620 }));
        ep10s3State.eqs.push(await ep10Equation(ctx, [`√${ep10A(ep10Qa.var_n1)}`, "=", [ep10A(ep10Qa.sd_n1), "accent"]], { x: 1000, y: 620 }));
      },
    },
    {
      caption: `A standard error is the standard deviation of an estimate: how far the estimate typically lands from the truth. For the mean of five quotes it is ${ep10A(ep10Qa.sd_n1)} ÷ √${ep10Qa.n} = ${ep10A(ep10Qa.se_mean)}.`,
      more: {
        title: "Standard error: the spread of an estimate",
        text: [
          `The standard deviation, ${ep10A(ep10Qa.sd_n1)}, describes the quotes: how far one garage's quote typically sits from the average. The standard error describes an estimate made from them: how far our mean of ${ep10A(ep10Qa.mean)} typically sits from the true average cost.`,
          `For a mean of n independent numbers it is the standard deviation divided by √n: ${ep10A(ep10Qa.sd_n1)} ÷ ${ep10F(ep10Qa.root_n)} = ${ep10A(ep10Qa.se_mean)}. Four times as many quotes would halve it. More data, a smaller standard error.`,
          "A reserve is an estimate too. Its standard error says how far the reserve typically lands from what will finally be paid. That is what the Mack model computes for the chain ladder.",
        ],
      },
      run: async (ctx) => {
        ep10s3Clear();
        ep10s3State.eqs.push(await ep10Equation(ctx, ["standard error", "=", ep10A(ep10Qa.sd_n1), "÷", ep10F(ep10Qa.root_n), "=", [ep10A(ep10Qa.se_mean), "accent"]], { x: 330, y: 620 }));
      },
    },
    {
      caption: `The coefficient of variation divides the spread by the estimate: ${ep10A(ep10Qa.sd_n1)} ÷ ${ep10A(ep10Qa.mean)} = ${ep10Pct(ep10Qa.cv)}. It measures uncertainty relative to size, so big and small things compare fairly.`,
      more: {
        title: "Absolute and relative spread",
        text: [
          `A spread of ${ep10A(ep10Qa.sd_n1)} thousand dirhams is large on a repair of ${ep10A(ep10Qa.mean)}, and small on a claim a hundred times bigger. The standard deviation and the standard error are absolute: in dirhams. The coefficient of variation, CV for short, is relative: a percentage of the estimate.`,
          `CV = spread ÷ estimate = ${ep10A(ep10Qa.sd_n1)} ÷ ${ep10A(ep10Qa.mean)} = ${ep10Pct(ep10Qa.cv)}. For a reserve, CV = standard error ÷ reserve.`,
          "Keep both in mind. They can point in opposite directions, and the Tiny Triangle will show you a case where they do.",
        ],
      },
      run: async (ctx) => {
        ep10s3Clear();
        ep10s3State.eqs.push(await ep10Equation(ctx, ["coefficient of variation", "=", ep10A(ep10Qa.sd_n1), "÷", ep10A(ep10Qa.mean), "=", [ep10Pct(ep10Qa.cv), "accent"]], { x: 330, y: 620 }));
      },
    },
    {
      caption: `A trap: a standard deviation is not a maximum. Quotes ${ep10List(ep10Beyond.map(String))} lie further than ${ep10A(ep10Qa.sd_n1)} from the mean. It is a typical distance; bigger ones happen.`,
      more: {
        title: "A typical distance, not a limit",
        text: [
          `The band shows ${ep10A(ep10Qa.mean)} ± ${ep10A(ep10Qa.sd_n1)}. ${ep10Beyond.length} of the ${ep10Qa.n} quotes fall outside it, and nothing is wrong: the standard deviation is a kind of average distance, so some distances are bigger than it and some smaller.`,
          "The same holds for a reserve. A reserve's standard error does not mean the payments cannot miss the reserve by more than that amount. Misses of one standard error are ordinary; misses of two happen less often but do happen. Reading a standard error as a ceiling is one of the classic mistakes in reporting uncertainty.",
        ],
      },
      run: async (ctx) => {
        ep10s3Clear();
        await sceneFadeIn(ctx, ep10s3State.band, 800);
      },
    },
  ],
};
