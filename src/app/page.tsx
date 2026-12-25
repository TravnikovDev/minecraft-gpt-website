import Link from "next/link";
import type { IconType } from "react-icons";
import { FaBook, FaBriefcase, FaCalendarAlt, FaComments, FaGithub, FaInstagram, FaPlay, FaTiktok, FaYoutube } from "react-icons/fa";
import { GiChest, GiReturnArrow, GiShield, GiWoodCanoe } from "react-icons/gi";
import { RiRobot2Fill } from "react-icons/ri";
import RailButtons from "@/components/RailButtons";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import videos from "@/content/videos.json";
import { REPO_URL, YOUTUBE_URL } from "@/lib/site";

// Saved worlds, gear and recipes, building videos and the fight in the End.
interface Showcase {
  id?: string;
  title: string;
  text: string;
  /** The picture; a row with `frames` has none. */
  image?: string;
  width?: number;
  height?: number;
  alt?: string;
  caption: string;
  href: string;
  more: string;
  /** A picture with a lot in it gets the wider side. */
  wide?: boolean;
  /** A second picture, set in the first one's empty corner. */
  second?: { image: string; width: number; height: number; alt: string };
  /** Frames of its videos, side by side, each opening its video (no picture of our own). */
  frames?: { id: string; alt: string }[];
}

