"use client";

const MONTHS = [
  { key: "january", short: "Jan", label: "January" },
  { key: "february", short: "Feb", label: "February" },
  { key: "march", short: "Mar", label: "March" },
  { key: "april", short: "Apr", label: "April" },
  { key: "may", short: "May", label: "May" },
  { key: "june", short: "Jun", label: "June" },
  { key: "july", short: "Jul", label: "July" },
  { key: "august", short: "Aug", label: "August" },
  { key: "september", short: "Sep", label: "September" },
  { key: "october", short: "Oct", label: "October" },
  { key: "november", short: "Nov", label: "November" },
  { key: "december", short: "Dec", label: "December" },
];

interface MonthSelectorProps {
  selectedMonth: string;
  availableMonths: string[];
  onSelect: (month: string) => void;
}

export default function MonthSelector({
  selectedMonth,
  availableMonths,
  onSelect,
}: MonthSelectorProps) {
  return (
    <div
      className="mb-8 grid grid-cols-6 gap-1 sm:grid-cols-12"
      role="tablist"
      aria-label="Select month"
    >
      {MONTHS.map((m) => {
        const isAvailable = availableMonths.includes(m.key);
        const isSelected = selectedMonth === m.key;
        return (
          <button
            key={m.key}
            onClick={() => onSelect(m.key)}
            disabled={!isAvailable}
            role="tab"
            aria-selected={isSelected}
            aria-label={m.label}
            className={`h-11 rounded-md font-ui text-sm font-medium transition-colors disabled:opacity-50 ${
              isSelected
                ? "bg-blaze text-forest-dark"
                : "bg-paper-dark text-text-secondary enabled:hover:bg-border enabled:hover:text-text-primary"
            }`}
          >
            {m.short}
          </button>
        );
      })}
    </div>
  );
}

export { MONTHS };
