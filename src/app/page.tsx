import Link from "next/link";
import type { IconType } from "react-icons";
import { FaBook, FaBriefcase, FaCalendarAlt, FaComments, FaGithub, FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa";
import { GiWarPick, GiWoodCabin } from "react-icons/gi";
import { RiRobot2Fill, RiShieldFill } from "react-icons/ri";
import RailButtons from "@/components/RailButtons";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { REPO_URL } from "@/lib/site";

interface Feature {
  icon: IconType;
  iconColor: string;
  title: string;
  text: string;
  href?: string;
}

// What the bot does today
const FEATURES: Feature[] = [
  {
    icon: RiRobot2Fill,
    iconColor: "text-[#3BABE7]",
    title: "Lives its own life",
    text: "Left alone, it works up a ladder of milestones: wooden tools, a shelter, a bed, a farm, a mine, iron, diamonds.",
    href: "/docs/own-life/",
  },
  {
    icon: FaComments,
    iconColor: "text-[#E7A83B]",
    title: "Talks like a player",
    text: "Type to it in chat, in plain words. It obeys only its owner. \"Stop\", \"come\" and \"follow me\" work at once.",
    href: "/docs/talking/",
  },
  {
    icon: GiWarPick,
    iconColor: "text-[#3BABE7]",
    title: "Digs a real mine",
    text: "Stairs down from its shelter, a floor every 10 blocks, four 50-block tunnels a floor, and ore mined as it's uncovered.",
    href: "/docs/mining/",
  },
  {
    icon: GiWoodCabin,
    iconColor: "text-[#E7A83B]",
    title: "Builds and keeps a home",
    text: "A shelter before the first night, then a stone house, chests, torches, a wheat field and a bridge.",
    href: "/docs/home/",
  },
  {
    icon: RiShieldFill,
    iconColor: "text-[#F2F2F2]",
    title: "Stays alive",
    text: "Backs away from creepers, swims up for air, digs out of gravel, eats, wears armor, and goes back for its things after a death.",
    href: "/docs/survival/",
  },
  {
    icon: FaBriefcase,
    iconColor: "text-[#E7A83B]",
    title: "Takes a job",
    text: "Make it your guard, farmer, miner, hauler or builder. It keeps the job until you say it's off duty.",
    href: "/docs/roles/",
  },
  {
    icon: FaCalendarAlt,
    iconColor: "text-[#3BABE7]",
    title: "Plans its day",
    text: "It keeps a diary, and an AI model plans each day from it. You set a monthly spending cap it can't pass.",
    href: "/docs/day-planner/",
  },
];

// Episodes planned for the channel; nothing is published yet
const VIDEOS = [
  { image: "/images/video1.jpg", tag: "Building", tagClass: "bg-[#5D7C15] text-white", title: "A shelter before the first night", text: "From the first tree to a roof and a door, before the mobs come out" },
  { image: "/images/video2.jpg", tag: "Mining", tagClass: "bg-[#3BABE7] text-[#1D1F21]", title: "Down the mine", text: "Stairs, floors, tunnels and the first iron" },
  { image: "/images/video3.jpg", tag: "Survival", tagClass: "bg-[#993333] text-white", title: "Creepers and other trouble", text: "What it does when the night goes wrong" },
  { image: "/images/video4.jpg", tag: "Farming", tagClass: "bg-[#E7A83B] text-[#1D1F21]", title: "A field that feeds it", text: "Planting, harvesting and replanting wheat" },
  { image: "/images/video5.jpg", tag: "Crafting", tagClass: "bg-[#5D7C15] text-white", title: "From stone to iron", text: "Furnaces, tools and the gear it makes for itself" },
];

// What isn't there yet
const NEXT_UP = [
  { title: "A one-click app", text: "An installer with a window and buttons, so playing with it needs no terminal." },
  { title: "Bots working together", text: "Several bots in one world that share the work." },
  { title: "The Nether and the End", text: "The road to the dragon is written and still being tested in real games." },
];

const TECH = [
  { name: "TypeScript", role: "Language" },
  { name: "Bun", role: "Runtime" },
  { name: "Mineflayer", role: "Bot framework" },
  { name: "OpenAI", role: "AI model" },
];

// Accounts that don't exist yet: shown greyed out, with no link
const CHANNELS: { name: string; icon: IconType; what: string }[] = [
  { name: "YouTube", icon: FaYoutube, what: "Videos" },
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
    <div className="flex-shrink-0 w-[270px] sm:w-[300px] lg:w-[270px]">
      <div className="bg-[#232B2B] p-6 pixel-border h-full flex flex-col">
        <div className="bg-[#5D7C15] w-16 h-16 flex items-center justify-center mb-4 mx-auto pixel-border">
          <Icon size={36} className={feature.iconColor} />
        </div>
        <h3 className="text-xl font-bold mb-3 text-center text-[#7DAF2B]">{feature.title}</h3>
        <p className="text-gray-300 text-center">{feature.text}</p>
        {feature.href && (
          <Link href={feature.href} className="mt-auto pt-4 text-center text-[#E7A83B] hover:text-[#F6C56B] underline">
            Read how
          </Link>
        )}
      </div>
    </div>
  );
};

