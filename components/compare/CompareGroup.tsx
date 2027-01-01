"use client";

import { useState } from "react";
import CompareTable from "./CompareTable";
import MoreLink from "@/components/ui/MoreLink";
import SpeciesCard from "@/components/ui/SpeciesCard";
import type { GenusGroup } from "@/lib/compare-data";

interface CompareGroupProps {
  group: GenusGroup;
  /** Species in the genus, when the group holds only some of them. */
  total?: number;
  /** Where to see the rest. */
  moreHref?: string;
  /** Species shown before "Show more". */
  initialVisible?: number;
}

const LOAD_MORE_COUNT = 8;

export default function CompareGroup({
  group,
  total = group.species.length,
  moreHref,
  initialVisible = 8,
}: CompareGroupProps) {
  const [view, setView] = useState<"grid" | "table">("grid");
  const [visibleCount, setVisibleCount] = useState(initialVisible);
  const hasMore = visibleCount < group.species.length;
  const remaining = group.species.length - visibleCount;
  const visibleSpecies = group.species.slice(0, visibleCount);

  return (
    <section id={group.genus.toLowerCase() || undefined} className="mb-16 scroll-mt-20">
      <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-2xl sm:text-3xl font-bold capitalize">
              {group.genusCommonName}
            </h2>
            <span className="italic text-text-secondary">
              {group.genus}
            </span>
            <span className="text-sm font-ui text-text-muted">
              {total} species
            </span>
          </div>
        </div>

        {/* View toggle */}
        <div className="flex items-center bg-paper-dark rounded-lg p-0.5 shrink-0">
          <button
            onClick={() => setView("grid")}
            aria-pressed={view === "grid"}
            className={`px-4 h-10 rounded-md text-sm font-ui font-medium transition-colors ${
              view === "grid"
                ? "bg-card text-text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Photos
          </button>
          <button
            onClick={() => setView("table")}
            aria-pressed={view === "table"}
            className={`px-4 h-10 rounded-md text-sm font-ui font-medium transition-colors ${
              view === "table"
                ? "bg-card text-text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Table
          </button>
        </div>
      </div>

      {group.compareHints && (
        <div className="mb-6 flex max-w-[75ch] gap-4">
          <span className="mt-1 w-3 shrink-0 rounded-[2px] bg-blaze" aria-hidden="true" />
          <div>
            <h3 className="font-semibold">How to tell them apart</h3>
            <p className="mt-0.5 text-text-secondary">{group.compareHints}</p>
          </div>
        </div>
      )}

      {view === "grid" ? (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
            {visibleSpecies.map((s) => (
              <SpeciesCard
                key={s.slug}
                slug={s.slug}
                commonName={s.commonName}
                scientificName={s.scientificName}
                family={s.family}
                familyCommonName={s.familyCommonName}
                photos={s.photos}
                abundanceTier={s.abundanceTier}
              />
            ))}
          </div>
          {hasMore && (
            <div className="mt-6">
              <button
                onClick={() =>
                  setVisibleCount((c) =>
                    Math.min(c + LOAD_MORE_COUNT, group.species.length)
                  )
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
        </>
      ) : (
        <CompareTable species={group.species} />
      )}

      {moreHref && (
        <div className="mt-3">
          <MoreLink href={moreHref}>
            Compare all {total} {group.genusCommonName}
          </MoreLink>
        </div>
      )}
    </section>
  );
}
