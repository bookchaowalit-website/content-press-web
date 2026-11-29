import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// The font variable sits on <html>: the App shell tokens live on :root and read it from there.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const title = "Press Room — Bookchaowalit";
const description = "A browser-only desk for press mentions: a title, one useful detail and a status, searchable and kept in this browser.";

const SOCIAL_CARD = socialCard("https://press.bookchaowalit.com");

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Bookchaowalit", url: "https://bookchaowalit.com" }],
  creator: "Bookchaowalit",
  metadataBase: new URL("https://press.bookchaowalit.com"),
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "https://press.bookchaowalit.com", title, description, siteName: "Press Room", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={geistSans.variable}><body>{children}</body></html>;
}
