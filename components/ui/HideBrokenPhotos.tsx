"use client";

import { useEffect } from "react";

function setHidden(target: EventTarget | null, hidden: boolean) {
  if (target instanceof HTMLImageElement) {
    target.style.visibility = hidden ? "hidden" : "";
  }
}

/**
 * Photographers sometimes delete photos from iNaturalist. Leaves an empty
 * space instead of the browser's broken-image icon, anywhere on the site.
 */
export default function HideBrokenPhotos() {
  useEffect(() => {
    const onError = (e: Event) => setHidden(e.target, true);
    const onLoad = (e: Event) => setHidden(e.target, false);
    // Neither event bubbles, so listen on the way down
    document.addEventListener("error", onError, true);
    document.addEventListener("load", onLoad, true);
    // Photos in the prerendered page may have failed already
    for (const img of document.images) {
      if (img.complete && img.currentSrc && img.naturalWidth === 0) setHidden(img, true);
    }
    return () => {
      document.removeEventListener("error", onError, true);
      document.removeEventListener("load", onLoad, true);
    };
  }, []);

  return null;
}
