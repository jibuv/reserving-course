/**
 * decisions_b.js — episode 1's decisions 4 and 5: split the crash again on the book's
 * valuation date, 31 December 2024; and spot the error when a colleague reads incurred as
 * ultimate for the 2023 claims.
 */

import { ep01Snap, ep01Inj, ep01Crash, ep01Aed, ep01Date, ep01Equation, ep01UltPieces, ep01Latest, ep01Case, ep01K } from "./ep01_world.js";
import { ep01SplitDrag, ep01SplitRows } from "./decisions.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep01Dec24 = ep01Snap["2024-12-31"];
const ep01InjPaid = ep01Inj.payments;
const ep01d4Rows = [
  { id: "od", amount: ep01Dec24.parts.own_damage.paid, slot: "paid", title: "Own damage: repair and car hire", note: "claim closed in May 2023",
    hint: "That money left the insurer's account in 2023. Money already handed over is paid." },
  { id: "med", amount: ep01InjPaid[0].paid, slot: "paid", title: "Injury: medical bills", note: `settled on ${ep01Date(ep01InjPaid[0].date)}`,
    hint: "These bills were settled in October 2023. A settled bill is paid, not reserved." },
  { id: "earn", amount: ep01InjPaid[1].paid, slot: "paid", title: "Injury: loss of earnings", note: `settled on ${ep01Date(ep01InjPaid[1].date)}`,
    hint: "This was handed over in August 2024, before the valuation date: it is paid." },
  { id: "case", amount: ep01Dec24.parts.injury.case, slot: "case", title: "Injury: the handler's estimate still to pay", note: "written in the claim file",
    hint: "This is the handler's written estimate on a reported claim: that is a case reserve." },
  { id: "more", amount: ep01Dec24.parts.injury.ibner, slot: "ibnr", title: "Injury: the award above that estimate", note: "known only with hindsight",
    hint: "Nobody has paid it or written it down yet. Owed but in no claim file is IBNR (here IBNER)." },
];
const ep01d4State = { rows: null, widget: null };
const ep01SnapDates = ["2023-03-31", "2023-12-31", "2024-12-31"];

/** Decision 4: the crash on 31 December 2024. */
export const ep01Decision4 = {
  id: "ep01-d4",
  title: "31 December 2024",
  kind: "decision",
  setup(ctx) {
    ep01d4State.rows = ep01SplitRows(ctx, ep01d4Rows, "The crash on 31 December 2024, in AED");
    ep01d4State.rows.style.opacity = "0";
    ep01d4State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Now jump to the small motor book's valuation date, 31 December 2024. This is the crash's file on that day, with one amount only hindsight can see.",
      run: (ctx) => sceneFadeIn(ctx, ep01d4State.rows, 700),
    },
    {
      caption: "Where does each amount belong? Drag it into paid, case reserve or IBNR.",
      run: (ctx) => ctx.ask(ep01SplitDrag(ctx, ep01d4State.widget, ep01d4Rows)),
    },
    {
      caption: `Paid ${ep01Aed(ep01Dec24.paid)}, case reserve ${ep01Aed(ep01Dec24.case)}, IBNR ${ep01Aed(ep01Dec24.ibnr)}: again ${ep01Aed(ep01Dec24.ultimate)}. The ultimate stays put; only its split moves as bills are paid and estimates change.`,
      more: {
        title: "One ultimate, four splits",
        text: [
          ...ep01SnapDates.map((iso) => {
            const s = ep01Snap[iso];
            return `${ep01Date(iso)}: paid ${ep01Aed(s.paid)} + case reserve ${ep01Aed(s.case)} + IBNR ${ep01Aed(s.ibnr)} = ${ep01Aed(s.ultimate)}.`;
          }),
          `${ep01Date(ep01Inj.settled)}, at settlement: paid ${ep01Aed(ep01Crash.ultimate)}, nothing in case reserve or IBNR. Over time IBNR turns into case reserve as claims are reported and estimated, and case reserve turns into paid as bills are settled. The reserve shrinks to zero; the ultimate, with hindsight, never moved.`,
        ],
      },
      run: (ctx) => ep01Equation(ctx, ["Ultimate", "=", ...ep01UltPieces(ep01Dec24)], { x: 800, y: 630, align: "centre" }),
    },
  ],
};

const ep01d5State = { widget: null };
const ep01P23 = ep01Latest("paid", 2023);
const ep01C23 = ep01Case["2023"];
const ep01I23 = ep01Latest("incurred", 2023);
const ep01d5Lines = [
  { id: "l1", label: `1. Paid so far, 2023 claims: ${ep01K(ep01P23)}` },
  { id: "l2", label: `2. Case reserves, 2023 claims: ${ep01K(ep01C23)}` },
  { id: "l3", label: `3. Incurred: ${ep01K(ep01P23)} + ${ep01K(ep01C23)} = ${ep01K(ep01I23)}` },
  { id: "l4", label: `4. Ultimate of the 2023 claims: ${ep01K(ep01I23)}` },
];

/** Decision 5: incurred is not ultimate. */
export const ep01Decision5 = {
  id: "ep01-d5",
  title: "Incurred is not ultimate",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `The 2023 claims on 31 December 2024: paid ${ep01K(ep01P23)} · case reserves ${ep01K(ep01C23)} (AED thousands)`, 200, 105, { size: 26, tone: "accent" });
    ep01d5State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Back to the small motor book on 31 December 2024. A colleague works out the ultimate of the 2023 claims, in AED thousands. One line is wrong.",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Which line holds the mistake?",
      run: (ctx) => decisionChoice(ctx, ep01d5State.widget, {
        prompt: "Which line holds the mistake?", answer: "l4",
        options: ep01d5Lines.map((l) => ({
          ...l,
          hint: l.id === "l3" ? "Paid plus case reserves is exactly incurred. Look at what was done with it next." : "That figure is copied correctly from the book's table.",
        })),
        x: 380, y: 140, width: 840, height: 92, perRow: 1,
      }),
    },
    {
      caption: `Line 4. Incurred is not ultimate: the 2023 claims still need IBNR on top of ${ep01K(ep01I23)}, for late reports and estimates that grow. Estimating it is what the methods ahead do.`,
      more: {
        title: "The trap, and why it matters",
        text: [
          `Incurred, ${ep01K(ep01P23)} + ${ep01K(ep01C23)} = ${ep01K(ep01I23)}, is everything paid or written in a claim file for the 2023 crashes by 31 December 2024. It is a floor, not the final cost.`,
          `The crash you followed shows why: on 31 December 2024 its incurred was ${ep01Aed(ep01Dec24.incurred)} dirhams, its ultimate ${ep01Aed(ep01Dec24.ultimate)}. Across a whole year there are also claims still unreported. Using incurred as ultimate sets IBNR to zero, and a reserve that ignores IBNR is too low.`,
        ],
      },
      run: async (ctx) => { await ctx.wait(300); },
    },
  ],
};
