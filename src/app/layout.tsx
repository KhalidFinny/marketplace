import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { MarketplaceHeader } from "@/features/marketplace/components/layout/marketplace-header";
import "@/styles/globals.css";

const figtree = localFont({
  src: "./fonts/figtree-latin.woff2",
  variable: "--font-figtree",
  weight: "300 900",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Marketplace",
    template: "%s | Marketplace",
  },
  description:
    "Buy and sell locally. Post a listing with a photo, browse by category, and message sellers.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="min-h-screen font-sans antialiased">
        <MarketplaceHeader />
        {children}
      </body>
    </html>
  );
}
