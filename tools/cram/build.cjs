// build.cjs — the actuarial reserving cram sheet. Numbers come from the course's figure file.
const fs = require("fs");
const L = require("./lib.cjs");
const { d, C, W, p, bullet, h, cell, table, box, gap, columns, band, keyTerms, check, grid, image, pageBreak } = L;

const F = JSON.parse(fs.readFileSync(process.argv[2]));
const OUT = process.argv[3];
const IMG = __dirname;
const T = F.tiny;
const n = (v, k = 0) => Number(v).toLocaleString("en-GB", { minimumFractionDigits: k, maximumFractionDigits: k });
const f4 = (v) => n(v, 4), m2 = (v) => n(v, 2);
const row = (key, y) => T[key].rows.find((r) => r.year === y);
const pct = (v) => T.mack.rows.find((r) => r.year === v);
const BW = W / 2 - 160;

/* ---------------------------------------------------------------- cover */
const tiles = [["CH. 1–3", "Claims to triangles", "Accident, Claims Desk, Grid"], ["CH. 4–5", "The chain ladder", "Ladder, Horizon"], ["CH. 6–7", "Priors: BF and Cape Cod", "Compass, Cape"], ["CH. 8–9", "All the data", "Two Ledgers, Price Tag"],
  ["CH. 10–11", "How sure are we?", "Fog, Thousand Futures"], ["CH. 12–13", "Accounts and monitoring", "Balance Sheet, Check-up"], ["CH. 14 + ★", "Traps and the capstone", "Repair Shop, a real review"], ["EXTRAS", "Formula sheet", "Notes"]];
const tw = W / 4;
const white = { style: d.BorderStyle.SINGLE, size: 18, color: "FFFFFF" };
const tileRow = (items) => new d.TableRow({ children: items.map(([a, b, c]) => cell([p(a, { color: C.gold, size: 15, bold: true, after: 20 }), p(b, { color: "FFFFFF", size: 21, bold: true, after: 10 }), p(c, { color: "C9D6E8", size: 15, after: 0 })], tw, { fill: C.blue, margins: { top: 140, bottom: 140, left: 160, right: 120 }, borders: { top: white, bottom: white, left: white, right: white } })) });
const cover = [
  table([new d.TableRow({ children: [cell([
    p("ACTUARIAL RESERVING WITH PYTHON  |  SELF-STUDY", { color: C.gold, size: 17, bold: true, after: 500 }),
    p("Motor Reserving", { color: "FFFFFF", size: 76, bold: true, after: 0 }),
    p("Cram Sheet", { color: "FFFFFF", size: 76, bold: true, after: 240 }),
    new d.Paragraph({ children: [], border: { bottom: { style: d.BorderStyle.SINGLE, size: 12, color: C.gold, space: 1 } }, spacing: { after: 200 } }),
    p("From the road to the reserve report", { color: C.gold, size: 34, bold: true, after: 60 }),
    p("Companion to the 14-episode film-style course", { color: "E5ECF5", size: 20, after: 220 }),
    p("Every method, worked number and trap from the course on a few pages, for revision before an exam, an interview or a reserve review.", { color: "C9D6E8", size: 19, italics: true, after: 900 }),
  ], W, { fill: C.navy, margins: { top: 700, bottom: 400, left: 700, right: 700 } })] })], [W]),
  gap(),
  p("FOURTEEN CHAPTERS, A CAPSTONE AND A FORMULA SHEET", { color: C.navy, size: 17, bold: true, after: 60 }),
  table([tileRow(tiles.slice(0, 4)), tileRow(tiles.slice(4))], [tw, tw, tw, tw]),
  gap(),
  image(`${IMG}/journey.png`, 700, 100),
  p("[Your name]", { color: C.grey, size: 22, before: 160, after: 0 }),
  new d.Paragraph({ children: [], border: { bottom: { style: d.BorderStyle.SINGLE, size: 6, color: C.grey, space: 1 } }, spacing: { after: 60 } }),
  p("Write your name above. Keep this sheet with your course notes.", { size: 15, color: C.grey }),
];

