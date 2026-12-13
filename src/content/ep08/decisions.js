/**
 * decisions.js — episode 8's three decision points: the case reserves open today from the
 * two ledgers; which projection to trust when they disagree; and diagnosing a strengthening
 * from link ratios that moved on one diagonal of incurred but not of paid.
 */

import { ep08T, ep08X, ep08Ledgers, ep08Equation, ep08F, ep08M, ep08Years, ep08PaidCl, ep08IncCl, ep08Cmp } from "./ep08_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep08d1State = { led: null, widget: null };
const ep08Open = ep08Years.map((y) => ep08IncCl.case_reserves[`${y}`]);

/** Decision 1: case reserves from the two ledgers. */
export const ep08Decision1 = {
  id: "ep08-d1",
  title: "What is held today?",
  kind: "decision",
  setup(ctx) {
    ep08d1State.led = ep08Ledgers(ctx);
    ep08d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Back to the two ledgers. Each year's latest cell sits on the 2024 diagonal of both.",
      run: (ctx) => Promise.all([
        ...ep08d1State.led.paid.light("diag", 2024, "paid", 0.25),
        ...ep08d1State.led.inc.light("diag", 2024, "incurred", 0.25),
      ].map((s) => sceneFadeIn(ctx, s, 600))),
    },
    {
      caption: "How much is held in case reserves at 31 December 2024?",
      run: (ctx) => decisionChoice(ctx, ep08d1State.widget, {
        prompt: "How much is held in case reserves at 31 December 2024?", answer: "open",
        options: [
          { id: "all", label: ep08M(ep08X.case_all_cells), hint: "That adds every cell of the case-reserve triangle. A case reserve is a balance: older cells were later paid or released." },
          { id: "col", label: ep08M(ep08X.case_col12), hint: "That is the 12-month column: each year's case reserves when it was young. Today each year sits at its latest age." },
          { id: "open", label: ep08M(ep08IncCl.case_total) },
          { id: "ibnr", label: ep08M(ep08IncCl.total_reserve), hint: "That is the IBNR from the incurred chain ladder: money for claims not yet in the case reserves." },
        ],
        y: 560, width: 300,
      }),
    },
    {
      caption: `Incurred minus paid on the latest diagonal: ${ep08Open.join(" + ")} = ${ep08M(ep08IncCl.case_total)}. That is the incurred ledger's head start on paid.`,
      more: {
        title: "Each year's open case reserve",
        text: [
          ...ep08Years.map((y, i) => `AY${y}: ${ep08T.data.incurred[`${y}`].at(-1)} − ${ep08T.data.paid[`${y}`].at(-1)} = ${ep08Open[i]}.`),
          `Total ${ep08M(ep08IncCl.case_total)}. Adding every cell (${ep08M(ep08X.case_all_cells)}) counts the same reserves again at each age, the 12-month column (${ep08M(ep08X.case_col12)}) is the past, and ${ep08M(ep08IncCl.total_reserve)} is IBNR, a different part of the reserve.`,
        ],
      },
      run: async (ctx) => {
        ep08d1State.widget.replaceChildren();
        await ep08Equation(ctx, [...ep08Open.flatMap((c, i) => (i ? ["+", [`${c}`, "case"]] : [[`${c}`, "case"]])), "=", [ep08M(ep08IncCl.case_total), "case"]], { x: 800, y: 620, align: "centre" });
      },
    },
  ],
};

const ep08d2State = { widget: null, checks: null };

