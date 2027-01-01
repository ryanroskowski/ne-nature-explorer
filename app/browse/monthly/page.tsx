import { getMonthlyGuide } from "@/lib/data/seasonal";
import { getAvailableGroups } from "@/lib/data/groups";
import MonthlyGuide from "@/components/browse/MonthlyGuide";
import PageHeader from "@/components/layout/PageHeader";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monthly Field Guide — NE Nature Explorer",
  description:
    "What to look for each month across all groups — real observation data from iNaturalist.",
  alternates: {
    canonical: "/browse/monthly",
  },
};

export default async function MonthlyGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ species?: string; month?: string }>;
}) {
  const { species, month } = await searchParams;
  const guide = getMonthlyGuide();
  const groups = getAvailableGroups().filter((g) => g.status === "active");

  return (
    <SpeciesPanelProvider storageKey="species-panel-monthly" initialSpecies={species}>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Browse", rank: "page", slug: "browse" },
          { label: "Monthly Field Guide", rank: "page", slug: "browse/monthly" },
        ]}
        title="Monthly Field Guide"
      >
        What to look for each month across all groups — based on real observation data from New
        England.
      </PageHeader>
      <div className="page-shell py-8">
        <SpeciesPanelShell>
          {guide ? (
            <MonthlyGuide guide={guide} groups={groups} initialMonth={month} />
          ) : (
            <p className="py-12 text-text-secondary">
              The monthly guide isn&apos;t available right now.
            </p>
          )}
        </SpeciesPanelShell>
      </div>
    </SpeciesPanelProvider>
  );
}
