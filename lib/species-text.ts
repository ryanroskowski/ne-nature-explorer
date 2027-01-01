import type { GroupInfo, SpeciesData } from "./types";

/**
 * Fun facts about rarely seen species are the least reliable text on the site:
 * the model that wrote them had little to go on. They stay in the data but
 * aren't shown below this many iNaturalist observations.
 */
const MIN_OBSERVATIONS_FOR_FUN_FACT = 20;

export function getFunFact(species: Pick<SpeciesData, "funFact" | "observationCount">): string {
  return species.observationCount >= MIN_OBSERVATIONS_FOR_FUN_FACT ? species.funFact : "";
}

/** Species across all groups. Lichens are also listed under Fungi, so they count once. */
export function countSpecies(groups: Pick<GroupInfo, "key" | "speciesCount">[]): number {
  const hasFungi = groups.some((g) => g.key === "fungi");
  return groups.reduce(
    (sum, g) => (g.key === "lichens" && hasFungi ? sum : sum + g.speciesCount),
    0
  );
}
