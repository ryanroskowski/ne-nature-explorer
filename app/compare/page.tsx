import { Suspense } from "react";
import { getAllSpecies } from "@/lib/data/species";
import { getAvailableGroups } from "@/lib/data/groups";
import { buildGenusGroups, toCompareStart } from "@/lib/compare-data";
import type { Metadata } from "next";
import CompareBrowser, {
  CompareBrowserForUrl,
} from "@/components/compare/CompareBrowser";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { SpeciesPanelProvider } from "@/components/species-panel/SpeciesPanelContext";

export const metadata: Metadata = {
  title: "Compare Species — NE Nature Explorer",
  description: "Compare species within the same genus or family. See what makes each one unique.",
  alternates: {
    canonical: "/compare",
  },
};

export default function ComparePage() {
  const groups = getAvailableGroups();
  const prerendered = {
    group: "plants",
    start: toCompareStart(
      buildGenusGroups(
        getAllSpecies().filter((s) => (s.group || "plants") === "plants")
      )
    ),
  };

  return (
    <SpeciesPanelProvider storageKey="species-panel-compare">
      <div className="mx-auto px-4 sm:px-6 py-8 max-w-7xl lg:max-w-[95vw]">
        <Breadcrumbs
          items={[
            { label: "Home", rank: "page", slug: "" },
            { label: "Compare", rank: "page", slug: "compare" },
          ]}
        />

        <header className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary">
            Compare Species
          </h1>
          <p className="text-text-secondary mt-2 text-lg max-w-2xl">
            See related species side by side. Understanding how similar species
            differ is one of the best ways to sharpen your identification skills.
          </p>
        </header>

        {/* The page is static, so ?group= is read in the browser. The fallback
            is what search engines and the first paint get. */}
        <Suspense
          fallback={<CompareBrowser groups={groups} prerendered={prerendered} />}
        >
          <CompareBrowserForUrl groups={groups} prerendered={prerendered} />
        </Suspense>
      </div>
    </SpeciesPanelProvider>
  );
}
