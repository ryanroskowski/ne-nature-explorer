import type { Metadata } from "next";
import { National_Park, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import Header from "@/components/layout/Header";
import HideBrokenPhotos from "@/components/ui/HideBrokenPhotos";
import Footer from "@/components/layout/Footer";

const nationalPark = National_Park({
  variable: "--font-national-park",
  subsets: ["latin"],
  display: "swap",
});

// Reading text, and the italics that scientific names need
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ne-nature-explorer.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "NE Nature — New England Nature Explorer",
    template: "%s — NE Nature",
  },
  description:
    "NE Nature (nenature.org) is an interactive field guide to the plants, fungi, birds, mammals, insects, and wildlife of New England — 10,000+ species for nature explorers of all ages.",
  keywords: [
    "NE Nature",
    "nenature",
    "nenature.org",
    "NE Nature Explorer",
    "New England Nature Explorer",
    "New England",
    "nature",
    "wildlife",
    "plants",
    "birds",
    "fungi",
    "mushrooms",
    "insects",
    "mammals",
    "wildflowers",
    "trees",
    "field guide",
    "species identification",
    "nature guide",
    "Connecticut",
    "Massachusetts",
    "Maine",
    "New Hampshire",
    "Rhode Island",
    "Vermont",
  ],
  authors: [{ name: "NE Nature" }],
  applicationName: "NE Nature",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "NE Nature",
    title: "NE Nature — New England Nature Explorer",
    description:
      "NE Nature (nenature.org) is an interactive field guide to the plants, fungi, birds, mammals, insects, and wildlife of New England — 10,000+ species.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "NE Nature — New England Nature Explorer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NE Nature — New England Nature Explorer",
    description:
      "An interactive field guide to the plants, fungi, birds, and wildlife of New England.",
    images: [{ url: "/og.jpg", alt: "NE Nature — New England Nature Explorer" }],
  },
  robots: {
    index: true,
    follow: true,
  },
  // Google Search Console verification. Paste the content string from
  // the "HTML tag" option in Search Console → Settings → Ownership
  // verification. The empty string is harmless (tag won't render).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${nationalPark.variable} ${sourceSerif.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "NE Nature",
              alternateName: [
                "NE Nature Explorer",
                "New England Nature Explorer",
                "nenature",
                "nenature.org",
              ],
              url: baseUrl,
              description:
                "An interactive field guide to the plants, fungi, birds, mammals, insects, and wildlife of New England.",
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${baseUrl}/search?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col">
        {/* Skip to main content — accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-forest focus:text-white focus:rounded-lg focus:text-sm focus:font-ui focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1" role="main">
          {children}
        </main>
        <Footer />
        <HideBrokenPhotos />
        <Analytics />
      </body>
    </html>
  );
}
