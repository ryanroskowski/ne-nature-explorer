import Link from "@/components/ui/AppLink";
import Image from "next/image";
import { getArticlePhoto, getContextualArticles } from "@/lib/data/articles";
import { getSpecies } from "@/lib/data/species";
import PageHeader from "@/components/layout/PageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Dive deeper into the world of New England botany. Articles on naming confusion, family identification, and more.",
  alternates: {
    canonical: "/learn",
  },
};

// Define display order by category
const articleOrder: { category: string; slugs: string[] }[] = [
  {
    category: "Tree & Plant Identification",
    slugs: [
      "reading-tree-bark",
      "winter-tree-id-buds-twigs",
      "trees-vs-shrubs",
      "conifer-families",
      "cedar-confusion",
      "hemlock-tree-vs-poison",
      "fern-id-beginners",
    ],
  },
  {
    category: "Field Skills & Observation",
    slugs: [
      "bird-song-basics",
      "reading-animal-signs",
      "spring-ephemerals",
      "pollinator-scouting",
      "vernal-pools",
      "night-sounds",
      "tidepool-life",
      "reading-a-pond",
      "dragonflies-damselflies",
      "beach-wrack-line",
      "edible-toxic-lookalikes",
      "mushroom-foraging-101",
      "native-plants-vs-nursery",
    ],
  },
  {
    category: "Ecology & Natural History",
    slugs: [
      "succession",
      "stone-walls-forest-history",
      "decomposers",
      "mycorrhizal-networks",
      "invasive-species",
      "bogs-fens-swamps",
      "edge-effects",
      "phenology-natures-calendar",
      "fire-in-new-england",
    ],
  },
  {
    category: "Biology & Relationships",
    slugs: [
      "evolutionary-timeline",
      "lichen-symbiosis",
      "parasitic-plants-fungi",
      "epiphytes-of-new-england",
      "galls",
      "fall-foliage-chemistry",
      "seaweed-marine-algae",
      "moss-overlooked-kingdom",
    ],
  },
];

export default function LearnPage() {
  const articles = getContextualArticles();
  const articleMap = new Map(articles.map((a) => [a.slug, a]));

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Home", rank: "page", slug: "" },
          { label: "Learn", rank: "page", slug: "learn" },
        ]}
        title="Good to Know"
      >
        Dive deeper into New England&apos;s nature with practical field guides, ecological concepts,
        and the kind of context that makes everything click.
      </PageHeader>
      <div className="page-shell py-8">
        {articleOrder.map((group) => (
          <section key={group.category} className="mb-14">
            <h2 className="text-2xl font-bold sm:text-3xl">{group.category}</h2>
            <div className="mt-5 grid gap-x-10 gap-y-7 md:grid-cols-2">
              {group.slugs.map((slug) => {
                const article = articleMap.get(slug);
                if (!article) return null;
                const photo = getArticlePhoto(article);
                const related = article.relatedSpeciesSlugs
                  .flatMap((s) => getSpecies(s)?.commonName ?? [])
                  .slice(0, 3);

                return (
                  <Link
                    key={article.slug}
                    href={`/learn/${article.slug}`}
                    className="group flex gap-4 sm:gap-5"
                  >
                    <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-paper-dark sm:h-32 sm:w-40">
                      {photo && (
                        <Image src={photo} alt="" fill className="object-cover" sizes="160px" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="link-title text-lg font-semibold sm:text-xl">
                        {article.title}
                      </h3>
                      <p className="mt-1 text-base leading-snug text-text-secondary">
                        {article.subtitle}
                      </p>
                      {related.length > 0 && (
                        <p className="mt-2 hidden font-ui text-sm capitalize text-text-muted sm:block">
                          {related.join(", ")}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        {articles.length === 0 && (
          <p className="text-text-secondary text-center py-12">No articles yet. Check back soon!</p>
        )}
      </div>
    </>
  );
}