const SHOWCASE: Showcase[] = [
  {
    title: "It designs its own buildings",
    text: "It decides what the village needs next, from a workshop to a watchtower. Then it draws up a plan to fit the land and the materials it has.",
    image: "/images/world/castle.webp",
    width: 1200,
    height: 895,
    alt: "A grey stone building with a tall tower, an arched gate and a flower bed.",
    caption: "Two of its designs in grey stone.",
    href: "/docs/home/#buildings",
    more: "How it plans a building",
    second: {
      image: "/images/world/castle-2.webp",
      width: 1200,
      height: 858,
      alt: "A stone building with a tower at each corner, next to a pond.",
    },
  },
  {
    title: "It builds block by block",
    text: "It clears the ground and builds the walls and roof one layer at a time. Then it furnishes the rooms and puts up lights.",
    image: "/images/world/castle-3.webp",
    width: 1200,
    height: 868,
    alt: "A dark stone keep around a small courtyard, with white-topped battlements and a wheat field beside it.",
    caption: "It named these buildings The Sunstitch Keep and Red Notch Citadel.",
    href: "/docs/home/#buildings",
    more: "How it puts a building together",
    second: {
      image: "/images/world/castle-4.webp",
      width: 1200,
      height: 950,
      alt: "A tall dark tower with red stone trim and torches along its roof, on a grassy slope.",
    },
  },
  {
    title: "It builds a whole village",
    text: "It starts with a little house by its shelter. Later it adds a smelting house and sheds for its fields. Dirt roads and bridges lead to a village square with a campfire in the middle.",
    caption: "A smelting house, a field shed and a guest house it designed, as they go up in its videos.",
    href: "/docs/home/",
    more: "How it builds its village",
    frames: [
      { id: "J---9CKgAPA", alt: "A stone smelting house going up, its upper floor being laid over a room of chests." },
      { id: "NDsLt_ddAyQ", alt: "A small wooden field shed with stone corners, its roof going on." },
      { id: "YHVerMzb9IM", alt: "A white guest house framed in dark logs, its upper walls going up." },
    ],
  },
  {
    title: "It lights up the night",
    text: "When it gets dark, monsters come out. So it puts torches all around its home to keep them away. If one comes close anyway, it fights back or runs.",
    image: "/images/world/castle-night.webp",
    width: 1200,
    height: 895,
    alt: "Torches light up the stone walls and the grass around the building at night.",
    caption: "The stone tower after dark.",
    href: "/docs/survival/",
    more: "How it stays alive",
  },
  {
    title: "It grows its own food",
    text: "It makes a field, puts a fence around it and plants wheat. When the wheat is ripe it harvests, plants again and bakes bread.",
    image: "/images/world/field.webp",
    width: 1178,
    height: 946,
    alt: "A square field of ripe golden wheat with a wooden fence and torches on the fence posts.",
    caption: "One of its wheat fields, ready to harvest.",
    href: "/docs/home/#fields",
    more: "More about its fields",
  },
  {
    id: "animals",
    title: "It breeds animals",
    text: "It builds a pen and holds out wheat to lead cows through the gate. It feeds a pair so they have a calf. For chickens it uses seeds.",
    image: "/images/world/cow-pen.webp",
    width: 1160,
    height: 796,
    alt: "Cows in a grassy pen with a wooden gate and torches on the corner posts.",
    caption: "Its cow pen and the animals on a hill beyond the village.",
    href: "/docs/home/#animals",
    more: "How it raises animals",
    second: {
      image: "/images/world/wild-animals.webp",
      width: 1160,
      height: 656,
      alt: "Wild cows, a pig and a chicken on a grassy hillside.",
    },
  },
  {
    id: "fishing",
    title: "It goes fishing",
    text: "It makes a fishing rod from sticks and string, then casts from the edge of a pond. It remembers the spot and comes back to catch more fish.",
    image: "/images/world/pond.webp",
    width: 1160,
    height: 902,
    alt: "A path along the water's edge, with sugar cane growing beside a lantern.",
    caption: "It cooks the cod and salmon it catches.",
    href: "/docs/home/#fishing",
    more: "How it picks a fishing spot",
    second: {
      image: "/images/world/fishing.webp",
      width: 1160,
      height: 529,
      alt: "A fishing rod with a red and white float and a freshly caught salmon.",
    },
  },
  {
    id: "hunting",
    title: "It hunts monsters at night",
    text: "It hunts skeletons for arrows and spiders for string. It fights zombies too. Sometimes one drops a carrot the bot can plant back at the farm.",
    image: "/images/world/night-hunt.webp",
    width: 1160,
    height: 798,
    alt: "A skeleton with a bow beside an arrow, and a zombie beside a carrot.",
    caption: "An arrow from a skeleton and a rare carrot from a zombie.",
    href: "/docs/survival/#hunting",
    more: "How it hunts at night",
  },
  {
    title: "It digs a real mine",
    text: "Under its home it digs stairs deep into the ground, floor after floor, looking for coal, iron and diamonds. Here the ground is cut open so you can look inside.",
    image: "/images/world/mine.webp",
    width: 1800,
    height: 1419,
    alt: "The ground cut open like a slice of cake: a long staircase runs down from the surface past nine floors of tunnels, with torches along the way.",
    caption: "Its mine: the stairs run from the top right down past every floor.",
    href: "/docs/mining/",
    more: "Walk through the mine",
    wide: true,
  },
  {
    id: "armour",
    title: "It crafts its own armour",
    text: "It makes a helmet, a chestplate, leggings and boots from iron. Later it crafts a full diamond suit. In the Nether it wears gold so piglins leave it alone.",
    image: "/images/world/armour.webp",
    width: 1160,
    height: 652,
    alt: "An iron suit, iron armour with a golden helmet and boots, and a diamond suit.",
    caption: "A golden helmet and boots go with its iron armour in the Nether.",
    href: "/docs/survival/#armour",
    more: "How it chooses its gear",
  },
  {
    id: "nether-portal",
    title: "It opens a Nether portal",
    text: "It mines obsidian with a diamond pickaxe, builds a frame near home and lights it with flint and steel. On the other side, it builds a base around the portal.",
    image: "/images/world/nether-portal.webp",
    width: 1160,
    height: 1013,
    alt: "A purple Nether portal in an obsidian frame with cobblestone corners, beside a village path.",
    caption: "The Nether portal it built near home.",
    href: "/docs/nether-and-end/#nether-portal",
    more: "Its first trip into the Nether",
  },
  {
    id: "eyes-of-ender",
    title: "It hunts blazes and Endermen",
    text: "In a Nether fortress, it blocks fireballs with its shield and strikes when a blaze flies close. In a warped forest, it catches an Enderman's eye and ducks under a low roof to fight it.",
    image: "/images/world/blazes-and-endermen.webp",
    width: 1160,
    height: 1017,
    alt: "The bot raises its shield against a blaze's fireball. Below, it faces an Enderman with its diamond sword drawn.",
    caption: "It hunts blazes for rods and Endermen for pearls. It needs both to make Eyes of Ender.",
    href: "/docs/nether-and-end/#blaze-rods",
    more: "How it fights each monster",
  },
  {
    id: "end-portal",
    title: "It finds and activates the End portal",
    text: "It throws Eyes of Ender and follows them to a stronghold. Inside, it finds the portal room and puts an eye in every empty frame.",
    image: "/images/world/end-portal.webp",
    width: 1160,
    height: 1152,
    alt: "A cutaway of the stronghold. Green Eyes of Ender surround the open, starry portal at the top of the stairs.",
    caption: "The last eye opens the portal to the End.",
    href: "/docs/nether-and-end/#stronghold",
    more: "How it finds and opens the portal",
  },
  {
    id: "library",
    title: "It enchants its gear",
    text: "It uses lapis lazuli and experience to enchant its sword, armour and tools. For stronger enchantments, it fills the shelves around its table with books from the stronghold.",
    image: "/images/world/library.webp",
    width: 1160,
    height: 829,
    alt: "An open book floats above the enchanting table between rows of bookshelves, with a lantern on each side.",
    caption: "The enchanting table inside the library it built.",
    href: "/docs/home/#library",
    more: "How it gets stronger enchantments",
  },
  {
    id: "ender-dragon",
    title: "It beat the Ender Dragon",
    text: "It broke the crystals that healed the dragon. When the dragon landed, the bot struck the last blow with its sword. Then it took a shortcut home through the Nether.",
    image: "/images/ender-dragon.png",
    width: 3600,
    height: 2338,
    alt: "The Ender Dragon bursts into purple light above the fountain. The bot stands beside it in diamond armour.",
    caption: "On 24 December 2026, Minecraft-GPT beat the Ender Dragon autonomously for the first time.",
    href: "/docs/nether-and-end/",
    more: "How it got to the End and back",
    wide: true,
  },
];

