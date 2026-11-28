import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, VT323 } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// The pixel font: headings, navigation, labels and the whole landing page
const vt323 = VT323({
  weight: "400",
  variable: "--font-vt323",
  subsets: ["latin"],
});

// Running text in the docs
const plexSans = IBM_Plex_Sans({
  weight: ["400", "500", "600"],
  variable: "--font-body",
  subsets: ["latin"],
});

// Code and settings in the docs
const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  variable: "--font-code",
  subsets: ["latin"],
});

const DESCRIPTION =
  "An open-source AI companion for Minecraft. It joins your world as a player, takes orders in chat, and left alone lives its own life: a shelter, a mine, a farm, iron, diamonds.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Minecraft-GPT: an AI companion for Minecraft",
    template: "%s | Minecraft-GPT",
  },
  description: DESCRIPTION,
  keywords: "minecraft, bot, AI, GPT, companion, mineflayer, open source",
  authors: [{ name: "Roman Travnikov" }],
  openGraph: {
    title: "Minecraft-GPT: an AI companion for Minecraft",
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "Minecraft-GPT",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Minecraft-GPT: an AI companion for Minecraft",
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="en">
      <body className={`${vt323.variable} ${plexSans.variable} ${plexMono.variable} antialiased`}>{children}</body>
    </html>
  );
}
