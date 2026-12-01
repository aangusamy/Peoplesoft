import type { Metadata } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "PeopleSoft AI Studio",
  description:
    "A suite of AI-native tools for PeopleSoft: build in the browser, review PeopleCode with AI, retrofit upgrades, diagnose slow systems and modernize the user experience.",
  keywords: ["PeopleSoft", "PeopleCode", "AI", "App Designer", "PUM upgrade", "Fluid", "psadmin"],
  openGraph: {
    title: "PeopleSoft AI Studio",
    description: "The modern toolchain for PeopleSoft.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
