import Tag from "@/components/ui/Tag";

interface IdTip {
  label: string;
  description: string;
  isPrimary?: boolean;
}

/** What to check, in order, with the deciding feature marked by a blaze. */
export default function IdTips({ tips }: { tips: IdTip[] }) {
  if (!tips || tips.length === 0) return null;

  return (
    <ul className="space-y-5">
      {tips.map((tip, i) => (
        <li key={i} className="flex gap-4">
          <span
            className={`mt-1 h-6 w-3 shrink-0 rounded-[2px] ${
              tip.isPrimary ? "bg-blaze" : "bg-border"
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-lg font-semibold leading-snug">
              {tip.label}
              {tip.isPrimary && <Tag tone="caution">Key feature</Tag>}
            </p>
            <p className="mt-1 text-text-secondary">{tip.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
