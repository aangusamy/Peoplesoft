import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { VideoModalProvider } from "@/components/VideoModal";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "PeopleSoft AI Studio — PeopleSoft, re-engineered for the AI era", template: "%s · PeopleSoft AI Studio" },
  description:
    "AI-powered and independent tools that develop, understand, upgrade and modernize PeopleSoft — each with a working product, demo videos and a technical red paper. Designed and engineered by Velu Angusamy.",
  keywords: ["PeopleSoft", "PeopleCode", "App Designer", "PUM upgrade", "Fluid", "psadmin", "PeopleSoft AI"],
  openGraph: {
    title: "PeopleSoft AI Studio",
    description: "PeopleSoft, re-engineered for the AI era.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-page"
        >
          Skip to content
        </a>
        <VideoModalProvider>{children}</VideoModalProvider>
      </body>
    </html>
  );
}
