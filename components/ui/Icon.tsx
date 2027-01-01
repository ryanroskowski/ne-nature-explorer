const PATHS = {
  search: "M20.5 20.5l-5-5M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z",
  close: "M6 18L18 6M6 6l12 12",
  menu: "M4 7h16M4 12h16M4 17h16",
  filter: "M4 6h16M7 12h10M10 18h4",
  left: "M15 19l-7-7 7-7",
  right: "M9 5l7 7-7 7",
  down: "M19 9l-7 7-7-7",
  arrow: "M4 12h15M13 6l6 6-6 6",
  external: "M8 16L18 6M10 6h8v8",
  pin: "M12 21c4-4.4 6.5-7.8 6.5-11a6.5 6.5 0 10-13 0c0 3.2 2.5 6.6 6.5 11zM14.5 10a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z",
  camera: "M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4V8zM15.5 13a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0z",
  photo: "M4 5h16v14H4V5zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9h.01",
  check: "M5 12.5l4.5 4.5L19 7.5",
  alert: "M12 4L2.5 20h19L12 4zM12 10v4.5M12 17.2v.01",
  sound: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11",
  key: "M12 3.5l2.5 5.6 6 .7-4.5 4.1 1.2 6L12 16.9 6.8 19.9l1.2-6L3.5 9.8l6-.7L12 3.5z",
} as const;

export type IconName = keyof typeof PATHS;

/** Line icons on a 24px grid. Decorative: put the label on the button or link. */
export default function Icon({
  name,
  className = "w-5 h-5",
  strokeWidth = 2,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      className={`shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
