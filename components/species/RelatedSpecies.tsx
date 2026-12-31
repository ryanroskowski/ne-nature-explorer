"use client";

import Link from "@/components/ui/AppLink";
import Icon from "@/components/ui/Icon";
import Image from "next/image";
import type { RelatedSpecies as RelatedSpeciesType } from "@/lib/types";

export default function RelatedSpecies({
  species,
  onSelectSpecies,
}: {
  species: RelatedSpeciesType[];
  onSelectSpecies?: (slug: string) => void;
}) {
  if (!species || species.length === 0) return null;

  return (
    <ul className="grid gap-x-8 gap-y-6 @xl:grid-cols-2">
      {species.map((s) => (
        <li key={s.slug}>
          <Link
            href={`/species/${s.slug}`}
            onClick={
              onSelectSpecies
                ? (e) => {
                    e.preventDefault();
                    onSelectSpecies(s.slug);
                  }
                : undefined
            }
            className="group flex gap-4"
          >
            <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-paper-dark text-text-muted">
              {s.thumbnailUrl ? (
                <Image src={s.thumbnailUrl} alt="" fill className="object-cover" sizes="80px" />
              ) : (
                <Icon name="photo" className="h-6 w-6" strokeWidth={1.5} />
              )}
            </span>
            <span className="min-w-0">
              <span className="link-title block font-display font-semibold capitalize leading-snug">
                {s.commonName}
              </span>
              <span className="block text-sm italic text-text-secondary">{s.scientificName}</span>
              {s.distinction && (
                <span className="mt-0.5 line-clamp-2 text-sm leading-snug text-text-secondary">
                  {s.distinction}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
