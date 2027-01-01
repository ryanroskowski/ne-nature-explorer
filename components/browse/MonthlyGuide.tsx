"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import SpeciesLink from "@/components/species-panel/SpeciesLink";
import GroupIcon from "@/components/ui/GroupIcon";
import Tag from "@/components/ui/Tag";
import MonthSelector, { MONTHS } from "./MonthSelector";
import type { MonthlyGuide as MonthlyGuideType, GroupInfo } from "@/lib/types";

const INITIAL_SPECIES = 6;
const LOAD_MORE_COUNT = 6;

// Map month string keys to numeric keys used in data
const MONTH_KEY_TO_NUM: Record<string, string> = {
  january: "1", february: "2", march: "3", april: "4",
  may: "5", june: "6", july: "7", august: "8",
  september: "9", october: "10", november: "11", december: "12",
};

interface Props {
  guide: MonthlyGuideType;
  groups: GroupInfo[];
  /** A month name from the URL; anything else opens on the current month. */
  initialMonth?: string;
}

export default function MonthlyGuide({ guide, groups, initialMonth }: Props) {
  const [selectedMonth, setSelectedMonth] = useState(
    () => (MONTHS.find((m) => m.key === initialMonth) ?? MONTHS[new Date().getMonth()]).key
  );
  const [expandedGroups, setExpandedGroups] = useState<Record<string, number>>({});

  const allMonths = MONTHS.map((m) => m.key);
  const monthNum = MONTH_KEY_TO_NUM[selectedMonth];
  const monthLabel = MONTHS.find((m) => m.key === selectedMonth)?.label;

  // Build a map of group key → group info for icon/label lookup
  const groupMap = useMemo(() => {
    const map = new Map<string, GroupInfo>();
    for (const g of groups) map.set(g.key, g);
    return map;
  }, [groups]);

  // Sort groups by total observations this month (most active first)
  const sortedGroups = useMemo(() => {
    return Object.entries(guide.groups)
      .map(([key, data]) => ({
        key,
        info: groupMap.get(key),
        monthData: data.months[monthNum],
      }))
      .filter((g) => g.monthData && g.monthData.species.length > 0)
      .sort((a, b) => b.monthData.totalObservations - a.monthData.totalObservations);
  }, [guide, monthNum, groupMap]);

  // Count total species and observations across all groups
  const totalSpecies = sortedGroups.reduce((sum, g) => sum + g.monthData.species.length, 0);
  const totalObs = sortedGroups.reduce((sum, g) => sum + g.monthData.totalObservations, 0);
  const newArrivals = sortedGroups.reduce(
    (sum, g) => sum + g.monthData.species.filter((s) => s.isNewArrival).length,
    0
  );

  function getVisibleCount(groupKey: string) {
    return expandedGroups[groupKey] || INITIAL_SPECIES;
  }

  function showMore(groupKey: string) {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupKey]: (prev[groupKey] || INITIAL_SPECIES) + LOAD_MORE_COUNT,
    }));
  }

  return (
    <div>
      {/* Month selector */}
      <MonthSelector
        selectedMonth={selectedMonth}
        availableMonths={allMonths}
        onSelect={(m) => {
          setSelectedMonth(m);
          setExpandedGroups({});
        }}
      />

      <h2 className="text-2xl font-bold sm:text-3xl">{monthLabel}</h2>
      <p className="mb-8 mt-1 font-ui text-sm text-text-secondary">
        {totalSpecies} species across {sortedGroups.length} groups, from{" "}
        {totalObs.toLocaleString()} observations
        {newArrivals > 0 && `, ${newArrivals} new this month`}
      </p>

      {/* Group sections */}
      {sortedGroups.length === 0 ? (
        <div className="text-center py-12 text-text-muted">
          <p>No observation data for this month yet.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {sortedGroups.map(({ key, info, monthData }) => {
            const visibleCount = getVisibleCount(key);
            const visibleSpecies = monthData.species.slice(0, visibleCount);
            const hasMore = visibleCount < monthData.species.length;

            return (
              <section key={key}>
                {/* Group header */}
                <div className="flex items-center gap-3 mb-4">
                  <GroupIcon groupKey={key} size={44} />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">
                      {info?.label || key}
                    </h3>
                    <p className="text-sm text-text-secondary">
                      {monthData.species.length} species · {monthData.totalObservations.toLocaleString()} observations
                    </p>
                  </div>
                </div>

                {/* Species grid */}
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
                        <div className="flex items-center gap-1.5">
                          <h4 className="link-title font-semibold text-base capitalize">
                            {sp.commonName}
                          </h4>
                          {sp.isNewArrival && (
                            <Tag tone="good">New</Tag>
                          )}
                          {sp.isDepartingSoon && (
                            <Tag tone="caution">Last chance</Tag>
                          )}
                        </div>
                        <p className="italic text-sm text-text-secondary truncate">
                          {sp.scientificName}
                        </p>
                        <p className="text-xs text-text-muted mt-0.5">
                          {sp.observationCount.toLocaleString()} observations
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
                      onClick={() => showMore(key)}
                      className="inline-flex h-11 items-center px-3 font-ui text-sm font-medium text-forest underline-offset-4 hover:underline"
                    >
                      Show more ({monthData.species.length - visibleCount} remaining)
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
