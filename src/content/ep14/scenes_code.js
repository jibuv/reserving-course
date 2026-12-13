/**
 * scenes_code.js — episode 14, scene 5: the Repair Shop in Python. Data-validation checks
 * (totals reconcile, no future dates, counts never fall, no duplicate ids), a reserving
 * checklist as code, and a final reusable module with a one-change-at-a-time sensitivity.
 */

import { ep14X, ep14Sens, ep14Code, ep14M, ep14F, ep14Signed } from "./ep14_world.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";

const ep14s5D = ep14X.duplicate;
const ep14s5Check = [
  "import pandas as pd",
  "",
  "def check_data(tx, counts, tri, valuation=\"2024-12-31\"):",
  "    problems = []",
  "    if tx[\"id\"].duplicated().any():",
  "        problems.append(\"duplicate transaction ids\")",
  "    if (pd.to_datetime(tx[\"date\"]) > pd.Timestamp(valuation)).any():",
  "        problems.append(\"payments dated after the valuation date\")",
  "    if (counts.diff(axis=1) < 0).any().any():",
  "        problems.append(\"a claim count fell as a year aged\")",
  "    latest = tri.ffill(axis=1).iloc[:, -1].sum()",
  "    if tx[\"amount\"].sum() != latest:",
  "        problems.append(f\"ledger {tx['amount'].sum()} != triangle {latest}\")",
  "    return problems          # an empty list means the data passes",
  "",
  `# ticket 8: ['duplicate transaction ids', 'ledger ${ep14s5D.ledger_total} != triangle ${ep14s5D.triangle_total}']`,
];
const ep14s5List = [
  "CHECKLIST = [",
  "    (\"data reconciles\",        check_data),",
  "    (\"link ratios plotted\",    plot_link_ratios),   # look for drift and lit diagonals",
  "    (\"large losses separated\", flag_large_losses),",
  "    (\"recoveries netted\",      net_recoveries),",
  "    (\"methods compared\",       compare_methods),    # paid, incurred, BF, Cape Cod",
  "    (\"one input at a time\",    sensitivity),",
  "]",
  "",
  "def run_review(inputs):",
  "    for name, step in CHECKLIST:",
  "        result = step(**inputs)",
  "        print(f\"{name:<26}{'ok' if not result else result}\")",
  "",
  "# a step that fails stops the memo until someone has looked at it",
];
const ep14s5Module = [
  "# reserving.py: the whole course in one file",
  "def chain_ladder(tri, f12=None, tail=1.0):   # factors, CDFs, reserve",
  "    ...",
  "def bf(tri, premium, elr, cdf):             # paid + unpaid share x ELR x premium",
  "    ...",
  "",
  "def sensitivity(run, base, name, value):",
  "    \"\"\"Change ONE input, re-run, report how far the reserve moves.\"\"\"",
  "    changed = {**base, name: value}",
  "    return round(run(**changed) - run(**base), 2)",
  "",
  `sensitivity(chain_ladder_total, base, "f12", ${ep14F(ep14Sens.factor[0].f)})   # ${ep14Signed(ep14Sens.factor[0].change)}`,
  `sensitivity(chain_ladder_total, base, "f12", ${ep14F(ep14Sens.factor[1].f)})   # ${ep14Signed(ep14Sens.factor[1].change)}`,
  `sensitivity(bf_total, base, "elr", ${ep14Sens.elr[1].elr})     # ${ep14Signed(ep14Sens.elr[1].change)}`,
];
const ep14s5State = { cards: [] };

/** Episode 14, scene 5: checks, checklist, module. */
export const ep14Scene5 = {
  id: "ep14-s5",
  title: "The checks in Python",
  kind: "film",
  setup(ctx) {
    ep14s5State.cards = [ep14s5Check, ep14s5List, ep14s5Module].map((lines) => ep14Code(ctx, lines, { y: 90, size: 23 }));
  },
  beats: [
    {
      caption: "Validation checks first, written as one function: no duplicate ids, no payments dated after the valuation date, counts that never fall, and totals that reconcile to the ledger.",
      more: {
        title: "Four checks, line by line",
        text: [
          "tx is the table of payment transactions, counts the claim-count triangle, tri the paid triangle. problems starts empty and collects a message for every check that fails, so one run reports everything wrong.",
          `duplicated() is True for each repeat of an id: the check catches Ticket 8's id twice. Dates after the valuation date cannot have happened. counts.diff(axis=1) subtracts each age from the next, so a negative means a claim count fell, which only happens with a data error or a reopened claim wrongly deleted.`,
          `Last, the ledger's total must equal the triangle's latest diagonal: ${ep14s5D.ledger_total} against ${ep14s5D.triangle_total} fails, by ${ep14M(ep14s5D.triangle_total - ep14s5D.ledger_total)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s5State.cards[0], 800),
    },
    {
      caption: "A reserving checklist as code: each repair ticket becomes one named step. The review runs them in order and prints ok, or what it found, before anyone signs.",
      more: {
        title: "Why a checklist",
        text: [
          "CHECKLIST is a list of pairs: a name for the report and the function that does the check. Adding a ticket means adding one line, so the review grows as the shop learns.",
          "run_review calls every step with the same inputs and prints one line each. The format {name:<26} pads names to the same width so the answers line up.",
          "The steps are the tickets of this episode, in the order a reviewer meets them: the data, then the pattern, then single claims, recoveries, the methods against each other and last the sensitivity of the answer.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s5State.cards[0], 300);
        await sceneFadeIn(ctx, ep14s5State.cards[1], 800);
      },
    },
    {
      caption: `A final reusable file, reserving.py, keeps the course's methods in one file, with one function for sensitivity. It changes a single input by name, so factor ${ep14F(ep14Sens.factor[0].f)} reports ${ep14Signed(ep14Sens.factor[0].change)}.`,
      more: {
        title: "A sensitivity function",
        text: [
          "run is any function that returns a reserve from keyword inputs; base is a dictionary of the base inputs. {**base, name: value} copies the base and replaces exactly one entry: that is how the code enforces one change at a time.",
          `The result is the new reserve minus the base reserve. With the Tiny Triangle: factor ${ep14F(ep14Sens.factor[0].f)} gives ${ep14Signed(ep14Sens.factor[0].change)}, ${ep14F(ep14Sens.factor[1].f)} gives ${ep14Signed(ep14Sens.factor[1].change)}, and a BF ELR of ${ep14Sens.elr[1].elr} gives ${ep14Signed(ep14Sens.elr[1].change)}.`,
          "Python keeps its numbers unrounded between steps, so a last digit may differ from the screen; the course's rounding rule rounds each step. Check the first two decimals and your own working.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s5State.cards[1], 300);
        await sceneFadeIn(ctx, ep14s5State.cards[2], 800);
      },
    },
  ],
};
