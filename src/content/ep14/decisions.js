/**
 * decisions.js — episode 14's first three repair tickets as decisions: Ticket 1 (paid against
 * incurred, the plant from episode 8), Ticket 3 (a change in business mix) and Ticket 4 (one
 * large claim). Each shows the symptom and its evidence, asks for the cause, then measures it.
 */

import {
  ep14T, ep14X, ep14M, ep14F, ep14Pct, ep14Table, ep14Tri, ep14Notes, ep14Bars, ep14Link, ep14Years,
} from "./ep14_world.js";
import { ep14Decide } from "./ep14_decide.js";

const ep14d1G = ep14X.gap;
const ep14d1R = ep14T.paid_cl.rows[3];
const ep14d1Hi = ep14d1G.rows[3];

/** Decision 1: Ticket 1, paid against incurred. */
export const ep14Decision1 = ep14Decide({
  id: "ep14-d1",
  title: "Ticket 1: paid against incurred",
  build(ctx) {
    const symptom = ctx.el("g", {});
    const rows = ep14d1G.rows.map((r) => [`AY${r.year}`, ep14M(r.paid_reserve), ep14M(r.incurred_reserve), ep14M(r.difference), ep14F(r.p2i_12)]);
    rows.push(["Total", ep14M(ep14d1G.paid_total), ep14M(ep14d1G.incurred_total), ep14M(ep14d1G.difference), ""]);
    ep14Table(ctx, symptom, {
      x: 170, y: 160, widths: [150, 260, 280, 170, 330], step: 46, size: 26,
      header: ["Year", "Paid chain ladder", "Incurred-based", "Gap", "Paid ÷ incurred, 12 months"],
      rows, tones: [null, "paid", "incurred", "accent", "factor"],
    });
    const reveal = ep14Notes(ctx, [
      [`AY2024: paid ${ep14d1R.latest} × ${ep14F(ep14d1R.cdf)} = ${ep14M(ep14d1R.ultimate)}, against ${ep14M(ep14d1Hi.incurred_ultimate)} on incurred.`, "paid"],
      [`Reserve ${ep14M(ep14d1Hi.paid_reserve)} against ${ep14M(ep14d1Hi.incurred_reserve)}: a gap of ${ep14M(ep14d1Hi.difference)} in one year.`, "accent"],
      ["Neither number is the error. The paid pattern no longer fits AY2024.", undefined],
    ], { x: 186, y: 490, size: 28, step: 52, parent: ctx.root });
    return { symptom, reveal: [reveal] };
  },
  symptom: {
    caption: `Ticket 1. Paid says ${ep14M(ep14d1G.paid_total)}, incurred ${ep14M(ep14d1G.incurred_total)}. AY2024 carries ${ep14M(ep14d1Hi.difference)} of the ${ep14M(ep14d1G.difference)} gap, and its paid ÷ incurred at 12 months, ${ep14F(ep14d1Hi.p2i_12)}, is the highest yet.`,
    more: {
      title: "Reading the gap",
      text: [
        `Paid chain ladder reserve ${ep14M(ep14d1G.paid_total)}. Incurred chain ladder: IBNR plus case reserves gives ${ep14M(ep14d1G.incurred_total)}. The gap is ${ep14M(ep14d1G.paid_total)} − ${ep14M(ep14d1G.incurred_total)} = ${ep14M(ep14d1G.difference)}, and by year it is ${ep14d1G.rows.map((r) => ep14M(r.difference)).join(", ")}.`,
        `Paid ÷ incurred at 12 months is ${ep14d1G.rows.map((r) => ep14F(r.p2i_12)).join(", ")}. A ratio that stays near its history means both pictures tell one story; a ratio that moves means the paid pattern or the case reserves changed.`,
      ],
    },
  },
  ask: {
    caption: "What most likely explains a paid reserve that is higher than the incurred reserve, mostly in AY2024?",
    choice: {
      prompt: "What explains the gap?", answer: "faster",
      options: [
        { id: "faster", label: "AY2024 paid faster, so paid overshoots" },
        { id: "dearer", label: "Claims are dearer in AY2024", hint: "Dearer claims would lift the incurred projection too. The two disagree because the share paid at 12 months moved, not the size of claims." },
        { id: "error", label: "The incurred triangle is wrong", hint: "Nothing shows an error. Discarding the method that disagrees hides the clue: a gap between methods is a question to ask of the data." },
        { id: "tail", label: "A tail factor is missing", hint: "A tail raises both reserves. It cannot open a gap at 12 months between a paid and an incurred pattern." },
      ],
    },
  },
  reveal: {
    caption: `Paid ran ahead in AY2024, so ${ep14d1R.latest} × ${ep14F(ep14d1R.cdf)} overshoots: ${ep14M(ep14d1Hi.paid_reserve)} against ${ep14M(ep14d1Hi.incurred_reserve)}. Check closed counts and case reserves before trusting either.`,
    more: {
      title: "Faster payment or weaker case reserves",
      text: [
        `Two things can raise paid ÷ incurred at 12 months: claims are settled and paid faster, or the claims handlers set lower case reserves. In both, the paid cell holds a bigger share of the ultimate than the older years' cells did, so multiplying it by ${ep14F(ep14d1R.cdf)} counts that early payment as a trend.`,
        `AY2024 on paid: ${ep14d1R.latest} × ${ep14F(ep14d1R.cdf)} = ${ep14M(ep14d1R.ultimate)}. On incurred: ${ep14M(ep14d1Hi.incurred_ultimate)}. The reserves differ by ${ep14M(ep14d1R.ultimate)} − ${ep14M(ep14d1Hi.incurred_ultimate)} = ${ep14M(ep14d1R.ultimate - ep14d1Hi.incurred_ultimate)}, and ${ep14M(ep14d1Hi.difference)} after the paid already made.`,
        "A gap between methods is a diagnosis to make, not an average to take. Count closed claims, compare the average case reserve by year, then adjust the pattern or choose the method that the evidence supports.",
      ],
    },
  },
});

