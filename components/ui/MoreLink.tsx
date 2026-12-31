import Link from "./AppLink";
import Icon from "./Icon";

/** Text link with an arrow, for "see the rest of this" next to a heading. */
export default function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 font-ui font-medium text-forest underline-offset-4 hover:underline"
    >
      {children}
      <Icon name="arrow" className="h-4 w-4" />
    </Link>
  );
}
