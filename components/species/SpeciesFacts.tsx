import Link from "@/components/ui/AppLink";
import AbundanceDots from "@/components/ui/AbundanceDots";
import EcologicalRoleBadges from "@/components/ui/EcologicalRoleBadges";
import NativeStatusBadge from "@/components/ui/NativeStatusBadge";
import { BLOOM_LABELS, POLLINATOR_LABELS } from "@/lib/plant-labels";
import type { SpeciesData } from "@/lib/types";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5">
      <dt className="font-ui text-sm leading-6 text-text-secondary">{label}</dt>
      <dd className="min-w-0 font-ui text-base leading-6 text-text-primary">{children}</dd>
    </div>
  );
}

/** The at-a-glance table: family, abundance, status and, for plants, bloom. */
export default function SpeciesFacts({ species }: { species: SpeciesData }) {
  const { ecologicalRole: role } = species;
  const hasRole = role && (role.isPollinator || role.isBeneficial || role.isPest);
  const bloom = species.bloomPeriod ? BLOOM_LABELS[species.bloomPeriod] : undefined;
  const pollinators = (species.pollinatorInfo ?? []).map((p) => POLLINATOR_LABELS[p] ?? p);
  const familySlug = species.breadcrumb.find((b) => b.rank === "family")?.slug;
  const familyName = species.familyCommonName || species.family;

  return (
    <dl className="divide-y divide-border">
      <Fact label="Family">
        {familySlug && species.group ? (
          <Link
            href={`/explore?group=${species.group}&path=${familySlug.replace("explore/", "")}`}
            className="font-medium capitalize text-forest underline underline-offset-4"
          >
            {familyName}
          </Link>
        ) : (
          <span className="capitalize">{familyName}</span>
        )}
        {familyName !== species.family && (
          <span className="block text-sm text-text-secondary">{species.family}</span>
        )}
      </Fact>
      <Fact label="How common">
        <span className="flex min-h-6 items-center">
          <AbundanceDots tier={species.abundanceTier} showLabel />
        </span>
        <span className="block text-sm text-text-secondary">
          {species.observationCount.toLocaleString()} observations
        </span>
      </Fact>
      {species.isNative !== undefined && (
        <Fact label="Status">
          <NativeStatusBadge isNative={species.isNative} isInvasive={species.isInvasive} />
        </Fact>
      )}
      {hasRole && (
        <Fact label="Role">
          <span className="flex flex-wrap gap-1.5">
            <EcologicalRoleBadges role={role} />
          </span>
        </Fact>
      )}
      {bloom && <Fact label="Blooms">{bloom}</Fact>}
      {pollinators.length > 0 && <Fact label="Attracts">{pollinators.join(", ")}</Fact>}
    </dl>
  );
}
