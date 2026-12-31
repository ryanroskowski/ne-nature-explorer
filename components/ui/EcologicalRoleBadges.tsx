import Tag from "./Tag";

interface EcologicalRole {
  isPollinator: boolean;
  pollinatorType?: "primary" | "minor";
  isBeneficial: boolean;
  beneficialRole?: string;
  isPest: boolean;
  pestLevel?: "minor" | "major";
  pestNote?: string;
}

const BENEFICIAL_LABELS: Record<string, { label: string; title: string }> = {
  predator: {
    label: "Predator",
    title: "Beneficial predator — helps control pest populations",
  },
  decomposer: {
    label: "Decomposer",
    title: "Decomposer — breaks down organic matter and recycles nutrients",
  },
  parasitoid: {
    label: "Parasitoid",
    title: "Parasitoid — helps control other insect populations",
  },
};

export default function EcologicalRoleBadges({ role }: { role: EcologicalRole }) {
  const beneficial =
    role.isBeneficial && role.beneficialRole ? BENEFICIAL_LABELS[role.beneficialRole] : undefined;
  const isMajorPest = role.pestLevel === "major";

  return (
    <>
      {role.isPollinator && (
        <Tag
          tone="caution"
          title={
            role.pollinatorType === "primary"
              ? "Important pollinator species"
              : "Occasional pollinator"
          }
        >
          Pollinator
        </Tag>
      )}
      {beneficial && (
        <Tag tone="info" title={beneficial.title}>
          {beneficial.label}
        </Tag>
      )}
      {role.isPest && (
        <Tag
          tone={isMajorPest ? "danger" : "caution"}
          title={role.pestNote || (isMajorPest ? "Major pest species" : "Minor pest species")}
        >
          {isMajorPest ? "Major pest" : "Pest"}
        </Tag>
      )}
    </>
  );
}