/* ---------------------------------------------------------------- welcome and contents */
const titleBand = (title, sub) => [table([new d.TableRow({ children: [cell([p(title, { color: "FFFFFF", size: 32, bold: true, after: 20 }), p(sub, { color: "C9D6E8", size: 19, italics: true, after: 0 })], W, { fill: C.navy, margins: { top: 140, bottom: 140, left: 240, right: 200 } })] })], [W]), gap()];
const lw = W / 5;
const legend = table([new d.TableRow({ children: [["KEY IDEA", "The big point", C.navy, C.paleBlue], ["REMEMBER", "Worth learning by heart", C.amber, C.paleAmber], ["WORKED EXAMPLE", "Real numbers from the course", C.green, C.paleGreen], ["WATCH OUT", "A classic mistake", C.red, C.paleRed], ["TRY IT", "Self-check, answer below", C.sky, C.paleSky]]
  .map(([a, b, col, fill]) => cell([p(a, { color: col, size: 15, bold: true, after: 10 }), p(b, { size: 16, after: 0 })], lw, { fill, borders: { top: L.none, bottom: L.none, right: { style: d.BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, left: { style: d.BorderStyle.SINGLE, size: 30, color: col } } })) })], [lw, lw, lw, lw, lw]);
const contents = [
  pageBreak(),
  ...titleBand("Welcome and contents", "Fourteen episodes and a capstone, one chapter each, for revision"),
  box("key", [p("HOW TO USE THIS CRAM SHEET", { bold: true, size: 17, color: C.navy, after: 40 }),
    bullet("Read one part at a time, then cover the **TRY IT** answers and work them out yourself."),
    bullet("One chapter per episode: the ideas in two columns, a **Python** card, what you can now do, the episode’s own **lines to remember** and **key terms** (word for word), and a **Check yourself** quiz."),
    bullet("Every number is the course's own: the **Tiny Triangle** (a small motor book, AED thousands, by pencil) and a **real US motor book** from the CAS Loss Reserving Database (US$ thousands)."),
    bullet("Figures follow the course's **rounding rule**: factors to 4 decimals and amounts to 2 at every step, so a calculator gives exactly the figure shown."),
    bullet("The last page is a **formula sheet** with space for notes. Regulatory points are as of " + F.as_of + ".")], W),
  p("You follow **one car crash** from the road to the board: why reserves exist and how claims become a **triangle** (chapters 1–3), the **chain ladder** and its tail (4–5), methods that use a **prior loss ratio** (6–7), **paid against incurred** and **inflation** (8–9), how **uncertain** the answer is (10–11), the number in the **accounts** and how to **monitor** it (12–13), the classic **traps** (14), and a real back-tested review (capstone).", { before: 60 }),
  h("Contents"),
  grid(["Ch.", "Station", "Chapter", "What you will revise"], [
    ["1", "The Accident", "Why reserves exist", "Paid, case, IBNR, ultimate; the life of a claim; short and long tail"],
    ["2", "The Claims Desk", "From claims data to triangles", "Origin periods, development age, incremental and cumulative"],
    ["3", "The Grid", "Reading a triangle", "Link ratios, heatmaps, calendar-year effects, paid-to-incurred"],
    ["4", "The Ladder", "The chain ladder", "Volume-weighted factors, CDFs, ultimates, reserves"],
    ["5", "The Horizon", "Choosing factors and the tail", "Selection, outliers, logarithms, least squares, the tail"],
    ["6", "The Compass", "ELR and Bornhuetter-Ferguson", "The ELR method, BF, credibility, Benktander"],
    ["7", "The Cape", "Cape Cod", "Used-up premium, the Cape Cod ELR, on-level premium"],
    ["8", "The Two Ledgers", "Paid versus incurred", "Case-reserve changes, Berquist-Sherman, Munich chain ladder"],
    ["9", "The Price Tag", "Counts, severity and inflation", "Frequency, severity, indexing by payment year"],
    ["10", "The Fog", "The Mack model", "Variance, standard error, process and parameter error"],
    ["11", "The Thousand Futures", "Bootstrapping", "Simulation, the ODP model, percentiles"],
    ["12", "The Balance Sheet", "From reserve to balance sheet", "Cash flows, discounting, IFRS 17, risk margins"],
    ["13", "The Check-up", "Actual versus expected", "A vs E, roll-forward, run-off, back-testing"],
    ["14", "The Repair Shop", "Traps and failures", "Diagnosis, sensitivity tests, the reserve memo"],
    ["★", "Capstone", "A real reserve review", "Every method on a real book, against the held-back outcome"],
    ["", "", "Formula sheet", "Every formula with a course example, and notes"],
  ], [600, 2000, 3000, 4866], { boldFirst: true, size: 16 }),
  h("How to read the boxes"),
  legend,
];

/* ---------------------------------------------------------------- chapters, one per episode */
const SHEETS = JSON.parse(fs.readFileSync(`${IMG}/sheets.json`));
const specs = [...require("./chapters_a.cjs")(F), ...require("./chapters_b.cjs")(F), ...require("./chapters_c.cjs")(F)];

/** One block of a chapter column: a string, ["h"|"b"|"p", text], ["box", kind, paras] or ["img", name, w, h]. */
function blk(x, width) {
  if (typeof x === "string") return p(x);
  const [kind, a, b, c] = x;
  if (kind === "h") return h(a);
  if (kind === "b") return bullet(a);
  if (kind === "p") return p(a);
  if (kind === "img") return image(`${IMG}/${a}.png`, b, c);
  if (kind === "box") return box(a, b.map((t) => (typeof t === "string" ? t : p(t.text, { color: C.grey }))), width);
  throw new Error("unknown block " + kind);
}
function withGaps(blocks, width) {
  const out = [];
  blocks.forEach((x, i) => { out.push(blk(x, width)); if (Array.isArray(x) && x[0] === "box" && i < blocks.length - 1) out.push(gap()); });
  return out;
}
const chapterPages = specs.map((sp) => {
  const sheet = SHEETS.find((e) => e.number === sp.n);
  const title = sp.title || sheet.title.replace(/^./, (c) => c.toUpperCase());
  const out = [pageBreak(), ...band(sp.n === 15 ? "★" : sp.n, title, sp.sub, sp.inThis), columns(withGaps(sp.left, BW), withGaps(sp.right, BW))];
  if (sp.code) out.push(gap(), L.code(sp.code, W, "PYTHON IN ONE GLANCE"));
  if (sheet) out.push(...L.outcomes(sheet.outcomes), ...L.sheetLines(sheet.lines), ...keyTerms(sheet.terms.map((t) => [t.term, t.definition])));
  out.push(gap(), ...check(sp.check, sp.answers));
  return out;
}).flat();

/* figures the formula sheet uses */
const cl = T.paid_cl, f1 = cl.factors[0], ay24 = row("paid_cl", 2024), bf24 = T.bf.rows.find((r) => r.year === 2024);
const cc = T.cape_cod, mk = T.mack, cf = T.cash_flows, pv = T.pv_end_year, lic = F.ep12.lic;

/* ---------------------------------------------------------------- formula sheet */
const formulas = [
  pageBreak(),
  ...titleBand("Formula sheet", "Every formula from the course, and a quick reference"),
  grid(["Idea", "Formula or rule", "Example from the course"], [
    ["Ultimate", "paid + case + IBNR;  incurred = paid + case", "120 + 30 + 15 = 165"],
    ["Link ratio", "Cᵢ,ⱼ₊₁ ÷ Cᵢ,ⱼ", `203 ÷ 180 = ${f4(T.link_ratios["2022_24"])}`],
    ["Age-to-age factor", "Σ later column ÷ Σ earlier column", `${f1.num} ÷ ${f1.den} = ${f4(f1.f)}`],
    ["CDF", "product of the remaining factors", `1.5 × 1.1 × 1.05 = ${f4(cl.cdf["12"])}`],
    ["Ultimate, reserve", "latest × CDF;  ultimate − latest", `160 × ${f4(ay24.cdf)} = ${m2(ay24.ultimate)}`],
    ["Percentage developed", "1 ÷ CDF", `1 ÷ ${f4(ay24.cdf)} = ${n(100 / ay24.cdf, 1)}%`],
    ["Tail (exponential)", "ln(f − 1) = a + b·k; tail = Π fitted factors", `a ${f4(T.tail.a)}, b ${f4(T.tail.b)}, tail ${f4(T.tail.tail)}`],
    ["ELR method", "ELR × premium − paid", `0.80 × 250 − 168 = ${m2(T.plants.ay2021_elr_reserve)}`],
    ["Bornhuetter-Ferguson", "(1 − 1 ÷ CDF) × ELR × premium", `${f4(bf24.unpaid)} × ${m2(bf24.expected)} = ${m2(bf24.reserve)}`],
    ["Credibility", "BF = Z × CL + (1 − Z) × ELR,  Z = 1 ÷ CDF", `Z for AY2024 = ${f4(bf24.z)}`],
    ["Cape Cod", "Σ paid ÷ Σ (premium ÷ CDF)", `${cc.total_paid} ÷ ${m2(cc.total_used)} = ${f4(cc.elr)}`],
    ["Severity", "ultimate ÷ ultimate count", `277.20 ÷ 32.67 = ${m2(T.severity["2024"])}`],
    ["Inflation", "amount × (1 + i)ᵗ by payment year", `100 × 1.05³ = ${m2(T.inflation.result)}`],
    ["Mack σ²", "Σ (Cⱼ₊₁ − f·Cⱼ)² ÷ Cⱼ, ÷ (n − 1)", `12→24: ${f4(mk.sigma2[0])}`],
    ["Mack mse (one year)", "Ĉ² Σ (σ² ÷ f²)(1 ÷ Ĉₖ + 1 ÷ ΣCₖ)", `total SE ${m2(mk.total_se)}`],
    ["Pearson residual", "(actual − expected) ÷ √expected", `φ ${n(F.ep11.tiny.phi, 4)} (Tiny Triangle)`],
    ["Present value", "Σ CF ÷ (1 + r)ᵗ", `${m2(cf.flows["2025"])} ÷ 1.03 = ${m2(pv.terms[0].pv)}`],
    ["Duration", "Σ t × PV ÷ Σ PV", `${n(T.duration.duration, 2)} years`],
    ["IFRS 17 LIC", "discounted best estimate + risk adjustment", `${m2(lic.best_estimate)} + ${m2(lic.ra)} = ${m2(lic.total)}`],
    ["A vs E", "actual − expected", `${T.ave.actual} − ${m2(T.ave.expected)} = +${m2(T.ave.difference)}`],
  ], [2000, 4300, 4166], { boldFirst: true, size: 16 }),
  h("Notes"),
  table(Array.from({ length: 6 }, () => new d.TableRow({ height: { value: 420, rule: d.HeightRule.EXACT }, children: [cell([p("", { after: 0 })], W, { borders: { top: L.none, left: L.none, right: L.none, bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line } } })] })), [W]),
];

