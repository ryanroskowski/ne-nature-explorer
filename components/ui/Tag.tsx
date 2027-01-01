const TONES = {
  neutral: "bg-paper-dark text-text-primary",
  good: "bg-forest/12 text-forest",
  info: "bg-teal/12 text-teal",
  caution: "bg-blaze/30 text-gold",
  danger: "bg-rose/12 text-rose",
} as const;

export type TagTone = keyof typeof TONES;

/** Small label for a species' status, role or season. */
export default function Tag({
  tone = "neutral",
  title,
  children,
}: {
  tone?: TagTone;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      title={title}
      className={`inline-flex items-center rounded-md px-2 py-0.5 font-ui text-sm font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
