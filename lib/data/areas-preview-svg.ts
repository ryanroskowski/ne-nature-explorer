import { geoMercator, geoPath } from "d3-geo";
import type { NatureArea } from "../types";
import { getBasemap } from "./ranges";

const WIDTH = 600;
const HEIGHT = 680;
/** Areas closer together than this many pixels share a dot. */
const CELL = 6;

/**
 * New England drawn from its conservation land, for the home page: one dot per
 * small patch of map, sized by the acres protected there. Built once by
 * scripts/build-static-data.ts, so the home page never loads the map itself.
 */
export function renderAreasPreviewSvg(areas: NatureArea[]): string | null {
  const basemap = getBasemap();
  if (!basemap) return null;

  const projection = geoMercator().fitExtent(
    [
      [8, 8],
      [WIDTH - 8, HEIGHT - 8],
    ],
    basemap.neStates
  );
  const path = geoPath(projection).digits(1);

  const cells = new Map<string, { x: number; y: number; acres: number }>();
  for (const area of areas) {
    const point = projection(area.centroid as [number, number]);
    if (!point) continue;
    const key = `${Math.round(point[0] / CELL)},${Math.round(point[1] / CELL)}`;
    const cell = cells.get(key);
    if (cell) cell.acres += area.acreage;
    else cells.set(key, { x: point[0], y: point[1], acres: area.acreage });
  }

  const dots = [...cells.values()]
    .map(({ x, y, acres }) => {
      const r = Math.min(1 + Math.sqrt(acres) / 28, 11);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`;
    })
    .join("");
  const states = basemap.neStates.features
    .map((f) => `<path d="${path(f) ?? ""}"/>`)
    .join("");

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">` +
    `<g fill="#dbe3d2" stroke="#f3f5ef" stroke-width="1.5" stroke-linejoin="round">${states}</g>` +
    `<g fill="#1f5d42" fill-opacity="0.78">${dots}</g>` +
    `</svg>`
  );
}
