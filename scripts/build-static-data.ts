/**
 * Writes the data that heavy pages load in the browser to public/data, so it is
 * served as plain static files instead of being rendered by a server function
 * (or baked into the page HTML) on every visit.
 *
 * Runs before `next build`. Output is git-ignored.
 *
 *   npm run build:data                  rebuild everything
 *   npm run build:data -- --if-missing  skip when already built (used by dev)
 */
import fs from "fs";
import path from "path";
import { renderAreasPreviewSvg } from "../lib/data/areas-preview-svg";
import { buildRangeOverlay, renderBasemapSvg } from "../lib/data/range-map-svg";
import { getAllSpecies } from "../lib/data/species";
import { getAllTaxonomyTrees } from "../lib/data/taxonomy";
import { getAvailableGroups } from "../lib/data/groups";
import { getNatureAreas, getSpeciesIndex } from "../lib/data/map";
import {
  buildGenusGroups,
  COMPARE_BATCH_SIZE,
  toCompareStart,
} from "../lib/compare-data";
import { RANGE_BASEMAP_FILE } from "../lib/range-overlay";

const OUT = path.join(process.cwd(), "public", "data");
const DONE_MARKER = path.join(OUT, RANGE_BASEMAP_FILE);

let files = 0;
let bytes = 0;

function write(relativePath: string, content: unknown) {
  const file = path.join(OUT, relativePath);
  const text = typeof content === "string" ? content : JSON.stringify(content);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  files++;
  bytes += Buffer.byteLength(text);
}

function report(label: string) {
  console.log(`  ${label}: ${files} files, ${(bytes / 1e6).toFixed(1)} MB`);
  files = 0;
  bytes = 0;
}

if (process.argv.includes("--if-missing") && fs.existsSync(DONE_MARKER)) {
  process.exit(0);
}

console.log("Building public/data");
fs.rmSync(OUT, { recursive: true, force: true });

for (const { group, tree } of getAllTaxonomyTrees()) {
  write(`explore/${group.key}.json`, tree);
}
report("explore");

const areas = getNatureAreas();
const speciesIndex = getSpeciesIndex();
if (!areas) throw new Error("data/nature-areas.json is missing");
write("map/areas.json", areas.areas);
write("map/species-index.json", speciesIndex);
const areasPreview = renderAreasPreviewSvg(areas.areas);
if (!areasPreview) throw new Error("data/basemap/na-basemap.json is missing");
write("map/preview.svg", areasPreview);
report("map");

const allSpecies = getAllSpecies();
for (const { key } of getAvailableGroups()) {
  const genera = buildGenusGroups(
    allSpecies.filter((s) => (s.group || "plants") === key)
  );
  write(`compare/${key}/start.json`, toCompareStart(genera));
  // Batch 0 ships inside start.json.
  for (let i = COMPARE_BATCH_SIZE; i < genera.length; i += COMPARE_BATCH_SIZE) {
    write(
      `compare/${key}/${i / COMPARE_BATCH_SIZE}.json`,
      genera.slice(i, i + COMPARE_BATCH_SIZE)
    );
  }
}
report("compare");

for (const { slug } of allSpecies) {
  const overlay = buildRangeOverlay(slug);
  if (overlay) write(`ranges/${slug}.json`, overlay);
}
report("ranges");

// Written last: --if-missing treats this file as "the build finished".
const basemap = renderBasemapSvg();
if (!basemap) throw new Error("data/basemap/na-basemap.json is missing");
write(RANGE_BASEMAP_FILE, basemap);
report("base map");
