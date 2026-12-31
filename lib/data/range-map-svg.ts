/**
 * Builders for the Little's-style range maps, used at build time by
 * scripts/build-static-data.ts.
 *
 * The map is split in two: one shared base map (~95% of the bytes) and a small
 * per-species overlay. components/species/RangeMapLazy.tsx stacks them.
 */

import { geoAlbers, geoArea, geoPath, type GeoPath, type GeoProjection } from "d3-geo";
import type { Position } from "geojson";
import {
  RANGE_MAP_HEIGHT as HEIGHT,
  RANGE_MAP_WIDTH as WIDTH,
  type RangeOverlay,
} from "../range-overlay";
import { getBasemap, getRangeForSpecies, type SpeciesRange } from "./ranges";

// Framing polygon (counter-clockwise) covering mainland North America.
// Passed to fitExtent so every species map frames the same area — a
// species dot in Vermont sits in the same spot across all 10,000 maps.
const NA_FRAME = {
  type: "Polygon" as const,
  coordinates: [
    [
      [-128, 14],
      [-128, 60],
      [-55, 60],
      [-55, 14],
      [-128, 14],
    ],
  ],
};

function buildProjection(): GeoProjection {
  return geoAlbers()
    .rotate([96, 0])
    .center([0, 38])
    .parallels([29.5, 45.5])
    .fitExtent(
      [
        [10, 10],
        [WIDTH - 10, HEIGHT - 10],
      ],
      NA_FRAME
    );
}

// One decimal place is about a tenth of a pixel at this size.
let _path: GeoPath | null = null;
function getPath(): GeoPath {
  _path ??= geoPath(buildProjection()).digits(1);
  return _path;
}

function sourceLabel(source: SpeciesRange["source"]): string {
  switch (source) {
    case "littles":
      return "Native range — Little (1971) via USGS";
    case "inat-hull":
      return "Observation range — iNaturalist";
  }
}

/** The shared base map as a standalone SVG file, or null if it isn't built. */
export function renderBasemapSvg(): string | null {
  const basemap = getBasemap();
  if (!basemap) return null;
  const path = getPath();

  const layer = (
    collection: { features: Parameters<GeoPath>[0][] },
    attrs: string
  ) =>
    `<g ${attrs}>` +
    collection.features.map((f) => `<path d="${path(f) ?? ""}"/>`).join("") +
    `</g>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">` +
    layer(basemap.countries, `fill="#e4e9dd" stroke="none"`) +
    layer(basemap.neStates, `fill="#cfd9c5" stroke="none"`) +
    layer(
      basemap.states,
      `fill="none" stroke="#93a08c" stroke-width="0.5" stroke-linejoin="round"`
    ) +
    layer(
      basemap.countries,
      `fill="none" stroke="#5c6b60" stroke-width="0.9" stroke-linejoin="round"`
    ) +
    `</svg>`
  );
}

/**
 * d3 reads a ring wound the wrong way as "everywhere except here", which
 * filled the whole map for some species (red maple among them). Wind outer
 * rings to cover less than half the globe, and holes the opposite way.
 */
function rewind(feature: SpeciesRange["polygon"]): SpeciesRange["polygon"] {
  const fix = (rings: Position[][]) =>
    rings.map((ring, i) => {
      const coversHalfGlobe = geoArea({ type: "Polygon", coordinates: [ring] }) > 2 * Math.PI;
      const isHole = i > 0;
      return coversHalfGlobe === isHole ? ring : [...ring].reverse();
    });
  const { geometry } = feature;
  return {
    ...feature,
    geometry:
      geometry.type === "Polygon"
        ? { ...geometry, coordinates: fix(geometry.coordinates) }
        : { ...geometry, coordinates: geometry.coordinates.map(fix) },
  };
}

/** The per-species part of the map, or null when there is no range data. */
export function buildRangeOverlay(slug: string): RangeOverlay | null {
  const range = getRangeForSpecies(slug);
  if (!range) return null;
  return {
    scientificName: range.scientificName,
    label: sourceLabel(range.source),
    path: getPath()(rewind(range.polygon)) ?? "",
    observationCount: range.observationCount,
  };
}
