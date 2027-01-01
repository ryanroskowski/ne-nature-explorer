import Tag from "./Tag";

interface NativeStatusBadgeProps {
  isNative: boolean;
  isInvasive?: boolean;
}

export default function NativeStatusBadge({ isNative, isInvasive }: NativeStatusBadgeProps) {
  if (isNative) return <Tag tone="good">Native</Tag>;
  if (isInvasive) {
    return (
      <Tag
        tone="danger"
        title="Listed as invasive by at least one New England state"
      >
        Invasive
      </Tag>
    );
  }
  return <Tag tone="caution">Introduced</Tag>;
}
