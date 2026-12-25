// app/layout.tsx
import "@/styles/globals.css";
import "../components/plasmic/fiat_novum/plasmic.css"; // plasmic-import: 77YCnrwhevb2XmBSeMeRKC/projectcss
import PageSupportCustomFooter from "@/components/PageSupport/PageSupportCustomFooter";
import FloatingWidget from "@/components/Stars/FloatingWidget";
import { Metadata } from "next";
import { buildOgImageUrl } from "@/lib/og";

const defaultOgImageUrl = buildOgImageUrl({ variant: "default" });

// Universal SEO Metadata fallback
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fiatnovum.com'),
  title: {
    default: "Fiat Novum | Engineering & Design Portfolio",
    template: "%s | Fiat Novum" // Automatically turns into e.g. "Blog | Fiat Novum" on subpages
  },
  description: "Bridging the gap between hardware engineering and magic.",
  keywords: [
    "Hardware Engineering",
    "KiCad",
    "CAD Design",
    "Software Developer"
  ],
  authors: [
    {
      name: "Asher Edwards"
    }
  ],
  creator: "Asher Edwards",
  // Open Graph (Facebook, LinkedIn, Discord)
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Fiat Novum",
    title: "Fiat Novum | Engineering & Design Portfolio",
    description: "Bridging the gap between hardware engineering and magic.",
    images: [
      {
        url: defaultOgImageUrl,
        width: 1200,
        height: 630,
        alt: "Fiat Novum Portfolio Overview"
      }
    ]
  },
  // Twitter / X
  twitter: {
    card: "summary_large_image",
    title: "Fiat Novum | Engineering & Design",
    description: "Bridging the gap between hardware engineering and magic.",
    images: [defaultOgImageUrl]
  },
  // Search Engine Crawlers
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  // RSS Auto-discovery
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/rss.xml", title: "Fiat Novum Engineering Blog" }
      ]
    }
  }
};
export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="plasmic_tokens_77YCnrwhevb2XmBSeMeRKC">
        <main>{children}</main>

        <footer>
          {/* Render it as a standard React component */}
          <PageSupportCustomFooter />
        </footer>

        <FloatingWidget />
      </body>
    </html>
  );
}
