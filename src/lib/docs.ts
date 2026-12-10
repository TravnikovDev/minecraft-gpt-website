// The list of docs pages: the ones written and the ones planned.
// A page that is ready lives in src/app/docs/<slug>/.

export interface DocEntry {
  slug: string;
  title: string;
  blurb: string;
  ready: boolean;
}

export const DOCS: DocEntry[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    blurb: "What you need, how to install it, and every setting.",
    ready: true,
  },
  {
    slug: "talking",
    title: "Talking to the bot",
    blurb: "Who it listens to, the words it answers at once, and how to turn its own life on and off.",
    ready: true,
  },
  {
    slug: "own-life",
    title: "Its own life",
    blurb: "What it does left alone: the ladder of milestones from wooden tools to the Nether, the night, its chores.",
    ready: true,
  },
  {
    slug: "home",
    title: "Home and buildings",
    blurb: "The shelter, chests, the fields, the buildings it designs, its roads, bridges and village square.",
    ready: true,
  },
  {
    slug: "mining",
    title: "The mine",
    blurb: "How it digs: stairs, floors, sleeves, pokeholes and the rules it keeps. With a step-by-step map.",
    ready: true,
  },
  {
    slug: "survival",
    title: "Survival and reflexes",
    blurb: "Creepers, drowning, falling gravel, food, armor, and getting its things back after a death.",
    ready: true,
  },
  {
    slug: "roles",
    title: "Companion jobs",
    blurb: "Guard, farmer, miner, hauler and builder.",
    ready: true,
  },
  {
    slug: "day-planner",
    title: "The day planner",
    blurb: "Its diary, how the model plans a day, and the monthly spending cap.",
    ready: true,
  },
  {
    slug: "nether-and-end",
    title: "The Nether and the End",
    blurb: "Obsidian, the portal, a base, the tunnel to a fortress, blaze rods, then the stronghold.",
    ready: true,
  },
  {
    slug: "commands",
    title: "Command reference",
    blurb: "Everything you can ask it to do, with example phrases.",
    ready: true,
  },
  {
    slug: "architecture",
    title: "How it's built",
    blurb: "For contributors: tasks, reflexes, verified actions, and adding a command.",
    ready: true,
  },
];

export const docBySlug = (slug: string): DocEntry | undefined => DOCS.find((d) => d.slug === slug);
