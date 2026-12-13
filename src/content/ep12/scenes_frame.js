/**
 * scenes_frame.js — episode 12, scene 9: the frameworks. IFRS 17's liability for incurred
 * claims built from the pieces, the claims development table, the UAE regulator's rules at the
 * general level the course has checked, Solvency II briefly, and one reserve on four bases.
 * Every regulatory statement is dated and traces to design/regulatory-facts.md.
 */

import { ep12T, ep12Lic, ep12Pv, ep12Ulae, ep12Ra, ep12Coc, ep12Cf, ep12AsOf, ep12AsOfNb, ep12M, ep12Table, ep12Card, ep12Swap } from "./ep12_world.js";
import { sceneText } from "../shared/scene_draw.js";

const ep12s9State = { panels: [] };
const ep12Ult = ep12T.paid_cl.rows;

/** The liability for incurred claims as one stacked bar. */
function ep12s9Licbar(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const unit = 5.4;
  const x0 = 300;
  const y0 = 300;
  const parts = [["claims, discounted", ep12Lic.claims_pv, "paid"], ["ULAE", ep12Lic.ulae_pv, "case"], ["risk adjustment", ep12Lic.ra, "reserve"]];
  let x = x0;
  parts.forEach(([label, v, tone]) => {
    ctx.el("rect", { x, y: y0, width: v * unit, height: 90, style: `fill:var(--tone-${tone});fill-opacity:0.85;stroke:#000;stroke-opacity:0.3` }, g);
    x += v * unit;
  });
  sceneText(ctx, g, `claims, discounted ${ep12M(ep12Lic.claims_pv)}`, x0 + ep12Lic.claims_pv * unit / 2, y0 + 140, { anchor: "middle", size: 27, tone: "paid" });
  const ux = x0 + ep12Lic.claims_pv * unit + ep12Lic.ulae_pv * unit / 2;
  sceneText(ctx, g, `ULAE, discounted ${ep12M(ep12Lic.ulae_pv)}`, ux, y0 + 190, { anchor: "middle", size: 27, tone: "case" });
  ctx.el("line", { x1: ux, y1: y0 + 90, x2: ux, y2: y0 + 160, style: "stroke:var(--tone-case);stroke-width:2" }, g);
  const rx = x0 + (ep12Lic.best_estimate * unit) + 30;
  sceneText(ctx, g, `risk adjustment ${ep12M(ep12Lic.ra)}`, rx, y0 + 140, { anchor: "start", size: 27, tone: "reserve" });
  const be = x0 + ep12Lic.best_estimate * unit;
  ctx.el("line", { x1: x0, y1: y0 - 24, x2: be, y2: y0 - 24, style: "stroke:var(--tone-accent);stroke-width:4" }, g);
  sceneText(ctx, g, `best estimate ${ep12M(ep12Lic.best_estimate)}`, (x0 + be) / 2, y0 - 40, { anchor: "middle", size: 27, tone: "accent" });
  ctx.el("line", { x1: x0, y1: y0 - 90, x2: x, y2: y0 - 90, style: "stroke:#fff;stroke-width:4" }, g);
  sceneText(ctx, g, `liability for incurred claims ${ep12M(ep12Lic.total)}`, (x0 + x) / 2, y0 - 106, { anchor: "middle", size: 32 });
  sceneText(ctx, g, `Undiscounted claims ${ep12M(ep12Cf.total)} less discount ${ep12M(ep12Pv.discount)} = ${ep12M(ep12Pv.pv)}`, x0, y0 + 270, { size: 27, cls: "scene-note" });
  return g;
}

/** A claims development table built from the Tiny Triangle. */
function ep12s9Cdt(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Claims paid by the end of each year, undiscounted, and the latest estimate of the ultimate", 160, 130, { size: 26 });
  const cols = [2021, 2022, 2023, 2024];
  const rows = ep12T.years.map((ay, i) => [`AY${ay}`, ...cols.map((cy) => {
    const j = cy - ay;
    return j >= 0 ? `${ep12T.data.paid[`${ay}`][j]}` : "";
  }), ep12M(ep12Ult[i].ultimate)]);
  ep12Table(ctx, g, { x: 160, y: 220, widths: [200, 200, 200, 200, 200, 300], header: ["Accident year", "end 2021", "end 2022", "end 2023", "end 2024", "Latest estimate"], rows, tones: ["factor", "paid", "paid", "paid", "paid", "ultimate"], left: true, size: 30, step: 62 });
  sceneText(ctx, g, "A published table shows the estimate made at each year-end, so readers see how it moved.", 160, 600, { size: 26, cls: "scene-note" });
  return g;
}

