"use client";

import { useRouter, usePathname } from "next/navigation";
import { useRef, useState, useEffect, useCallback } from "react";
import GroupIcon from "@/components/ui/GroupIcon";
import Icon from "@/components/ui/Icon";
import type { GroupInfo } from "@/lib/types";

interface GroupTabsProps {
  groups: GroupInfo[];
  currentGroup: string;
  /** Base path for one page per group; without it, tabs set ?group= in place. */
  basePath?: string;
}

export default function GroupTabs({ groups, currentGroup, basePath }: GroupTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const activeGroups = groups.filter((g) => g.status === "active");
  if (activeGroups.length <= 1) return null;

  function handleSelect(groupKey: string) {
    if (basePath) {
      router.push(
        groupKey === "plants" ? basePath : `${basePath}/${groupKey}`,
        { scroll: false }
      );
      return;
    }
    const params = new URLSearchParams(window.location.search);
    if (groupKey === "plants") {
      params.delete("group");
    } else {
      params.set("group", groupKey);
    }
    const qs = params.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  }

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    const observer = new ResizeObserver(checkScroll);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      observer.disconnect();
    };
  }, [checkScroll]);

  function scroll(direction: "left" | "right") {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction === "left" ? -200 : 200, behavior: "smooth" });
  }

  return (
    <div className="relative mb-6">
      {/* Left arrow */}
      {canScrollLeft && (
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-0 bottom-2 z-10 flex items-center pl-0.5 pr-8 bg-gradient-to-r from-paper via-paper/90 to-transparent"
          aria-label="Scroll tabs left"
        >
          <Icon name="left" />
        </button>
      )}

      {/* Scrollable tabs */}
      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        role="tablist"
        aria-label="Select taxon group"
      >
        {activeGroups.map((g) => {
          const isActive = g.key === currentGroup;
          return (
            <button
              key={g.key}
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelect(g.key)}
              className={`shrink-0 flex h-11 items-center gap-2 rounded-lg pl-1.5 pr-3 text-sm font-ui font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-forest text-white"
                  : "bg-paper-dark text-text-primary hover:bg-border"
              }`}
            >
              <GroupIcon groupKey={g.key} size={32} />
              <span>{g.label}</span>
              <span className={`text-xs ${isActive ? "opacity-75" : "text-text-muted"}`}>
                {g.speciesCount.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right arrow */}
      {canScrollRight && (
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-0 bottom-2 z-10 flex items-center pr-0.5 pl-8 bg-gradient-to-l from-paper via-paper/90 to-transparent"
          aria-label="Scroll tabs right"
        >
          <Icon name="right" />
        </button>
      )}
    </div>
  );
}
