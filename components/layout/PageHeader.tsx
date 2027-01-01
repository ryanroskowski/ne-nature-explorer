import Breadcrumbs from "./Breadcrumbs";
import type { BreadcrumbItem } from "@/lib/types";

/** Dark band under the site header with a page's trail, title and short intro. */
export default function PageHeader({
  crumbs,
  title,
  children,
}: {
  crumbs: BreadcrumbItem[];
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="on-spruce bg-forest-dark text-white">
      <div className="page-shell pb-6 sm:pb-7">
        <Breadcrumbs items={crumbs} onDark />
        <div className="mt-1 gap-x-12 lg:flex lg:items-end lg:justify-between">
          <h1 className="text-3xl font-bold leading-[1.1] sm:text-[2.75rem]">{title}</h1>
          {children && (
            <p className="mt-2.5 max-w-[60ch] text-base text-white/80 lg:mt-0 lg:max-w-[52ch] lg:pb-0.5">
              {children}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
