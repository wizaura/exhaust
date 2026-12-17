import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import config from "@/site.config.json";
import "./globals.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });
const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"] });

const title = "Hear Exhaust Sounds Before You Buy | 98Auto Sound Lab";
const description =
  "Listen to cold starts and revs from bike and car exhausts, compare two side by side and pick your setup.";

export const metadata: Metadata = {
  metadataBase: new URL(config.url),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "98Auto Sound Lab", title, description, url: "/" },
};

export const viewport: Viewport = { themeColor: "#0a0a0b", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
