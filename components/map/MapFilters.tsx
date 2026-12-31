"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Icon from "@/components/ui/Icon";
import type { NatureArea } from "@/lib/types";

interface MapFiltersProps {
  filters: {
    state: string;
    ownerType: string;
    minAcres: number;
    minSpecies: number;
    search: string;
  };
  onFiltersChange: (filters: any) => void;
  totalAreas: number;
  areas: NatureArea[];
  onSelectArea: (area: NatureArea) => void;
}

const STATE_OPTIONS = [
  { value: "all", label: "All States" },
  { value: "MA", label: "MA" },
  { value: "CT", label: "CT" },
  { value: "ME", label: "ME" },
  { value: "NH", label: "NH" },
  { value: "RI", label: "RI" },
  { value: "VT", label: "VT" },
];

const OWNER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "state", label: "State Parks" },
  { value: "nonprofit", label: "Nonprofit" },
  { value: "municipal", label: "Municipal" },
  { value: "federal", label: "Federal" },
];

const SIZE_OPTIONS = [
  { value: 0, label: "Any size" },
  { value: 50, label: "50+ acres" },
  { value: 200, label: "200+ acres" },
  { value: 500, label: "500+ acres" },
];

const SPECIES_OPTIONS = [
  { value: 0, label: "Any" },
  { value: 10, label: "10+" },
  { value: 25, label: "25+" },
  { value: 50, label: "50+" },
];

const OWNER_TYPE_LABELS: Record<string, string> = {
  state: "State",
  federal: "Federal",
  nonprofit: "Nonprofit",
  municipal: "Municipal",
  other: "",
};

export default function MapFilters({
  filters,
  onFiltersChange,
  totalAreas,
  areas,
  onSelectArea,
}: MapFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const [suggestions, setSuggestions] = useState<NatureArea[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pickedName = useRef("");

  // Build a quick lookup for suggestions (case-insensitive substring match)
  useEffect(() => {
    const q = filters.search.trim().toLowerCase();
    if (q.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const matches: NatureArea[] = [];
    for (const a of areas) {
      if (
        a.name.toLowerCase().includes(q) ||
        a.owner.toLowerCase().includes(q)
      ) {
        matches.push(a);
        if (matches.length >= 8) break;
      }
    }

    // Sort: starts-with first, then alphabetical
    matches.sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.name.localeCompare(b.name);
    });

    setSuggestions(matches);
    // Only while someone is typing: not after a pick, or for a ?q= in the link
    setShowSuggestions(
      matches.length > 0 &&
        document.activeElement === inputRef.current &&
        filters.search !== pickedName.current
    );
    setSelectedIndex(-1);
  }, [filters.search, areas]);

  // Close suggestions on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(area: NatureArea) {
    setShowSuggestions(false);
    pickedName.current = area.name;
    onFiltersChange({ ...filters, search: area.name });
    onSelectArea(area);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === "Escape") setShowSuggestions(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[selectedIndex]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  }

  return (
    <div className="absolute top-3 left-3 right-14 z-10">
      {/* Search bar + toggle */}
      <div className="flex max-w-xl gap-2">
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search nature areas"
            value={filters.search}
            onChange={(e) =>
              onFiltersChange({ ...filters, search: e.target.value })
            }
            onKeyDown={handleKeyDown}
            onFocus={() =>
              filters.search.length >= 2 &&
              suggestions.length > 0 &&
              setShowSuggestions(true)
            }
            role="combobox"
            aria-expanded={showSuggestions}
            aria-controls="area-suggestions"
            aria-autocomplete="list"
            aria-activedescendant={
              selectedIndex >= 0 ? `area-suggestion-${selectedIndex}` : undefined
            }
            className="h-12 w-full rounded-xl bg-card pl-11 pr-4 font-ui text-base text-text-primary shadow-md placeholder:text-text-muted"
          />
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted"
          />

          {/* Autocomplete suggestions dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              id="area-suggestions"
              role="listbox"
              aria-label="Area suggestions"
              className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50 max-h-80 overflow-y-auto"
            >
              {suggestions.map((area, i) => (
                <button
                  key={area.id}
                  id={`area-suggestion-${i}`}
                  role="option"
                  aria-selected={i === selectedIndex}
                  onClick={() => handleSelect(area)}
                  className={`w-full text-left px-3 py-2.5 flex items-start gap-2.5 text-base transition-colors ${
                    i === selectedIndex
                      ? "bg-blaze/25"
                      : "hover:bg-paper-dark"
                  }`}
                >
                  <span className="text-forest mt-0.5 shrink-0">
                    <Icon name="pin" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-text-primary truncate">
                      {area.name}
                    </div>
                    <div className="text-sm text-text-secondary truncate">
                      {[
                        OWNER_TYPE_LABELS[area.ownerType],
                        area.owner !== "Unknown" ? area.owner : null,
                        area.state,
                        area.acreage > 0
                          ? `${Math.round(area.acreage).toLocaleString()} acres`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className={`flex h-12 shrink-0 items-center gap-2 rounded-xl px-4 font-ui font-medium shadow-md transition-colors ${
            expanded ? "bg-forest text-white" : "bg-card text-text-primary hover:bg-paper-dark"
          }`}
          aria-expanded={expanded}
        >
          <Icon name="filter" />
          Filters
        </button>
      </div>

      {/* Expanded filters */}
      {expanded && (
        <div className="mt-2 max-h-[calc(100vh-12rem)] max-w-xl overflow-y-auto rounded-xl bg-card p-4 shadow-md">
          {/* State */}
          <div className="mb-3">
            <h3 className="mb-1.5 font-ui text-sm font-semibold">
              State
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {STATE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    onFiltersChange({ ...filters, state: opt.value })
                  }
                  className={`px-3 py-2 rounded-lg text-sm font-ui transition-colors ${
                    filters.state === opt.value
                      ? "bg-forest text-white"
                      : "bg-paper-dark text-text-primary hover:bg-border"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Owner type */}
          <div className="mb-3">
            <h3 className="mb-1.5 font-ui text-sm font-semibold">
              Owner
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {OWNER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    onFiltersChange({ ...filters, ownerType: opt.value })
                  }
                  className={`px-3 py-2 rounded-lg text-sm font-ui transition-colors ${
                    filters.ownerType === opt.value
                      ? "bg-forest text-white"
                      : "bg-paper-dark text-text-primary hover:bg-border"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Size filter */}
          <div className="mb-3">
            <h3 className="mb-1.5 font-ui text-sm font-semibold">
              Minimum size
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    onFiltersChange({ ...filters, minAcres: opt.value })
                  }
                  className={`px-3 py-2 rounded-lg text-sm font-ui transition-colors ${
                    filters.minAcres === opt.value
                      ? "bg-forest text-white"
                      : "bg-paper-dark text-text-primary hover:bg-border"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Species filter */}
          <div className="mb-3">
            <h3 className="mb-1.5 font-ui text-sm font-semibold">
              Species recorded
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {SPECIES_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    onFiltersChange({ ...filters, minSpecies: opt.value })
                  }
                  className={`px-3 py-2 rounded-lg text-sm font-ui transition-colors ${
                    filters.minSpecies === opt.value
                      ? "bg-forest text-white"
                      : "bg-paper-dark text-text-primary hover:bg-border"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Result count */}
          <div className="border-t border-border pt-3 font-ui text-sm text-text-secondary">
            Showing {totalAreas.toLocaleString()} areas
          </div>
        </div>
      )}
    </div>
  );
}
