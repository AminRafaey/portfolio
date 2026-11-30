import type { Metadata } from "next";
import "@fontsource-variable/instrument-sans/wdth.css";
import "./globals.css";

// The site's public address, used for absolute links such as the canonical URL.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.aminrafaey.com";

const description =
  "Tell me what your team still does by hand. I'll show you where I'd start, what I'd rule out, and the closest job I've already closed.";

export const metadata: Metadata = {
  title: "Amin Rafaey, Applied AI Engineer",
  description,
  metadataBase: new URL(siteUrl),
  openGraph: { title: "Amin Rafaey, Applied AI Engineer", description, type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