const ep12Uae = {
  x: 160, y: 120, width: 1280, title: "UAE: the Central Bank (CBUAE)", size: 25,
  lines: [
    "The Central Bank supervises insurers; the Insurance Authority was merged into it,",
    "with the operational transfer starting on 27 January 2021.",
    "Federal Decree-Law No. 6 of 2025 has been in force since 16 September 2025.",
    "The 2014 Financial Regulations (Board Decision No. 25 of 2014) list the technical",
    "provisions: unearned premium, unexpired risk, outstanding loss, IBNR, ALAE and ULAE",
    "reserves, and mathematical reserves. IBNR is required for short-term business.",
    "A registered actuary, appointed by the Board, reviews and approves the provisions.",
    "Any discount-rate rule, and any change to the 2014 text: check the current rulebook.",
  ],
};
const ep12Sii = {
  x: 160, y: 150, width: 1280, title: "Solvency II (the EU), the international reference", size: 26,
  lines: [
    "Technical provisions = best estimate + risk margin.",
    "The risk margin is the cost of providing capital equal to the capital requirement,",
    "over the life of the obligations: the cost-of-capital method.",
    "The cost-of-capital rate is 6% in the original rules, and 4.75% from 30 January 2027.",
    "In the EU the amended Directive applies from 30 January 2027.",
  ],
};

/** The four figures for one reserve. */
function ep12s9Bases(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "The same Tiny Triangle reserve, four ways (AED thousands)", 220, 150, { size: 30 });
  const rows = [
    ["Claims and ULAE, undiscounted", ep12M(ep12Lic.undiscounted_total), "Claims development table"],
    ["Discounted best estimate", ep12M(ep12Lic.best_estimate), "Time value only"],
    ["Best estimate + risk adjustment", ep12M(ep12Lic.total), "IFRS 17 liability"],
    ["Best estimate + cost-of-capital margin", ep12M(ep12Lic.sii_like), "Solvency II style (6%)"],
  ];
  ep12Table(ctx, g, { x: 220, y: 240, widths: [560, 220, 480], header: ["Basis", "Amount", "Used for"], rows, tones: [null, "reserve", "accent"], left: true, size: 30, step: 74 });
  return g;
}

