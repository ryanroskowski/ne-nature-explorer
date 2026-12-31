import { getAllSpecies } from "./species";
import {
  compareSlug,
  toGenusGroup,
  type GenusGroup,
} from "../compare-data";
import type { SpeciesData } from "../types";

/** A genus or family page at /compare/{slug}. */
export interface ComparePage {
  rank: "genus" | "family";
  name: string;
  commonName: string;
  /** Shown for a genus only. */
  familyLabel: string;
  speciesCount: number;
  sections: CompareSection[];
}

export interface CompareSection {
  group: GenusGroup;
  /** Set when the section shows only some of the genus. */
  moreHref?: string;
  /** All species in the genus, including any not shown here. */
  total: number;
}

/** Species per genus on a family page; the genus has its own page for the rest. */
const FAMILY_PAGE_SPECIES = 4;
const FAMILY_PAGE_PHOTOS = 6;

interface Taxon {
  rank: "genus" | "family";
  name: string;
  /**
   * One entry per organism group. A few genus names belong to two unrelated
   * groups (Pieris is both a shrub and a butterfly), so those are kept apart.
   */
  speciesByGroup: SpeciesData[][];
}

let index: Map<string, Taxon> | null = null;

function getIndex(): Map<string, Taxon> {
  if (index) return index;

  const collect = (rank: Taxon["rank"]) => {
    const taxa = new Map<string, { name: string; groups: Map<string, SpeciesData[]> }>();
    for (const s of getAllSpecies()) {
      const name = s[rank];
      if (!name || name === "Unknown") continue;
      const slug = compareSlug(name);
      if (!taxa.has(slug)) taxa.set(slug, { name, groups: new Map() });
      const { groups } = taxa.get(slug)!;
      const group = s.group || "plants";
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(s);
    }
    return taxa;
  };

  const result = new Map<string, Taxon>();
  for (const rank of ["family", "genus"] as const) {
    for (const [slug, { name, groups }] of collect(rank)) {
      // Comparing needs at least two species.
      const speciesByGroup = [...groups.values()].filter((s) => s.length >= 2);
      if (speciesByGroup.length > 0) {
        result.set(slug, { rank, name, speciesByGroup });
      }
    }
  }
  return (index = result);
}

export function getComparePageSlugs(): string[] {
  return [...getIndex().keys()];
}

export function getComparePage(slug: string): ComparePage | null {
  const taxon = getIndex().get(slug);
  if (!taxon) return null;

  const { rank, name, speciesByGroup } = taxon;
  const first = speciesByGroup[0][0];
  return {
    rank,
    name,
    commonName:
      (rank === "genus" ? first.genusCommonName : first.familyCommonName) || name,
    familyLabel: first.familyCommonName
      ? `${first.familyCommonName} (${first.family})`
      : first.family,
    speciesCount: speciesByGroup.reduce((sum, s) => sum + s.length, 0),
    sections:
      rank === "genus"
        ? speciesByGroup.map((species) => ({
            group: toGenusGroup(species),
            total: species.length,
          }))
        : speciesByGroup.flatMap(buildFamilySections),
  };
}

/** One short section per genus, then every lone species together. */
function buildFamilySections(familySpecies: SpeciesData[]): CompareSection[] {
  const byGenus = new Map<string, SpeciesData[]>();
  for (const s of familySpecies) {
    if (!byGenus.has(s.genus)) byGenus.set(s.genus, []);
    byGenus.get(s.genus)!.push(s);
  }

  const genera = [...byGenus.values()].sort((a, b) => b.length - a.length);
  const sections: CompareSection[] = genera
    .filter((species) => species.length >= 2)
    .map((species) => ({
      group: trimPhotos(toGenusGroup(species.slice(0, FAMILY_PAGE_SPECIES))),
      total: species.length,
      moreHref:
        species.length > FAMILY_PAGE_SPECIES
          ? `/compare/${compareSlug(species[0].genus)}`
          : undefined,
    }));

  const loners = genera.filter((species) => species.length === 1).flat();
  if (loners.length > 0) {
    const group = trimPhotos(toGenusGroup(loners));
    sections.push({
      group: {
        ...group,
        genus: "",
        genusCommonName:
          sections.length > 0 ? "Others in this family" : "In this family",
        compareHints: "",
      },
      total: loners.length,
    });
  }
  return sections;
}

function trimPhotos(group: GenusGroup): GenusGroup {
  return {
    ...group,
    species: group.species.map((s) => ({
      ...s,
      photos: s.photos.slice(0, FAMILY_PAGE_PHOTOS),
    })),
  };
}
