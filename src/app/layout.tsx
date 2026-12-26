import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fazaa — Interactive Meeting Workspace | Tatweer MEA",
  description:
    "Executive bilingual interactive meeting agenda, requirements review, animated process flows, and live decision workspace for Fazaa Unified System.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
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
