// Writes src/content/videos.json from the channel's public feed: the newest videos first,
// each with its id, title (hashtags and the channel's name taken off), address and date.
//   npm run videos
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CHANNEL_ID = "UCo8h4Kx8DqvgJk29O_REmTA"; // youtube.com/@minecraft-gpt
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const outFile = resolve(dirname(fileURLToPath(import.meta.url)), "../src/content/videos.json");

// Titles as they should read, for videos whose title on YouTube has a slip in it (a file's
// name stuck on the end). Taken over the channel's title until that is corrected there too.
const TITLE_FIXES = {
  NEKiEWVEwsk: "Let's Build a Deepslate Keep in Minecraft 🏰 Block by Block",
  dBtHol2s8t0: "Cozy Minecraft Fishing Cabin in the Snow 🎣",
};

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
/** A title as shown on the site: no hashtags, no "| Minecraft GPT" at its end. */
export const cleanTitle = (title) =>
  decode(title)
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .replace(/\s*\|\s*Minecraft[ -]?GPT\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const response = await fetch(FEED);
if (!response.ok) throw new Error(`The feed answered ${response.status}`);
const xml = await response.text();
const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => {
  const pick = (pattern) => entry.match(pattern)?.[1] ?? "";
  return {
    id: pick(/<yt:videoId>([^<]+)<\/yt:videoId>/),
    title: TITLE_FIXES[pick(/<yt:videoId>([^<]+)<\/yt:videoId>/)] ?? cleanTitle(pick(/<title>([^<]*)<\/title>/)),
    url: decode(pick(/<link rel="alternate" href="([^"]+)"/)),
    published: pick(/<published>([^<]+)<\/published>/).slice(0, 10),
  };
});
if (videos.length === 0) throw new Error("No videos in the feed");
videos.sort((a, b) => b.published.localeCompare(a.published));
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(videos, null, 2) + "\n");
console.log(`${videos.length} videos written to ${outFile}`);