interface Feature {
  icon: IconType;
  iconColor: string;
  title: string;
  text: string;
  href: string;
}

// The rest of what it does, in a few words each
const FEATURES: Feature[] = [
  {
    icon: FaComments,
    iconColor: "text-[#E7A83B]",
    title: "It talks with you",
    text: "Type to it in the game's chat, in your own words. Say \"come here\" or \"follow me\" and it does.",
    href: "/docs/talking/",
  },
  {
    icon: RiRobot2Fill,
    iconColor: "text-[#3BABE7]",
    title: "It has its own life",
    text: "Left alone, it makes its first wooden tools and works its way up to the Ender Dragon.",
    href: "/docs/own-life/",
  },
  {
    icon: FaBriefcase,
    iconColor: "text-[#E7A83B]",
    title: "It takes a job",
    text: "Ask it to be your guard, your farmer, your miner or your builder, and it gets to work.",
    href: "/docs/roles/",
  },
  {
    icon: FaCalendarAlt,
    iconColor: "text-[#3BABE7]",
    title: "It keeps a diary",
    text: "It writes down its day and plans the next one. Ask it \"what did you do today?\"",
    href: "/docs/day-planner/",
  },
  {
    icon: GiChest,
    iconColor: "text-[#E7A83B]",
    title: "It remembers your chests",
    text: 'Ask "where are my diamonds?" and it tells you which chest it last saw them in.',
    href: "/docs/home/#storage",
  },
  {
    icon: GiShield,
    iconColor: "text-[#F2F2F2]",
    title: "It guards you",
    text: "It stays close and fights monsters that come near you.",
    href: "/docs/roles/#guard",
  },
  {
    icon: GiReturnArrow,
    iconColor: "text-[#3BABE7]",
    title: "It goes back for its gear",
    text: "It remembers where it died. It goes back for valuable gear and can leave a cheap pickaxe behind if the trip is too dangerous.",
    href: "/docs/survival/#recovery",
  },
  {
    icon: GiWoodCanoe,
    iconColor: "text-[#E7A83B]",
    title: "It rows a boat",
    text: "When water gets in the way, it rows across and takes the boat with it for the next crossing.",
    href: "/docs/commands/#GoByBoat",
  },
];

