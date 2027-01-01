import { Suspense } from "react";
import { getAllTaxonomyTrees } from "@/lib/data/taxonomy";
import { EXPLORE_SHELL_DEPTH, pruneTree } from "@/lib/explore-tree";
import AllGroupsExplorer, {
  AllGroupsExplorerForUrl,
} from "@/components/explorer/AllGroupsExplorer";
import PageHeader from "@/components/layout/PageHeader";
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
    <>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Explore", rank: "page", slug: "explore" },
        ]}
        title="Tree of Life Explorer"
      >
        Navigate through the branches of life. Click any group to expand it and see what&apos;s
        inside. Every species in New England has a place in this tree.
      </PageHeader>
      <div className="page-shell py-8">
        {/* The page is static, so deep-link params are read in the browser. The
            fallback is what search engines and the first paint get. */}
        <Suspense fallback={<AllGroupsExplorer shellTrees={shellTrees} />}>
          <AllGroupsExplorerForUrl shellTrees={shellTrees} />
        </Suspense>
      </div>
    </>
  );
}
