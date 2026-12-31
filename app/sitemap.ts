import type { MetadataRoute } from "next";
import { getAllSpeciesSlugs } from "@/lib/data/species";
import { getContextualArticles } from "@/lib/data/articles";

// One page per organism group. /compare itself is the plants page. The genus
// and family pages under /compare are left out: they are reached from Explore,
// and listing 2,400 more URLs would mostly add crawler traffic.
const COMPARE_GROUP_SLUGS = [
  "mammals",
  "amphibians",
  "reptiles",
  "birds",
  "lichens",
  "fungi",
  "insects",
  "arachnids",
  "fish",
  "mollusks",
  "crustaceans",
  "cnidarians",
  "myriapods",
  "echinoderms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ne-nature-explorer.vercel.app";

  const speciesSlugs = getAllSpeciesSlugs();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/explore`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/common`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/browse`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/map`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/identify`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  // Browse sub-pages. Each page has a canonical pointing to the bare
  // path (see app/browse/*/page.tsx) — the ?group=… query is just UI
  // state, so listing per-group URLs in the sitemap just bloats it
  // with duplicates that all resolve to the same canonical.
  const browsePages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/browse/traits`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/browse/flowers`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/browse/monthly`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/browse/seasonal`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
  ];

  const speciesPages: MetadataRoute.Sitemap = speciesSlugs.map((slug) => ({
    url: `${baseUrl}/species/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const comparePages: MetadataRoute.Sitemap = COMPARE_GROUP_SLUGS.map(
    (group) => ({
      url: `${baseUrl}/compare/${group}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })
  );

  const articles = getContextualArticles();
  const learnPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/learn`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    ...articles.map((a) => ({
      url: `${baseUrl}/learn/${a.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [...staticPages, ...browsePages, ...speciesPages, ...comparePages, ...learnPages];
}
