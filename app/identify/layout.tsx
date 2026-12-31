import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Plant Identifier — NE Nature Explorer",
  description:
    "Upload a photo of any plant for instant identification. Powered by Pl@ntNet AI, linked to our New England species database.",
  alternates: {
    canonical: "/identify",
  },
  openGraph: {
    title: "Plant Identifier — NE Nature Explorer",
    description:
      "Snap a photo, identify a plant. Instant AI-powered plant identification for New England naturalists.",
    url: "/identify",
    images: ["/og.jpg"],
  },
};

export default function IdentifyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
