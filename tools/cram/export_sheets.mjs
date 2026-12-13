// export_sheets.mjs — dump every episode's title, cheat-sheet lines, terms and the module
// design's outcomes to JSON, so the cram sheet quotes the course word for word.
import fs from "node:fs";
import path from "node:path";
import { coursePlayableEpisodes } from "../../src/content/course/catalogue.js";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const designs = fs.readdirSync(path.join(root, "design/modules")).filter((f) => /^\d\d-/.test(f));
const out = coursePlayableEpisodes.map((ep) => {
  const file = designs.find((f) => f.startsWith(String(ep.number).padStart(2, "0")));
  const md = file ? fs.readFileSync(path.join(root, "design/modules", file), "utf8") : "";
  const block = (md.split(/^## Outcomes/m)[1] || "").split(/^## /m)[0];
  const outcomes = [];
  for (const line of block.split("\n")) {
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) outcomes.push(line.replace(/^\s*([-*]|\d+\.)\s+/, "").trim());
    else if (line.trim() && outcomes.length && /^\s+/.test(line)) outcomes[outcomes.length - 1] += " " + line.trim();
  }
  return {
    number: ep.number, id: ep.id, title: ep.title, scenes: ep.scenes.length,
    pages: ep.scenes.reduce((s, sc) => s + sc.beats.length, 0),
    lines: ep.sheet.lines.map((l) => ({ text: l.parts.map((x) => x.text).join(""), note: l.note })),
    terms: ep.sheet.terms, outcomes,
  };
});
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log("exported", out.length, "episodes");
