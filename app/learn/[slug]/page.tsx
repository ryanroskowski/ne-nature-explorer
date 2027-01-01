import { notFound } from "next/navigation";
import Link from "@/components/ui/AppLink";
import Image from "next/image";
import type { Metadata } from "next";
import { getArticlePhoto, getContextualArticle, getContextualArticles } from "@/lib/data/articles";
import { getSpecies } from "@/lib/data/species";
import Icon from "@/components/ui/Icon";
import MoreLink from "@/components/ui/MoreLink";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

// Generate static params for all articles at build time
export function generateStaticParams() {
  const articles = getContextualArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

// SEO metadata
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getContextualArticle(slug);
  if (!article) return { title: "Article Not Found" };
  const photo = getArticlePhoto(article);

  return {
    title: article.title,
    description: article.subtitle,
    alternates: {
      canonical: `/learn/${slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.subtitle,
      type: "article",
      url: `/learn/${slug}`,
      images: [photo ?? "/og.jpg"],
    },
  };
}

export default async function LearnArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getContextualArticle(slug);
  if (!article) notFound();

  const photo = getArticlePhoto(article);

  // Resolve related species data
  const relatedSpecies = article.relatedSpeciesSlugs
    .map((s) => getSpecies(s))
    .filter((s) => s !== null);

  return (
    <article>
      <div className="on-spruce bg-forest-dark text-white">
        <div className="page-shell grid items-center gap-x-12 gap-y-6 pb-8 sm:pb-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="min-w-0 self-start">
            <Breadcrumbs
              items={[
                { label: "Home", rank: "page", slug: "" },
                { label: "Learn", rank: "page", slug: "learn" },
                { label: article.title, rank: "page", slug: `learn/${slug}` },
              ]}
              onDark
            />
            <h1 className="mt-3 text-4xl font-bold leading-[1.08] sm:text-5xl lg:mt-8">
              {article.title}
            </h1>
            <p className="mt-4 max-w-[50ch] text-xl text-white/80">{article.subtitle}</p>
          </div>
          {photo && (
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl lg:mt-10">
              <Image
                src={photo}
                alt=""
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 42vw"
              />
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[44rem] px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="space-y-8">
          {article.content.map((block, i) => {
            if (block.type === "intro") {
              return (
                <p key={i} className="text-xl leading-relaxed">
                  {block.text}
                </p>
              );
            }

            if (block.type === "section") {
              return (
                <section key={i}>
                  {block.heading && (
                    <h2 className="mb-3 pt-2 text-2xl font-bold sm:text-3xl">{block.heading}</h2>
                  )}
                  <p className="text-lg">{block.text}</p>
                </section>
              );
            }

            if (block.type === "image") {
              return (
                <figure key={i} className="my-2">
                  <div className="relative w-full overflow-hidden rounded-xl bg-paper-dark">
                    <Image
                      src={block.url}
                      alt={block.alt || ""}
                      width={800}
                      height={500}
                      className="w-full h-auto object-cover"
                      sizes="(max-width: 768px) 100vw, 800px"
                      unoptimized
                    />
                  </div>
                  {(block.caption || block.attribution) && (
                    <figcaption className="mt-2 font-ui text-xs text-text-muted">
                      {block.caption && (
                        <span className="text-sm text-text-primary">{block.caption}</span>
                      )}
                      {block.caption && block.attribution && " — "}
                      {block.attribution && <span>{block.attribution}</span>}
                    </figcaption>
                  )}
                </figure>
              );
            }

            if (block.type === "image-grid") {
              return (
                <figure key={i} className="my-2">
                  <div
                    className={`grid gap-3 ${
                      block.images.length === 2
                        ? "grid-cols-2"
                        : block.images.length === 3
                          ? "grid-cols-2 sm:grid-cols-3"
                          : "grid-cols-2"
                    }`}
                  >
                    {block.images.map(
                      (
                        img: {
                          url: string;
                          alt?: string;
                          caption?: string;
                          attribution?: string;
                        },
                        j: number,
                      ) => (
                        <div key={j} className="flex flex-col">
                          <div className="relative w-full aspect-square overflow-hidden rounded-xl bg-paper-dark">
                            <Image
                              src={img.url}
                              alt={img.alt || ""}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 50vw, 400px"
                              unoptimized
                            />
                          </div>
                          {img.caption && (
                            <p className="mt-1.5 font-ui text-sm text-text-primary">
                              {img.caption}
                            </p>
                          )}
                          {img.attribution && (
                            <p className="font-ui text-xs text-text-muted">{img.attribution}</p>
                          )}
                        </div>
                      ),
                    )}
                  </div>
                  {block.caption && (
                    <figcaption className="mt-2 font-ui text-sm text-text-primary">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }

            if (block.type === "audio") {
              return (
                <div key={i} className="rounded-2xl bg-paper-dark p-5">
                  <h3 className="flex items-center gap-2.5 text-lg font-semibold">
                    <Icon name="sound" className="h-5 w-5 text-forest" />
                    {block.heading}
                  </h3>
                  {block.description && (
                    <p className="mt-1 text-text-secondary">{block.description}</p>
                  )}
                  {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                  <audio controls preload="none" className="mt-3 h-11 w-full" src={block.audioUrl}>
                    Your browser does not support the audio element.
                  </audio>
                  {block.attribution && (
                    <p className="mt-2 font-ui text-xs text-text-muted">{block.attribution}</p>
                  )}
                </div>
              );
            }

            if (block.type === "tip") {
              return (
                <aside key={i} className="flex gap-4 rounded-2xl bg-blaze/20 p-5 sm:p-6">
                  <span className="w-3 shrink-0 rounded-[2px] bg-blaze" aria-hidden="true" />
                  <p className="text-lg">{block.text}</p>
                </aside>
              );
            }

            return null;
          })}
        </div>

        {relatedSpecies.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-2xl font-bold sm:text-3xl">Species mentioned</h2>
            <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {relatedSpecies.map((sp) => (
                <li key={sp.slug}>
                  <Link href={`/species/${sp.slug}`} className="group flex items-center gap-4">
                    <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-paper-dark text-text-muted">
                      {sp.photos[0]?.mediumUrl ? (
                        <Image
                          src={sp.photos[0].mediumUrl}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      ) : (
                        <Icon name="photo" className="h-6 w-6" strokeWidth={1.5} />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="link-title block font-display text-lg font-semibold capitalize leading-snug">
                        {sp.commonName}
                      </span>
                      <span className="block text-sm italic text-text-secondary">
                        {sp.scientificName}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-10">
          <MoreLink href="/learn">All articles</MoreLink>
        </div>
      </div>
    </article>
  );
}
