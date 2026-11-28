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

// The picture shown with a shared link; made from scripts/share-image.html
const SHARE_IMAGE = {
  url: "/images/share.png",
  width: 1200,
  height: 630,
  alt: "Minecraft-GPT: an AI companion that lives in your Minecraft world. A cut through the ground shows the bot's shelter, the stairs down and the bot at the ore.",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Minecraft-GPT: an AI companion for Minecraft",
    template: "%s | Minecraft-GPT",
  },
  description: DESCRIPTION,
  keywords: "minecraft, bot, AI, GPT, companion, mineflayer, open source",
  authors: [{ name: "Roman Travnikov" }],
  // Each page's own address, relative to the site
  alternates: { canonical: "./" },
  // Title and description are left out here: every page's own are used
  openGraph: {
    siteName: "Minecraft-GPT",
    locale: "en_US",
    type: "website",
    url: "./",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE],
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
