import Link from "@/components/ui/AppLink";
import BlazeMark from "@/components/ui/BlazeMark";

const columns = [
  {
    title: "Find a species",
    links: [
      { href: "/explore", label: "Tree of life" },
      { href: "/browse", label: "Browse by trait" },
      { href: "/common", label: "Most common" },
      { href: "/search", label: "Search" },
    ],
  },
  {
    title: "Work out what it is",
    links: [
      { href: "/identify", label: "Identify a plant photo" },
      { href: "/compare", label: "Compare look-alikes" },
      { href: "/learn", label: "Field guides and articles" },
    ],
  },
  {
    title: "Go outside",
    links: [
      { href: "/map", label: "Nature area map" },
      { href: "/browse/monthly", label: "What to look for this month" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="on-spruce mt-20 bg-forest-dark text-white" role="contentinfo">
      <div className="page-shell py-12">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div className="flex gap-4">
            <BlazeMark className="h-12 w-8" />
            <div>
              <p className="font-display text-lg font-semibold leading-tight">
                New England Nature Explorer
              </p>
              <p className="mt-2 max-w-sm text-sm text-white/70">
                A personal side project, always a work in progress. New species, features, and
                improvements are added regularly. Some data may be incomplete or missing photos.
              </p>
            </div>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="text-base font-semibold text-blaze">{column.title}</h2>
                <ul className="mt-2 font-ui text-sm">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-block py-1.5 text-white/80 underline-offset-4 hover:text-white hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <p className="mt-10 border-t border-white/15 pt-5 font-ui text-sm text-white/70">
          Species data from{" "}
          <a
            href="https://www.inaturalist.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white underline underline-offset-4"
          >
            iNaturalist
          </a>
          . Photos licensed under{" "}
          <a
            href="https://creativecommons.org/licenses/by-nc/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white underline underline-offset-4"
          >
            CC BY-NC
          </a>{" "}
          unless marked otherwise.{" "}
          <Link href="/credits" className="text-white underline underline-offset-4">
            Photo credits
          </Link>
        </p>
      </div>
    </footer>
  );
}
