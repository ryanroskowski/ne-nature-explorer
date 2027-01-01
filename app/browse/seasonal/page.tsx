import { getSeasonalGuide } from "@/lib/data/seasonal";
import SeasonalGuide from "@/components/browse/SeasonalGuide";
import PageHeader from "@/components/layout/PageHeader";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Seasonal Guide — NE Nature Explorer",
  description: "A month-by-month guide to what's blooming, fruiting, and changing in New England.",
  alternates: {
    canonical: "/browse/seasonal",
  },
};

export default async function SeasonalPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string; species?: string }>;
}) {
  const { group = "plants", species } = await searchParams;
  const guide = getSeasonalGuide(group);

  return (
    <SpeciesPanelProvider storageKey="species-panel-seasonal" initialSpecies={species}>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Browse", rank: "page", slug: "browse" },
          { label: "Seasonal Guide", rank: "page", slug: "browse/seasonal" },
        ]}
        title="What to Look For"
      >
        A month-by-month guide to what&apos;s blooming, fruiting, and changing in New England.
      </PageHeader>
      <div className="page-shell py-8">
        <SpeciesPanelShell>
          <SeasonalGuide guide={guide} />
        </SpeciesPanelShell>
      </div>
    </SpeciesPanelProvider>
  );
}
