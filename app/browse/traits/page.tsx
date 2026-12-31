import { getBrowseIndex } from "@/lib/data/browse";
import { getGroupBrowseConfig } from "@/lib/trait-configs";
import { getAvailableGroups } from "@/lib/data/groups";
import TraitBrowser from "@/components/browse/TraitBrowser";
import PageHeader from "@/components/layout/PageHeader";
import GroupTabs from "@/components/ui/GroupTabs";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse by Traits — NE Nature Explorer",
  description: "Filter New England species by traits, habitat, and more.",
  alternates: {
    canonical: "/browse/traits",
  },
};

export default async function TraitBrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string; species?: string }>;
}) {
  const { group = "plants", species } = await searchParams;
  const entries = getBrowseIndex(group);
  const config = getGroupBrowseConfig(group);
  const allGroups = getAvailableGroups().filter((g) => g.status === "active");

  return (
    <SpeciesPanelProvider storageKey={`species-panel-traits-${group}`} initialSpecies={species}>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Browse", rank: "page", slug: `browse?group=${group}` },
          { label: "Traits", rank: "page", slug: `browse/traits?group=${group}` },
        ]}
        title={config.traitBrowseTitle}
      >
        {config.traitBrowseDescription}
      </PageHeader>
      <div className="page-shell py-8">
        <GroupTabs groups={allGroups} currentGroup={group} />

        <SpeciesPanelShell>
          <TraitBrowser entries={entries} config={config} />
        </SpeciesPanelShell>
      </div>
    </SpeciesPanelProvider>
  );
}
