"use client";

import Image from "next/image";
import Icon from "@/components/ui/Icon";
import SpeciesLink from "@/components/species-panel/SpeciesLink";
import type { CompareSpecies } from "@/lib/compare-data";

const features = [
  { key: "needles", label: "Key feature", extract: (s: CompareSpecies) => {
    const primary = s.idTips.find(t => t.isPrimary);
    return primary ? primary.description : s.idTips[0]?.description || "—";
  }},
  { key: "habitat", label: "Habitat", extract: (s: CompareSpecies) => {
    // First sentence only
    return s.habitat?.split(". ")[0] + "." || "—";
  }},
  { key: "abundance", label: "How common", extract: (s: CompareSpecies) => {
    const labels: Record<string, string> = {
      "very-common": "Very common",
      "common": "Common",
      "moderate": "Moderate",
      "uncommon": "Uncommon",
      "rare": "Rare",
    };
    return `${labels[s.abundanceTier]} (${s.observationCount.toLocaleString()} observations)`;
  }},
  { key: "funfact", label: "Fun fact", extract: (s: CompareSpecies) => {
    return s.funFact || "—";
  }},
];

export default function CompareTable({ species }: { species: CompareSpecies[] }) {
  if (species.length < 2) return null;

  return (
    <div className="-mx-4 overflow-x-auto sm:mx-0 sm:rounded-2xl sm:border sm:border-border">
      <table className="w-full min-w-[600px] border-collapse bg-card">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 w-32 min-w-28 bg-card p-3 text-left align-bottom">
              <span className="sr-only">Feature</span>
            </th>
            {species.map((s) => (
              <th key={s.slug} className="min-w-52 p-3 text-left align-bottom">
                <SpeciesLink slug={s.slug} className="group block">
                  <span className="relative mb-2.5 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-paper-dark text-text-muted">
                    {s.photos[0]?.mediumUrl ? (
                      <Image
                        src={s.photos[0].mediumUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="240px"
                      />
                    ) : (
                      <Icon name="photo" className="h-7 w-7" strokeWidth={1.5} />
                    )}
                  </span>
                  <span className="link-title block font-display text-base font-semibold capitalize leading-snug">
                    {s.commonName}
                  </span>
                  <span className="block font-body text-sm font-normal italic text-text-secondary">
                    {s.scientificName}
                  </span>
                </SpeciesLink>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((feature) => (
            <tr key={feature.key} className="border-t border-border">
              <th
                scope="row"
                className="sticky left-0 z-10 bg-card p-3 text-left align-top font-ui text-sm font-semibold"
              >
                {feature.label}
              </th>
              {species.map((s) => (
                <td
                  key={s.slug}
                  className="p-3 align-top text-base leading-snug text-text-secondary"
                >
                  {feature.extract(s)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
