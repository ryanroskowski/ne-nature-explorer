import type { TaxonomyNode } from "./types";

/** Levels of each tree that ship with the /explore page itself. */
export const EXPLORE_SHELL_DEPTH = 2;

/**
 * Copy a tree down to `depth` levels. Nodes whose children were cut off are
 * marked `truncated`, and the explorer fetches that group's full tree from
 * /data/explore/{group}.json when one of them is opened.
 */
export function pruneTree(node: TaxonomyNode, depth: number): TaxonomyNode {
  if (depth === 0) {
    return node.children.length > 0
      ? { ...node, children: [], truncated: true }
      : node;
  }
  return { ...node, children: node.children.map((c) => pruneTree(c, depth - 1)) };
}

export function hasTruncated(node: TaxonomyNode): boolean {
  return !!node.truncated || node.children.some(hasTruncated);
}