const ep14d2M = ep14X.mix;

/** Decision 2: Ticket 3, a new line in the mix. */
export const ep14Decision2 = ep14Decide({
  id: "ep14-d2",
  title: "Ticket 3: a new line in the mix",
  build(ctx) {
    const tri = ep14Tri(ctx, ep14d2M.both, { x: 260, y: 190, cellW: 120, cellH: 54, size: 26, ill: true, title: "Cars and fleet together" });
    const links = [0, 1, 2].map((j) => `${ep14Years[j]} → ${ep14Years[j + 1]}: ${ep14F(ep14d2M.links.both[j])}`);
    ep14Notes(ctx, ["12→24 link ratios, by year", ...links.map((l) => [l, "factor"])], { x: 860, y: 160, size: 28, parent: tri.group }).style.opacity = "1";
    const evidence = ep14Notes(ctx, [
      "A fleet line launched in 2021. Its share",
      "of 12-month paid, year by year:",
      [ep14d2M.fleet_share_12.map((s) => ep14Pct(s)).join(" → "), "accent"],
    ], { x: 860, y: 380, size: 26, step: 40, parent: ctx.root });
    const g = ctx.el("g", {});
    const bars = ep14Bars(ctx, g, {
      x0: 1100, y: 330, fit: 300, step: 52,
      rows: [
        { label: "Cars + fleet together", value: ep14d2M.cl_both.total_reserve, tone: "factor" },
        { label: "Cars alone", value: ep14d2M.cl_cars.total_reserve, tone: "paid" },
        { label: "Fleet alone", value: ep14d2M.cl_fleet.total_reserve, tone: "incurred" },
        { label: "Cars + fleet, added", value: ep14d2M.separate, tone: "accent" },
      ],
    });
    return { symptom: tri.group, evidence, reveal: bars };
  },
  symptom: {
    caption: `Ticket 3. Each year's 12→24 link ratio is higher than the last: ${ep14d2M.links.both.map((v) => ep14F(v)).join(", ")}. No single cell looks wrong. The chain ladder expects one pattern; this book keeps changing.`,
    more: {
      title: "A drift is not noise",
      text: [
        `Link ratios 12→24 for AY2021, AY2022 and AY2023: ${ep14d2M.both["2021"][1]} ÷ ${ep14d2M.both["2021"][0]} = ${ep14F(ep14d2M.links.both[0])}; ${ep14d2M.both["2022"][1]} ÷ ${ep14d2M.both["2022"][0]} = ${ep14F(ep14d2M.links.both[1])}; ${ep14d2M.both["2023"][1]} ÷ ${ep14d2M.both["2023"][0]} = ${ep14F(ep14d2M.links.both[2])}.`,
        "Noise scatters the ratios up and down. Three ratios that only climb are a trend, and a trend means the years are no longer alike, which is the one thing the chain ladder assumes.",
      ],
    },
  },
  evidence: { caption: `The claims system shows a fleet line launched in 2021, slower to pay than private cars. Its share of 12-month paid has grown from ${ep14Pct(ep14d2M.fleet_share_12[0])} to ${ep14Pct(ep14d2M.fleet_share_12[3])}.` },
  ask: {
    caption: "Which cause fits a steady rise in the link ratios, with a new line growing in the book?",
    choice: {
      prompt: "What is the cause?", answer: "mix",
      options: [
        { id: "mix", label: "A change in business mix" },
        { id: "cal", label: "A calendar-year effect", hint: "A calendar-year effect lifts one diagonal across every age at once. These ratios rise with accident year at one age, in step with the fleet's share." },
        { id: "large", label: "One large claim", hint: "A large claim spikes a single cell. Three ratios that climb in order, matching the fleet share, are not one cell." },
        { id: "method", label: "The chain ladder itself is broken", hint: "The method is working as designed: it copies a pattern. The pattern it copies is a blend that keeps changing, and that is the data's fault." },
      ],
    },
  },
  reveal: {
    caption: `Cars alone develop ${ep14F(ep14d2M.links.cars[0])} every year, fleet alone ${ep14F(ep14d2M.links.fleet[0])}. Reserved separately: ${ep14M(ep14d2M.separate)}. Together: ${ep14M(ep14d2M.cl_both.total_reserve)}. The mix change hides ${ep14M(ep14d2M.understated)}.`,
    more: {
      title: "Why mixing hides money",
      text: [
        `Business mix is the proportions of different kinds of business in a book. Each line has its own pattern: cars ${ep14F(ep14d2M.links.cars[0])}, fleet ${ep14F(ep14d2M.links.fleet[0])} at 12→24. The combined factor is a weighted blend, and as the fleet share grows the blend rises.`,
        `Older years, mostly cars, set the combined factor low; AY2024, nearly half fleet, then borrows it. Chain ladder on cars: ${ep14M(ep14d2M.cl_cars.total_reserve)}. On fleet: ${ep14M(ep14d2M.cl_fleet.total_reserve)}. Sum ${ep14M(ep14d2M.separate)}. On the combined triangle ${ep14M(ep14d2M.cl_both.total_reserve)}.`,
        `The repair: reserve each line on its own triangle, or reweight the factors to the current mix. This is an ${ep14d2M.label.split(":")[0].toLowerCase()} on small made-up numbers, not the Tiny Triangle.`,
      ],
    },
  },
});

