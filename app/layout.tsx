import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = "https://swym.site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Swayam Duhan — Design Engineer",
  description:
    "Full-stack engineer with a taste for design. Building at the seam between how an interface works and how it feels.",
  keywords: [
    "Swayam Duhan",
    "design engineer",
    "full-stack developer",
    "Go",
    "TypeScript",
    "Next.js",
  ],
  authors: [{ name: "Swayam Duhan", url: SITE_URL }],
  creator: "Swayam Duhan",
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "Swayam Duhan — Design Engineer",
    description:
      "Full-stack engineer with a taste for design. Building at the seam between how an interface works and how it feels.",
    siteName: "Swayam Duhan",
  },
  twitter: {
    card: "summary_large_image",
    title: "Swayam Duhan — Design Engineer",
    description:
      "Full-stack engineer with a taste for design. Building at the seam between how an interface works and how it feels.",
    creator: "@swayam0d",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
