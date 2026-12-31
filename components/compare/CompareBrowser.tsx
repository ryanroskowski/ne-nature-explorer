"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ComparePageClient from "./ComparePageClient";
import GenusSearch from "./GenusSearch";
import GroupTabs from "@/components/ui/GroupTabs";
import SpeciesPanelShell from "@/components/species-panel/SpeciesPanelShell";
import { loadStaticData } from "@/lib/static-data";
import type { CompareStart } from "@/lib/compare-data";
import type { GroupInfo } from "@/lib/types";

interface CompareBrowserProps {
  groups: GroupInfo[];
  /** The tab rendered into the page, so it shows without a fetch. */
  prerendered: { group: string; start: CompareStart };
  /** True on /compare/{group}, where each tab is its own page. */
  tabsArePages?: boolean;
}

export function CompareBrowserForUrl(props: CompareBrowserProps) {
  const group = useSearchParams().get("group") || props.prerendered.group;
  // Keyed so switching tabs starts from a clean list.
  return <CompareBrowser key={group} group={group} {...props} />;
}

export default function CompareBrowser({
  groups,
  prerendered,
  tabsArePages = false,
  group = prerendered.group,
}: CompareBrowserProps & { group?: string }) {
  const [start, setStart] = useState<CompareStart | null>(
    group === prerendered.group ? prerendered.start : null
  );
  const [failed, setFailed] = useState(false);
  const isKnownGroup = groups.some((g) => g.key === group);

  useEffect(() => {
    if (start || !isKnownGroup) return;
    let cancelled = false;
    loadStaticData<CompareStart>(`compare/${group}/start.json`)
      .then((data) => {
        if (!cancelled) setStart(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [group, start, isKnownGroup]);

  let content: React.ReactNode;
  if (failed) {
    content = (
      <p className="text-text-secondary">
        These species couldn&apos;t be loaded. Reload the page to try again.
      </p>
    );
  } else if (!isKnownGroup || start?.genera.length === 0) {
    content = (
      <p className="text-text-secondary">
        No genera with multiple species found yet.
      </p>
    );
  } else if (!start) {
    content = <p className="text-text-muted">Loading…</p>;
  } else {
    content = (
      <ComparePageClient
        group={group}
        firstBatch={start.firstBatch}
        total={start.genera.length}
      />
    );
  }

  return (
    <>
      <GroupTabs
        groups={groups}
        currentGroup={group}
        basePath={tabsArePages ? "/compare" : undefined}
      />

      {/* Search for genera */}
      <div className="mb-8">
        <GenusSearch groups={start?.genera ?? []} />
      </div>

      <SpeciesPanelShell>{content}</SpeciesPanelShell>
    </>
  );
}
