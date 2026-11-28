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
    slug: "commands",
    title: "Command reference",
    blurb: "Everything you can ask it to do, with example phrases.",
    ready: true,
  },
  {
    slug: "mining",
    title: "The mine",
    blurb: "How it digs: stairs, floors, sleeves, pokeholes and the rules it keeps. With a step-by-step map.",
    ready: true,
  },
  {
    slug: "own-life",
    title: "Its own life",
    blurb: "The ladder of milestones from wooden tools to diamonds.",
    ready: false,
  },
  {
    slug: "home",
    title: "Home and buildings",
    blurb: "The shelter, the stone house, chests, lighting, the farm and the bridge.",
    ready: false,
  },
  {
    slug: "survival",
    title: "Survival and reflexes",
    blurb: "Creepers, drowning, falling gravel, food, armor, and getting its things back after a death.",
    ready: false,
  },
  {
    slug: "day-planner",
    title: "The day planner",
    blurb: "Its diary, how the model plans a day, and the monthly spending cap.",
    ready: false,
  },
  {
    slug: "roles",
    title: "Companion jobs",
    blurb: "Guard, farmer, miner, hauler and builder.",
    ready: false,
  },
  {
    slug: "nether-and-end",
    title: "The Nether and the End",
    blurb: "The road to the dragon. Still in testing.",
    ready: false,
  },
  {
    slug: "architecture",
    title: "How it's built",
    blurb: "For contributors: tasks, reflexes, verified actions, and adding a command.",
    ready: false,
  },
];

export const docBySlug = (slug: string): DocEntry | undefined => DOCS.find((d) => d.slug === slug);
