/** Shared by the build-time generator and the client-side range map. */
export const RANGE_MAP_WIDTH = 800;
export const RANGE_MAP_HEIGHT = 500;

/**
 * The North America base map, identical for every species, so browsers
 * download it once. Bump the version if the base map ever changes: the file is
 * cached for a long time.
 */
export const RANGE_BASEMAP_FILE = "range-basemap.v2.svg";

/** The shape of /data/ranges/{slug}.json: only what differs per species. */
export interface RangeOverlay {
  scientificName: string;
  label: string;
  /** SVG path data in the base map's 800x500 coordinate space. */
  path: string;
  observationCount?: number;
}
