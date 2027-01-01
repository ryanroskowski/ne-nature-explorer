/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "@/components/ui/AppLink";
import PageHeader from "@/components/layout/PageHeader";
import { GROUP_PHOTOS, groupPhotoUrl } from "@/lib/group-photos";
import { MAPLE_PHOTOS } from "@/lib/maple-photos";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Who took the photos used across NE Nature, and the licenses they are shared under.",
  alternates: { canonical: "/credits" },
};

const LICENSE_URLS: Record<string, string> = {
  "CC BY": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-NC": "https://creativecommons.org/licenses/by-nc/4.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
};

export default function CreditsPage() {
  const photos = [
    ...Object.values(GROUP_PHOTOS).map((p) => ({ ...p, url: groupPhotoUrl(p, "square") })),
    ...MAPLE_PHOTOS,
  ];

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Photo credits", rank: "page", slug: "credits" },
        ]}
        title="Photo credits"
      >
        The photos on this site were shared on iNaturalist by the people who took them.
      </PageHeader>
      <div className="page-shell py-10">
        <p className="max-w-[65ch]">
          On species pages, open any photo to see who took it, its license and the original
          sighting. Most are shared under Creative Commons licenses. Some are marked &ldquo;all
          rights reserved&rdquo;, so ask the photographer before reusing them.
        </p>
        <p className="mt-4 max-w-[65ch]">
          The photos below also appear, cropped, on the home page and beside group names.
        </p>
        <ul className="mt-8 grid gap-x-10 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.url} className="flex items-center gap-4">
              <img
                src={photo.url}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                className="h-14 w-14 shrink-0 rounded-lg bg-paper-dark object-cover"
              />
              <p className="min-w-0 text-sm leading-snug">
                <Link
                  href={`/species/${photo.speciesSlug}`}
                  className="font-display font-semibold hover:underline"
                >
                  {photo.speciesName}
                </Link>
                <br />
                <a
                  href={photo.observationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forest underline underline-offset-4"
                >
                  {photo.photographer}
                </a>
                ,{" "}
                <a
                  href={LICENSE_URLS[photo.license]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forest underline underline-offset-4"
                >
                  {photo.license}
                </a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
