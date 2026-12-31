/* eslint-disable @next/next/no-img-element */
import Link from "@/components/ui/AppLink";
import { GROUP_PHOTOS, groupPhotoUrl } from "@/lib/group-photos";
import type { GroupInfo } from "@/lib/types";

/** Order chosen so neighboring photos differ in color. */
const ORDER = [
  "plants",
  "birds",
  "mammals",
  "fungi",
  "insects",
  "fish",
  "amphibians",
  "lichens",
  "reptiles",
  "cnidarians",
  "arachnids",
  "echinoderms",
  "mollusks",
  "myriapods",
  "crustaceans",
];

/** Every species group as a photo: the first thing on the home page. */
export default function GroupWall({ groups }: { groups: GroupInfo[] }) {
  const byKey = new Map(groups.map((g) => [g.key, g]));

  return (
    <ul
      className="grid grid-cols-3 gap-[3px] sm:grid-cols-5 lg:auto-rows-fr"
      aria-label="Species groups"
    >
      {ORDER.map((key) => {
        const group = byKey.get(key);
        const photo = GROUP_PHOTOS[key];
        if (!group || !photo) return null;
        return (
          <li key={key}>
            <Link
              href={`/explore?group=${key}`}
              className="group relative block aspect-square overflow-hidden bg-forest lg:h-full lg:w-full"
            >
              <img
                src={groupPhotoUrl(photo, "medium")}
                srcSet={`${groupPhotoUrl(photo, "small")} 240w, ${groupPhotoUrl(photo, "medium")} 500w`}
                sizes="(min-width: 1024px) 15vw, (min-width: 640px) 20vw, 33vw"
                alt={photo.speciesName}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-2 pb-1.5 pt-9 font-ui leading-tight text-white sm:px-2.5 sm:pb-2">
                <span className="block text-sm font-semibold sm:text-base">{group.label}</span>
                <span className="block text-xs tabular-nums text-white/85">
                  {group.speciesCount.toLocaleString()}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
