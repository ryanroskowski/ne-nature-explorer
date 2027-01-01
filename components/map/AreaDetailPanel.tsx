"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import GroupIcon from "@/components/ui/GroupIcon";
import Icon from "@/components/ui/Icon";
import Tag from "@/components/ui/Tag";
import SpeciesLink from "@/components/species-panel/SpeciesLink";
import { OWNER_TYPES } from "./owner-types";
import type { NatureArea, AreaSpeciesData, AreaSpeciesEntry } from "@/lib/types";

interface AreaDetailPanelProps {
  area: NatureArea;
  speciesData: AreaSpeciesData | null;
  loading?: boolean;
  onClose: () => void;
}

const STATE_LABELS: Record<string, string> = {
  MA: "Massachusetts",
  CT: "Connecticut",
  ME: "Maine",
  NH: "New Hampshire",
  RI: "Rhode Island",
  VT: "Vermont",
};

function UniquenessLabel({ score }: { score: number }) {
  if (score > 0.95) return <Tag tone="danger">Rare find</Tag>;
  if (score > 0.85) return <Tag tone="caution">Notable</Tag>;
  return null;
}

function SpeciesRow({ species }: { species: AreaSpeciesEntry }) {
  return (
    <SpeciesLink
      slug={species.slug}
      className="group flex items-center gap-3 rounded-lg py-2 transition-colors hover:bg-paper-dark"
    >
      {species.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={species.thumbnailUrl}
          alt=""
          loading="lazy"
          className="h-14 w-14 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <GroupIcon groupKey={species.group} size={56} />
      )}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2">
          <span className="link-title font-display font-semibold capitalize leading-snug">
            {species.commonName}
          </span>
          <UniquenessLabel score={species.uniquenessScore} />
        </span>
        <span className="block truncate text-sm italic text-text-secondary">
          {species.scientificName}
        </span>
      </span>
      <span
        className="shrink-0 pr-1 font-ui text-sm tabular-nums text-text-secondary"
        title={`Recorded ${species.observationCount.toLocaleString()} times here`}
      >
        {species.observationCount.toLocaleString()}×
      </span>
    </SpeciesLink>
  );
}

const GROUP_LABELS: Record<string, string> = {
  plants: "Plants",
  birds: "Birds",
  fungi: "Fungi",
  mammals: "Mammals",
  amphibians: "Amphibians",
  reptiles: "Reptiles",
  insects: "Insects",
  lichens: "Lichens",
  arachnids: "Arachnids",
  mollusks: "Mollusks",
  fish: "Fish",
  crustaceans: "Crustaceans",
  myriapods: "Myriapods",
  cnidarians: "Cnidarians",
  echinoderms: "Echinoderms",
};

