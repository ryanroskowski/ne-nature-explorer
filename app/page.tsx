/* eslint-disable @next/next/no-img-element */
import Link from "@/components/ui/AppLink";
import Image from "next/image";
import type { Metadata } from "next";
import { getCommonality } from "@/lib/data/commonality";
import { getArticlePhoto, getContextualArticles } from "@/lib/data/articles";
import { getAvailableGroups } from "@/lib/data/groups";
import { getNatureAreas } from "@/lib/data/map";
import { getMonthPicks } from "@/lib/data/this-month";
import { countSpecies } from "@/lib/species-text";
import { MAPLE_PHOTOS } from "@/lib/maple-photos";
import GroupWall from "@/components/home/GroupWall";
import ThisMonth from "@/components/home/ThisMonth";
import Icon, { type IconName } from "@/components/ui/Icon";
import MoreLink from "@/components/ui/MoreLink";
import SpeciesCard from "@/components/ui/SpeciesCard";

// Explicit canonical keeps Google from picking a trailing-slash or
// query-param variant as the canonical version of the homepage.
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const FEATURED_ARTICLES = [
  "reading-tree-bark",
  "vernal-pools",
  "night-sounds",
  "bogs-fens-swamps",
  "edible-toxic-lookalikes",
  "dragonflies-damselflies",
];

function HeroLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: IconName;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2.5 font-ui font-medium text-white underline decoration-white/35 underline-offset-[6px] hover:decoration-blaze"
    >
      <Icon name={icon} className="h-5 w-5 text-blaze" />
      {children}
    </Link>
  );
}

export default function HomePage() {
  const groups = getAvailableGroups();
  const totalSpecies = countSpecies(groups);
  const commonPlants = getCommonality("plants").slice(0, 6);
  const areaCount = getNatureAreas()?.areas.length ?? 0;
  const allArticles = getContextualArticles();
  const articles = FEATURED_ARTICLES.flatMap(
    (slug) => allArticles.find((a) => a.slug === slug) ?? []
  );

  return (
    <div>
      {/* Hero: look something up, or start from one of the 15 groups */}
      <section className="on-spruce bg-forest-dark text-white lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="page-shell flex flex-col justify-center pb-9 pt-7 sm:pt-10 lg:mr-0 lg:max-w-[42rem] lg:py-10 lg:pr-10">
          <h1 className="text-[2.25rem] font-bold leading-[1.08] sm:text-5xl lg:text-[2.75rem] xl:text-[3rem]">
            A field guide to wild New&nbsp;England, from moose to moss
          </h1>
          <p className="mt-4 max-w-[46ch] text-lg text-white/80">
            {totalSpecies.toLocaleString()} species in six states. Look one up, work out what you
            just saw, or find somewhere nearby to go looking.
          </p>
          <form action="/search" role="search" className="mt-6 flex max-w-lg">
            <input
              type="search"
              name="q"
              aria-label="Search for a species, article or nature area"
              placeholder="Try red maple or chickadee"
              className="h-14 min-w-0 flex-1 rounded-l-xl bg-white px-4 font-ui text-lg text-text-primary placeholder-text-muted"
            />
            <button
              type="submit"
              className="flex h-14 items-center rounded-r-xl bg-blaze px-5 font-ui text-lg font-semibold text-forest-dark transition-colors hover:bg-[#ffc84a]"
            >
              Search
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-x-7 gap-y-1">
            <HeroLink href="/identify" icon="camera">
              Identify a plant photo
            </HeroLink>
            <HeroLink href="/map" icon="pin">
              Find a place to explore
            </HeroLink>
          </div>
        </div>
        <GroupWall groups={groups} />
      </section>

      <ThisMonth picks={getMonthPicks()} builtMonth={new Date().getMonth()} />

      {/* Most common plants */}
      <section className="page-shell pt-16 sm:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Six plants you&apos;ll meet everywhere
            </h2>
            <p className="mt-2 max-w-[60ch] text-text-secondary">
              The most often recorded in New England. Learn these and you&apos;ll know something on
              almost any walk.
            </p>
          </div>
          <MoreLink href="/common">All species, most common first</MoreLink>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 xl:grid-cols-6">
          {commonPlants.map((species) => (
            <SpeciesCard
              key={species.slug}
              slug={species.slug}
              commonName={species.commonName}
              scientificName={species.scientificName}
              family={species.family}
              thumbnailUrl={species.thumbnailUrl}
              abundanceTier={species.abundanceTier}
              compact
            />
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-x-7">
          <MoreLink href="/browse/traits">Browse plants by type</MoreLink>
          <MoreLink href="/browse/flowers">Find a flower by color and shape</MoreLink>
        </div>
      </section>

      {/* Compare */}
      <section className="mt-16 bg-paper-dark py-14 sm:mt-24 sm:py-20">
        <div className="page-shell grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Which maple is that?</h2>
            <p className="mt-3 max-w-[50ch] text-text-secondary">
              Compare puts close relatives side by side, with the features that separate them. Start
              with the maples, or pick any genus.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href="/compare/acer"
                className="inline-flex h-12 items-center rounded-xl bg-forest px-5 font-ui font-semibold text-white transition-colors hover:bg-forest-light"
              >
                Compare maples
              </Link>
              <MoreLink href="/compare">All look-alikes</MoreLink>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
            {MAPLE_PHOTOS.map((maple) => (
              <li key={maple.speciesSlug}>
                <Link href={`/species/${maple.speciesSlug}`} className="group block">
                  <img
                    src={maple.url}
                    alt={`${maple.speciesName} leaf`}
                    loading="lazy"
                    className="aspect-square w-full rounded-xl bg-border object-cover"
                  />
                  <span className="link-title mt-2.5 block font-display text-lg font-semibold leading-snug">
                    {maple.speciesName}
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-text-secondary">
                    {maple.tell}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Map */}
      <section className="page-shell grid items-center gap-10 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Link href="/map" className="block" aria-label="Open the nature area map">
          <img
            src="/data/map/preview.svg"
            alt="New England drawn as dots, one for each patch of conservation land"
            width={600}
            height={680}
            loading="lazy"
            className="mx-auto h-auto max-h-[36rem] w-full max-w-lg object-contain"
          />
        </Link>
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">
            {areaCount.toLocaleString()} places to go and look
          </h2>
          <p className="mt-3 max-w-[50ch] text-text-secondary">
            Each dot is conservation land: town forests, wildlife refuges, state parks. Open one on
            the map to see which species people have recorded there and what makes it unusual.
          </p>
          <Link
            href="/map"
            className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-5 font-ui font-semibold text-white transition-colors hover:bg-forest-light"
          >
            <Icon name="pin" />
            Open the map
          </Link>
        </div>
      </section>

      {/* Articles */}
      <section className="page-shell pt-16 sm:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 className="text-3xl font-bold sm:text-4xl">Good to know</h2>
          <MoreLink href="/learn">All {allArticles.length} articles</MoreLink>
        </div>
        <div className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => {
            const photo = getArticlePhoto(article);
            return (
              <Link key={article.slug} href={`/learn/${article.slug}`} className="group block">
                <span className="relative block aspect-[3/2] overflow-hidden rounded-xl bg-paper-dark">
                  {photo && (
                    <Image
                      src={photo}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  )}
                </span>
                <h3 className="link-title mt-3 text-xl font-semibold">{article.title}</h3>
                <p className="mt-1 text-base leading-snug text-text-secondary">
                  {article.subtitle}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
