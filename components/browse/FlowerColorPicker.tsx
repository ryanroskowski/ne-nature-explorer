"use client";

const COLORS = [
  { name: "white", hex: "#FFFFFF", border: "#D1D5DB" },
  { name: "yellow", hex: "#FFD700", border: "#FFD700" },
  { name: "orange", hex: "#FF8C00", border: "#FF8C00" },
  { name: "pink", hex: "#FF69B4", border: "#FF69B4" },
  { name: "red", hex: "#DC143C", border: "#DC143C" },
  { name: "purple", hex: "#8B008B", border: "#8B008B" },
  { name: "blue", hex: "#4169E1", border: "#4169E1" },
  { name: "green", hex: "#228B22", border: "#228B22" },
];

interface FlowerColorPickerProps {
  selectedColors: string[];
  colorCounts: Record<string, number>;
  onToggle: (color: string) => void;
}

export default function FlowerColorPicker({
  selectedColors,
  colorCounts,
  onToggle,
}: FlowerColorPickerProps) {
  return (
    <div className="mb-6">
      <h2 className="mb-3 text-2xl font-bold">Flower color</h2>
      <div className="flex flex-wrap gap-3" role="group" aria-label="Flower color filter">
        {COLORS.map((color) => {
          const isSelected = selectedColors.includes(color.name);
          const count = colorCounts[color.name] || 0;
          return (
            <button
              key={color.name}
              onClick={() => onToggle(color.name)}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${
                isSelected
                  ? "bg-card ring-2 ring-forest"
                  : "hover:bg-paper-dark"
              }`}
              aria-pressed={isSelected}
              aria-label={`${color.name} — ${count.toLocaleString()} species`}
            >
              <span
                className="h-12 w-12 rounded-full border sm:h-14 sm:w-14"
                style={{
                  backgroundColor: color.hex,
                  borderColor: color.border,
                }}
              />
              <span className="font-ui text-sm font-medium capitalize">{color.name}</span>
              <span className="text-xs font-ui text-text-muted">{count.toLocaleString()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
