import { Suspense } from "react";
import PageHeader from "@/components/layout/PageHeader";
import SearchPageClient from "@/components/search/SearchPageClient";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import { getAvailableGroups } from "@/lib/data/groups";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search — NE Nature Explorer",
  description:
    "Search across 10,000+ New England species, articles, and nature areas. Filter by taxon group, abundance, native/invasive status, and more.",
  // Canonicalize every ?q=…/?species=… variant to the bare /search path
  // so Google doesn't treat each query as a separate duplicate URL.
  alternates: {
    canonical: "/search",
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; species?: string; groups?: string }>;
}) {
  const { q = "", species } = await searchParams;
  const groups = getAvailableGroups();

  return (
    <SpeciesPanelProvider
      storageKey="species-panel-search"
      initialSpecies={species}
    >
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Search", rank: "page", slug: "search" },
        ]}
        title="Search"
      >
        Species, articles and nature areas across New England.
      </PageHeader>
      <div className="page-shell py-8">
        <SpeciesPanelShell>
          <Suspense fallback={<div className="text-text-muted">Loading…</div>}>
            <SearchPageClient initialQuery={q} groups={groups} />
          </Suspense>
        </SpeciesPanelShell>
      </div>
    </SpeciesPanelProvider>
  );
}
