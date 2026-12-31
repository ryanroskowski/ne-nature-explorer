"use client";

import type { AbundanceTier } from "@/lib/types";

const tierMap: Record<AbundanceTier, number> = {
  "very-common": 5,
  common: 4,
  moderate: 3,
  uncommon: 2,
  rare: 1,
};

const tierLabels: Record<AbundanceTier, string> = {
  "very-common": "Very common",
  common: "Common",
  moderate: "Moderate",
  uncommon: "Uncommon",
  rare: "Rare",
};

export default function AbundanceDots({
  tier,
  showLabel = false,
}: {
  tier: AbundanceTier;
  showLabel?: boolean;
}) {
  const filled = tierMap[tier];
  const total = 5;

  // Five blazes, like the painted marks on a trail: more filled, more often seen
  return (
    <div
      className="flex items-center gap-2"
      role="img"
      aria-label={`Abundance: ${tierLabels[tier]} (${filled} of ${total})`}
    >
      <div className="flex gap-[3px]" title={tierLabels[tier]}>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`h-3 w-1.5 rounded-[1px] ${i < filled ? "bg-forest" : "bg-border"}`}
            aria-hidden="true"
          />
        ))}
      </div>
      {showLabel && (
        <span className="font-ui text-sm text-text-primary">{tierLabels[tier]}</span>
      )}
    </div>
  );
}
