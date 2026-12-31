import { getBrowseIndex } from "@/lib/data/browse";
import FlowerBrowser from "@/components/browse/FlowerBrowser";
import PageHeader from "@/components/layout/PageHeader";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse by Flower — NE Nature Explorer",
  description: "Find New England plants by flower color, shape, and bloom season.",
  alternates: {
    canonical: "/browse/flowers",
  },
};

export default async function FlowerBrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ species?: string }>;
}) {
  const { species } = await searchParams;
  // Flower browser is plants-only — always load plants browse index
  const allEntries = getBrowseIndex("plants");
  // Only show species that have flowers
  const entries = allEntries.filter((e) => (e.traits.flowerColors || []).length > 0);

  return (
    <SpeciesPanelProvider storageKey="species-panel-flowers" initialSpecies={species}>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Browse", rank: "page", slug: "browse" },
          { label: "Flowers", rank: "page", slug: "browse/flowers" },
        ]}
        title="Browse by Flower"
      >
        Pick a flower color to start, then narrow down by shape and bloom season.
      </PageHeader>
      <div className="page-shell py-8">
        <SpeciesPanelShell>
          <FlowerBrowser entries={entries} />
        </SpeciesPanelShell>
      </div>
    </SpeciesPanelProvider>
  );
}
