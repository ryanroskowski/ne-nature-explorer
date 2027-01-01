"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "@/components/ui/AppLink";
import Fuse from "fuse.js";
import Icon from "@/components/ui/Icon";
import SpeciesCard from "@/components/ui/SpeciesCard";
import GroupIcon from "@/components/ui/GroupIcon";
import type { SearchEntry, GroupInfo, AbundanceTier } from "@/lib/types";

// ============================================================
// Types for supplementary indexes (articles + nature areas)
// ============================================================

interface ArticleSearchEntry {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  preview: string;
  relatedSpeciesSlugs: string[];
}

interface AreaSearchEntry {
  id: string;
  name: string;
  state: string;
  owner: string;
  ownerType: string;
  purpose: string;
  acreage: number;
  centroid: [number, number];
}

// ============================================================
// Constants
// ============================================================

const ABUNDANCE_TIERS: { tier: AbundanceTier; label: string }[] = [
  { tier: "very-common", label: "Very common" },
  { tier: "common", label: "Common" },
  { tier: "moderate", label: "Moderate" },
  { tier: "uncommon", label: "Uncommon" },
  { tier: "rare", label: "Rare" },
];

type SortMode = "relevance" | "alphabetical";

const RECENT_SEARCHES_KEY = "ne-nature:recent-searches";
const MAX_RECENT = 6;

