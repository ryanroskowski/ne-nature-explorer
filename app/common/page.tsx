import { getCommonality } from "@/lib/data/commonality";
import { getAvailableGroups } from "@/lib/data/groups";
import CommonalityBrowser from "@/components/common/CommonalityBrowser";
import PageHeader from "@/components/layout/PageHeader";
import GroupTabs from "@/components/ui/GroupTabs";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Most Common Species — NE Nature Explorer",
  description:
    "Browse New England species sorted by how commonly they are encountered. Start with the most common and work your way out.",
  alternates: {
    canonical: "/common",
  },
};

export default async function CommonalityPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string; species?: string }>;
}) {
  const { group = "plants", species } = await searchParams;
  const commonality = getCommonality(group);
  const groups = getAvailableGroups();

  return (
    <SpeciesPanelProvider storageKey="species-panel-common" initialSpecies={species}>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Most Common", rank: "page", slug: "common" },
        ]}
        title="Browse by Commonality"
      >
        Species sorted by how often they&apos;re observed in New England. Start with the most common
        — these are the ones you&apos;ll see first on any walk.
      </PageHeader>
      <div className="page-shell py-8">
        <GroupTabs groups={groups} currentGroup={group} />

        <SpeciesPanelShell>
          <CommonalityBrowser species={commonality} />
        </SpeciesPanelShell>
      </div>
    </SpeciesPanelProvider>
  );
}