/* ---------------------------------------------------------------- document */
const header = new d.Header({ children: [new d.Paragraph({ children: [
  new d.TextRun({ text: "From the road to the reserve report", bold: true, color: C.navy, size: 16, font: L.FONT }),
  new d.TextRun({ text: "  ·  Motor reserving", color: C.grey, size: 16, font: L.FONT }),
  new d.TextRun({ children: [new d.PositionalTab({ alignment: d.PositionalTabAlignment.RIGHT, relativeTo: d.PositionalTabRelativeTo.MARGIN, leader: d.PositionalTabLeader.NONE }), "Cram sheet"], color: C.grey, size: 16, font: L.FONT }),
], border: { bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line, space: 4 } } })] });
const footer = new d.Footer({ children: [new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [
  new d.TextRun({ text: "Personal study notes  |  Page ", color: C.grey, size: 15, font: L.FONT }),
  new d.TextRun({ children: [d.PageNumber.CURRENT], color: C.navy, bold: true, size: 15, font: L.FONT }),
] })] });

const doc = new d.Document({
  creator: "Actuarial reserving course", title: "Motor Reserving Cram Sheet", description: "Revision companion to Actuarial Reserving with Python",
  styles: { default: { document: { run: { font: L.FONT, size: 19 } } } },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: d.LevelFormat.BULLET, text: "•", alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 280, hanging: 200 } }, run: { color: C.blue } } }] }] },
  sections: [
    { properties: { page: { margin: { top: 700, bottom: 700, left: 864, right: 864 } }, titlePage: true }, headers: { default: header, first: new d.Header({ children: [] }) }, footers: { default: footer, first: new d.Footer({ children: [] }) },
      children: [...cover, ...contents, ...chapterPages, ...formulas] },
  ],
});
d.Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("wrote", OUT); });
