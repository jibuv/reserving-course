/**
 * scenes_ledgers.js — episode 8, scenes 1 and 2: the two ledgers side by side (paid is
 * objective but slow, incurred faster but judged), and the case reserves that lie between
 * them, their adequacy, and AY2021's open 4.00 seen from the incurred side.
 */

import {
  ep08T, ep08X, ep08Ledgers, ep08Triangle, ep08Equation, ep08F, ep08M, ep08PaidCl, ep08IncCl, ep08Paid, ep08Incurred, ep08Cmp,
} from "./ep08_world.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep08s1State = { led: null };
const ep08PaidDev = ep08PaidCl.rows[3].developed;
const ep08IncDev = ep08IncCl.rows[3].developed;

/** Episode 8, scene 1: two ledgers. */
export const ep08Scene1 = {
  id: "ep08-s1",
  title: "Two ledgers",
  kind: "film",
  setup(ctx) {
    ep08s1State.led = ep08Ledgers(ctx);
    ep08s1State.led.paid.group.style.opacity = "0";
    ep08s1State.led.inc.group.style.opacity = "0";
  },
  beats: [
    {
      caption: "Two ledgers for the same claims, in AED thousands. On the left, paid: money already handed over. On the right, incurred: paid plus the case reserves on known claims.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep08s1State.led.paid.group, 700);
        await sceneFadeIn(ctx, ep08s1State.led.inc.group, 700);
      },
    },
    {
      caption: `Paid is objective: cash that has left the insurer. But it is slow. AY2024 has paid ${ep08Paid["2024"][0]} so far, only ${resText(ep08PaidDev * 100, 1)}% of its paid projection.`,
      more: {
        title: "Why paid is slow",
        text: [
          "A payment is a fact: a cheque or a transfer, recorded once and never revised. Nobody's opinion is inside it. That is what makes the paid ledger objective.",
          `But claims take time to settle. A repair is paid within weeks; a third-party injury can wait years for medical reports or a court. So the paid ledger trails the true cost. AY2021 grew from ${ep08Paid["2021"][0]} at 12 months to ${ep08Paid["2021"][3]} at 48.`,
          `For AY2024 the paid chain ladder's CDF is ${ep08F(ep08PaidCl.rows[3].cdf)}, so 1 ÷ ${ep08F(ep08PaidCl.rows[3].cdf)} = ${resText(ep08PaidDev * 100, 1)}% of its projected ultimate is in the data. The rest is estimated from one cell.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep08s1State.led.paid.light("row", 2024, "paid", 0.25)[0], 600),
    },
    {
      caption: "Incurred is faster: a case reserve is set as soon as a claim is reported. But each case reserve is a claims handler's estimate: judgement, not cash.",
      more: {
        title: "Why incurred is faster, and softer",
        text: [
          "When a claim is reported, a handler sets a case reserve: their estimate of what is still to be paid on it. Incurred = paid + case reserves, so a known claim shows its expected cost at once.",
          `AY2024's incurred is ${ep08Incurred["2024"][0]} against ${ep08Paid["2024"][0]} paid. The incurred chain ladder's CDF is ${ep08F(ep08IncCl.rows[3].cdf)}, so ${resText(ep08IncDev * 100, 1)}% of its incurred projection is already in the data, against ${resText(ep08PaidDev * 100, 1)}% for paid.`,
          "The price is judgement. Handlers can be cautious or optimistic, and a change of policy or staff changes every estimate at once. The paid ledger cannot be moved by an opinion; the incurred ledger can.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep08s1State.led.inc.light("row", 2024, "incurred", 0.25)[0], 600),
    },
  ],
};

const ep08s2State = { tri: null, eq: null };
const ep08Case = ep08X.case;
const ep08Adq = ep08X.adequacy;

/** Episode 8, scene 2: the case reserves between the ledgers. */
export const ep08Scene2 = {
  id: "ep08-s2",
  title: "What lies between them",
  kind: "film",
  setup(ctx) {
    ep08s2State.tri = ep08Triangle(ctx, { values: ep08Case, tone: "case", title: "Case reserves = incurred − paid" });
  },
  beats: [
    {
      caption: `Take paid from incurred, cell by cell, and the case reserves are left. AY2021 held ${ep08Case["2021"][0]} at 12 months, then ${ep08Case["2021"].slice(1).join(", ").replace(/, (\d+)$/, " and $1")}.`,
      run: (ctx) => sceneFadeIn(ctx, ep08s2State.tri.light("row", 2021, "case", 0.2)[0], 700),
    },
    {
      caption: "A case reserve is a balance: each cell is what was still held at that age. So only the latest diagonal is open today; older cells are history.",
      more: {
        title: "A balance, not a flow",
        text: [
          `Cumulative paid adds up payments. A case reserve is different: it is the amount held on open claims at that moment. When a claim is paid, its reserve falls; when it closes, its reserve is gone.`,
          `So AY2021's ${ep08Case["2021"][0]} at 12 months is not still held: by 48 months it had come down to ${ep08Case["2021"][3]}. Adding the cells of a row, or of the whole triangle, counts the same money several times.`,
          "What the insurer holds at the valuation date is the case reserve on each year's latest cell: the 2024 diagonal.",
        ],
      },
      run: async (ctx) => {
        ep08s2State.tri.clearLights();
        await Promise.all(ep08s2State.tri.light("diag", 2024, "case", 0.3).map((s) => sceneFadeIn(ctx, s, 700)));
      },
    },
    {
      caption: `Case reserve adequacy asks whether the estimates prove right. AY2021 held ${ep08Adq.held} at 36 months; a year later ${ep08Adq.paid_next} had been paid and ${ep08Adq.case_next} was still held.`,
      more: {
        title: "Measuring adequacy, worked",
        text: [
          `At 36 months AY2021 held ${ep08Adq.held} of case reserves. In the following year it paid ${ep08T.data.paid["2021"][3]} − ${ep08T.data.paid["2021"][2]} = ${ep08Adq.paid_next}, and ${ep08Adq.case_next} was still held at 48 months. So the ${ep08Adq.held} turned into ${ep08Adq.paid_next} + ${ep08Adq.case_next} = ${ep08Adq.became}.`,
          `Adequacy = held ÷ what it became = ${ep08Adq.held} ÷ ${ep08Adq.became} = ${ep08F(ep08Adq.ratio)}. The reserves were ${ep08Adq.short} short, and that shortfall is exactly the rise in incurred from ${ep08Incurred["2021"][2]} to ${ep08Incurred["2021"][3]}.`,
          "The incurred chain ladder copies that past shortfall into its factors. It is right as long as adequacy stays the same. If the handlers change how they reserve, the factors no longer fit.",
        ],
      },
      run: async (ctx) => {
        ep08s2State.tri.clearLights();
        await Promise.all(ep08s2State.tri.light("cells", [[2021, 2], [2021, 3]], "case", 0.3).map((s) => sceneFadeIn(ctx, s, 600)));
        ep08s2State.eq = await ep08Equation(ctx, ["adequacy", "=", [`${ep08Adq.held}`, "case"], "÷", "(", [`${ep08Adq.paid_next}`, "paid"], "+", [`${ep08Adq.case_next}`, "case"], ")", "=", [ep08F(ep08Adq.ratio), "factor"]], { x: 180, y: 600 });
      },
    },
    {
      caption: `Remember AY2021: the paid chain ladder gave it no reserve, yet ${ep08M(ep08IncCl.case_reserves["2021"])} is still open. Incurred keeps it in view, and the tail's ${ep08M(ep08T.plants.ay2021_tail_ultimate)} came close to ${ep08T.plants.ay2021_incurred}.`,
      more: {
        title: "The open 4.00, from the incurred side",
        text: [
          `Paid stopped at ${ep08Paid["2021"][3]} with a CDF of ${ep08F(ep08PaidCl.cdf["48"])} at 48 months, so the paid chain ladder gave AY2021 a reserve of ${ep08M(ep08PaidCl.rows[0].reserve)}. Yet handlers still held ${ep08M(ep08IncCl.case_reserves["2021"])} on its open claims.`,
          `The tail factor answered part of the puzzle: ${ep08Paid["2021"][3]} × ${ep08F(ep08T.tail.tail)} = ${ep08M(ep08T.plants.ay2021_tail_ultimate)}. The incurred ledger answers it directly: its ultimate is ${ep08M(ep08IncCl.rows[0].ultimate)}, so the reserve over paid is ${ep08M(ep08IncCl.rows[0].ultimate)} − ${ep08Paid["2021"][3]} = ${ep08M(ep08Cmp.rows[0].inc_reserve)}, the case reserves themselves.`,
          `Two routes, ${ep08M(ep08T.plants.ay2021_tail_ultimate)} and ${ep08M(ep08IncCl.rows[0].ultimate)}, ${ep08M(ep08IncCl.rows[0].ultimate - ep08T.plants.ay2021_tail_ultimate)} apart. Paid needed a fitted curve to see what the incurred ledger records as a fact about open claims.`,
        ],
      },
      run: async (ctx) => {
        ep08s2State.tri.clearLights();
        if (ep08s2State.eq) ep08s2State.eq.group.remove();
        await sceneFadeIn(ctx, ep08s2State.tri.light("cell", [2021, 3], "case", 0.45)[0], 600);
      },
    },
  ],
};