export default function AreaDetailPanel({
  area,
  speciesData,
  loading,
  onClose,
}: AreaDetailPanelProps) {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [showAllHighlights, setShowAllHighlights] = useState(false);
  const [showAllCommon, setShowAllCommon] = useState(false);

  // Reset states when area changes
  useEffect(() => {
    setActiveGroup(null);
    setShowAllHighlights(false);
    setShowAllCommon(false);
  }, [area.id]);

  const ownerType = OWNER_TYPES[area.ownerType] ?? OWNER_TYPES.other;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${area.centroid[1]},${area.centroid[0]}`;

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="absolute top-0 right-0 bottom-0 w-full sm:w-[26rem] bg-card shadow-xl z-20 overflow-y-auto"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border bg-card px-5 py-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-2xl font-bold leading-tight">{area.name}</h2>
          <button
            onClick={onClose}
            className="-mr-2 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-paper-dark hover:text-text-primary"
            aria-label="Close panel"
          >
            <Icon name="close" />
          </button>
        </div>
        <p className="mt-1 font-ui text-sm text-text-secondary">
          {area.acreage.toLocaleString()} acres in {STATE_LABELS[area.state] || area.state}
        </p>
        <p className="mt-0.5 flex items-center gap-2 font-ui text-sm text-text-secondary">
          <span
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: ownerType.color }}
            aria-hidden="true"
          />
          {ownerType.label} land
          {area.owner !== "Unknown" && `, ${area.owner}`}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn text-sm"
          >
            <Icon name="pin" />
            Get directions
          </a>
          {area.publicAccess === "limited" && <Tag tone="caution">Limited access</Tag>}
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-4">
        {loading ? (
          <p className="py-6 text-text-secondary">Loading species…</p>
        ) : speciesData && speciesData.speciesFound > 0 ? (
          <>
            <h3 className="text-xl font-bold">
              {speciesData.speciesFound.toLocaleString()} species recorded here
            </h3>
            <div className="mb-6 mt-3 flex flex-wrap gap-2">
              {Object.entries(speciesData.groupBreakdown)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 6)
                .map(([group, count]) => (
                  <button
                    key={group}
                    onClick={() => setActiveGroup(activeGroup === group ? null : group)}
                    className={`inline-flex h-10 items-center gap-2 rounded-lg pl-1 pr-3 font-ui text-sm transition-colors ${
                      activeGroup === group
                        ? "bg-forest text-white"
                        : "bg-paper-dark text-text-primary hover:bg-border"
                    }`}
                    aria-pressed={activeGroup === group}
                  >
                    <GroupIcon groupKey={group} size={32} />
                    {GROUP_LABELS[group] || group} {count}
                  </button>
                ))}
            </div>

            {/* Species lists — filtered by active group if selected */}
            {activeGroup ? (
              <section className="mb-8">
                {(() => {
                  const groupSpecies = speciesData.groupHighlights?.[activeGroup] ||
                    [...speciesData.highlights, ...speciesData.common].filter((sp) => sp.group === activeGroup);
                  const totalInGroup = speciesData.groupBreakdown[activeGroup] || 0;
                  return (
                    <>
                      <h3 className="mb-2 flex items-baseline gap-2 text-lg font-bold">
                        {GROUP_LABELS[activeGroup] || activeGroup}
                        <span className="font-ui text-sm font-normal text-text-secondary">
                          {totalInGroup} species
                        </span>
                        <button
                          onClick={() => setActiveGroup(null)}
                          className="ml-auto font-ui text-sm font-medium text-forest underline-offset-4 hover:underline"
                        >
                          Show all
                        </button>
                      </h3>
                      {groupSpecies.length > 0 ? (
                        <div className="space-y-0.5">
                          {groupSpecies.map((sp) => (
                            <SpeciesRow key={sp.slug} species={sp} />
                          ))}
                        </div>
                      ) : (
                        <p className="py-3 text-text-secondary">
                          No detailed species data for this group yet.
                        </p>
                      )}
                    </>
                  );
                })()}
              </section>
            ) : (
              <>
                {/* Highlights — unique species */}
                {speciesData.highlights.length > 0 && (
                  <section className="mb-8">
                    <h3 className="mb-2 flex items-baseline gap-2 text-lg font-bold">
                      What&apos;s special here
                    </h3>
                    <div className="space-y-0.5">
                      {(showAllHighlights
                        ? speciesData.highlights
                        : speciesData.highlights.slice(0, 8)
                      ).map((sp) => (
                        <SpeciesRow key={sp.slug} species={sp} />
                      ))}
                    </div>
                    {speciesData.highlights.length > 8 && !showAllHighlights && (
                      <button
                        onClick={() => setShowAllHighlights(true)}
                        className="btn btn-quiet mt-3 w-full text-sm"
                      >
                        Show {speciesData.highlights.length - 8} more
                      </button>
                    )}
                  </section>
                )}

                {/* Common species */}
                {speciesData.common.length > 0 && (
                  <section>
                    <h3 className="mb-2 flex items-baseline gap-2 text-lg font-bold">
                      Commonly found
                    </h3>
                    <div className="space-y-0.5">
                      {(showAllCommon
                        ? speciesData.common
                        : speciesData.common.slice(0, 10)
                      ).map((sp) => (
                        <SpeciesRow key={sp.slug} species={sp} />
                      ))}
                    </div>
                    {speciesData.common.length > 10 && !showAllCommon && (
                      <button
                        onClick={() => setShowAllCommon(true)}
                        className="btn btn-quiet mt-3 w-full text-sm"
                      >
                        Show {speciesData.common.length - 10} more
                      </button>
                    )}
                  </section>
                )}
              </>
            )}
          </>
        ) : (
          <p className="py-6 text-text-secondary">
            There isn&apos;t a species list for this area yet.
          </p>
        )}
      </div>
    </motion.div>
  );
}
