import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", weight: ["500", "600"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Cricket Diary — Every match you watch. Rated. Remembered.",
  description: "The diary for cricket fans. Log every match you watch, rate it, pick your player of the match, collect grounds, get a season Wrapped worth sharing. Free waitlist.",
  metadataBase: new URL("https://cricketdiary.vercel.app"),
  openGraph: { title: "Cricket Diary", description: "A diary for cricket fans: log, rate, lists, grounds passport, season Wrapped.", url: "https://cricketdiary.vercel.app", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