/** Decision 2: which projection to trust. */
export const ep08Decision2 = {
  id: "ep08-d2",
  title: "Which do you trust?",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Paid chain ladder: ${ep08M(ep08PaidCl.total_reserve)}`, 150, 130, { size: 32, tone: "paid" });
    sceneText(ctx, ctx.root, `Incurred side: ${ep08M(ep08IncCl.total_with_case)}`, 620, 130, { size: 32, tone: "incurred" });
    sceneText(ctx, ctx.root, `Gap: ${ep08M(ep08Cmp.total_gap)}`, 1120, 130, { size: 32, tone: "reserve" });
    sceneText(ctx, ctx.root, "The 2024 diagonal has the highest paid-to-incurred ratio at every age.", 150, 200, { size: 28, tone: "accent" });
    ep08d2State.widget = ctx.el("g", {});
    const c = ctx.el("g", { style: "opacity:0" });
    ["1. Payments made in 2024 against earlier years at the same age", "2. How many claims were settled by each age, against history",
      "3. Ask claims: did reserving guidance or staff change in 2024?", "4. Then restate the distorted ledger and run it again"]
      .forEach((t, i) => sceneText(ctx, c, t, 150, 320 + i * 70, { size: 30 }));
    ep08d2State.checks = c;
  },
  beats: [
    {
      caption: `Your review shows two answers ${ep08M(ep08Cmp.total_gap)} apart, and one diagonal out of line. The board wants one number.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `The projections disagree by ${ep08M(ep08Cmp.total_gap)}. Which do you trust, and what would you check?`,
      run: (ctx) => decisionChoice(ctx, ep08d2State.widget, {
        prompt: "Which projection do you trust?", answer: "neither",
        options: [
          { id: "avg", label: `The average, ${ep08M(ep08Cmp.average_trap)}: halfway is safe`, hint: "Averaging hides the cause. If one ledger is distorted, half its error stays in the answer. Find out why they differ first." },
          { id: "paid", label: "Paid: cash cannot be wrong", hint: "Cash is objective, but the projection is not: if settlement sped up, old slower factors overstate the young years." },
          { id: "neither", label: "Neither yet: find out what changed in 2024" },
          { id: "inc", label: "Incurred: it is faster and fuller", hint: "Incurred is faster, but case reserves are judgement. If they were set lower in 2024, the incurred projection is too low." },
        ],
        x: 250, y: 280, width: 1100, height: 76, perRow: 1,
      }),
    },
    {
      caption: "Neither yet. Check payments and settlements against history, and ask claims what changed in 2024. The answer says which ledger is distorted.",
      more: {
        title: "What to check, and why not average",
        text: [
          "Faster settlement and weaker case reserves leave the same mark on the paid-to-incurred ratios, but they distort different projections. Only evidence from outside the two triangles separates them.",
          "Payments made in 2024 against what earlier years paid at the same age show whether cash moved faster. The share of claims settled by each age shows whether the settlement rate changed. A conversation with the claims manager shows whether reserving guidance, systems or staff changed.",
          `Averaging, ${ep08M(ep08Cmp.average_trap)}, is tempting because it sits between the two. But if paid is distorted, the right answer is near ${ep08M(ep08IncCl.total_with_case)}; if incurred is, near ${ep08M(ep08PaidCl.total_reserve)}. Halfway is wrong in both cases, and it hides the question.`,
        ],
      },
      run: async (ctx) => {
        ep08d2State.widget.replaceChildren();
        await sceneFadeIn(ctx, ep08d2State.checks, 800);
      },
    },
  ],
};

const ep08d3State = { widget: null };
const ep08L24 = ep08X.link_2024;

/** Decision 3: diagnose a strengthening. */
export const ep08Decision3 = {
  id: "ep08-d3",
  title: "What happened in the incurred ledger?",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, "Link ratios ending in 2024", 150, 110, { size: 30 });
    [["Paid", 760, "paid"], ["Incurred, last month", 1060, "incurred"], ["Incurred, now", 1360, "incurred"]].forEach(([t, x, tone]) => sceneText(ctx, ctx.root, t, x, 170, { anchor: "middle", size: 26, tone }));
    ep08L24.forEach((c, i) => {
      const y = 230 + i * 58;
      sceneText(ctx, ctx.root, `AY${c.year}, ${c.from}→${c.to} months`, 150, y, { size: 28 });
      sceneText(ctx, ctx.root, ep08F(c.paid), 760, y, { anchor: "middle", size: 28, tone: "paid" });
      sceneText(ctx, ctx.root, ep08F(c.inc_before), 1060, y, { anchor: "middle", size: 28, tone: "incurred" });
      sceneText(ctx, ctx.root, `${ep08F(c.inc_after)} ↑`, 1360, y, { anchor: "middle", size: 28, tone: "incurred" });
    });
    ep08d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "After the claims team's year-end review, the triangles are sent again. Paid is unchanged. Every incurred link ratio ending in 2024 has risen.",
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "What most likely happened?",
      run: (ctx) => decisionChoice(ctx, ep08d3State.widget, {
        prompt: "What most likely happened?", answer: "strong",
        options: [
          { id: "cost", label: "Claims cost more in 2024", hint: "Dearer claims would be paid too, and paid ratios did not move. Only the estimates changed." },
          { id: "strong", label: "Case reserves were raised" },
          { id: "fast", label: "Settlement sped up in 2024", hint: "Faster settlement moves paid first, and the paid ratios are identical." },
          { id: "bad", label: "AY2024 is a bad year", hint: "One bad accident year shows in one row. Here a whole diagonal moved: something happened in calendar year 2024." },
        ],
        y: 440, width: 680, perRow: 2,
      }),
    },
    {
      caption: "Case reserves were raised. Incurred moved along one diagonal and paid did not, so only the estimates changed. A new reserving policy, not new claims.",
      more: {
        title: "Reading the pattern",
        text: [
          "Incurred = paid + case reserves. If paid is identical and incurred rose, the case reserves rose. If the rise sits on one diagonal, it happened in one calendar year and touched every accident year: the mark of a change in how claims are reserved.",
          "Dearer claims would show in payments too, sooner or later. A bad accident year would light one row. Faster settlement would move paid. None of those fits.",
          "Reading this as a rise in claims is the trap: the reserve would go up for claims that cost exactly what they did before.",
        ],
      },
      run: async (ctx) => {
        ep08d3State.widget.replaceChildren();
        await ctx.wait(400);
      },
    },
  ],
};
