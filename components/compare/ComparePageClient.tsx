"use client";

import { useState } from "react";
import CompareGroup from "./CompareGroup";
import { COMPARE_BATCH_SIZE, type GenusGroup } from "@/lib/compare-data";
import { loadStaticData } from "@/lib/static-data";

interface ComparePageClientProps {
  /** Taxon group key; later batches come from /data/compare/{group}/{n}.json. */
  group: string;
  firstBatch: GenusGroup[];
  total: number;
}

export default function ComparePageClient({
  group,
  firstBatch,
  total,
}: ComparePageClientProps) {
  const [genera, setGenera] = useState(firstBatch);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");

  const remaining = total - genera.length;

  const showMore = async () => {
    setStatus("loading");
    try {
      const batch = genera.length / COMPARE_BATCH_SIZE;
      const next = await loadStaticData<GenusGroup[]>(
        `compare/${group}/${batch}.json`
      );
      setGenera((current) => [...current, ...next]);
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <>
      {genera.map((g) => (
        <CompareGroup key={g.genus} group={g} />
      ))}

      {remaining > 0 && (
        <div className="flex flex-col items-center gap-2 py-8">
          <button
            onClick={showMore}
            disabled={status === "loading"}
            className="btn"
          >
            {status === "loading"
              ? "Loading…"
              : `Show ${Math.min(COMPARE_BATCH_SIZE, remaining)} more groups`}
            <span className="font-normal text-white/80">
              ({remaining} remaining)
            </span>
          </button>
          {status === "failed" && (
            <p className="text-sm text-text-muted">
              Those groups couldn&apos;t be loaded. Try again.
            </p>
          )}
        </div>
      )}
    </>
  );
}
