"use client";

import { motion } from "framer-motion";
import Link from "@/components/ui/AppLink";
import Icon from "@/components/ui/Icon";
import PhotoGallery from "@/components/species/PhotoGallery";
import RangeMapLazy from "@/components/species/RangeMapLazy";
import SpeciesFacts from "@/components/species/SpeciesFacts";
import SpeciesLinks from "@/components/species/SpeciesLinks";
import SpeciesSections from "@/components/species/SpeciesSections";
import type { SpeciesData, ContextualArticle } from "@/lib/types";

interface SpeciesDetailPanelProps {
  species: SpeciesData;
  articles: ContextualArticle[];
  /** Whether this species has a range map to show. */
  hasRange?: boolean;
  onClose: () => void;
  onSelectSpecies: (slug: string) => void;
}

export default function SpeciesDetailPanel({
  species,
  articles,
  hasRange,
  onClose,
  onSelectSpecies,
}: SpeciesDetailPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="split-pane-scroll h-full overflow-y-auto rounded-2xl border border-border bg-card"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card py-1 pl-5 pr-2">
        <Link
          href={`/species/${species.slug}`}
          className="inline-flex h-11 items-center gap-2 font-ui text-sm font-medium text-forest underline-offset-4 hover:underline"
        >
          Open full page
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
        <button
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-paper-dark hover:text-text-primary"
          aria-label="Close species panel"
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="px-5 pb-10 pt-5">
        <header className="mb-5">
          <h2 className="text-3xl font-bold capitalize">{species.commonName}</h2>
          <p className="mt-1 text-lg italic text-text-secondary">{species.scientificName}</p>
          {species.alternativeNames && species.alternativeNames.length > 0 && (
            <p className="mt-1 font-ui text-sm text-text-secondary">
              Also called {species.alternativeNames.join(", ")}
            </p>
          )}
          {species.description && <p className="mt-3">{species.description}</p>}
        </header>

        <PhotoGallery photos={species.photos} commonName={species.commonName} />

        <div className="mb-8 mt-4">
          <SpeciesFacts species={species} />
          {hasRange && (
            <div className="mt-4">
              <RangeMapLazy key={species.slug} slug={species.slug} />
            </div>
          )}
        </div>

        <SpeciesSections
          species={species}
          articles={articles}
          onSelectSpecies={onSelectSpecies}
        />

        <div className="mt-8 border-t border-border pt-3">
          <SpeciesLinks species={species} />
        </div>
      </div>
    </motion.div>
  );
}
