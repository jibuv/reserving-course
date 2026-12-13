/**
 * scenes_bf.js — episode 7, scene 5: with the Cape Cod ELR in hand, the rest is
 * Bornhuetter-Ferguson; the reserves, and the three answers side by side.
 */

import {
  ep07T, ep07Years, ep07Premium, ep07Cc, ep07Bf, ep07Cl, ep07F, ep07M, ep07List, ep07CcRow, ep07Paid, ep07HBars,
} from "./ep07_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep07s5Cols = [640, 860, 1080, 1300];
const ep07s5RowY = [230, 290, 350, 410];
const ep07s5State = { rows: [], total: null, bars: [] };
const ep07PriorPct5 = `${Math.round(ep07T.data.elr * 100)}%`;

/** One table row: a label and a value per year, plus an optional total. */
function ep07s5Row(ctx, i, label, values, tone, total) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, label, 160, ep07s5RowY[i], { size: 26, tone });
  values.forEach((v, j) => sceneText(ctx, g, v, ep07s5Cols[j], ep07s5RowY[i], { anchor: "middle", size: 30, tone }));
  if (total) sceneText(ctx, g, total, 1480, ep07s5RowY[i], { anchor: "middle", size: 30, tone });
  return g;
}

/** Episode 7, scene 5: then BF. */
export const ep07Scene5 = {
  id: "ep07-s5",
  title: "Then Bornhuetter-Ferguson",
  kind: "film",
  setup(ctx) {
    sceneText(ctx, ctx.root, "Bornhuetter-Ferguson with the Cape Cod ELR", 160, 96, { size: 30 });
    sceneText(ctx, ctx.root, "AED thousands", 160, 128, { cls: "scene-note" });
    ep07Years.forEach((y, j) => sceneText(ctx, ctx.root, `${y}`, ep07s5Cols[j], 176, { anchor: "middle", size: 28 }));
    sceneText(ctx, ctx.root, "Total", 1480, 176, { anchor: "middle", size: 28 });
    ep07s5State.rows = [
      ep07s5Row(ctx, 0, "Premium", ep07Years.map((y) => `${ep07Premium[y]}`), "premium"),
      ep07s5Row(ctx, 1, `× ${ep07F(ep07Cc.elr)} = expected`, ep07Cc.rows.map((r) => ep07M(r.expected)), "premium"),
      ep07s5Row(ctx, 2, "% unpaid", ep07Cc.rows.map((r) => ep07F(r.unpaid)), "factor"),
      ep07s5Row(ctx, 3, "Reserve", ep07Cc.rows.map((r) => ep07M(r.reserve)), "reserve", ep07M(ep07Cc.total_reserve)),
    ];
    ep07s5State.rows[0].style.opacity = "1";
    ep07s5State.bars = ep07HBars(ctx, ctx.root, [
      { label: "Chain ladder", value: ep07Cl.total_reserve, text: ep07M(ep07Cl.total_reserve), tone: "reserve" },
      { label: `BF at ${ep07PriorPct5}`, value: ep07Bf.total_reserve, text: ep07M(ep07Bf.total_reserve), tone: "reserve" },
      { label: `Cape Cod at ${ep07F(ep07Cc.elr)}`, value: ep07Cc.total_reserve, text: ep07M(ep07Cc.total_reserve), tone: "reserve" },
    ], { x: 160, y: 510, scale: 4, step: 56 });
  },
  beats: [
    {
      caption: `With the ELR in hand, the rest is BF. Expected claims = ${ep07F(ep07Cc.elr)} × premium: ${ep07List(ep07Cc.rows.map((r) => ep07M(r.expected)))}.`,
      more: {
        title: "Expected claims, year by year",
        text: [
          `${ep07Cc.rows.map((r) => `AY${r.year}: ${ep07F(ep07Cc.elr)} × ${ep07Premium[r.year]} = ${ep07M(r.expected)}`).join(". ")}.`,
          "This is the ELR method's ultimate, but with a loss ratio the data chose. On its own it would still ignore each year's paid; BF uses it only for the part still to come.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s5State.rows[1], 700),
    },
    {
      caption: `Reserve = percentage unpaid × expected claims: ${ep07List(ep07Cc.rows.map((r) => ep07M(r.reserve)))}, a total of ${ep07M(ep07Cc.total_reserve)}.`,
      more: {
        title: "The reserves, worked",
        text: [
          "Percentage unpaid = 1 − 1 ÷ CDF, as in The Compass. It does not depend on the ELR, so it is the same as in BF.",
          `${ep07Cc.rows.map((r) => `AY${r.year}: ${ep07F(r.unpaid)} × ${ep07M(r.expected)} = ${ep07M(r.reserve)}`).join(". ")}. Total ${ep07Cc.rows.map((r) => ep07M(r.reserve)).join(" + ")} = ${ep07M(ep07Cc.total_reserve)}.`,
          `Each ultimate is paid to date plus its reserve: AY2024 ${ep07Paid(2024)} + ${ep07M(ep07CcRow(2024).reserve)} = ${ep07M(ep07CcRow(2024).ultimate)}. Python at full precision gives the same total, ${ep07M(ep07Cc.total_reserve)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s5State.rows[2], 500);
        await sceneFadeIn(ctx, ep07s5State.rows[3], 700);
      },
    },
    {
      caption: `Side by side: chain ladder ${ep07M(ep07Cl.total_reserve)}, BF at the a priori ${ep07PriorPct5} ${ep07M(ep07Bf.total_reserve)}, Cape Cod ${ep07M(ep07Cc.total_reserve)}. The triangle's own loss ratio is below the a priori.`,
      more: {
        title: "Reading the three answers",
        text: [
          `BF and Cape Cod share everything but the ELR: ${ep07PriorPct5} against ${ep07F(ep07Cc.elr)}. A lower ELR gives a lower reserve for every year that still has something unpaid, so ${ep07M(ep07Cc.total_reserve)} is below ${ep07M(ep07Bf.total_reserve)}.`,
          `The chain ladder is highest because it trusts AY2024's single cell fully: ${ep07M(ep07Cl.rows[3].reserve)} for that year alone.`,
          `AY2021 gets 0 in all three. The ELR method gave it ${ep07M(ep07T.elr_method.rows[0].reserve)}; the Cape Cod uses AY2021's ${ep07Cl.rows[0].latest} differently: not to reserve, but as the most trusted piece of evidence about the loss ratio.`,
        ],
      },
      run: async (ctx) => {
        for (const bar of ep07s5State.bars) await sceneFadeIn(ctx, bar, 500);
      },
    },
  ],
};
