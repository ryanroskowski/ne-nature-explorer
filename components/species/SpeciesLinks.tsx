import Icon from "@/components/ui/Icon";
import type { SpeciesData } from "@/lib/types";

const linkClass =
  "inline-flex min-h-11 items-center gap-1.5 font-ui font-medium text-forest underline-offset-4 hover:underline";

/** Where the species is described elsewhere. */
export default function SpeciesLinks({ species }: { species: SpeciesData }) {
  return (
    <p className="flex flex-wrap gap-x-6">
      <a
        href={species.iNaturalistUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        iNaturalist
        <Icon name="external" className="h-4 w-4" />
      </a>
      {species.wikipediaUrl && (
        <a
          href={species.wikipediaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Wikipedia
          <Icon name="external" className="h-4 w-4" />
        </a>
      )}
    </p>
  );
}
