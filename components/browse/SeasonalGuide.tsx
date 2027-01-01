"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import SpeciesLink from "@/components/species-panel/SpeciesLink";
import MonthSelector, { MONTHS } from "./MonthSelector";
import type { SeasonalGuide as SeasonalGuideType } from "@/lib/types";

const INITIAL_SPECIES = 6;
const LOAD_MORE_COUNT = 6;

export default function SeasonalGuide({ guide }: { guide: SeasonalGuideType | null }) {
  // Auto-detect current month
  const currentMonthIndex = new Date().getMonth();
  const currentMonthKey = MONTHS[currentMonthIndex].key;

  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);
  const [expandedHighlights, setExpandedHighlights] = useState<Record<string, number>>({});

  const availableMonths = useMemo(() => {
    if (!guide) return [];
    return Object.keys(guide.months);
  }, [guide]);

  const monthData = guide?.months[selectedMonth];

  if (!guide || availableMonths.length === 0) {
    return (
      <div className="text-center py-16 text-text-muted">
        <p className="text-lg">Seasonal guide data is not yet available.</p>
      </div>
    );
  }

  function getVisibleCount(feature: string) {
    return expandedHighlights[feature] || INITIAL_SPECIES;
  }

  function showMore(feature: string) {
    setExpandedHighlights((prev) => ({
      ...prev,
      [feature]: (prev[feature] || INITIAL_SPECIES) + LOAD_MORE_COUNT,
    }));
  }

  return (
    <div>
      {/* Month selector */}
      <MonthSelector
        selectedMonth={selectedMonth}
        availableMonths={availableMonths}
        onSelect={(m) => {
          setSelectedMonth(m);
          setExpandedHighlights({});
        }}
      />

      <h2 className="mb-8 text-2xl font-bold sm:text-3xl">
        {MONTHS.find((m) => m.key === selectedMonth)?.label}
        <span className="ml-3 font-ui text-base font-normal text-text-secondary">
          {monthData?.highlights.length || 0} things to look for
        </span>
      </h2>

      {/* Highlight sections */}
      {!monthData || monthData.highlights.length === 0 ? (
        <div className="text-center py-12 text-text-muted">
          <p>No highlights for this month yet.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {monthData.highlights.map((highlight) => {
            const visibleCount = getVisibleCount(highlight.feature);
            const visibleSpecies = highlight.species.slice(0, visibleCount);
            const hasMore = visibleCount < highlight.species.length;

            return (
              <section key={highlight.feature}>
                <div className="flex items-start gap-3 mb-4">
                  <div>
                    <h3 className="text-xl font-bold">
                      {highlight.feature}
                    </h3>
                    <p className="text-sm text-text-secondary mt-0.5">
                      {highlight.description}
                    </p>
                  </div>
                  <span className="shrink-0 ml-auto text-sm font-ui text-text-muted">
                    {highlight.species.length} species
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                  {visibleSpecies.map((sp) => (
                    <SpeciesLink
                      key={sp.slug}
                      slug={sp.slug}
                      className="group flex gap-4"
                    >
                      {/* Thumbnail */}
                      <div className="relative w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-paper-dark">
                        {sp.thumbnailUrl ? (
                          <Image
                            src={sp.thumbnailUrl}
                            alt={sp.commonName}
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-text-muted text-xs">
                            No photo
                          </div>
                        )}
                      </div>

                      {/* Text */}
                      <div className="min-w-0 flex-1">
                        <h4 className="link-title font-semibold text-base capitalize">
                          {sp.commonName}
                        </h4>
                        <p className="italic text-sm text-text-secondary truncate">
                          {sp.scientificName}
                        </p>
                        {sp.note && (
                          <p className="text-sm leading-snug text-text-secondary mt-1 line-clamp-3">
                            {sp.note}
                          </p>
                        )}
                      </div>
                    </SpeciesLink>
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-3 -ml-3">
                    <button
                      onClick={() => showMore(highlight.feature)}
                      className="inline-flex h-11 items-center px-3 font-ui text-sm font-medium text-forest underline-offset-4 hover:underline"
                    >
                      Show more ({highlight.species.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