/** Episode 12, scene 9: the frameworks. */
export const ep12Scene9 = {
  id: "ep12-s9",
  title: "The frameworks",
  kind: "film",
  setup(ctx) {
    ep12s9State.panels = [ep12s9Licbar(ctx), ep12s9Cdt(ctx), ep12Card(ctx, ep12Uae), ep12Card(ctx, ep12Sii), ep12s9Bases(ctx)];
  },
  beats: [
    {
      caption: `Under IFRS 17 the liability for incurred claims is the discounted best estimate plus a risk adjustment: ${ep12M(ep12Pv.pv)} + ${ep12M(ep12Ulae.pv)} + ${ep12M(ep12Ra.ra)} = ${ep12M(ep12Lic.total)}.`,
      more: {
        title: "The liability for incurred claims",
        text: [
          `IFRS 17 applies to annual reporting periods beginning on or after 1 January 2023. The liability for incurred claims is the fulfilment cash flows for past service: estimates of future cash flows, an adjustment for the time value of money, and a risk adjustment for non-financial risk. It covers claims for events that have happened, reported or not, and other incurred insurance expenses.`,
          `Here the estimate of cash flows is the claims ${ep12M(ep12Cf.total)} plus ULAE ${ep12M(ep12Ulae.reserve)}; discounting turns them into ${ep12M(ep12Pv.pv)} + ${ep12M(ep12Ulae.pv)} = ${ep12M(ep12Lic.best_estimate)}; the risk adjustment of ${ep12M(ep12Ra.ra)} (75% confidence, illustrative) makes ${ep12M(ep12Lic.total)}.`,
          "Under the premium allocation approach, a simplified model, a group's claims expected to be paid within one year of being incurred need not be discounted. Motor claims often qualify only in part: the long-tail injury claims do not.",
        ],
      },
      run: (ctx) => ep12Swap(ctx, null, ep12s9State.panels[0]),
    },
    {
      caption: "IFRS 17 also requires a claims development table: actual claims against previous estimates of the undiscounted amount. Here is how one is laid out, from the Tiny Triangle.",
      more: {
        title: "The claims development table",
        text: [
          "The table compares what was paid with what was estimated earlier, undiscounted, so a reader can judge whether past reserves were too high or too low. IFRS 17 asks for it for claims whose uncertainty is not typically resolved within one year, and it must reconcile to the liability in the accounts.",
          "The look-back starts with the earliest material claims still uncertain, and need not go back more than 10 years. In the first year of IFRS 17, development that was never published before and is older than five years need not be shown, but the insurer must say so.",
          `The table above shows paid claims at each year-end from the Tiny Triangle and the latest estimates: ${ep12Ult.map((r) => ep12M(r.ultimate)).join(", ")}. A real table has the estimate of the ultimate at each year-end, an archive you only have if you keep your old reserving results.`,
        ],
      },
      run: (ctx) => ep12Swap(ctx, ep12s9State.panels[0], ep12s9State.panels[1]),
    },
    {
      caption: "In the UAE the Central Bank regulates insurers. Its rules require provisions with IBNR and expense reserves, approved by an actuary. Check the current rulebook.",
      more: {
        title: "What the course has checked, and what it has not",
        text: [
          `Checked as of ${ep12AsOf}: the Insurance Authority's merger into the Central Bank (operational transfer announced 27 January 2021); the 2014 Financial Regulations, which list the technical provisions, require IBNR for short-term products, and ask for it by year of occurrence, with negative total IBNR generally not accepted; the appointed actuary's duty to review and approve technical provisions, gross and net of reinsurance; quarterly reporting within 45 days.`,
          "Not checked, so not stated: any prescribed discount curve for technical provisions, whether the Central Bank has amended or replaced the 2014 text in its current rulebook, and the detail of the new 2025 law's transition. Before using any rule in a real report, read the current rulebook and take advice from the appointed actuary.",
        ],
      },
      run: (ctx) => ep12Swap(ctx, ep12s9State.panels[1], ep12s9State.panels[2]),
    },
    {
      caption: `Solvency II, the EU reference: technical provisions = best estimate + risk margin. Cost-of-capital rate 6%, then 4.75% from 30 January 2027 (as of ${ep12AsOfNb}).`,
      more: {
        title: "Solvency II in one page",
        text: [
          "The margin is meant to equal what another insurer would require to take over the obligations. It is calculated as the cost of providing eligible own funds equal to the solvency capital requirement over the life of the obligations: the cost-of-capital method of the previous scene.",
          `With the illustration of this episode: best estimate ${ep12M(ep12Lic.best_estimate)} + margin ${ep12M(ep12Coc.now.margin)} = ${ep12M(ep12Lic.sii_like)}. At 4.75% the margin would be ${ep12M(ep12Coc.from_2027.margin)}.`,
          "Solvency II is used here as a reference for comparison; the course does not describe the UAE's capital rules beyond the reserves above.",
        ],
      },
      run: (ctx) => ep12Swap(ctx, ep12s9State.panels[2], ep12s9State.panels[3]),
    },
    {
      caption: `Technical provisions: what an insurer holds for its obligations. One reserve gives several figures: ${ep12M(ep12Lic.undiscounted_total)} undiscounted, ${ep12M(ep12Lic.best_estimate)} discounted, ${ep12M(ep12Lic.total)} with the IFRS 17 adjustment.`,
      more: {
        title: "Same claims, different basis",
        text: [
          `Undiscounted claims and ULAE: ${ep12M(ep12Cf.total)} + ${ep12M(ep12Ulae.reserve)} = ${ep12M(ep12Lic.undiscounted_total)}. Discounted: ${ep12M(ep12Lic.best_estimate)}. With the IFRS 17 risk adjustment: ${ep12M(ep12Lic.total)}. With a cost-of-capital margin of ${ep12M(ep12Coc.now.margin)}: ${ep12M(ep12Lic.sii_like)}.`,
          "None is the right figure in itself. Each answers a different question, so a report must state its basis. The risk adjustment and the cost-of-capital margin both rest on assumptions (a confidence level, a capital share) that are illustrations, not market or regulatory values.",
        ],
      },
      run: (ctx) => ep12Swap(ctx, ep12s9State.panels[3], ep12s9State.panels[4]),
    },
  ],
};
