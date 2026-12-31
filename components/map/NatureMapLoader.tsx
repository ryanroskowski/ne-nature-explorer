"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import { loadStaticData } from "@/lib/static-data";
import type { NatureArea, SpeciesIndexData } from "@/lib/types";

function MapStatus({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="w-full flex items-center justify-center bg-paper-dark"
      style={{ height: "calc(100vh - 64px)" }}
    >
      <div className="text-center">{children}</div>
    </div>
  );
}

function MapLoading() {
  return (
    <MapStatus>
      <Icon
        name="pin"
        className="mx-auto mb-3 h-10 w-10 animate-pulse text-forest"
        strokeWidth={1.5}
      />
      <p className="font-ui text-text-secondary">Loading the map…</p>
    </MapStatus>
  );
}

const NatureMap = dynamic(() => import("./NatureMap"), {
  ssr: false,
  loading: MapLoading,
});

interface MapData {
  areas: NatureArea[];
  speciesIndex: SpeciesIndexData | null;
}

/**
 * The map's ~11 MB of area data is fetched here, when the map is opened. It
 * used to be part of the page itself, so every link to /map downloaded it in
 * the background.
 */
export default function NatureMapLoader() {
  const [data, setData] = useState<MapData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadStaticData<NatureArea[]>("map/areas.json"),
      loadStaticData<SpeciesIndexData | null>("map/species-index.json"),
    ])
      .then(([areas, speciesIndex]) => {
        if (!cancelled) setData({ areas, speciesIndex });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <MapStatus>
        <p className="font-ui text-text-secondary">
          The map couldn&apos;t be loaded. Reload the page to try again.
        </p>
      </MapStatus>
    );
  }

  if (!data) return <MapLoading />;

  return (
    <SpeciesPanelProvider storageKey="species-panel-map">
      <NatureMap areas={data.areas} speciesIndex={data.speciesIndex} />
    </SpeciesPanelProvider>
  );
}