// The landing page
const MinecraftBotLanding = (): React.JSX.Element => (
  <div className="min-h-screen bg-[#1D1F21] text-white font-minecraft">
    <SiteHeader />

    {/* Hero */}
    <section className="relative overflow-hidden py-20 md:py-28 px-6">
      {/* Minecraft-style dirt background overlay */}
      <div className="absolute inset-0 z-0 opacity-20 bg-[url('/images/dirt-bg.png')] bg-repeat"></div>

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 text-[#7DAF2B]">
          <span className="block">An AI companion that</span>
          <span className="text-[#E7A83B]">lives in your Minecraft world</span>
        </h1>

        <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
          Minecraft-GPT joins your server as a player. Talk to it in chat, give it a job, or leave it alone: it builds
          a shelter, digs its own mine, farms, and works its way from wooden tools to diamonds.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-10">
          <Link href="/docs/" className={BUTTON}>
            <FaBook size={22} /> Read the docs
          </Link>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={BUTTON}>
            <FaGithub size={24} /> GitHub repository
          </a>
        </div>

        <div className="bg-[#232B2B] p-6 pixel-border max-w-xl mx-auto">
          <span className="inline-block mb-4 px-4 py-1 text-lg font-semibold text-[#1D1F21] bg-[#E7A83B] pixel-border">
            Coming soon: a one-click app
          </span>
          <p className="text-lg text-gray-200">
            Today it runs from source: a terminal, Bun and an OpenAI key. An app that anyone can install and start
            is on the way.
          </p>
        </div>
      </div>
    </section>

    {/* What it does */}
    <section id="features" className="py-16 px-6 bg-[#2F2F2F] overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-12 text-center text-[#E7A83B]">What it does today</h2>

        <div className="relative">
          <div className="lg:hidden absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#2F2F2F] to-transparent z-10 pointer-events-none"></div>
          <div className="lg:hidden absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#2F2F2F] to-transparent z-10 pointer-events-none"></div>
          <RailButtons railId="features-rail" what="capabilities" />

          {/* A row to swipe on small screens; on wide ones every card is in view, four to a row */}
          <div
            id="features-rail"
            className="flex overflow-x-auto pb-8 hide-scrollbar gap-6 lg:flex-wrap lg:justify-center lg:overflow-visible"
          >
            {FEATURES.map((feature) => (
              <FeatureCard key={feature.title} feature={feature} />
            ))}
          </div>
        </div>

        <h3 className="text-2xl font-bold mt-8 mb-6 text-center text-[#E7A83B]">Next up</h3>
        <div className="grid md:grid-cols-3 gap-6">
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

    {/* Videos: planned episodes */}
    <section id="videos" className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-6 text-center text-[#E7A83B]">Videos</h2>
        <p className="mb-12 text-center max-w-3xl mx-auto text-lg">
          Short videos of the bot at work are being filmed. These are the first episodes planned.
        </p>

        <div className="relative">
          <div className="lg:hidden absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#1D1F21] to-transparent z-10 pointer-events-none"></div>
          <div className="lg:hidden absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#1D1F21] to-transparent z-10 pointer-events-none"></div>
          <RailButtons railId="videos-rail" what="videos" />

          <div
            id="videos-rail"
            className="flex overflow-x-auto pb-8 hide-scrollbar gap-6 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible"
          >
            {VIDEOS.map((video) => (
              <div key={video.title} className="flex-shrink-0 video-card">
                <div className="bg-[#232B2B] overflow-hidden pixel-border flex flex-col h-full">
                  <div className="relative video-thumb">
                    <img src={video.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/45"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 py-1 bg-black/70 text-white text-lg pixel-border whitespace-nowrap">
                      Coming soon
                    </div>
                    <div className={`absolute top-2 left-2 text-xs px-2 py-1 pixel-border ${video.tagClass}`}>{video.tag}</div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-[#7DAF2B]">{video.title}</h3>
                    <p className="text-sm text-gray-300 mt-1">{video.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* About the project */}
    <section id="about" className="py-16 px-6 bg-[#2F2F2F]">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold mb-12 text-center text-[#E7A83B]">About the project</h2>

        <div className="bg-[#232B2B] p-6 pixel-border overflow-hidden">
          <p className="text-lg mb-6">
            Minecraft-GPT is an open-source bot that plays Minecraft Java Edition like a new player would: it learns
            its surroundings, makes its own tools, and builds itself a home. Every action it takes is written in
            code and checked in the world afterwards. The AI model chooses what to do; it never writes code or
            invents actions.
          </p>

          <ul className="space-y-2 text-gray-300 list-disc pl-6 mb-6 text-lg">
            <li>
              <strong className="text-[#E7A83B]">One owner:</strong> it obeys the chat of one player, set when you
              start it, and ignores everyone else.
            </li>
            <li>
              <strong className="text-[#E7A83B]">Works without the model too:</strong> stop, come, follow and status
              are handled in code, at once.
            </li>
            <li>
              <strong className="text-[#E7A83B]">A spending cap:</strong> you set the most it may spend on the AI
              model in a month.
            </li>
            <li>
              <strong className="text-[#E7A83B]">Your server&apos;s rules:</strong> one setting keeps it to your
              commands only, for servers that don&apos;t allow bots to act on their own.
            </li>
          </ul>

          <h3 className="text-xl font-bold text-[#7DAF2B] mt-8 mb-4">Built with</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {TECH.map((tech) => (
              <div key={tech.name} className="bg-[#1D1F21] p-4 pixel-border text-center">
                <div className="text-[#7DAF2B] font-bold mb-1 text-lg">{tech.name}</div>
                <div className="text-sm text-gray-400">{tech.role}</div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/docs/getting-started/" className={BUTTON}>
              <FaBook size={20} /> Getting started
            </Link>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={BUTTON}>
              <FaGithub size={22} /> View on GitHub
            </a>
          </div>
        </div>
      </div>
    </section>

    {/* An example chat */}
    <section className="py-16 px-6">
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

    {/* Channels: not opened yet */}
    <section className="py-16 px-6 bg-[#232B2B]">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold mb-4 text-center text-[#E7A83B]">Follow the progress</h2>
        <p className="mb-10 text-center text-lg text-gray-300">
          The channels aren&apos;t open yet. Until then, everything happens on GitHub.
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
