import NatureMapLoader from "@/components/map/NatureMapLoader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nature Map — NE Nature Explorer",
  description:
    "Explore nature areas, parks, and reservations across New England. See what species you can find at each location.",
  alternates: {
    canonical: "/map",
  },
};

export default function MapPage() {
  return (
    <>
      <h1 className="sr-only">Map of New England nature areas</h1>
      <NatureMapLoader />
    </>
  );
}
