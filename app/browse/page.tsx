/* eslint-disable @next/next/no-img-element */
import Link from "@/components/ui/AppLink";
import PageHeader from "@/components/layout/PageHeader";
import GroupTabs from "@/components/ui/GroupTabs";
import { getGroupBrowseConfig } from "@/lib/trait-configs";
import { getGroupInfo, getAvailableGroups } from "@/lib/data/groups";
import { GROUP_PHOTOS, groupPhotoUrl } from "@/lib/group-photos";
import { MAPLE_PHOTOS } from "@/lib/maple-photos";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse — NE Nature Explorer",
  description: "Browse New England species by visual traits, characteristics, or what's happening seasonally.",
  alternates: {
    canonical: "/browse",
  },
};

function cardPhoto(href: string, group: string): string {
  const [redMapleLeaf, , , norwayMapleLeaf] = MAPLE_PHOTOS;
  if (href === "/browse/monthly") return redMapleLeaf.url;
  // Plants have two trait pages; the group's own photo is a flower
  if (href === "/browse/traits" && group === "plants") return norwayMapleLeaf.url;
  return groupPhotoUrl(GROUP_PHOTOS[group] ?? GROUP_PHOTOS.plants, "medium");
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  const { group = "plants" } = await searchParams;
  const config = getGroupBrowseConfig(group);
  const groupLabel = getGroupInfo(group)?.label || "Plants";

  // Propagate group to browse card links
  const groupSuffix = group !== "plants" ? `?group=${group}` : "";

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Browse", rank: "page", slug: "browse" },
        ]}
        title={`Browse ${groupLabel}`}
      >
        Explore New England&apos;s {groupLabel.toLowerCase()} by visual traits, characteristics, or
        what&apos;s happening right now in the field.
      </PageHeader>
      <div className="page-shell py-8">
        <GroupTabs groups={getAvailableGroups()} currentGroup={group} />

        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {config.browseCards.map((card) => (
            <Link key={card.href} href={`${card.href}${groupSuffix}`} className="group block">
              <img
                src={cardPhoto(card.href, group)}
                alt=""
                className="aspect-[3/2] w-full rounded-xl bg-paper-dark object-cover"
              />
              <h2 className="link-title mt-3 text-2xl font-semibold">{card.title}</h2>
              <p className="mt-1.5 text-text-secondary">{card.description}</p>
              <p className="mt-2 text-sm italic text-text-muted">For example: {card.examples}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
