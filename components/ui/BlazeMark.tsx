/** The site's mark: a painted trail blaze with a white pine cut out of it. */
export default function BlazeMark({ className = "h-9 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 30" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="20" height="30" rx="1.5" className="fill-blaze" />
      <path
        className="fill-forest-dark"
        d="M10 4l3 5.2h-1.5l3.3 5.3h-2l3.7 6H11v5H9v-5H3.5l3.7-6h-2l3.3-5.3H7L10 4z"
      />
    </svg>
  );
}
