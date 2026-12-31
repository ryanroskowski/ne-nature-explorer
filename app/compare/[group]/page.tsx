import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CompareBrowser from "@/components/compare/CompareBrowser";
import CompareGroup from "@/components/compare/CompareGroup";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import Link from "@/components/ui/AppLink";
import { buildGenusGroups, toCompareStart } from "@/lib/compare-data";
import { getComparePage, getComparePageSlugs } from "@/lib/data/compare-pages";
import { getAvailableGroups } from "@/lib/data/groups";
import { getAllSpecies } from "@/lib/data/species";

// /compare/birds (an organism group), /compare/carex (a genus) and
// /compare/rosaceae (a family) are all built ahead of time. Anything else is a
// plain 404 that never runs a server function.
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...getAvailableGroups().map((g) => ({ group: g.key })),
    ...getComparePageSlugs().map((slug) => ({ group: slug })),
  ];
}

function findOrganismGroup(slug: string) {
  return getAvailableGroups().find((g) => g.key === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ group: string }>;
}): Promise<Metadata> {
  const { group: slug } = await params;

  const organismGroup = findOrganismGroup(slug);
  const page = organismGroup ? null : getComparePage(slug);
  const label = organismGroup
    ? `New England ${organismGroup.label}`
    : page && page.commonName !== page.name
      ? `${page.commonName} (${page.name})`
      : page?.name ?? slug;

  const title = `Compare ${label}`;
  const description = `Compare ${label} species side by side. See the key differences that tell them apart.`;
  // /compare already shows plants.
  const url = slug === "plants" ? "/compare" : `/compare/${slug}`;
  const imageUrl = page?.sections[0]?.group.species[0]?.photos[0]?.mediumUrl;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      ...(imageUrl && { images: [{ url: imageUrl, alt: `${label} species` }] }),
    },
  };
}

export default async function CompareGroupPage({
  params,
}: {
  params: Promise<{ group: string }>;
}) {
  const { group: slug } = await params;
  const organismGroup = findOrganismGroup(slug);

  return (
    <SpeciesPanelProvider storageKey={`species-panel-compare-${slug}`}>
      <div className="mx-auto px-4 sm:px-6 py-8 max-w-7xl lg:max-w-[95vw]">
        {organismGroup ? (
          <OrganismGroupView slug={slug} label={organismGroup.label} />
        ) : (
          <TaxonView slug={slug} />
        )}
      </div>
    </SpeciesPanelProvider>
  );
}

function OrganismGroupView({ slug, label }: { slug: string; label: string }) {
  const start = toCompareStart(
    buildGenusGroups(
      getAllSpecies().filter((s) => (s.group || "plants") === slug)
    )
  );

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Compare", rank: "page", slug: "compare" },
          { label, rank: "page", slug: `compare/${slug}` },
        ]}
      />
      <header className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary">
          Compare {label}
        </h1>
        <p className="text-text-secondary mt-2 text-lg max-w-2xl">
          See related species side by side, and what sets each one apart.
        </p>
      </header>
      <CompareBrowser
        groups={getAvailableGroups()}
        prerendered={{ group: slug, start }}
        tabsArePages
      />
    </>
  );
}

function TaxonView({ slug }: { slug: string }) {
  const page = getComparePage(slug);
  if (!page) notFound();

  const hasCommonName = page.commonName !== page.name;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Compare", rank: "page", slug: "compare" },
          { label: page.commonName, rank: page.rank, slug: `compare/${slug}` },
        ]}
      />
      <header className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary capitalize">
          Compare {page.commonName}
        </h1>
        <p className="text-text-secondary mt-1 text-sm">
          {[
            hasCommonName && <i key="name">{page.name}</i>,
            page.rank === "genus" && page.familyLabel,
            `${page.speciesCount} species`,
          ]
            .filter(Boolean)
            .map((part, i) => (
              <span key={i}>
                {i > 0 && <span className="mx-2 text-text-muted">·</span>}
                {part}
              </span>
            ))}
        </p>
      </header>

      <SpeciesPanelShell>
        <div>
          {page.sections.map((section, i) => (
            <CompareGroup
              key={i}
              group={section.group}
              total={section.total}
              moreHref={section.moreHref}
              initialVisible={page.rank === "genus" ? 12 : undefined}
            />
          ))}
          <div className="mt-8 pt-6 border-t border-border">
            <Link
              href="/compare"
              className="text-forest hover:text-forest-light font-ui text-sm"
            >
              ← View all comparisons
            </Link>
          </div>
        </div>
      </SpeciesPanelShell>
    </>
  );
}
