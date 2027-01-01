/**
 * Stage 15: Write native / introduced / invasive status onto every species.
 *
 * data/native-status.json is the source of truth ("unknown" shows no badge):
 *   - native / introduced: iNaturalist's per-state status for the six New
 *     England states, with hand corrections where the states disagree
 *   - invasive (plants only): on at least one state list. Connecticut's list
 *     without its "potentially invasive" entries, Massachusetts' invasive and
 *     likely invasive lists, or New Hampshire's prohibited list
 *
 * Run it after stages 05, 07 and 12, whose own labels it replaces:
 *   npx tsx scripts/15-apply-native-status.ts
 *   npx tsx scripts/rebuild-search-indexes.ts
 */

import fs from "fs";
import path from "path";
import type { SpeciesData } from "../lib/types";

type Status = "native" | "introduced" | "invasive" | "unknown";

const DATA_DIR = path.join(process.cwd(), "data");
const SPECIES_DIR = path.join(DATA_DIR, "species");

const statuses: Record<string, Status> = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, "native-status.json"), "utf-8")
);

function applyTo(target: { isNative?: boolean; isInvasive?: boolean }, status: Status) {
  if (status === "unknown") delete target.isNative;
  else target.isNative = status === "native";
}

let changed = 0;
for (const [slug, status] of Object.entries(statuses)) {
  const file = path.join(SPECIES_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) continue;
  const species: SpeciesData = JSON.parse(fs.readFileSync(file, "utf-8"));
  const before = `${species.isNative}/${species.isInvasive}`;
  applyTo(species, status);
  species.isInvasive = status === "invasive";
  if (`${species.isNative}/${species.isInvasive}` === before) continue;
  fs.writeFileSync(file, JSON.stringify(species, null, 2));
  changed++;
}
console.log(`Species updated: ${changed}`);

for (const name of fs.readdirSync(DATA_DIR)) {
  if (!/^browse-index-.*\.json$/.test(name)) continue;
  const file = path.join(DATA_DIR, name);
  const entries: { slug: string; traits: { isNative?: boolean } }[] = JSON.parse(
    fs.readFileSync(file, "utf-8")
  );
  for (const entry of entries) {
    const status = statuses[entry.slug];
    if (status && entry.traits) applyTo(entry.traits, status);
  }
  fs.writeFileSync(file, JSON.stringify(entries));
}
console.log("Browse indexes updated");
