interface SeasonalData {
  spring: string;
  summer: string;
  fall: string;
  winter: string;
}

const SEASONS = [
  { key: "spring", label: "Spring" },
  { key: "summer", label: "Summer" },
  { key: "fall", label: "Fall" },
  { key: "winter", label: "Winter" },
] as const;

export default function SeasonalNotes({ data }: { data: SeasonalData }) {
  if (!data) return null;

  return (
    <dl className="divide-y divide-border border-y border-border">
      {SEASONS.filter(({ key }) => data[key]).map(({ key, label }) => (
        <div key={key} className="py-3.5 @lg:grid @lg:grid-cols-[6.5rem_1fr] @lg:gap-4">
          <dt className="font-display text-lg font-semibold leading-snug">{label}</dt>
          <dd className="mt-0.5 text-text-secondary @lg:mt-0">{data[key]}</dd>
        </div>
      ))}
    </dl>
  );
}
