/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import Icon from "@/components/ui/Icon";
import type { SpeciesPhoto } from "@/lib/types";

/** Tile sizes on a 4 by 2 grid, by how many photos there are to show. */
const MOSAIC_SPANS: Record<number, string[]> = {
  1: ["lg:col-span-4 lg:row-span-2"],
  2: ["lg:col-span-2 lg:row-span-2", "lg:col-span-2 lg:row-span-2"],
  3: ["lg:col-span-2 lg:row-span-2", "lg:col-span-2", "lg:col-span-2"],
  4: ["lg:col-span-2 lg:row-span-2", "lg:col-span-2", "", ""],
  5: ["lg:col-span-2 lg:row-span-2", "", "", "", ""],
};
const MOSAIC_MAX = 5;

interface PhotoGalleryProps {
  photos: SpeciesPhoto[];
  commonName: string;
  /**
   * "strip" scrolls sideways. "mosaic" does too on small screens, and lays the
   * first five photos out as a grid on large ones.
   */
  layout?: "strip" | "mosaic";
}

export default function PhotoGallery({
  photos: allPhotos,
  commonName,
  layout = "strip",
}: PhotoGalleryProps) {
  // Some photos have since been deleted from iNaturalist: drop those
  const [brokenIds, setBrokenIds] = useState<number[]>([]);
  const photos = allPhotos.filter((p) => !brokenIds.includes(p.id));
  const stripRef = useRef<HTMLDivElement>(null);

  // A photo in the prerendered page can fail before onError is attached
  useEffect(() => {
    const failed = [...(stripRef.current?.querySelectorAll("img") ?? [])]
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => Number(img.dataset.photoId));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (failed.length > 0) setBrokenIds((ids) => [...ids, ...failed]);
  }, []);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) => (prev !== null && prev < photos.length - 1 ? prev + 1 : prev));
  }, [photos.length]);

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
  }, []);

  // Keyboard navigation for lightbox
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;

      switch (e.key) {
        case "Escape":
          setLightboxIndex(null);
          break;
        case "ArrowLeft":
          e.preventDefault();
          goPrev();
          break;
        case "ArrowRight":
          e.preventDefault();
          goNext();
          break;
      }
    },
    [lightboxIndex, goNext, goPrev],
  );

  // Touch swipe handlers for lightbox
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartX.current === null || touchStartY.current === null) return;
      const deltaX = e.changedTouches[0].clientX - touchStartX.current;
      const deltaY = e.changedTouches[0].clientY - touchStartY.current;
      touchStartX.current = null;
      touchStartY.current = null;

      // Only swipe if horizontal movement is dominant and exceeds threshold
      if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
        if (deltaX < 0) goNext();
        else goPrev();
      }
    },
    [goNext, goPrev],
  );

  useEffect(() => {
    if (lightboxIndex !== null) {
      document.addEventListener("keydown", handleKeyDown);
      // Prevent background scrolling
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, handleKeyDown]);

  if (photos.length === 0) return null;

  const isMosaic = layout === "mosaic";
  const spans = MOSAIC_SPANS[Math.min(photos.length, MOSAIC_MAX)];

  return (
    <>
      <div
        className={`relative ${layout === "mosaic" ? "-mx-4 sm:-mx-6 lg:mx-0" : "-mx-5"}`}
        role="region"
        aria-label={`Photos of ${commonName}`}
      >
        <div
          ref={stripRef}
          className={`photo-scroll flex gap-1.5 overflow-x-auto ${
            layout === "mosaic"
              ? "px-4 pb-1 sm:px-6 lg:grid lg:h-[30rem] lg:grid-cols-4 lg:grid-rows-2 lg:overflow-hidden lg:rounded-2xl lg:p-0"
              : "px-5 pb-3"
          }`}
        >
          {photos.map((photo, i) => {
            const isLead = i === 0;
            const span = !isMosaic
              ? ""
              : i < MOSAIC_MAX
                ? `lg:w-auto lg:h-auto ${spans[i]}`
                : "lg:hidden";
            return (
              <button
                key={photo.id}
                onClick={() => setLightboxIndex(i)}
                className={`group relative h-60 shrink-0 overflow-hidden rounded-xl bg-paper-dark/20 ${
                  photos.length === 1 ? "w-full" : "w-72"
                } ${isMosaic ? "lg:rounded-none" : ""} ${span}`}
                aria-label={`View photo ${i + 1} of ${photos.length} in full size`}
              >
                <img
                  data-photo-id={photo.id}
                  src={photo.mediumUrl}
                  srcSet={
                    isMosaic && isLead
                      ? `${photo.mediumUrl} 500w, ${photo.largeUrl} 1024w`
                      : undefined
                  }
                  sizes={isMosaic && isLead ? "(min-width: 1024px) 45vw, 288px" : undefined}
                  alt={`${commonName}, photo ${i + 1}`}
                  onError={() => setBrokenIds((ids) => [...ids, photo.id])}
                  loading={isLead ? "eager" : "lazy"}
                  fetchPriority={isLead ? "high" : undefined}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {isMosaic && i === MOSAIC_MAX - 1 && photos.length > MOSAIC_MAX && (
                  <span className="absolute bottom-3 right-3 hidden items-center gap-2 rounded-lg bg-black/75 px-3 py-1.5 font-ui text-sm font-medium text-white lg:flex">
                    <Icon name="photo" className="h-4 w-4" />
                    All {photos.length} photos
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
            onClick={() => setLightboxIndex(null)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="dialog"
            aria-modal="true"
            aria-label={`Photo ${lightboxIndex + 1} of ${photos.length}`}
          >
            {/* Close button */}
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center text-white/80 hover:text-white"
              aria-label="Close lightbox"
            >
              <Icon name="close" className="h-7 w-7" />
            </button>

            {/* Image + overlaid navigation */}
            <motion.div
              key={lightboxIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-[90vw] max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={photos[lightboxIndex].largeUrl}
                alt={`${commonName}, photo ${lightboxIndex + 1}`}
                width={1200}
                height={900}
                className="object-contain max-h-[85vh] rounded-lg"
                sizes="90vw"
              />

              {/* Previous — overlaid on left edge of image */}
              {lightboxIndex > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  className="absolute left-0 top-0 bottom-0 w-16 sm:w-20 flex items-center justify-start pl-2 text-white/70 hover:text-white active:text-white transition-colors"
                  aria-label="Previous photo"
                >
                  <Icon name="left" className="h-9 w-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
                </button>
              )}

              {/* Next — overlaid on right edge of image */}
              {lightboxIndex < photos.length - 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  className="absolute right-0 top-0 bottom-0 w-16 sm:w-20 flex items-center justify-end pr-2 text-white/70 hover:text-white active:text-white transition-colors"
                  aria-label="Next photo"
                >
                  <Icon name="right" className="h-9 w-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
                </button>
              )}

              {/* Attribution */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-8 rounded-b-lg pointer-events-none">
                <p className="text-sm text-white/90">{photos[lightboxIndex].attribution}</p>
                <a
                  href={photos[lightboxIndex].observationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto text-sm text-white/80 underline underline-offset-4 hover:text-white"
                >
                  View on iNaturalist
                </a>
              </div>
            </motion.div>

            {/* Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-sm font-ui tabular-nums">
              {lightboxIndex + 1} / {photos.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