// What a parent will want to know first
const FOR_PARENTS = [
  { title: "It listens to one player", text: "The bot obeys the chat of its owner only, and ignores everyone else." },
  { title: "You set the spending limit", text: "The bot checks your monthly total before each request and stops once it reaches your limit. The last request can take it over." },
  { title: "It runs on your computer", text: "The bot joins your world as another player. For some tasks, it sends chat messages and details about the game to OpenAI." },
  { title: "It's open source", text: "All of its code is public and free to read, change and share." },
  { title: "Setting it up needs a grown-up, for now", text: "Today it's started from a terminal. An app you just install and open is on the way." },
];

// The newest Shorts of the channel (src/content/videos.json, written by scripts/sync-videos.mjs).
// Their pictures come straight from YouTube: the upright frame of each video.
const VIDEOS = videos.filter((video) => video.url.includes("/shorts/")).slice(0, 5);
const thumbnail = (id: string): string => `https://i.ytimg.com/vi/${id}/oar2.jpg`;

// What isn't there yet
const NEXT_UP = [
  { title: "A one-click app", text: "An installer with a window and buttons, so playing with it needs no terminal." },
  { title: "Bots working together", text: "Several bots in one world that share the work." },
];

// Accounts that don't exist yet: shown greyed out, with no link
const CHANNELS: { name: string; icon: IconType; what: string }[] = [
  { name: "TikTok", icon: FaTiktok, what: "Short clips" },
  { name: "Instagram", icon: FaInstagram, what: "Builds" },
];

// An example of a talk with the bot, in the game's chat
const CHAT = [
  { who: "You", color: "text-[#7DAF2B]", text: "what are you doing?" },
  { who: "Minecraft-GPT", color: "text-[#E7A83B]", text: "Digging the forward tunnel on the 2nd floor of my mine." },
  { who: "You", color: "text-[#7DAF2B]", text: "come here" },
  { who: "Minecraft-GPT", color: "text-[#E7A83B]", text: "On my way." },
  { who: "You", color: "text-[#7DAF2B]", text: "be my guard" },
  { who: "Minecraft-GPT", color: "text-[#E7A83B]", text: "I'm your guard now. I'll stay close." },
];

const BUTTON =
  "minecraft-button bg-[#4C4C4C] hover:bg-[#5D7C15] text-white py-3 px-8 font-medium flex items-center gap-2 border-t-2 border-l-2 border-[#828282] border-b-2 border-r-2 border-[#2F2F2F] transition";

const FeatureCard = ({ feature }: { feature: Feature }): React.JSX.Element => {
  const Icon = feature.icon;
  return (
    <Link href={feature.href} className="block bg-[#232B2B] p-6 pixel-border hover:bg-[#2A3434] transition h-full">
      <div className="bg-[#5D7C15] w-14 h-14 flex items-center justify-center mb-4 pixel-border">
        <Icon size={30} className={feature.iconColor} />
      </div>
      <h3 className="text-2xl font-bold mb-2 text-[#7DAF2B]">{feature.title}</h3>
      <p className="text-gray-300 text-lg leading-snug">{feature.text}</p>
    </Link>
  );
};

