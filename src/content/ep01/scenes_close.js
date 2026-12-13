/**
 * scenes_close.js — episode 1, scenes 5 and 6: who uses the reserve and why too high or too
 * low both harm; then the Python skill: variables, a list, and a first pandas DataFrame
 * holding the own-damage claim's five events.
 */

import { ep01Crash, ep01Od, ep01Snap, ep01Aed, ep01Event } from "./ep01_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep01Users = [
  ["Accounts", "profit for the year"],
  ["Regulator", "is there enough capital?"],
  ["Pricing", "next year's premiums"],
  ["Management", "plans and dividends"],
];
const ep01s5State = {};
const ep01s5Dec23 = ep01Snap["2023-12-31"];

/** A column of consequences under a heading. @returns {Element} */
function ep01s5Column(ctx, x, heading, tone, lines) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y: 380, width: 640, height: 280, rx: 16, style: `fill:rgba(0,0,0,0.22);stroke:var(--tone-${tone});stroke-width:2` }, g);
  sceneText(ctx, g, heading, x + 30, 430, { size: 32, tone });
  lines.forEach((line, i) => sceneText(ctx, g, `• ${line}`, x + 30, 482 + i * 46, { size: 25 }));
  return g;
}

/** Episode 1, scene 5: who uses the reserve. */
export const ep01Scene5 = {
  id: "ep01-s5",
  title: "Who uses the reserve",
  kind: "film",
  setup(ctx) {
    const users = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: 660, y: 200, width: 280, height: 80, rx: 40, style: "fill:var(--tone-reserve);fill-opacity:0.3;stroke:var(--tone-reserve);stroke-width:3" }, users);
    sceneText(ctx, users, "The reserve", 800, 252, { anchor: "middle", size: 32, tone: "reserve" });
    ep01Users.forEach(([name, use], i) => {
      const x = i < 2 ? 140 : 1100;
      const y = 140 + (i % 2) * 120;
      ctx.el("rect", { x, y, width: 360, height: 96, rx: 14, style: "fill:rgba(255,255,255,0.07);stroke:rgba(255,255,255,0.25)" }, users);
      sceneText(ctx, users, name, x + 24, y + 40, { size: 28, tone: "accent" });
      sceneText(ctx, users, use, x + 24, y + 76, { size: 22 });
      const fromX = i < 2 ? 500 : 1100;
      ctx.el("line", { x1: fromX, y1: y + 48, x2: i < 2 ? 660 : 940, y2: 240, style: "stroke:var(--colour-paper);stroke-opacity:0.4;stroke-width:2" }, users);
    });
    ep01s5State.users = users;
    ep01s5State.low = ep01s5Column(ctx, 140, "Too low", "wrong", ["profit looks better than it is", "money leaves as dividends", "premiums set too cheap", "claims may not all be paid"]);
    ep01s5State.high = ep01s5Column(ctx, 820, "Too high", "case", ["premiums set too dear", "customers go elsewhere", "profit hidden, capital idle", "a wrong picture for everyone"]);
  },
  beats: [
    {
      caption: "Many people read the reserve. The accounts use it for profit, the regulator to check solvency, pricing to set next year's premiums, management to plan.",
      more: {
        title: "Who uses the reserve, and how",
        text: [
          "Accounts: a year's profit is premium earned minus the cost of that year's claims, paid and still to pay. The still-to-pay part is the reserve, so every dirham of reserve is a dirham less profit.",
          "Regulator: an insurer must hold assets that cover its reserves with capital to spare. If reserves are understated, the insurer looks stronger than it is. Pricing: next year's premiums are built from the expected ultimate cost of recent claims. Management: plans, reinsurance and dividends all start from the reserve.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s5State.users, 900),
    },
    {
      caption: "Too low, and profit looks better than it is: money leaves as dividends, premiums are set too cheap, and one day the claims cannot all be paid.",
      more: {
        title: "Too low, with the crash's numbers",
        text: [
          `Suppose on 31 December 2023 the insurer had held only the case reserve for this crash, ${ep01Aed(ep01s5Dec23.case)}, and no IBNR. Its reserve would have been ${ep01Aed(ep01s5Dec23.ibnr)} too low, and its 2023 profit ${ep01Aed(ep01s5Dec23.ibnr)} too high.`,
          "That profit could have been paid out as dividends or used to justify cheaper premiums. The missing money would still be owed, and would show up years later as a loss, when the court's award arrived. Across thousands of claims, the same mistake can make an insurer insolvent.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s5State.low, 700),
    },
    {
      caption: "Too high, and premiums are set too dear, customers leave, and profit and capital sit hidden. The aim is the most accurate estimate: neither cautious nor hopeful.",
      more: {
        title: "Why too high also harms",
        text: [
          "A reserve set too high looks safe, but it is also wrong. It shows less profit than was made, so the owners and the tax authority get a false picture. It ties up capital that could support more business. If pricing believes the inflated costs, premiums rise and good customers leave for cheaper insurers.",
          "Accounting rules and regulators therefore ask for a realistic estimate of the reserve, with any extra margin for safety shown separately and on purpose, not hidden inside it.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s5State.high, 700),
    },
  ],
};

const ep01Df = ep01Crash.dataframe;
const ep01Pays = ep01Od.payments.map((p) => p.paid);
const ep01q = (s) => `"${s}"`;
/** Python lines for a list of values, wrapped after `per` items. */
function ep01PyList(values, indent, per) {
  const out = [];
  for (let i = 0; i < values.length; i += per) out.push(values.slice(i, i + per).join(", "));
  return out.map((s, i) => (i === 0 ? s : `${" ".repeat(indent)}${s}`));
}
const ep01DateLines = ep01PyList(ep01Df.map((r) => ep01q(r.date)), 28, 3);
export const ep01Code1 = [
  "# a cell: type it, then press Shift + Enter",
  `estimate = ${ep01Event("own_damage", "estimate").case}          # a variable`,
  `payments = [${ep01Pays.join(", ")}]    # a list`,
  "print(sum(payments))",
  `# prints ${ep01Od.ultimate}`,
];
export const ep01Code2 = [
  "import pandas as pd",
  "",
  "events = pd.DataFrame({",
  `    "date": pd.to_datetime([${ep01DateLines[0]},`,
  ...ep01DateLines.slice(1).map((l, i, a) => `${l}${i === a.length - 1 ? "])," : ","}`),
  `    "event": [${ep01Df.map((r) => ep01q(r.event)).join(", ")}],`,
  `    "paid": [${ep01Df.map((r) => r.paid).join(", ")}],`,
  `    "case": [${ep01Df.map((r) => r.case).join(", ")}],`,
  "})",
  "print(events[\"paid\"].sum())",
  `# prints ${ep01Crash.dataframe_paid_total}`,
];
const ep01s6State = {};

/** Draw a code card. @returns {Element} */
function ep01s6Card(ctx, lines, top) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: 180, y: top, width: 1240, height: lines.length * 40 + 50, rx: 18, style: "fill:rgba(0,0,0,0.4);stroke:rgba(255,255,255,0.2)" }, g);
  lines.forEach((line, i) => {
    const t = sceneText(ctx, g, line.replace(/ /g, "\u00A0"), 220, top + 50 + i * 40, { size: 24, tone: line.startsWith("#") ? "accent" : undefined });
    t.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
  });
  return g;
}

/** Episode 1, scene 6: hand to code. */
export const ep01Scene6 = {
  id: "ep01-s6",
  title: "From hand to code",
  kind: "film",
  setup(ctx) {
    ep01s6State.one = ep01s6Card(ctx, ep01Code1, 180);
    ep01s6State.two = ep01s6Card(ctx, ep01Code2, 110);
  },
  beats: [
    {
      caption: "In the notebook you install Python and Jupyter, run your first cell, and keep the crash's amounts in a variable and a list.",
      more: {
        title: "Getting started",
        text: [
          "Install Python 3.11 or later from python.org. Then, in a terminal, install the tools with: python -m pip install jupyterlab pandas. Start a notebook with: jupyter lab.",
          "A notebook is a page of cells. Type code in a cell and press Shift + Enter to run it; the output appears underneath. Text after a # is a comment, for people, and Python ignores it.",
          `A variable is a name for a value: estimate = ${ep01Event("own_damage", "estimate").case} stores the handler's estimate. A list holds several values in order, in square brackets: the two own-damage payments. sum adds a list, and print shows the result: ${ep01Pays.join(" + ")} = ${ep01Od.ultimate}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s6State.one, 800),
    },
    {
      caption: `Then your first pandas DataFrame: the own-damage claim's five events, one row each. Adding up the paid column gives ${ep01Aed(ep01Crash.dataframe_paid_total)}, the claim's final cost.`,
      more: {
        title: "The DataFrame, line by line",
        text: [
          "import pandas as pd loads pandas, the table library you will use all course, under the short name pd.",
          "pd.DataFrame builds a table from columns. Each column is a list of the same length: the date of each event (pd.to_datetime turns the text into real dates), what happened, the amount paid that day, and the case reserve left open afterwards.",
          `events["paid"] picks one column and .sum() adds it: ${ep01Df.map((r) => r.paid).join(" + ")} = ${ep01Crash.dataframe_paid_total}. With a real insurer's data the same table has one row per event for every claim, and the same two lines add up the paid of millions of rows.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep01s6State.one, 300);
        await sceneFadeIn(ctx, ep01s6State.two, 800);
      },
    },
  ],
};
