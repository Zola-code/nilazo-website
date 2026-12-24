import type { Metadata, Viewport } from "next";
import { brand, brandCss } from "@/lib/brand";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Nilazo | Digital solutions, AI and technology agency", template: "%s | Nilazo" },
  description: site.description,
  applicationName: "Nilazo",
  openGraph: { type: "website", siteName: "Nilazo", title: "Nilazo. We Build Digital. We Engineer Growth.", description: site.description, url: "/", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Nilazo mark as a floating glass and metal sculpture" }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.png", apple: "/apple-icon.png" },
};
export const viewport: Viewport = { themeColor: brand.charcoal, colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: brandCss }} />
        <noscript>
          <style>{`.reveal,.word>span{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {site.plausibleDomain && <script defer data-domain={site.plausibleDomain} src="https://plausible.io/js/script.js" />}
      </head>
      <body>{children}</body>
    </html>
  );
}
