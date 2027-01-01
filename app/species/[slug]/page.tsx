import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSpecies, getAllSpeciesSlugs } from "@/lib/data/species";
import { getArticlesForSpecies } from "@/lib/data/articles";
import { hasRange } from "@/lib/data/ranges";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PhotoGallery from "@/components/species/PhotoGallery";
import RangeMapLazy from "@/components/species/RangeMapLazy";
import SpeciesFacts from "@/components/species/SpeciesFacts";
import SpeciesLinks from "@/components/species/SpeciesLinks";
import SpeciesSections from "@/components/species/SpeciesSections";

// Pre-build the most common 9999 species at deploy time.
// With dynamicParams = true, remaining pages are generated on first visit
// and cached. Slugs are sorted by commonality so top 9999 covers almost
// all traffic. Testing whether Vercel's deploy limit is 10,000 pages.
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = getAllSpeciesSlugs();
  return slugs.slice(0, 9999).map((slug) => ({ slug }));
}

// Generate metadata for SEO with Open Graph
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const species = getSpecies(slug);
  if (!species) return { title: "Species Not Found" };

  const title = `${species.commonName} (${species.scientificName})`;
  const description =
    species.description ||
    `Learn about ${species.commonName} — identification tips, habitat, and more.`;
  const imageUrl = species.photos[0]?.largeUrl;

  return {
    title,
    description,
    alternates: {
      canonical: `/species/${slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      url: `/species/${slug}`,
      ...(imageUrl && {
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 900,
            alt: `${species.commonName} photo`,
          },
        ],
      }),
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}

export default async function SpeciesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const species = getSpecies(slug);
  if (!species) notFound();

  // JSON-LD structured data for species
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    name: `${species.commonName} (${species.scientificName})`,
    headline: species.commonName,
    description: species.description,
    image: species.photos[0]?.largeUrl,
    about: {
      "@type": "Taxon",
      name: species.scientificName,
      alternateName: species.commonName,
      parentTaxon: {
        "@type": "Taxon",
        name: species.genus,
        alternateName: species.genusCommonName,
      },
    },
  };

  // Taxonomy links open the matching branch of Explore
  const crumbs = species.breadcrumb.map((item) => ({
    ...item,
    slug:
      item.slug.startsWith("explore/") && species.group
        ? `explore?group=${species.group}&path=${item.slug.replace("explore/", "")}`
        : item.slug === "explore" && species.group
          ? `explore?group=${species.group}`
          : item.slug,
  }));

  return (
    <article>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="on-spruce bg-forest-dark text-white">
        <div className="page-shell pb-8 sm:pb-10">
          <Breadcrumbs items={crumbs} onDark />
          {/* On a phone the photos come before the description */}
          <header className="mt-2 grid gap-x-12 gap-y-6 lg:grid-cols-2 lg:items-end lg:gap-y-7">
            <div>
              <h1 className="text-4xl font-bold capitalize leading-[1.05] sm:text-6xl">
                {species.commonName}
              </h1>
              <p className="mt-2 text-xl italic text-white/80 sm:text-2xl">
                {species.scientificName}
              </p>
              {species.alternativeNames && species.alternativeNames.length > 0 && (
                <p className="mt-2 font-ui text-sm text-white/70">
                  Also called {species.alternativeNames.join(", ")}
                </p>
              )}
            </div>
            {species.description && (
              <p className="order-3 max-w-[62ch] text-lg text-white/85 lg:order-none">
                {species.description}
              </p>
            )}
            <div className="order-2 min-w-0 lg:order-none lg:col-span-2">
              <PhotoGallery
                photos={species.photos}
                commonName={species.commonName}
                layout="mosaic"
              />
            </div>
          </header>
        </div>
      </div>

      <div className="page-shell grid gap-x-16 gap-y-10 pt-10 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
        <aside className="lg:order-2">
          <div className="lg:sticky lg:top-24">
            <SpeciesFacts species={species} />
            {/* The map is loaded in the browser from static files, so the shared
                base map isn't repeated in 10k prerendered pages. */}
            {hasRange(slug) && (
              <div className="mt-5">
                <RangeMapLazy key={slug} slug={slug} />
              </div>
            )}
            <div className="mt-3">
              <SpeciesLinks species={species} />
            </div>
          </div>
        </aside>
        <div className="max-w-[46rem]">
          <SpeciesSections species={species} articles={getArticlesForSpecies(slug)} />
        </div>
      </div>
    </article>
  );
}