const ep14d3L = ep14X.large;
const ep14d3Ratio = ep14d3L.amount / ep14d3L.average_claim;

/** Decision 3: Ticket 4, one large claim. */
export const ep14Decision3 = ep14Decide({
  id: "ep14-d3",
  title: "Ticket 4: one big claim",
  build(ctx) {
    const tri = ep14Tri(ctx, ep14d3L.paid, { x: 260, y: 190, cellW: 120, cellH: 54, size: 26, ill: true, title: "Paid claims, one update" });
    tri.light("cell", [ep14d3L.year, 1], "accent", 0.35);
    const links = [2021, 2022, 2023].map((y) => `AY${y}: ${ep14F(ep14Link(ep14d3L.paid, y, 0))}`);
    ep14Notes(ctx, ["12→24 link ratios", ...links.map((l, i) => [l, i === 1 ? "accent" : "factor"])], { x: 860, y: 160, size: 28, parent: tri.group }).style.opacity = "1";
    const evidence = ep14Notes(ctx, [
      `Claims file: one injury claim, paid ${ep14d3L.amount}`,
      `at ${ep14d3L.age} months. The average claim costs ${ep14M(ep14d3L.average_claim)};`,
      [`this one is ${ep14d3Ratio.toFixed(1)} times that.`, "accent"],
    ], { x: 860, y: 380, size: 26, step: 40, parent: ctx.root });
    const g = ctx.el("g", {});
    const bars = ep14Bars(ctx, g, {
      x0: 1100, y: 330, fit: 300, step: 56,
      rows: [
        { label: "Claim left in the factors", value: ep14d3L.cl.total_reserve, tone: "factor" },
        { label: "Claim treated separately", value: ep14d3L.separate, tone: "paid" },
        { label: "Overstated by", value: ep14d3L.overstated, tone: "accent" },
      ],
    });
    return { symptom: tri.group, evidence, reveal: bars };
  },
  symptom: {
    caption: `Ticket 4. AY2022's 12→24 link ratio is ${ep14F(ep14d3L.link)}, against ${ep14F(ep14d3L.normal_link)} before this update. One cell jumped by ${ep14d3L.amount}; the other years' links look ordinary.`,
  },
  evidence: { caption: `The claims file explains the jump: a single injury claim of ${ep14d3L.amount}, paid in full, about ${ep14d3Ratio.toFixed(1)} times the average claim. A large loss is a claim far above the typical size.` },
  ask: {
    caption: "How should this one claim be handled before the factors are chosen?",
    choice: {
      prompt: "What do you do with the large loss?", answer: "separate",
      options: [
        { id: "separate", label: "Take it out and treat it separately" },
        { id: "keep", label: "Leave it in: all claims count", hint: "Left in, the jump becomes a pattern that three younger years borrow. It is a one-off already paid; no younger year has this claim to come." },
        { id: "delete", label: "Delete the claim from the data", hint: "Deleting loses ${amount} of real payments. The claim stays in the reserve as a known payment; only the factors stop learning from it." },
        { id: "avg", label: "Use a simple average instead", hint: "A simple average still spreads the jump into the factor. A one-off payment is not a development pattern, whichever average you use." },
      ].map((o) => (o.hint ? { ...o, hint: o.hint.replace("${amount}", String(ep14d3L.amount)) } : o)),
    },
  },
  reveal: {
    caption: `Left in, the chain ladder reserves ${ep14M(ep14d3L.cl.total_reserve)}; with the claim treated separately, ${ep14M(ep14d3L.separate)}. It overstates by ${ep14M(ep14d3L.overstated)}: a one-off, paid claim projected onto younger years.`,
    more: {
      title: "Large losses and catastrophes",
      text: [
        `Left in, AY2022's link is ${ep14F(ep14d3L.link)} and the 12→24 factor rises to ${ep14F(ep14d3L.cl.factors[0])}, so AY2024's CDF grows. The reserve moves from ${ep14M(ep14d3L.separate)} to ${ep14M(ep14d3L.cl.total_reserve)}, ${ep14M(ep14d3L.overstated)} higher.`,
        "The repair: remove the large claim from the triangle, develop the rest, and add the large claim back as a known amount, with a separate allowance for large losses still to come, judged from a longer history.",
        "A catastrophe loss is the same trap on a bigger scale: one event, such as a hailstorm or flood, that produces many claims at once. It is also taken out of the triangle and reserved on its own.",
      ],
    },
  },
});