// ============================================================
// Persistent recent searches (localStorage)
// ============================================================

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function saveRecent(query: string): void {
  if (!query || query.length < 2) return;
  try {
    const existing = loadRecent().filter(
      (q) => q.toLowerCase() !== query.toLowerCase()
    );
    const next = [query, ...existing].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {}
}

// ============================================================
// Index loaders — cached at module level so navigating away and back
// doesn't re-fetch.
// ============================================================

let speciesIndexCache: SearchEntry[] | null = null;
let articlesIndexCache: ArticleSearchEntry[] | null = null;
let areasIndexCache: AreaSearchEntry[] | null = null;

async function loadSpeciesIndex(): Promise<SearchEntry[]> {
  if (speciesIndexCache) return speciesIndexCache;
  const res = await fetch("/api/search-index");
  speciesIndexCache = await res.json();
  return speciesIndexCache!;
}

async function loadArticlesIndex(): Promise<ArticleSearchEntry[]> {
  if (articlesIndexCache) return articlesIndexCache;
  try {
    const res = await fetch("/api/search-articles");
    if (!res.ok) {
      articlesIndexCache = [];
      return articlesIndexCache;
    }
    articlesIndexCache = await res.json();
    return articlesIndexCache!;
  } catch {
    articlesIndexCache = [];
    return articlesIndexCache;
  }
}

async function loadAreasIndex(): Promise<AreaSearchEntry[]> {
  if (areasIndexCache) return areasIndexCache;
  try {
    const res = await fetch("/api/search-areas");
    if (!res.ok) {
      areasIndexCache = [];
      return areasIndexCache;
    }
    areasIndexCache = await res.json();
    return areasIndexCache!;
  } catch {
    areasIndexCache = [];
    return areasIndexCache;
  }
}

// ============================================================
// Main component
// ============================================================

interface SearchPageClientProps {
  initialQuery: string;
  groups: GroupInfo[];
}

export default function SearchPageClient({
  initialQuery,
  groups,
}: SearchPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedGroups, setSelectedGroups] = useState<Set<string>>(
    () => new Set(searchParams.get("groups")?.split(",").filter(Boolean) || [])
  );
  const [selectedTiers, setSelectedTiers] = useState<Set<AbundanceTier>>(
    () =>
      new Set(
        (searchParams.get("tiers")?.split(",").filter(Boolean) ||
          []) as AbundanceTier[]
      )
  );
  const [nativeFilter, setNativeFilter] = useState<
    "all" | "native" | "introduced" | "invasive"
  >(
    (searchParams.get("status") as "all" | "native" | "introduced" | "invasive") ||
      "all"
  );
  const [sortMode, setSortMode] = useState<SortMode>(
    (searchParams.get("sort") as SortMode) || "relevance"
  );
  // Closed unless the link already carries filters, so results come first
  const [showFilters, setShowFilters] = useState(() =>
    ["groups", "tiers", "status"].some((key) => searchParams.get(key))
  );

  // Loaded indexes + Fuse instances
  const [speciesIndex, setSpeciesIndex] = useState<SearchEntry[] | null>(null);
  const [articlesIndex, setArticlesIndex] = useState<
    ArticleSearchEntry[] | null
  >(null);
  const [areasIndex, setAreasIndex] = useState<AreaSearchEntry[] | null>(null);

  // Lazy init so we read localStorage once during SSR-safe mount, avoiding
  // a setState-in-effect warning. The initializer only runs client-side
  // because this file is a "use client" component.
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    return loadRecent();
  });
  const [showMoreSpecies, setShowMoreSpecies] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // ----- Load indexes on mount -----
  useEffect(() => {
    loadSpeciesIndex().then(setSpeciesIndex);
    loadArticlesIndex().then(setArticlesIndex);
    loadAreasIndex().then(setAreasIndex);
  }, []);

  // ----- Auto-focus the search input on mount if no query yet -----
  useEffect(() => {
    if (!initialQuery) {
      inputRef.current?.focus();
    }
  }, [initialQuery]);

  // ----- Debounce query to avoid running Fuse on every keystroke -----
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 200);
    return () => clearTimeout(t);
  }, [query]);

  // ----- Persist query + filters to URL (shareable) -----
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
    if (selectedGroups.size > 0) {
      params.set("groups", Array.from(selectedGroups).join(","));
    }
    if (selectedTiers.size > 0) {
      params.set("tiers", Array.from(selectedTiers).join(","));
    }
    if (nativeFilter !== "all") params.set("status", nativeFilter);
    if (sortMode !== "relevance") params.set("sort", sortMode);

    // Preserve the species panel param if it's set
    const species = searchParams.get("species");
    if (species) params.set("species", species);

    const newUrl = `/search${params.toString() ? `?${params.toString()}` : ""}`;
    const currentUrl = `/search${window.location.search}`;
    if (newUrl !== currentUrl) {
      router.replace(newUrl, { scroll: false });
    }
  }, [
    debouncedQuery,
    selectedGroups,
    selectedTiers,
    nativeFilter,
    sortMode,
    router,
    searchParams,
  ]);

  // ----- Save to recent searches when debounced query settles -----
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      saveRecent(debouncedQuery.trim());
      // Syncing with an external store (localStorage) — this is a legitimate
      // use of setState in an effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRecentSearches(loadRecent());
    }
  }, [debouncedQuery]);

  // ----- Build Fuse instances (memoized) -----
  const speciesFuse = useMemo(() => {
    if (!speciesIndex) return null;
    return new Fuse(speciesIndex, {
      keys: [
        { name: "commonName", weight: 0.5 },
        { name: "alternativeNames", weight: 0.35 },
        { name: "scientificName", weight: 0.3 },
        { name: "familyCommonName", weight: 0.1 },
        { name: "genus", weight: 0.1 },
      ],
      threshold: 0.3,
      includeScore: true,
      ignoreLocation: true,
    });
  }, [speciesIndex]);

  const articlesFuse = useMemo(() => {
    if (!articlesIndex) return null;
    return new Fuse(articlesIndex, {
      keys: [
        { name: "title", weight: 0.6 },
        { name: "subtitle", weight: 0.3 },
        { name: "preview", weight: 0.1 },
      ],
      // Tighter than species search — otherwise short queries pull in every
      // article that happens to contain a vaguely similar substring.
      threshold: 0.2,
      includeScore: true,
      ignoreLocation: true,
    });
  }, [articlesIndex]);

  const areasFuse = useMemo(() => {
    if (!areasIndex) return null;
    return new Fuse(areasIndex, {
      keys: [
        { name: "name", weight: 0.6 },
        { name: "owner", weight: 0.3 },
        { name: "state", weight: 0.1 },
      ],
      threshold: 0.3,
      includeScore: true,
      ignoreLocation: true,
    });
  }, [areasIndex]);

  // ----- Run species search + apply filters -----
  const speciesResults = useMemo(() => {
    if (!speciesFuse || debouncedQuery.trim().length < 2) return [];

    const raw = speciesFuse
      .search(debouncedQuery.trim(), { limit: 500 })
      .map((r) => r.item)
      .filter((e) => e.type === "species");

    const seen = new Set<string>();
    const filtered = raw.filter((e) => {
      // A few species are listed under two groups (lichens are also fungi)
      if (seen.has(e.slug)) return false;
      seen.add(e.slug);
      if (selectedGroups.size > 0 && !selectedGroups.has(e.group || "")) {
        return false;
      }
      if (
        selectedTiers.size > 0 &&
        e.abundanceTier &&
        !selectedTiers.has(e.abundanceTier)
      ) {
        return false;
      }
      if (nativeFilter === "native" && e.isNative !== true) return false;
      if (nativeFilter === "introduced" && e.isNative !== false) return false;
      if (nativeFilter === "invasive" && !e.isInvasive) return false;
      return true;
    });

    if (sortMode === "alphabetical") {
      filtered.sort((a, b) => a.commonName.localeCompare(b.commonName));
    }

    return filtered;
  }, [
    speciesFuse,
    debouncedQuery,
    selectedGroups,
    selectedTiers,
    nativeFilter,
    sortMode,
  ]);

  // ----- Run genera & families (no filters applied, just search) -----
  const taxaResults = useMemo(() => {
    if (!speciesFuse || debouncedQuery.trim().length < 2) return [];
    return speciesFuse
      .search(debouncedQuery.trim(), { limit: 20 })
      .map((r) => r.item)
      .filter((e) => e.type === "genus" || e.type === "family")
      .slice(0, 8);
  }, [speciesFuse, debouncedQuery]);

  const articleResults = useMemo(() => {
    if (!articlesFuse || debouncedQuery.trim().length < 2) return [];
    return articlesFuse
      .search(debouncedQuery.trim(), { limit: 12 })
      .map((r) => r.item);
  }, [articlesFuse, debouncedQuery]);

  const areaResults = useMemo(() => {
    if (!areasFuse || debouncedQuery.trim().length < 2) return [];
    return areasFuse.search(debouncedQuery.trim(), { limit: 12 }).map((r) => r.item);
  }, [areasFuse, debouncedQuery]);

  // ----- Filter toggles -----
  const toggleGroup = useCallback((key: string) => {
    setSelectedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const toggleTier = useCallback((tier: AbundanceTier) => {
    setSelectedTiers((prev) => {
      const next = new Set(prev);
      if (next.has(tier)) next.delete(tier);
      else next.add(tier);
      return next;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedGroups(new Set());
    setSelectedTiers(new Set());
    setNativeFilter("all");
  }, []);

  const filterCount =
    selectedGroups.size +
    selectedTiers.size +
    (nativeFilter !== "all" ? 1 : 0);

  const hasQuery = debouncedQuery.trim().length >= 2;
  const isLoadingIndexes = !speciesIndex;
  const noResults =
    hasQuery &&
    !isLoadingIndexes &&
    speciesResults.length === 0 &&
    taxaResults.length === 0 &&
    articleResults.length === 0 &&
    areaResults.length === 0;

  const SPECIES_INITIAL = 18;
  const visibleSpecies = showMoreSpecies
    ? speciesResults
    : speciesResults.slice(0, SPECIES_INITIAL);

  // ----- Render -----
  return (
    <div>
      <div className="mb-8">
        <div className="relative max-w-3xl">
          <Icon
            name="search"
            className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-text-muted"
          />
          <input
            ref={inputRef}
            type="text"
            placeholder="Oak, warbler, Acadia…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowMoreSpecies(false);
            }}
            className="h-14 w-full rounded-xl border-2 border-border-dark bg-card pl-13 pr-14 font-ui text-lg placeholder-text-muted focus:border-forest focus:outline-none"
            aria-label="Search species, articles, and nature areas"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary hover:bg-paper-dark hover:text-text-primary"
              aria-label="Clear search"
            >
              <Icon name="close" />
            </button>
          )}
        </div>

        {/* Filter toggles row */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`btn text-sm ${showFilters ? "" : "btn-quiet"}`}
            aria-expanded={showFilters}
            aria-controls="search-filters"
          >
            <Icon name="filter" />
            Filters
            {filterCount > 0 && (
              <span className="rounded-md bg-blaze px-1.5 text-xs text-forest-dark">
                {filterCount}
              </span>
            )}
          </button>

          <label className="text-sm font-ui text-text-secondary flex items-center gap-1.5">
            <span className="sr-only">Sort by</span>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="h-11 rounded-xl border-0 bg-paper-dark px-3.5 font-ui text-sm font-medium text-text-primary"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="alphabetical">Sort: A-Z</option>
            </select>
          </label>

          {filterCount > 0 && (
            <button
              onClick={clearFilters}
              className="h-11 px-2 text-sm font-ui font-medium text-forest underline underline-offset-4"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Expandable filter panel */}
        {showFilters && (
          <div
            id="search-filters"
            className="mt-4 rounded-2xl border border-border bg-card p-5"
          >
            <FilterGroup label="Taxon group">
              <div className="flex flex-wrap gap-2">
                {groups.map((g) => {
                  const active = selectedGroups.has(g.key);
                  return (
                    <button
                      key={g.key}
                      onClick={() => toggleGroup(g.key)}
                      className={`inline-flex h-10 items-center gap-2 rounded-lg pl-1.5 pr-3 text-sm font-ui transition-colors ${
                        active
                          ? "bg-forest text-white"
                          : "bg-paper-dark text-text-primary hover:bg-border"
                      }`}
                    >
                      <GroupIcon groupKey={g.key} size={28} />
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </FilterGroup>

            <FilterGroup label="Abundance">
              <div className="flex flex-wrap gap-2">
                {ABUNDANCE_TIERS.map(({ tier, label }) => {
                  const active = selectedTiers.has(tier);
                  return (
                    <button
                      key={tier}
                      onClick={() => toggleTier(tier)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-ui transition-colors ${
                        active
                          ? "bg-forest text-white"
                          : "bg-paper-dark text-text-primary hover:bg-border"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </FilterGroup>

            <FilterGroup label="Status" last>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "all", label: "All" },
                  { key: "native", label: "Native only" },
                  { key: "introduced", label: "Introduced only" },
                  { key: "invasive", label: "Invasive only" },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() =>
                      setNativeFilter(
                        key as "all" | "native" | "introduced" | "invasive"
                      )
                    }
                    className={`px-3.5 py-2 rounded-lg text-sm font-ui transition-colors ${
                      nativeFilter === key
                        ? "bg-forest text-white"
                        : "bg-paper-dark text-text-primary hover:bg-border"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </FilterGroup>
          </div>
        )}
      </div>

      {/* Body */}
      {!hasQuery ? (
        <EmptyPrompt
          recent={recentSearches}
          onPickRecent={(q) => setQuery(q)}
        />
      ) : isLoadingIndexes ? (
        <div className="py-8 text-text-secondary">Loading search…</div>
      ) : noResults ? (
        <NoResults query={debouncedQuery} onClearFilters={clearFilters} hasFilters={filterCount > 0} />
      ) : (
        <div className="space-y-14">
          {/* Taxa (genera + families) */}
          {taxaResults.length > 0 && (
            <section>
              <SectionHeader
                title="Genera & families"
                count={taxaResults.length}
              />
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                {taxaResults.map((t) => (
                  <TaxonCard key={t.slug} entry={t} />
                ))}
              </div>
            </section>
          )}

          {/* Species */}
          {speciesResults.length > 0 && (
            <section>
              <SectionHeader
                title="Species"
                count={speciesResults.length}
              />
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8">
                {visibleSpecies.map((s) => (
                  <SpeciesCard
                    key={s.slug}
                    slug={s.slug}
                    commonName={s.commonName}
                    scientificName={s.scientificName}
                    family={s.family}
                    familyCommonName={s.familyCommonName}
                    thumbnailUrl={s.thumbnailUrl}
                    abundanceTier={s.abundanceTier || "moderate"}
                  />
                ))}
              </div>
              {!showMoreSpecies && speciesResults.length > SPECIES_INITIAL && (
                <div className="mt-7">
                  <button
                    onClick={() => setShowMoreSpecies(true)}
                    className="btn btn-quiet"
                  >
                    Show {speciesResults.length - SPECIES_INITIAL} more species
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Articles */}
          {articleResults.length > 0 && (
            <section>
              <SectionHeader
                title="Articles"
                count={articleResults.length}
              />
              <div className="grid gap-x-8 sm:grid-cols-2">
                {articleResults.map((a) => (
                  <ArticleCard key={a.slug} entry={a} />
                ))}
              </div>
            </section>
          )}

          {/* Nature areas */}
          {areaResults.length > 0 && (
            <section>
              <SectionHeader
                title="Nature areas"
                count={areaResults.length}
              />
              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                {areaResults.map((a) => (
                  <AreaCard key={a.id} entry={a} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// Subcomponents
// ============================================================

function FilterGroup({
  label,
  children,
  last,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div className={last ? "" : "mb-4"}>
      <div className="mb-2 font-ui text-sm font-semibold">
        {label}
      </div>
      {children}
    </div>
  );
}

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <h2 className="mb-4 text-2xl font-bold">
      {title}
      <span className="ml-2.5 font-ui text-base font-normal text-text-secondary">{count}</span>
    </h2>
  );
}

const rowClass = "group block border-t border-border py-3.5";
const rowTitleClass = "link-title block font-display text-lg font-semibold leading-snug";

function TaxonCard({ entry }: { entry: SearchEntry }) {
  return (
    <Link href={`/${entry.slug}`} className={rowClass}>
      <span className={`${rowTitleClass} capitalize`}>{entry.commonName}</span>
      <span className="text-sm text-text-secondary">
        <i>{entry.scientificName}</i>, {entry.type}
      </span>
    </Link>
  );
}

function ArticleCard({ entry }: { entry: ArticleSearchEntry }) {
  return (
    <Link href={`/learn/${entry.slug}`} className={rowClass}>
      <span className={rowTitleClass}>{entry.title}</span>
      <span className="mt-0.5 block text-base leading-snug text-text-secondary">
        {entry.subtitle}
      </span>
    </Link>
  );
}

function AreaCard({ entry }: { entry: AreaSearchEntry }) {
  return (
    <Link href={`/map?area=${encodeURIComponent(entry.id)}`} className={rowClass}>
      <span className={rowTitleClass}>{entry.name}</span>
      <span className="mt-0.5 block font-ui text-sm text-text-secondary">
        {entry.state} · {entry.acreage.toLocaleString()} acres · {entry.owner}
      </span>
    </Link>
  );
}

function EmptyPrompt({
  recent,
  onPickRecent,
}: {
  recent: string[];
  onPickRecent: (q: string) => void;
}) {
  const suggestions = ["oak", "warbler", "fern", "mushroom", "hawk", "turtle"];
  return (
    <div>
      {recent.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-xl font-bold">
            Recent searches
          </h2>
          <div className="flex flex-wrap gap-2">
            {recent.map((q) => (
              <button
                key={q}
                onClick={() => onPickRecent(q)}
                className="btn btn-quiet font-medium"
              >
                {q}
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-xl font-bold">
          Try one of these
        </h2>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => onPickRecent(s)}
              className="btn btn-quiet font-medium"
            >
              {s}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function NoResults({
  query,
  onClearFilters,
  hasFilters,
}: {
  query: string;
  onClearFilters: () => void;
  hasFilters: boolean;
}) {
  return (
    <div className="py-8">
      <h2 className="text-2xl font-bold">
        No results for &ldquo;{query}&rdquo;
      </h2>
      <p className="mt-2 max-w-[55ch] text-text-secondary">
        Try a different spelling or a simpler term. You can also search for
        common names, scientific names, genera, or families.
      </p>
      {hasFilters && (
        <button
          onClick={onClearFilters}
          className="btn mt-5"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}

