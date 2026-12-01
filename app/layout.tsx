import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.peoplesoftaistudio.com"),
  title: { default: "PeopleSoft AI Studio — modern tooling for PeopleSoft teams", template: "%s · PeopleSoft AI Studio" },
  description:
    "PScode, PSiQ, AI Studio, Upgrade Analyzer, psadmin Doctor and PSX: tools that bring a modern IDE, AI review, upgrade analysis and diagnostics to PeopleSoft.",
  openGraph: { title: "PeopleSoft AI Studio", description: "Modern tooling for PeopleSoft teams.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans">
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
