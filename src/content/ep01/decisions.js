/**
 * decisions.js — episode 1's first three decision points: sort motor claims into short-tail
 * and long-tail; split the crash on 31 March 2023 into paid, case reserve and IBNR (drag onto
 * three labelled slots: "Where does this amount belong?"); and pick out the pure IBNR.
 */

import { ep01Snap, ep01Inj, ep01Od, ep01Aed, ep01Date, ep01Equation, ep01UltPieces } from "./ep01_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

/**
 * The split drag: amounts down the left, each with what it is, and three slots on the right.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} root The widget group.
 * @param {{id: string, amount: number, title: string, note: string, slot: string, hint: string}[]} rows Amounts.
 * @returns {Object} The drag interaction.
 */
export function ep01SplitDrag(ctx, root, rows) {
  const top = rows.length > 3 ? 170 : 210;
  const step = rows.length > 3 ? 92 : 120;
  const items = rows.map((r, i) => {
    const label = ep01Aed(r.amount);
    return { id: r.id, label, x: 730, y: top + i * step - 8, width: label.length * 25 + 24, height: 64 };
  });
  const slotY = rows.length > 3 ? 160 : 170;
  const targets = [
    { id: "paid", label: "Paid", colour: "var(--tone-paid)" },
    { id: "case", label: "Case reserve", colour: "var(--tone-case)" },
    { id: "ibnr", label: "IBNR", colour: "var(--tone-ibnr)" },
  ].map((t, i) => ({ ...t, x: 850, y: slotY + i * 130, width: 710, height: 110 }));
  const pairs = Object.fromEntries(rows.map((r) => [r.id, r.slot]));
  return {
    type: "drag", root, items, targets, pairs, answer: pairs, multi: true,
    hintFor: (id) => rows.find((r) => r.id === id).hint,
  };
}

/** Draw the descriptions beside the tokens. @returns {Element} */
export function ep01SplitRows(ctx, rows, heading) {
  const g = ctx.el("g", {});
  sceneText(ctx, g, heading, 60, 100, { size: 32, tone: "accent" });
  const top = rows.length > 3 ? 170 : 210;
  const step = rows.length > 3 ? 92 : 120;
  rows.forEach((r, i) => {
    sceneText(ctx, g, r.title, 60, top + i * step - 10, { size: 26 });
    sceneText(ctx, g, r.note, 60, top + i * step + 20, { size: 21, cls: "scene-note" });
  });
  return g;
}

const ep01d1State = { widget: null };
const ep01d1Items = [
  { id: "repair", label: "Car repair", slot: "short", hint: "A car repair is quoted, done and paid within weeks: its whole cost is known quickly." },
  { id: "glass", label: "Windscreen", slot: "short", hint: "A windscreen is replaced in a day and paid at once. Quick and certain is short-tail." },
  { id: "injury", label: "Injury", slot: "long", hint: "Injuries need time: recovery is watched, lawyers negotiate, courts decide. That takes years." },
  { id: "diya", label: "Blood money", slot: "long", hint: "Blood money (diya) often follows a court case, so it can take years to be decided and paid." },
];

