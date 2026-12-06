import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Kannada, Noto_Sans_Devanagari, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const kn = Noto_Sans_Kannada({ variable: "--font-kn", subsets: ["kannada"] });
const dev = Noto_Sans_Devanagari({ variable: "--font-dev", subsets: ["devanagari"] });
const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Sangha — Cooperative Gig Services",
  description: "Worker-owned service marketplace: 100% of the price to the worker, fair job rotation, member-voted rates.",
  manifest: "/manifest.json",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geist.variable} ${mono.variable} ${kn.variable} ${dev.variable} ${display.variable} antialiased`}>{children}</body>
    </html>
  );
}
