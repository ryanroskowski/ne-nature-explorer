import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * next/link with background prefetching off by default.
 *
 * With prefetching on, every page view made the browser quietly request the
 * page behind each visible link (header, breadcrumbs, species cards). Those
 * requests were most of the site's hosting usage, for pages nobody opened.
 * Pass `prefetch` explicitly to opt a single link back in.
 */
export default function AppLink(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
