"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import AbundanceDots from "./AbundanceDots";
import FamilyBadge from "./FamilyBadge";
import Icon from "./Icon";
import SpeciesLink from "@/components/species-panel/SpeciesLink";
import type { AbundanceTier } from "@/lib/types";

interface SpeciesCardProps {
  slug: string;
  commonName: string;
  scientificName: string;
  family: string;
  familyCommonName?: string;
  thumbnailUrl?: string;
  abundanceTier: AbundanceTier;
  compact?: boolean;
  large?: boolean;
  /** Mark as priority for above-fold images */
  priority?: boolean;
  /** Multiple photos enable carousel arrows */
  photos?: { mediumUrl: string }[];
}

const arrowClass =
  "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-text-primary transition-opacity hover:bg-card focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-0 sm:opacity-0 sm:group-hover/card:opacity-100 sm:group-hover/card:disabled:opacity-0";

export default function SpeciesCard({
  slug,
  commonName,
  scientificName,
  family,
  familyCommonName,
  thumbnailUrl,
  abundanceTier,
  compact = false,
  large = false,
  priority = false,
  photos = [],
}: SpeciesCardProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  // Some photos have since been deleted from iNaturalist: drop those
  const [brokenUrls, setBrokenUrls] = useState<string[]>([]);
  const touchStartX = useRef(0);
  const urls = (photos.length > 0 ? photos.map((p) => p.mediumUrl) : [thumbnailUrl]).filter(
    (url): url is string => !!url && !brokenUrls.includes(url)
  );
  const lastIndex = urls.length - 1;
  const hasCarousel = lastIndex > 0;

  const goNext = () => setPhotoIndex((i) => Math.min(i + 1, lastIndex));
  const goPrev = () => setPhotoIndex((i) => Math.max(i - 1, 0));

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 50) {
      if (deltaX < 0) goNext();
      else goPrev();
    }
  };

  const shownIndex = Math.min(photoIndex, Math.max(lastIndex, 0));
  const imageUrl = urls[shownIndex];
  const nameSize = compact ? "text-base" : large ? "text-xl" : "text-lg";

  return (
    <div className="group/card min-w-0">
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-xl bg-paper-dark"
        onTouchStart={hasCarousel ? handleTouchStart : undefined}
        onTouchEnd={hasCarousel ? handleTouchEnd : undefined}
        role={hasCarousel ? "group" : undefined}
        aria-label={
          hasCarousel ? `${commonName}, photo ${shownIndex + 1} of ${urls.length}` : undefined
        }
      >
        {/* The name below is the link for keyboards and screen readers */}
        <SpeciesLink slug={slug} className="absolute inset-0" tabIndex={-1} aria-hidden="true">
          {imageUrl ? (
            <Image
              key={imageUrl}
              src={imageUrl}
              alt={hasCarousel ? `${commonName}, photo ${shownIndex + 1}` : commonName}
              fill
              className="object-cover animate-fade-in"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority}
              onError={() => setBrokenUrls((broken) => [...broken, imageUrl])}
            />
          ) : (
            <span className="flex h-full items-center justify-center text-text-muted">
              <Icon name="photo" className="h-9 w-9" strokeWidth={1.5} />
            </span>
          )}
        </SpeciesLink>

        {hasCarousel && (
          <>
            <button
              onClick={goPrev}
              disabled={shownIndex === 0}
              className={`left-2 ${arrowClass}`}
              aria-label={`Previous photo of ${commonName}`}
            >
              <Icon name="left" />
            </button>
            <button
              onClick={goNext}
              disabled={shownIndex === lastIndex}
              className={`right-2 ${arrowClass}`}
              aria-label={`Next photo of ${commonName}`}
            >
              <Icon name="right" />
            </button>
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-black/60 px-1.5 font-ui text-xs tabular-nums text-white">
              {shownIndex + 1}/{urls.length}
            </span>
          </>
        )}
      </div>

      <SpeciesLink slug={slug} className="block pt-2.5">
        <h3
          className={`${nameSize} font-semibold capitalize leading-snug link-title`}
        >
          {commonName}
        </h3>
        <p className={`italic text-text-secondary ${compact ? "text-xs" : "text-sm"}`}>
          {scientificName}
        </p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <FamilyBadge family={family} familyCommonName={familyCommonName} />
          <AbundanceDots tier={abundanceTier} />
        </div>
      </SpeciesLink>
    </div>
  );
}
