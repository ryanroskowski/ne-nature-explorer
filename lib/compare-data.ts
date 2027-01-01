import { getFunFact } from "./species-text";
import type { AbundanceTier, SpeciesData, SpeciesPhoto } from "./types";

/** Genera per /data/compare/{group}/{n}.json file, and per "Show more" click. */
export const COMPARE_BATCH_SIZE = 20;

export type ComparePhoto = Pick<SpeciesPhoto, "id" | "mediumUrl">;

export interface CompareSpecies {
  slug: string;
  commonName: string;
  scientificName: string;
  family: string;
  familyCommonName: string;
  abundanceTier: AbundanceTier;
  observationCount: number;
  habitat: string;
  funFact: string;
  idTips: { label: string; description: string; isPrimary?: boolean }[];
  photos: ComparePhoto[];
}

export interface GenusGroup {
  genus: string;
  genusCommonName: string;
  family: string;
  familyCommonName: string;
  compareHints: string;
  species: CompareSpecies[];
}

/** What the genus search box needs; also gives the total number of genera. */
export interface GenusSummary {
  genus: string;
  genusCommonName: string;
  family: string;
  familyCommonName: string;
  speciesCount: number;
}

/** Everything /compare shows before "Show more" is clicked. */
export interface CompareStart {
  genera: GenusSummary[];
  firstBatch: GenusGroup[];
}

/**
 * The /compare/{slug} part of a genus or family link. Always the scientific
 * name: common names repeat ("Wintergreens" is three different genera).
 */
export function compareSlug(scientificName: string): string {
  return scientificName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Trims one genus to the fields the compare views show. */
export function toGenusGroup(species: SpeciesData[]): GenusGroup {
  const first = species[0];
  return {
    genus: first.genus,
    genusCommonName: first.genusCommonName || first.genus,
    family: first.family,
    familyCommonName: first.familyCommonName,
    compareHints: species.find((s) => s.compareHints)?.compareHints ?? "",
    species: species.map((s) => {
      // The table shows one ID tip and the first sentence of the habitat.
      const keyTip = s.idTips.find((t) => t.isPrimary) ?? s.idTips[0];
      return {
        slug: s.slug,
        commonName: s.commonName,
        scientificName: s.scientificName,
        family: s.family,
        familyCommonName: s.familyCommonName,
        abundanceTier: s.abundanceTier,
        observationCount: s.observationCount,
        habitat: s.habitat?.split(". ")[0] ?? "",
        funFact: getFunFact(s),
        idTips: keyTip ? [keyTip] : [],
        photos: s.photos.map(({ id, mediumUrl }) => ({ id, mediumUrl })),
      };
    }),
  };
}

/** Genera with 2+ species, largest first. */
export function buildGenusGroups(allSpecies: SpeciesData[]): GenusGroup[] {
  const byGenus = new Map<string, SpeciesData[]>();
  for (const s of allSpecies) {
    if (!byGenus.has(s.genus)) byGenus.set(s.genus, []);
    byGenus.get(s.genus)!.push(s);
  }

  return Array.from(byGenus.entries())
    .filter(([, species]) => species.length >= 2)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([, species]) => toGenusGroup(species));
}

export function toCompareStart(genera: GenusGroup[]): CompareStart {
  return {
    genera: genera.map((g) => ({
      genus: g.genus,
      genusCommonName: g.genusCommonName,
      family: g.family,
      familyCommonName: g.familyCommonName,
      speciesCount: g.species.length,
    })),
    firstBatch: genera.slice(0, COMPARE_BATCH_SIZE),
  };
}
