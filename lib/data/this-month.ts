import { getMonthlyGuide } from "./seasonal";
import type { MonthlySpeciesEntry } from "../types";

export interface MonthPick {
  slug: string;
  commonName: string;
  photoUrl: string;
  note: string;
}

const GROUPS_PER_MONTH = 6;
/** Only well-recorded species, so the picks are things people really see. */
const TOP_SPECIES = 12;
/** Notes that say there is nothing to see make poor suggestions. */
const NOTHING_TO_SEE = /dormant|inactive|hidden|hibernat|no (adult|fresh|new)|die off|^(old|existing) |larvae|pupae/i;

function firstSentence(note: string): string {
  const end = note.search(/[.!?](\s|$)/);
  return end === -1 ? note : note.slice(0, end + 1);
}

/**
 * For each month (index 0 is January), one species from each of the busiest
 * groups: the one whose sightings lean most towards that month.
 */
export function getMonthPicks(): MonthPick[][] {
  const guide = getMonthlyGuide();
  if (!guide) return [];
  const groups = Object.values(guide.groups);

  const yearTotals = new Map<string, number>();
  for (const { months } of groups) {
    for (const { species } of Object.values(months)) {
      for (const s of species) {
        yearTotals.set(s.slug, (yearTotals.get(s.slug) ?? 0) + s.observationCount);
      }
    }
  }
  const share = (s: MonthlySpeciesEntry) => s.observationCount / yearTotals.get(s.slug)!;

  return Array.from({ length: 12 }, (_, i) =>
    groups
      .map((g) => g.months[String(i + 1)])
      .filter((m) => m?.species.length > 0)
      .sort((a, b) => b.totalObservations - a.totalObservations)
      .map((m) =>
        m.species
          .slice(0, TOP_SPECIES)
          .filter((s) => s.note && s.thumbnailUrl && !NOTHING_TO_SEE.test(s.note))
          .sort((a, b) => share(b) - share(a))[0]
      )
      .filter((s) => s !== undefined)
      .slice(0, GROUPS_PER_MONTH)
      .map((s) => ({
        slug: s.slug,
        commonName: s.commonName,
        photoUrl: s.thumbnailUrl!,
        note: firstSentence(s.note),
      }))
  );
}
