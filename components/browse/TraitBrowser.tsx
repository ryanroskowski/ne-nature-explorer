"use client";

import { useState, useMemo, useCallback } from "react";
import SpeciesCard from "@/components/ui/SpeciesCard";
import Icon from "@/components/ui/Icon";
import type { BrowseEntry } from "@/lib/types";
import type { GroupBrowseConfig } from "@/lib/trait-configs";

const INITIAL_VISIBLE = 24;
const LOAD_MORE_COUNT = 24;

const HABITATS = ["forest", "wetland", "meadow", "roadside", "alpine", "coastal", "garden", "freshwater", "urban"];

function getTraitValue(entry: BrowseEntry, key: string): string | string[] | undefined {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (entry.traits as any)[key];
}

interface Props {
  entries: BrowseEntry[];
  config: GroupBrowseConfig;
}

export default function TraitBrowser({ entries, config }: Props) {
  // Generic filter state: filterKey -> selected values
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [nativeOnly, setNativeOnly] = useState(false);
  const [selectedHabitats, setSelectedHabitats] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [refineOpen, setRefineOpen] = useState(true);

  // Determine which filters to show as grid vs pills
  // Primary filter goes in the grid if it has >=2 options with species
  const allFilters = useMemo(
    () => [config.primaryFilter, ...config.secondaryFilters],
    [config.primaryFilter, config.secondaryFilters]
  );

  const filterCounts = useMemo(() => {
    const counts: Record<string, Record<string, number>> = {};
    for (const filter of allFilters) {
      counts[filter.key] = {};
      for (const opt of filter.options) {
        counts[filter.key][opt.value] = 0;
      }
      for (const e of entries) {
        const val = getTraitValue(e, filter.key);
        if (typeof val === "string" && counts[filter.key][val] !== undefined) {
          counts[filter.key][val]++;
        }
      }
    }
    return counts;
  }, [entries, allFilters]);

  // Check if primary filter is useful (>=2 options with >0 species)
  const primaryUsefulOptions = useMemo(() => {
    const pc = filterCounts[config.primaryFilter.key] || {};
    return config.primaryFilter.options.filter((o) => (pc[o.value] || 0) > 0);
  }, [filterCounts, config.primaryFilter]);

  const primaryIsUseful = primaryUsefulOptions.length >= 2;

  // If primary isn't useful, find the best secondary filter to promote to grid
  const promotedFilter = useMemo(() => {
    if (primaryIsUseful) return null;
    // Pick secondary filter with most options that have data, preferring good distribution
    let best = null;
    let bestScore = 0;
    for (const f of config.secondaryFilters) {
      const fc = filterCounts[f.key] || {};
      const usefulOpts = f.options.filter((o) => (fc[o.value] || 0) > 0);
      if (usefulOpts.length > bestScore) {
        bestScore = usefulOpts.length;
        best = f;
      }
    }
    return best;
  }, [primaryIsUseful, config.secondaryFilters, filterCounts]);

  const gridFilter = primaryIsUseful ? config.primaryFilter : promotedFilter;
  const pillFilters = useMemo(() => {
    return allFilters.filter((f) => {
      if (f === gridFilter) return false;
      // Skip filters where no option has data
      const fc = filterCounts[f.key] || {};
      return f.options.some((o) => (fc[o.value] || 0) > 0);
    });
  }, [allFilters, gridFilter, filterCounts]);

  // Find representative thumbnails for grid filter options
  const gridThumbnails = useMemo(() => {
    if (!gridFilter) return {};
    const thumbs: Record<string, string | undefined> = {};
    for (const opt of gridFilter.options) {
      const rep = entries.find(
        (e) => getTraitValue(e, gridFilter.key) === opt.value && e.thumbnailUrl
      );
      thumbs[opt.value] = rep?.thumbnailUrl;
    }
    return thumbs;
  }, [entries, gridFilter]);

  // Filtered results
  const filtered = useMemo(() => {
    return entries.filter((e) => {
      // Check all active filters
      for (const [key, values] of Object.entries(selectedFilters)) {
        if (values.length === 0) continue;
        const traitVal = getTraitValue(e, key);
        if (typeof traitVal === "string") {
          if (!values.includes(traitVal)) return false;
        } else {
          return false;
        }
      }
      // Habitat filter
      if (selectedHabitats.length > 0) {
        if (!selectedHabitats.some((h) => (e.traits.habitatTypes || []).includes(h))) return false;
      }
      // Native filter
      if (nativeOnly && !e.traits.isNative) return false;
      return true;
    });
  }, [entries, selectedFilters, selectedHabitats, nativeOnly]);

  const hasAnyFilter =
    Object.values(selectedFilters).some((v) => v.length > 0) ||
    selectedHabitats.length > 0 ||
    nativeOnly;

  const visibleSpecies = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const toggleFilter = useCallback((key: string, value: string) => {
    setVisibleCount(INITIAL_VISIBLE);
    setSelectedFilters((prev) => {
      const current = prev[key] || [];
      return {
        ...prev,
        [key]: current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value],
      };
    });
  }, []);

  const toggleHabitat = useCallback((h: string) => {
    setVisibleCount(INITIAL_VISIBLE);
    setSelectedHabitats((prev) =>
      prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]
    );
  }, []);

  function clearAll() {
    setVisibleCount(INITIAL_VISIBLE);
    setSelectedFilters({});
    setSelectedHabitats([]);
    setNativeOnly(false);
  }

  // Find label for a filter value
  function findLabel(key: string, value: string): string {
    for (const f of allFilters) {
      if (f.key === key) {
        const opt = f.options.find((o) => o.value === value);
        if (opt) return opt.label;
      }
    }
    return value;
  }

  // Check if habitats have any data
  const habitatCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const h of HABITATS) {
      counts[h] = entries.filter((e) => (e.traits.habitatTypes || []).includes(h)).length;
    }
    return counts;
  }, [entries]);
  const hasHabitatData = HABITATS.some((h) => habitatCounts[h] > 0);

  return (
    <div>
      {/* Grid filter (primary or promoted) */}
      {gridFilter && (
        <>
          <h2 className="mb-4 text-2xl font-bold">{gridFilter.label}</h2>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {gridFilter.options
              .filter((opt) => (filterCounts[gridFilter.key]?.[opt.value] || 0) > 0)
              .map((opt) => {
                const isSelected = (selectedFilters[gridFilter.key] || []).includes(opt.value);
                const count = filterCounts[gridFilter.key]?.[opt.value] || 0;
                return (
                  <button
                    key={opt.value}
                    onClick={() => toggleFilter(gridFilter.key, opt.value)}
                    className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-forest text-left sm:aspect-[3/2] ${
                      isSelected ? "ring-4 ring-blaze" : ""
                    }`}
                    aria-pressed={isSelected}
                  >
                    {gridThumbnails[opt.value] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={gridThumbnails[opt.value]}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 pb-2.5 pt-10 font-ui leading-tight text-white">
                      <span className="block font-semibold">{opt.label}</span>
                      <span className="block text-xs text-white/85">{count.toLocaleString()} species</span>
                    </span>
                    {isSelected && (
                      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-blaze text-forest-dark">
                        <Icon name="check" className="h-4 w-4" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        </>
      )}

      {/* Refine panel toggle */}
      {pillFilters.length > 0 && (
        <button
          onClick={() => setRefineOpen(!refineOpen)}
          className="btn btn-quiet mb-4"
          aria-expanded={refineOpen}
        >
          <Icon name="filter" />
          {refineOpen ? "Hide filters" : "More filters"}
        </button>
      )}

      {/* Refine panel */}
      {refineOpen && pillFilters.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-5">
          {/* Dynamic secondary filters */}
          {pillFilters.map((filter) => (
            <div key={filter.key}>
              <h3 className="mb-2 font-ui text-base font-semibold">{filter.label}</h3>
              <div className="flex flex-wrap gap-2">
                {filter.options
                  .filter((opt) => (filterCounts[filter.key]?.[opt.value] || 0) > 0)
                  .map((opt) => {
                    const isActive = (selectedFilters[filter.key] || []).includes(opt.value);
                    const count = filterCounts[filter.key]?.[opt.value] || 0;
                    return (
                      <button
                        key={opt.value}
                        onClick={() => toggleFilter(filter.key, opt.value)}
                        className={`px-3.5 py-2 rounded-lg text-sm font-ui transition-colors ${
                          isActive
                            ? "bg-forest text-white"
                            : "bg-paper-dark text-text-primary hover:bg-border"
                        }`}
                        aria-pressed={isActive}
                      >
                        {opt.label} ({count.toLocaleString()})
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}

          {/* Habitat */}
          {hasHabitatData && (
            <div>
              <h3 className="mb-2 font-ui text-base font-semibold">Habitat</h3>
              <div className="flex flex-wrap gap-2">
                {HABITATS.filter((h) => habitatCounts[h] > 0).map((h) => {
                  const isActive = selectedHabitats.includes(h);
                  return (
                    <button
                      key={h}
                      onClick={() => toggleHabitat(h)}
                      className={`px-3.5 py-2 rounded-lg text-sm font-ui capitalize transition-colors ${
                        isActive
                          ? "bg-forest text-white"
                          : "bg-paper-dark text-text-primary hover:bg-border"
                      }`}
                      aria-pressed={isActive}
                    >
                      {h} ({habitatCounts[h].toLocaleString()})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Native toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setVisibleCount(INITIAL_VISIBLE);
                setNativeOnly((prev) => !prev);
              }}
              className={`relative w-10 h-6 rounded-full transition-colors ${
                nativeOnly ? "bg-forest" : "bg-border-dark"
              }`}
              role="switch"
              aria-checked={nativeOnly}
              aria-label="Show native species only"
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  nativeOnly ? "translate-x-4" : ""
                }`}
              />
            </button>
            <span className="text-sm font-ui text-text-secondary">Native species only</span>
          </div>
        </div>
      )}

      {/* Active filter chips */}
      {hasAnyFilter && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {Object.entries(selectedFilters).flatMap(([key, values]) =>
            values.map((val) => (
              <span key={`${key}-${val}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-forest/12 text-forest text-sm font-ui">
                {findLabel(key, val)}
                <button onClick={() => toggleFilter(key, val)} className="-my-1 -mr-1.5 flex h-8 w-8 items-center justify-center hover:text-forest-dark" aria-label={`Remove ${val} filter`}>
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
              </span>
            ))
          )}
          {selectedHabitats.map((h) => (
            <span key={h} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-forest/12 text-forest text-sm font-ui capitalize">
              {h}
              <button onClick={() => toggleHabitat(h)} className="-my-1 -mr-1.5 flex h-8 w-8 items-center justify-center hover:text-forest-dark" aria-label={`Remove ${h} filter`}>
                <Icon name="close" className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          {nativeOnly && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-forest/12 text-forest text-sm font-ui">
              Native only
              <button onClick={() => setNativeOnly(false)} className="-my-1 -mr-1.5 flex h-8 w-8 items-center justify-center hover:text-forest-dark" aria-label="Remove native filter">
                <Icon name="close" className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          <button
            onClick={clearAll}
            className="h-9 px-1 font-ui text-sm font-medium text-forest underline underline-offset-4"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results count */}
      <p className="mb-4 font-ui text-base text-text-secondary">
        {filtered.length === entries.length
          ? `${entries.length.toLocaleString()} species`
          : `${filtered.length.toLocaleString()} of ${entries.length.toLocaleString()} species`}
      </p>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="py-10">
          <p className="text-lg">No species match these filters.</p>
          <button
            onClick={clearAll}
            className="btn btn-quiet mt-4"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8">
            {visibleSpecies.map((e) => (
              <SpeciesCard
                key={e.slug}
                slug={e.slug}
                commonName={e.commonName}
                scientificName={e.scientificName}
                family={e.family}
                familyCommonName={e.familyCommonName}
                thumbnailUrl={e.thumbnailUrl}
                photos={e.photos}
                abundanceTier={e.abundanceTier}
              />
            ))}
          </div>
          {hasMore && (
            <div className="mt-8">
              <button
                onClick={() => setVisibleCount((c) => c + LOAD_MORE_COUNT)}
                className="btn btn-quiet"
              >
                Show more ({(filtered.length - visibleCount).toLocaleString()} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
