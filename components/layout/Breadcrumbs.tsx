import Link from "@/components/ui/AppLink";
import Icon from "@/components/ui/Icon";
import type { BreadcrumbItem } from "@/lib/types";

export default function Breadcrumbs({
  items,
  onDark = false,
}: {
  items: BreadcrumbItem[];
  onDark?: boolean;
}) {
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`text-sm font-ui overflow-x-auto py-3 [scrollbar-width:none] ${
        onDark ? "text-white/65" : "text-text-secondary"
      }`}
    >
      <ol className="flex items-center gap-1.5 list-none m-0 p-0">
        {items.map((item, i) => (
          <li key={`${item.slug}-${item.rank}`} className="flex items-center gap-1.5 whitespace-nowrap">
            {i > 0 && <Icon name="right" className="w-3 h-3 opacity-60" strokeWidth={2.5} />}
            {i === items.length - 1 ? (
              <span className={onDark ? "text-white/90" : "text-text-primary"} aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link
                href={`/${item.slug}`}
                className={`underline-offset-4 hover:underline ${
                  onDark ? "hover:text-white" : "hover:text-forest"
                }`}
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
