/* eslint-disable @next/next/no-page-custom-font -- App Router layout intentionally loads the shared bilingual font set. */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tatweer | Fazaa — Interactive Meeting Workspace",
  description:
    "Executive bilingual interactive meeting agenda, requirements review, animated process flows, and live decision workspace for Fazaa Unified System.",
  icons: {
    icon: [{ url: "/tatweer-favicon.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/tatweer-favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/tatweer-favicon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/svg+xml" href="/tatweer-favicon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#F4F7FB] text-[#061838]">{children}</body>
    </html>
  );
}
