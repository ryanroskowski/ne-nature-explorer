import { Suspense } from "react";
import { getAllTaxonomyTrees } from "@/lib/data/taxonomy";
import { EXPLORE_SHELL_DEPTH, pruneTree } from "@/lib/explore-tree";
import AllGroupsExplorer, {
  AllGroupsExplorerForUrl,
} from "@/components/explorer/AllGroupsExplorer";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explore the Tree of Life — NE Nature Explorer",
  description:
    "Navigate the tree of life from kingdom to species. Discover how species are related and what makes each group unique.",
  // ?group=…&species=…&path=… are UI state, not separate pages — canonical
  // points at the bare route so Google doesn't duplicate-index variants.
  alternates: {
    canonical: "/explore",
  },
};

export default function ExplorePage() {
  const shellTrees = getAllTaxonomyTrees().map(({ group, tree }) => ({
    group,
    tree: pruneTree(tree, EXPLORE_SHELL_DEPTH),
  }));

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-6xl lg:max-w-[95vw]">
      <Breadcrumbs
        items={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Explore", rank: "page", slug: "explore" },
        ]}
      />

      <header className="mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text-primary">
          Tree of Life Explorer
        </h1>
        <p className="text-text-secondary mt-2 text-lg max-w-2xl">
          Navigate through the branches of life. Click any group to expand it
          and see what&apos;s inside. Every species in New England has a place in
          this tree.
        </p>
      </header>

      {/* The page is static, so deep-link params are read in the browser. The
          fallback is what search engines and the first paint get. */}
      <Suspense fallback={<AllGroupsExplorer shellTrees={shellTrees} />}>
        <AllGroupsExplorerForUrl shellTrees={shellTrees} />
      </Suspense>
    </div>
  );
}
