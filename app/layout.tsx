import "./globals.css";
import { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://giftmate.myng.net",
  ),
  title: "GiftMate - Find Your GiftMate",
  description: "Find your GiftMate. Gift someone. Feel loved.",
  openGraph: {
    title: "GiftMate - Find Your GiftMate",
    description: "Find your GiftMate. Gift someone. Feel loved.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "GiftMate - Find Your GiftMate",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GiftMate - Find Your GiftMate",
    description: "Find your GiftMate. Gift someone. Feel loved.",
    images: ["https://giftmate.myng.net/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} text-{#0b0b14}">
        {children}
      </body>
    </html>
  );
}