/** Who owns an area: the same labels and colors on the map, legend and panel. */
export const OWNER_TYPES: Record<string, { label: string; color: string }> = {
  state: { label: "State", color: "#1f5d42" },
  federal: { label: "Federal", color: "#6d4a9c" },
  nonprofit: { label: "Nonprofit", color: "#1b6fa8" },
  municipal: { label: "Municipal", color: "#c9772b" },
  other: { label: "Other", color: "#6b7280" },
};
