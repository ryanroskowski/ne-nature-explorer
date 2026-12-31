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

/** Genera with 2+ species, largest first, trimmed to the fields /compare shows. */
export function buildGenusGroups(allSpecies: SpeciesData[]): GenusGroup[] {
  const byGenus = new Map<string, SpeciesData[]>();
  for (const s of allSpecies) {
    if (!byGenus.has(s.genus)) byGenus.set(s.genus, []);
    byGenus.get(s.genus)!.push(s);
  }

  return Array.from(byGenus.entries())
    .filter(([, species]) => species.length >= 2)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([genus, species]) => ({
      genus,
      genusCommonName: species[0].genusCommonName || genus,
      family: species[0].family,
      familyCommonName: species[0].familyCommonName,
      compareHints: species[0].compareHints,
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
          funFact: s.funFact,
          idTips: keyTip ? [keyTip] : [],
          photos: s.photos.map(({ id, mediumUrl }) => ({ id, mediumUrl })),
        };
      }),
    }));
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