/** Decision 1: short-tail or long-tail. */
export const ep01Decision1 = {
  id: "ep01-d1",
  title: "Short or long?",
  kind: "decision",
  setup(ctx) { ep01d1State.widget = ctx.el("g", {}); },
  beats: [
    {
      caption: "Sort these motor claims. Which settle in months, and which can stay open for years? Drag each one into its slot.",
      run: (ctx) => {
        const pairs = Object.fromEntries(ep01d1Items.map((it) => [it.id, it.slot]));
        return ctx.ask({
          type: "drag", root: ep01d1State.widget, multi: true, pairs, answer: pairs,
          items: ep01d1Items.map((it, i) => ({ id: it.id, label: it.label, x: 250 + i * 365, y: 560, width: 320, height: 70 })),
          targets: [
            { id: "short", label: "Short-tail", colour: "var(--tone-paid)", x: 250, y: 150, width: 1100, height: 130 },
            { id: "long", label: "Long-tail", colour: "var(--tone-ibnr)", x: 250, y: 320, width: 1100, height: 130 },
          ],
          hintFor: (id) => ep01d1Items.find((it) => it.id === id).hint,
        });
      },
    },
    {
      caption: `Repairs and windscreens are short-tail, like the own damage closed in ${ep01Od.life_days} days. Injury and blood money are long-tail, like the injury open for ${ep01Aed(ep01Inj.life_days)} days.`,
      more: {
        title: "Why the tail matters for the reserve",
        text: [
          "For a short-tail claim, the reserve on any valuation date is small and close to right: the claim was reported quickly, the handler's estimate rests on a garage quote, and payment follows within weeks.",
          "For a long-tail claim, the reserve is large and uncertain for years: the claim may not be reported for months, the estimate depends on medical reports and court decisions, and each can move it a long way. Most of a motor insurer's reserve, and most of its uncertainty, sits in its long-tail claims.",
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
  ],
};

const ep01Mar = ep01Snap["2023-03-31"];
const ep01d2Rows = [
  { id: "odCase", amount: ep01Mar.parts.own_damage.case, slot: "case", title: "Own damage: the handler's estimate", note: "claim reported on 4 March; nothing paid yet",
    hint: "Nothing has been paid yet. This is a handler's written estimate on a claim the insurer knows about." },
  { id: "odMore", amount: ep01Mar.parts.own_damage.ibner, slot: "ibnr", title: "Own damage: car hire still to come", note: "in no estimate yet (we know it with hindsight)",
    hint: "Not paid, and in no handler's estimate: it is cost the files do not show yet." },
  { id: "injury", amount: ep01Mar.parts.injury.pure_ibnr, slot: "ibnr", title: "Injury: the whole claim", note: `nobody reports it until ${ep01Date(ep01Inj.reported, true)}`,
    hint: "No handler can set an estimate for a claim nobody has reported. Owed but unknown is IBNR." },
];
const ep01d2State = { rows: null, widget: null };

/** Decision 2: the crash on 31 March 2023. */
export const ep01Decision2 = {
  id: "ep01-d2",
  title: "Rewind to 31 March 2023",
  kind: "decision",
  setup(ctx) {
    ep01d2State.rows = ep01SplitRows(ctx, ep01d2Rows, "The crash on 31 March 2023, in AED");
    ep01d2State.rows.style.opacity = "0";
    ep01d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Rewind to 31 March 2023, four weeks after the crash. Here is everything the crash will cost that is still unpaid on that day.",
      run: (ctx) => sceneFadeIn(ctx, ep01d2State.rows, 700),
    },
    {
      caption: "Where does each amount belong? Drag it into paid, case reserve or IBNR.",
      run: (ctx) => ctx.ask(ep01SplitDrag(ctx, ep01d2State.widget, ep01d2Rows)),
    },
    {
      caption: `Paid ${ep01Aed(ep01Mar.paid)}, case reserve ${ep01Aed(ep01Mar.case)}, IBNR ${ep01Aed(ep01Mar.ibnr)}. Almost all of the crash's cost is still invisible to the claim files on this day.`,
      more: {
        title: "The split on 31 March 2023",
        text: [
          `Paid: nothing yet, ${ep01Aed(ep01Mar.paid)}. Case reserve: the own-damage estimate, ${ep01Aed(ep01Mar.case)}. IBNR: the car hire nobody has estimated, ${ep01Aed(ep01Mar.ibner)}, plus the injury nobody has reported, ${ep01Aed(ep01Mar.pure_ibnr)}: ${ep01Aed(ep01Mar.ibner)} + ${ep01Aed(ep01Mar.pure_ibnr)} = ${ep01Aed(ep01Mar.ibnr)}.`,
          `Ultimate = ${ep01Aed(ep01Mar.paid)} + ${ep01Aed(ep01Mar.case)} + ${ep01Aed(ep01Mar.ibnr)} = ${ep01Aed(ep01Mar.ultimate)}. Incurred, paid plus case, is only ${ep01Aed(ep01Mar.incurred)}: a reserve built from the claim files alone would be far too low.`,
        ],
      },
      run: (ctx) => ep01Equation(ctx, ["Ultimate", "=", ...ep01UltPieces(ep01Mar)], { x: 800, y: 620, align: "centre" }),
    },
  ],
};

const ep01d3State = { widget: null };

/** Decision 3: which IBNR amount is pure IBNR. */
export const ep01Decision3 = {
  id: "ep01-d3",
  title: "Which is pure IBNR?",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, "On 31 March 2023 (AED)", 380, 110, { size: 30, tone: "accent" });
    ep01d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Two amounts went into IBNR on 31 March 2023. Which of these is pure IBNR?",
      run: (ctx) => decisionChoice(ctx, ep01d3State.widget, {
        prompt: "Which amount is pure IBNR?", answer: "injury",
        options: [
          { id: "odMore", label: `${ep01Aed(ep01Mar.ibner)}: car hire to come on the own damage`, hint: "The own-damage claim was reported on 4 March. Extra cost on a reported claim is IBNER." },
          { id: "injury", label: `${ep01Aed(ep01Mar.pure_ibnr)}: the injury, not yet reported` },
          { id: "odCase", label: `${ep01Aed(ep01Mar.case)}: the handler's own-damage estimate`, hint: "That one is in a claim file: a case reserve, not IBNR at all." },
          { id: "both", label: "Both IBNR amounts", hint: "Only one of them belongs to a claim nobody has reported. The other is more cost on a known claim." },
        ],
        x: 380, y: 150, width: 840, height: 92, perRow: 1,
      }),
    },
    {
      caption: `${ep01Aed(ep01Mar.pure_ibnr)} is pure IBNR: the injury had happened but nobody had reported it. The ${ep01Aed(ep01Mar.ibner)} is IBNER, more cost on a claim already reported.`,
      more: {
        title: "Telling IBNER from pure IBNR",
        text: [
          "Ask one question: has the claim been reported by the valuation date? If not, all of its cost is pure IBNR. If it has, the handler's estimate is the case reserve, and anything the claim will cost beyond paid plus that estimate is IBNER.",
          `On 31 March 2023 the injury had not been reported (its letter came on ${ep01Date(ep01Inj.reported)}), so its ${ep01Aed(ep01Mar.pure_ibnr)} is pure IBNR. The own damage had been reported on ${ep01Date(ep01Od.reported)}, so the car hire nobody had estimated, ${ep01Aed(ep01Mar.ibner)}, is IBNER.`,
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
  ],
};
