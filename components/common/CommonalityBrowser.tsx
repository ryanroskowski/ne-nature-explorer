"use client";

import { useState, useMemo, useCallback } from "react";
import SpeciesCard from "@/components/ui/SpeciesCard";
import FamilyFilter from "./FamilyFilter";
import type { CommonalityEntry, AbundanceTier } from "@/lib/types";

const INITIAL_VISIBLE = 24;
const LOAD_MORE_COUNT = 24;

const tierInfo: {
  tier: AbundanceTier;
  label: string;
  description: string;
  gridCols: string;
}[] = [
  {
    tier: "very-common",
    label: "Very common",
    description: "You'll encounter these regularly on any nature walk",
    gridCols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-9",
  },
  {
    tier: "common",
    label: "Common",
    description: "Frequently seen throughout the region",
    gridCols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8",
  },
  {
    tier: "moderate",
    label: "Moderate",
    description: "Present but not seen on every outing",
    gridCols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8",
  },
  {
    tier: "uncommon",
    label: "Uncommon",
    description: "Takes some looking to find these",
    gridCols: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7",
  },
  {
    tier: "rare",
    label: "Rare",
    description: "Unusual finds, worth keeping an eye out for",
    gridCols: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7",
  },
];

// Card size by tier: very-common gets large, common/moderate default, uncommon/rare compact
function getCardSize(tier: AbundanceTier): "large" | "default" | "compact" {
  if (tier === "very-common") return "large";
  if (tier === "uncommon" || tier === "rare") return "compact";
  return "default";
}

export default function CommonalityBrowser({
  species,
}: {
  species: CommonalityEntry[];
}) {
  const [familyFilter, setFamilyFilter] = useState<string>("all");
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>(
    () => {
      const counts: Record<string, number> = {};
      for (const t of tierInfo) counts[t.tier] = INITIAL_VISIBLE;
      return counts;
    }
  );

  // Get unique families with their common names and counts
  const families = useMemo(() => {
    const famMap = new Map<string, { commonName: string; count: number }>();
    for (const s of species) {
      const existing = famMap.get(s.family);
      if (existing) {
        existing.count++;
      } else {
        famMap.set(s.family, {
          commonName: s.familyCommonName || s.family,
          count: 1,
        });
      }
    }
    return Array.from(famMap.entries())
      .map(([family, { commonName, count }]) => ({ family, commonName, count }))
      .sort((a, b) => a.commonName.localeCompare(b.commonName));
  }, [species]);

  // Filter species
  const filtered = useMemo(() => {
    if (familyFilter === "all") return species;
    return species.filter((s) => s.family === familyFilter);
  }, [species, familyFilter]);

  // Group by tier
  const grouped = useMemo(() => {
    const map = new Map<AbundanceTier, CommonalityEntry[]>();
    for (const s of filtered) {
      if (!map.has(s.abundanceTier)) map.set(s.abundanceTier, []);
      map.get(s.abundanceTier)!.push(s);
    }
    return map;
  }, [filtered]);

  // Reset visible counts when filter changes
  const handleFilterChange = useCallback((family: string) => {
    setFamilyFilter(family);
    setVisibleCounts(() => {
      const counts: Record<string, number> = {};
      for (const t of tierInfo) counts[t.tier] = INITIAL_VISIBLE;
      return counts;
    });
  }, []);

  // Top species for "Start Here" — take from most-observed, only when showing all
  const startHereSpecies = useMemo(() => {
    if (familyFilter !== "all") return [];
    return species.slice(0, Math.min(6, species.length));
  }, [species, familyFilter]);

  return (
    <div>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <FamilyFilter
          families={families}
          totalCount={species.length}
          selected={familyFilter}
          onSelect={handleFilterChange}
        />
        {familyFilter !== "all" && (
          <button
            onClick={() => handleFilterChange("all")}
            className="h-11 font-ui text-sm font-medium text-forest underline underline-offset-4"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Start Here section */}
      {startHereSpecies.length > 0 && (
        <section className="mb-16">
          <h2 className="text-2xl font-bold sm:text-3xl">Start here</h2>
          <p className="mt-1.5 max-w-[60ch] text-text-secondary">
            The species people record most often. Learn these first and you&apos;ll recognize
            something on most walks.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
            {startHereSpecies.map((s) => (
              <SpeciesCard
                key={s.slug}
                slug={s.slug}
                commonName={s.commonName}
                scientificName={s.scientificName}
                family={s.family}
                thumbnailUrl={s.thumbnailUrl}
                abundanceTier={s.abundanceTier}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* Tier sections */}
      {tierInfo.map(({ tier, label, description, gridCols }) => {
        const tierSpecies = grouped.get(tier);
        if (!tierSpecies || tierSpecies.length === 0) return null;
        const cardSize = getCardSize(tier);
        const visible = visibleCounts[tier] || INITIAL_VISIBLE;
        const visibleSpecies = tierSpecies.slice(0, visible);
        const hasMore = visible < tierSpecies.length;
        const remaining = tierSpecies.length - visible;

        return (
          <section key={tier} className="mb-16">
            <h2 className="text-2xl font-bold sm:text-3xl">
              {label}
              <span className="ml-3 font-ui text-base font-normal text-text-secondary">
                {tierSpecies.length.toLocaleString()} species
              </span>
            </h2>
            <p className="mb-5 mt-1 text-text-secondary">{description}</p>
            <div className={`grid ${gridCols}`}>
              {visibleSpecies.map((s) => (
                <SpeciesCard
                  key={s.slug}
                  slug={s.slug}
                  commonName={s.commonName}
                  scientificName={s.scientificName}
                  family={s.family}
                  thumbnailUrl={s.thumbnailUrl}
                  abundanceTier={s.abundanceTier}
                  compact={cardSize === "compact"}
                  large={cardSize === "large"}
                  photos={s.photos}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-7">
                <button
                  onClick={() =>
                    setVisibleCounts((prev) => ({
                      ...prev,
                      [tier]: prev[tier] + LOAD_MORE_COUNT,
                    }))
                  }
                  className="btn btn-quiet"
                >
                  Show {Math.min(LOAD_MORE_COUNT, remaining)} more
                  <span className="font-normal text-text-secondary">
                    ({remaining} remaining)
                  </span>
                </button>
              </div>
            )}
          </section>
        );
      })}

      {filtered.length === 0 && (
        <p className="text-text-secondary text-center py-12">
          No species found for this filter.
        </p>
      )}
    </div>
  );
}