// Each row swaps the picture and the text.
const ShowcaseRow = ({ item, flip }: { item: Showcase; flip: boolean }): React.JSX.Element => (
  <div id={item.id} className={`grid gap-8 md:gap-12 items-center ${item.wide ? "md:grid-cols-5" : "md:grid-cols-2"}`}>
    <figure className={`${flip ? "md:order-2" : ""} ${item.wide ? "md:col-span-3" : ""}`}>
      {item.frames ? (
        // Upright frames of its videos, each opening the video on YouTube
        <div className="grid grid-cols-3 gap-3">
          {item.frames.map((frame) => (
            <a
              key={frame.id}
              href={`https://www.youtube.com/shorts/${frame.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block pixel-border overflow-hidden"
            >
              <img src={thumbnail(frame.id)} alt={frame.alt} loading="lazy" className="w-full aspect-[9/16] object-cover" />
            </a>
          ))}
        </div>
      ) : item.second ? (
        // Two pictures: the second sits in the first one's empty corner
        <div className="relative pb-[20%]">
          <img src={item.image} width={item.width} height={item.height} alt={item.alt} loading="lazy" className="w-[76%] h-auto" />
          <img
            src={item.second.image}
            width={item.second.width}
            height={item.second.height}
            alt={item.second.alt}
            loading="lazy"
            className="absolute right-0 bottom-0 w-[56%] h-auto"
          />
        </div>
      ) : (
        <img src={item.image} width={item.width} height={item.height} alt={item.alt} loading="lazy" className="w-full h-auto" />
      )}
      <figcaption className="mt-3 text-center text-lg text-gray-400">{item.caption}</figcaption>
    </figure>
    <div className={`${flip ? "md:order-1" : ""} ${item.wide ? "md:col-span-2" : ""}`}>
      <h3 className="text-4xl md:text-5xl font-bold mb-4 text-[#7DAF2B] text-balance">{item.title}</h3>
      <p className="text-xl md:text-2xl text-gray-100 leading-snug mb-5">{item.text}</p>
      <Link href={item.href} className="text-xl text-[#E7A83B] hover:text-[#F6C56B] underline">
        {item.more}
      </Link>
    </div>
  </div>
);

// The landing page
const MinecraftBotLanding = (): React.JSX.Element => (
  <div className="min-h-screen bg-[#1D1F21] text-white font-minecraft">
    <SiteHeader />

    {/* Hero */}
    <section className="relative overflow-hidden pt-16 md:pt-20 pb-10 px-6">
      {/* Minecraft-style dirt background overlay */}
      <div className="absolute inset-0 z-0 opacity-20 bg-[url('/images/dirt-bg.png')] bg-repeat"></div>

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 text-[#7DAF2B]">
          <span className="block">An AI friend that</span>
          <span className="text-[#E7A83B]">lives in your Minecraft world</span>
        </h1>

        <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
          Minecraft-GPT joins your game like another player. Talk to it, play together, or leave it alone and come
          back to see what it built.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <a href="#look" className={BUTTON}>
            Look what it can do
          </a>
          <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={BUTTON}>
            <FaYoutube size={24} /> Watch it build
          </a>
          <Link href="/docs/" className={BUTTON}>
            <FaBook size={22} /> Read the docs
          </Link>
        </div>

        <figure>
          <img
            src="/images/world/home.webp"
            width={1800}
            height={1194}
            alt="A view from above of stone buildings, fenced wheat fields, trees and a pond among grassy hills."
            className="w-full h-auto"
          />
          <figcaption className="mt-2 text-lg text-gray-200">
            The bot built its home here, planted the wheat fields and dug a mine underneath.
          </figcaption>
        </figure>

        <div className="bg-[#232B2B] p-6 pixel-border max-w-xl mx-auto mt-10">
          <span className="inline-block mb-4 px-4 py-1 text-lg font-semibold text-[#1D1F21] bg-[#E7A83B] pixel-border">
            Coming soon: a one-click app
          </span>
          <p className="text-lg text-gray-200">
            Today a grown-up has to set it up from a terminal. An app that anyone can install and start is on the
            way.
          </p>
        </div>
      </div>
    </section>

    {/* What it does, in pictures */}
    <section id="look" className="py-16 px-6 bg-[#2F2F2F]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center text-[#E7A83B]">Look what it can do</h2>
        <p className="mb-14 text-center text-lg text-gray-300 max-w-2xl mx-auto">
          See the places it explored, the things it built and the gear it made.
        </p>

        <div className="space-y-20">
          {SHOWCASE.map((item, index) => (
            <ShowcaseRow key={item.title} item={item} flip={index % 2 === 1} />
          ))}
        </div>
      </div>
    </section>

    {/* The rest of what it does */}
    <section id="features" className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-10 text-center text-[#E7A83B]">And that&apos;s not all</h2>
        {/* Four to a row on wide screens; a shorter last row is centred */}
        <div className="flex flex-wrap justify-center gap-6">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]">
              <FeatureCard feature={feature} />
            </div>
          ))}
        </div>

        <h3 className="text-2xl font-bold mt-14 mb-6 text-center text-[#E7A83B]">Next up</h3>
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {NEXT_UP.map((item) => (
            <div key={item.title} className="bg-[#232B2B] p-5 pixel-border opacity-80">
              <span className="inline-block mb-2 px-2 text-sm text-[#1D1F21] bg-[#828282]">Soon</span>
              <h4 className="text-xl font-bold text-gray-200 mb-1">{item.title}</h4>
              <p className="text-gray-400">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Videos: the channel's newest Shorts */}
    <section id="videos" className="py-16 px-6 bg-[#2F2F2F]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-6 text-center text-[#E7A83B]">Watch it build</h2>
        <p className="mb-12 text-center max-w-3xl mx-auto text-lg">
          Short videos of its buildings going up, block by block. New ones come out on YouTube.
        </p>

        <div className="relative">
          <div className="lg:hidden absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#2F2F2F] to-transparent z-10 pointer-events-none"></div>
          <div className="lg:hidden absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#2F2F2F] to-transparent z-10 pointer-events-none"></div>
          <RailButtons railId="videos-rail" what="videos" />

          <div
            id="videos-rail"
            className="flex overflow-x-auto pb-8 hide-scrollbar gap-6 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible"
          >
            {VIDEOS.map((video) => (
              <a
                key={video.id}
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex-shrink-0 video-card"
              >
                <div className="bg-[#232B2B] overflow-hidden pixel-border flex flex-col h-full group-hover:bg-[#2A3434] transition">
                  <div className="relative video-thumb">
                    <img
                      src={thumbnail(video.id)}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center bg-black/70 text-white pixel-border group-hover:bg-[#5D7C15] transition">
                      <FaPlay size={20} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-[#7DAF2B] leading-snug">{video.title}</h3>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <a href={`${YOUTUBE_URL}/shorts`} target="_blank" rel="noopener noreferrer" className={BUTTON}>
            <FaYoutube size={24} /> See them all on YouTube
          </a>
        </div>
      </div>
    </section>

    {/* For parents */}
    <section id="about" className="py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold mb-4 text-center text-[#E7A83B]">For parents</h2>
        <p className="mb-10 text-center text-lg text-gray-300 max-w-3xl mx-auto">
          Minecraft-GPT is free and open source. It plays Minecraft Java Edition with you. OpenAI charges for
          requests the bot makes with your API key. Check that your server allows bots before it joins.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          {FOR_PARENTS.map((item, index) => (
            <div key={item.title} className={`bg-[#232B2B] p-6 pixel-border ${index === FOR_PARENTS.length - 1 ? "md:col-span-2" : ""}`}>
              <h3 className="text-2xl font-bold mb-2 text-[#7DAF2B]">{item.title}</h3>
              <p className="text-lg text-gray-300 leading-snug">{item.text}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-gray-400">Built with TypeScript, Bun, Mineflayer and OpenAI.</p>

        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link href="/docs/getting-started/" className={BUTTON}>
            <FaBook size={20} /> Getting started
          </Link>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={BUTTON}>
            <FaGithub size={22} /> View on GitHub
          </a>
        </div>
      </div>
    </section>

    {/* An example chat */}
    <section className="py-16 px-6 bg-[#2F2F2F]">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold mb-4 text-center text-[#E7A83B]">Talking to it</h2>
        <p className="mb-8 text-center text-lg text-gray-300">An example. The bot answers in its own words.</p>

        <div className="bg-black/70 p-4 md:p-6 pixel-border space-y-3">
          {CHAT.map((line) => (
            <p key={line.text} className="text-lg leading-snug">
              <span className={`font-bold ${line.color}`}>&lt;{line.who}&gt;</span>{" "}
              <span className="text-gray-100">{line.text}</span>
            </p>
          ))}
          <div className="border-t-2 border-[#2F2F2F] pt-3 text-lg text-gray-400">
            &gt; <span className="chat-cursor">_</span>
          </div>
        </div>
      </div>
    </section>

    {/* Channels: GitHub and YouTube are open, the others not yet */}
    <section className="py-16 px-6 bg-[#232B2B]">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold mb-4 text-center text-[#E7A83B]">Follow the progress</h2>
        <p className="mb-10 text-center text-lg text-gray-300">
          New videos come out on YouTube, and the code is on GitHub.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1D1F21] p-6 text-center pixel-border hover:bg-[#2F2F2F] transition"
          >
            <FaGithub size={40} className="mx-auto mb-4 text-white" />
            <p className="font-medium text-lg">GitHub</p>
            <p className="text-sm text-gray-400 mt-1">Code and updates</p>
          </a>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1D1F21] p-6 text-center pixel-border hover:bg-[#2F2F2F] transition"
          >
            <FaYoutube size={40} className="mx-auto mb-4 text-[#FF4E45]" />
            <p className="font-medium text-lg">YouTube</p>
            <p className="text-sm text-gray-400 mt-1">Building videos</p>
          </a>
          {CHANNELS.map((channel) => {
            const Icon = channel.icon;
            return (
              <div key={channel.name} className="bg-[#1D1F21] p-6 text-center pixel-border opacity-50" aria-disabled="true">
                <Icon size={40} className="mx-auto mb-4 text-[#828282]" />
                <p className="font-medium text-lg text-gray-300">{channel.name}</p>
                <p className="text-sm text-gray-400 mt-1">Soon</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>

    {/* The developer */}
    <section className="py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold mb-12 text-center text-[#E7A83B]">About the developer</h2>

        <div className="bg-[#232B2B] p-8 pixel-border">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-40 h-40 overflow-hidden flex-shrink-0 pixel-border">
              <img
                src="/images/developer-avatar.png"
                alt="Pixel-art portrait of Roman Travnikov"
                className="w-full h-full object-cover pixelated"
              />
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-4 text-[#7DAF2B]">Roman Travnikov</h3>
              <p className="text-gray-300 mb-4 text-lg">
                Software developer. Minecraft-GPT is his open-source pet project. He isn&apos;t an experienced
                Minecraft player, so the bot learns the game the way a beginner does.
              </p>

              <div className="flex items-center gap-4 text-lg">
                <a
                  href="https://travnikov.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#7DAF2B] hover:text-[#9CCF4A] transition"
                >
                  travnikov.dev
                </a>
                <a
                  href="https://github.com/TravnikovDev"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Roman Travnikov on GitHub"
                  className="text-gray-300 hover:text-white transition"
                >
                  <FaGithub size={20} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <SiteFooter />
  </div>
);

export default MinecraftBotLanding;
