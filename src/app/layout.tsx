import type { Metadata } from "next";
import { I18nProvider } from "@/components/i18n-provider";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const title = "AreaScope";
const description = "A private inspection and price notebook for Perth home buyers.";
const alt = "A Perth shortlist showing the corrected price guide and the original quote.";
const image = siteUrl ? new URL("/og.png", siteUrl).href : "/og.png";

export const metadata: Metadata = {
  title,
  description,
  ...(siteUrl && { metadataBase: new URL(siteUrl) }),
  openGraph: {
    type: "website",
    title,
    description,
    ...(siteUrl && { images: [{ url: image, width: 1200, height: 630, alt }] })
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    ...(siteUrl && { images: [{ url: image, alt }] })
  },
  // Keep local previews relative without Next resolving images against a guessed origin.
  ...(!siteUrl && { other: { "twitter:image": image, "twitter:image:alt": alt } })
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {!siteUrl && (
        <head>
          <meta property="og:image" content={image} />
          <meta property="og:image:alt" content={alt} />
        </head>
      )}
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
