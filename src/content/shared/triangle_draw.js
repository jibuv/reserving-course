/**
 * triangle_draw.js — one way to draw a claims triangle in every episode: accident years down
 * the left, ages across the top, the unit under the title, observed cells solid, projected
 * cells outlined. It can light a row, a column, a diagonal or one cell, and fill a cell with
 * a counting number. Everything is drawn through `ctx`, so a page rebuilds when the learner
 * steps back. Colours are the course-wide data tones (styles/worlds.css).
 */

import { resText } from "./reserving_math.js";

/**
 * Draw a triangle.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, years: number[], ages: number[], values: Object<string, number[]>,
 *   title?: string, unit?: string, places?: number, tone?: string, cellW?: number, cellH?: number,
 *   size?: number}} spec Top-left of the first cell, labels, values by year.
 * @returns {Object} The drawing: `cell(year, j)`, `fill`, `light`, `clearLights`, `geometry`.
 */
export function triangleDraw(ctx, parent, spec) {
  const cellW = spec.cellW || 170;
  const cellH = spec.cellH || 74;
  const size = spec.size || 32;
  const places = spec.places === undefined ? 0 : spec.places;
  const group = ctx.el("g", { class: "tri" }, parent);
  const lights = ctx.el("g", { class: "tri-lights" }, group);
  const cellsLayer = ctx.el("g", { class: "tri-cells" }, group);
  const cells = new Map();
  const xOf = (j) => spec.x + j * cellW;
  const yOf = (i) => spec.y + i * cellH;
  const text = (content, x, y, style, cls = "scene-label") => {
    const node = ctx.el("text", { class: cls, x, y, "text-anchor": "middle", style }, group);
    node.textContent = content;
    return node;
  };
  if (spec.title) {
    const t = ctx.el("text", { class: "scene-label", x: spec.x - 150, y: spec.y - 92, style: "font-size:30px" }, group);
    t.textContent = spec.title;
  }
  if (spec.unit) {
    const u = ctx.el("text", { class: "scene-note", x: spec.x - 150, y: spec.y - 62 }, group);
    u.textContent = spec.unit;
  }
  spec.ages.forEach((age, j) => text(`${age}`, xOf(j) + cellW / 2, spec.y - 20, "font-size:26px;opacity:0.8"));
  const agesNote = ctx.el("text", { class: "scene-note", x: xOf(spec.ages.length) + 14, y: spec.y - 20 }, group);
  agesNote.textContent = "months";
  spec.years.forEach((year, i) => {
    const label = ctx.el("text", { class: "scene-label", x: spec.x - 24, y: yOf(i) + cellH / 2 + 10, "text-anchor": "end", style: "font-size:28px" }, group);
    label.textContent = `${year}`;
    spec.ages.forEach((_, j) => {
      const g = ctx.el("g", {}, cellsLayer);
      const rect = ctx.el("rect", {
        x: xOf(j) + 4, y: yOf(i) + 4, width: cellW - 8, height: cellH - 8, rx: 10,
        style: "fill:rgba(255,255,255,0.06);stroke:rgba(255,255,255,0.18);stroke-width:2",
      }, g);
      const value = ctx.el("text", {
        class: "scene-label", x: xOf(j) + cellW / 2, y: yOf(i) + cellH / 2 + size * 0.35, "text-anchor": "middle",
        style: `font-size:${size}px;fill:var(--tone-${spec.tone || "paid"})`,
      }, g);
      const v = (spec.values[year] || [])[j];
      if (v !== undefined && v !== null) value.textContent = resText(v, places);
      else rect.setAttribute("style", "fill:none;stroke:rgba(255,255,255,0.22);stroke-width:2;stroke-dasharray:8 8");
      cells.set(`${year}_${j}`, { g, rect, value, x: xOf(j), y: yOf(i), cx: xOf(j) + cellW / 2, cy: yOf(i) + cellH / 2 });
    });
  });

  return {
    group,
    geometry: { x: spec.x, y: spec.y, cellW, cellH, rows: spec.years.length, cols: spec.ages.length },
    /** The cell for a year and age index. */
    cell(year, j) { return cells.get(`${year}_${j}`); },
    /**
     * Write a value into a cell (a projected cell gets an outline in `tone`); counts up when `ms`.
     *
     * @returns {Promise<void>}
     */
    async fill(year, j, v, opts = {}) {
      const c = cells.get(`${year}_${j}`);
      const tone = opts.tone || "ultimate";
      const p = opts.places === undefined ? 2 : opts.places;
      c.rect.setAttribute("style", `fill:rgba(255,255,255,0.04);stroke:var(--tone-${tone});stroke-width:3`);
      c.value.setAttribute("style", `font-size:${size}px;fill:var(--tone-${tone})`);
      if (opts.ms) await ctx.countTo(c.value, 0, v, opts.ms, (x) => resText(x, p));
      c.value.textContent = resText(v, p);
    },
    /**
     * Light a band behind cells: kind "row" (index = year), "col" (age index), "diag"
     * (calendar year), "cell" ([year, j]) or "cells" ([[year, j], …]). Returns the shapes.
     *
     * @returns {Element[]} The light shapes.
     */
    light(kind, index, tone = "factor", opacity = 0.22) {
      const style = `fill:var(--tone-${tone});fill-opacity:${opacity}`;
      const box = (i, j) => ctx.el("rect", { x: xOf(j), y: yOf(i), width: cellW, height: cellH, rx: 12, style }, lights);
      const out = [];
      if (kind === "row") {
        const i = spec.years.indexOf(index);
        out.push(ctx.el("rect", { x: xOf(0), y: yOf(i), width: cellW * spec.ages.length, height: cellH, rx: 12, style }, lights));
      } else if (kind === "col") {
        out.push(ctx.el("rect", { x: xOf(index), y: yOf(0), width: cellW, height: cellH * spec.years.length, rx: 12, style }, lights));
      } else if (kind === "diag") {
        spec.years.forEach((year, i) => {
          const j = index - year;
          if (j >= 0 && j < spec.ages.length) out.push(box(i, j));
        });
      } else if (kind === "cell") {
        out.push(box(spec.years.indexOf(index[0]), index[1]));
      } else if (kind === "cells") {
        for (const [year, j] of index) out.push(box(spec.years.indexOf(year), j));
      }
      return out;
    },
    /** Remove every light. */
    clearLights() { lights.replaceChildren(); },
  };
}
