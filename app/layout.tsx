import type { Metadata } from "next";
import localFont from "next/font/local";
import { SmoothScrollProvider } from "@/components/experience/smooth-scroll-provider";
import "./globals.css";

const editorial = localFont({ src: "./fonts/cormorant-garamond-latin.woff2", variable: "--font-editorial", weight: "300 700", display: "swap" });
const sans = localFont({ src: "./fonts/dm-sans-latin.woff2", variable: "--font-body", weight: "100 1000", display: "swap" });
const handwritten = localFont({ src: "./fonts/caveat-latin.woff2", variable: "--font-handwritten", weight: "400 700", display: "swap" });

export const metadata: Metadata = {
  title: "For my favourite person",
  description: "A little letter, in photographs.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    noimageindex: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${editorial.variable} ${sans.variable} ${handwritten.variable}`}>
      <body><SmoothScrollProvider>{children}</SmoothScrollProvider></body>
    </html>
  );
}
