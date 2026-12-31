import fs from "fs";
import path from "path";
import { getSpecies } from "./species";
import type { ContextualArticle } from "../types";

const DATA_DIR = path.join(process.cwd(), "data");

export function getContextualArticles(): ContextualArticle[] {
  const filePath = path.join(DATA_DIR, "contextual-knowledge.json");
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

export function getContextualArticle(slug: string): ContextualArticle | null {
  const articles = getContextualArticles();
  return articles.find((a) => a.slug === slug) || null;
}

export function getArticlesForSpecies(speciesSlug: string): ContextualArticle[] {
  const articles = getContextualArticles();
  return articles.filter((a) => a.relatedSpeciesSlugs.includes(speciesSlug));
}

/** An article's own first picture, or one of a species it is about. */
export function getArticlePhoto(article: ContextualArticle): string | null {
  for (const block of article.content) {
    if (block.type === "image") return block.url;
    if (block.type === "image-grid" && block.images.length > 0) return block.images[0].url;
  }
  for (const slug of article.relatedSpeciesSlugs) {
    const photo = getSpecies(slug)?.photos[0];
    if (photo) return photo.mediumUrl;
  }
  return null;
}
