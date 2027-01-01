import Link from "@/components/ui/AppLink";
import Icon from "@/components/ui/Icon";
import BirdAudioPlayer from "./BirdAudioPlayer";
import IdTips from "./IdTips";
import RelatedSpecies from "./RelatedSpecies";
import SeasonalNotes from "./SeasonalNotes";
import { getHazard } from "@/lib/hazards";
import { getFunFact } from "@/lib/species-text";
import type { ContextualArticle, SpeciesData } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 first:mt-0">
      <h2 className="mb-4 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

/**
 * Everything written about a species, in the order you need it in the field:
 * how to recognize it, what it gets mistaken for, when and where to look.
 * Shared by the species page and the side panel.
 */
export default function SpeciesSections({
  species,
  articles,
  onSelectSpecies,
}: {
  species: SpeciesData;
  articles: ContextualArticle[];
  /** Set in the side panel, where a related species opens in place. */
  onSelectSpecies?: (slug: string) => void;
}) {
  const hazard = getHazard(species);
  const funFact = getFunFact(species);

  return (
    <div className="@container">
      {hazard && (
        <section role="note" className="mb-10 rounded-2xl bg-rose p-5 text-white sm:p-6">
          <h2 className="flex items-center gap-2.5 text-xl font-bold">
            <Icon name="alert" />
            {hazard.title}
          </h2>
          <p className="mt-2">{hazard.text}</p>
        </section>
      )}

      {species.audio && species.audio.length > 0 && (
        <Section title="Listen">
          <BirdAudioPlayer
            audio={species.audio}
            commonName={species.commonName}
            xenoCantoUrl={species.xenoCantoUrl}
          />
        </Section>
      )}

      {species.idTips && species.idTips.length > 0 && (
        <Section title="How to identify it">
          <IdTips tips={species.idTips} />
          {species.group === "fungi" && !hazard && (
            <p className="mt-4 text-base text-text-secondary">
              These tips help you put a name to a mushroom. They can&rsquo;t tell you it&rsquo;s safe to eat.
            </p>
          )}
        </Section>
      )}

      {species.confusionNotes && (
        <section className="mt-10 rounded-2xl bg-rose/8 p-5 sm:p-6">
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-rose">
            <Icon name="alert" />
            Easily confused with
          </h2>
          <p className="mt-2">{species.confusionNotes}</p>
        </section>
      )}

      {species.habitat && (
        <Section title="Where to find it">
          <p>{species.habitat}</p>
        </Section>
      )}

      {species.seasonality && Object.values(species.seasonality).some(Boolean) && (
        <Section title="Through the seasons">
          <SeasonalNotes data={species.seasonality} />
        </Section>
      )}

      {funFact && (
        <Section title="Did you know?">
          <p className="text-xl leading-relaxed">{funFact}</p>
        </Section>
      )}

      {species.nameStory && (
        <Section title="Why this name?">
          <p>{species.nameStory}</p>
        </Section>
      )}

      {species.contextualKnowledge && (
        <Section title="Good to know">
          <p>{species.contextualKnowledge}</p>
        </Section>
      )}

      {species.relatedSpecies && species.relatedSpecies.length > 0 && (
        <Section title="Close relatives">
          <RelatedSpecies species={species.relatedSpecies} onSelectSpecies={onSelectSpecies} />
        </Section>
      )}

      {articles.length > 0 && (
        <Section title="Read more">
          <ul className="divide-y divide-border border-y border-border">
            {articles.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/learn/${article.slug}`}
                  className="group flex items-center justify-between gap-4 py-3.5"
                >
                  <span className="min-w-0">
                    <span className="link-title block font-display text-lg font-semibold leading-snug">
                      {article.title}
                    </span>
                    <span className="mt-0.5 block text-base leading-snug text-text-secondary">
                      {article.subtitle}
                    </span>
                  </span>
                  <Icon name="arrow" className="h-5 w-5 text-forest" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
