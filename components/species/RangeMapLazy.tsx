"use client";

import { useEffect, useState } from "react";
import { loadStaticData } from "@/lib/static-data";
import {
  RANGE_BASEMAP_FILE,
  RANGE_MAP_HEIGHT,
  RANGE_MAP_WIDTH,
  type RangeOverlay,
} from "@/lib/range-overlay";

/**
 * Little's-style range map: the shared base map with this species' range drawn
 * on top. Only the small per-species overlay is fetched per page; browsers
 * cache the base map after the first one.
 *
 * Only render this for species that have range data (see hasRange), and key it
 * by slug so one species' map never shows for another.
 */
export default function RangeMapLazy({ slug }: { slug: string }) {
  const [overlay, setOverlay] = useState<RangeOverlay | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadStaticData<RangeOverlay>(`ranges/${slug}.json`)
      .then((data) => {
        if (!cancelled) setOverlay(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (failed) {
    return (
      <p className="text-sm text-text-muted">
        The range map couldn&apos;t be loaded. Reload the page to try again.
      </p>
    );
  }

  return (
    <figure className="bg-card border border-border rounded-xl overflow-hidden">
      {/* Fixed aspect ratio so the page doesn't jump when the map arrives. */}
      <div
        className={`relative bg-cream ${overlay ? "" : "animate-pulse"}`}
        style={{ aspectRatio: `${RANGE_MAP_WIDTH} / ${RANGE_MAP_HEIGHT}` }}
      >
        {overlay && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/data/${RANGE_BASEMAP_FILE}`}
              alt=""
              className="absolute inset-0 w-full h-full"
            />
            <svg
              viewBox={`0 0 ${RANGE_MAP_WIDTH} ${RANGE_MAP_HEIGHT}`}
              className="absolute inset-0 w-full h-full"
              role="img"
              aria-label={`Range map for ${overlay.scientificName}`}
            >
              <path
                d={overlay.path}
                fill="var(--color-forest, #2d6a4f)"
                fillOpacity={0.55}
                stroke="var(--color-forest, #2d6a4f)"
                strokeWidth={1}
                strokeLinejoin="round"
              />
            </svg>
          </>
        )}
      </div>
      {overlay && (
        <figcaption className="px-4 py-2 text-xs font-ui text-text-secondary bg-cream-dark/30 border-t border-border flex items-center justify-between gap-3">
          <span>{overlay.label}</span>
          {overlay.observationCount !== undefined && (
            <span className="text-text-muted">
              {overlay.observationCount.toLocaleString()} observations
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
