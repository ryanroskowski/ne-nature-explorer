/** A species' family, as plain text: the name matters more than a colour code. */
export default function FamilyBadge({
  family,
  familyCommonName,
}: {
  family: string;
  familyCommonName?: string;
}) {
  return (
    <span className="min-w-0 truncate font-ui text-xs text-text-muted" title={family}>
      {familyCommonName || family}
    </span>
  );
}
