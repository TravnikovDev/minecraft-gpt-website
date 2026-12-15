# Minecraft-GPT Website

The landing page and docs for [Minecraft-GPT](https://github.com/TravnikovDev/Minecraft-GPT), an open-source AI companion for Minecraft.

**Live site:** https://minecraft-gpt.com

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router) with static export (`output: "export"`)
- [React 18](https://react.dev)
- [Tailwind CSS 4](https://tailwindcss.com) (via `@tailwindcss/postcss`)
- [MDX](https://mdxjs.com) (`@next/mdx`) for docs pages
- TypeScript 5
- Deployed as a static site to **GitHub Pages** by GitHub Actions

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server (Turbopack, hot reload) |
| `npm run build` | Builds the static site into `out/` |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run docs:commands -- <path to the bot>` | Rebuilds the command reference from the bot's source |
| `npm run videos` | Rebuilds the list of the channel's videos |

## Layout

```
src/
├── app/
│   ├── layout.tsx            # Fonts, page metadata and the share tags
│   ├── icon.svg, apple-icon.png, favicon.ico   # The site's icon: the bot's head
│   ├── sitemap.ts, robots.ts # sitemap.xml and robots.txt
│   ├── page.tsx              # The landing page
│   ├── globals.css           # Palette, pixel-style utilities, docs and mine explorer styles
│   └── docs/
│       ├── layout.tsx        # Top bar, the list of docs, the page
│       ├── page.tsx          # Docs front page
│       ├── <slug>/           # One folder per page: page.mdx
│       ├── mining/           # page.mdx, with the mine explorer
│       └── commands/         # page.tsx, from src/content/commands.json
├── components/
│   ├── SiteHeader.tsx, SiteFooter.tsx, RailButtons.tsx, DocsNav.tsx
│   └── mine/                 # The mine explorer (steps.ts, explorer.ts, MineExplorer.tsx)
├── content/commands.json     # Generated, see below
└── lib/                      # Site addresses and the list of docs
scripts/sync-commands.mjs     # Writes src/content/commands.json
scripts/sync-videos.mjs       # Writes src/content/videos.json from the channel's feed
scripts/share-image.html      # The page the share picture is a screenshot of
scripts/world-pictures/       # Makes the pictures of what the bot built (public/images/world/)
public/images/                # Backgrounds, avatars, the share picture
```

## Docs

- The list of docs pages, written and planned, is in `src/lib/docs.ts`. A page marked `ready: true` lives in `src/app/docs/<slug>/`.
- A written page is a `page.mdx` file: Markdown, with `export const metadata` at the top for its title.
- Running text is styled by the `.doc` rules in `globals.css`. Headings use the pixel font (VT323); body text uses IBM Plex Sans.

### The command reference

`src/content/commands.json` is made from the bot's own command definitions. After the bot's commands change, run:

```bash
npm run docs:commands -- ../minecraft-gpt
```

The argument is a checkout of the bot's repository. Commit the changed JSON file.

### The mine explorer

The step-by-step block map on the mining page is plain canvas code:

- `src/components/mine/steps.ts`: the steps, their texts and their block maps. The numbers are the ones in the bot's `src/skills/mine.ts`; update both together.
- `src/components/mine/explorer.ts`: drawing and controls, mounted into an element.
- Its colours are the `--m-*` variables of the `.mine` rule in `globals.css`.

## The share picture and the icon

`public/images/share.png` (1200 x 630) is what a shared link shows. It is a screenshot of `scripts/share-image.html`; the scene on its right is drawn from a small block map in that file. After changing the page, take the screenshot again with Chrome or Chromium:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=6000 --screenshot=public/images/share.png "file://$PWD/scripts/share-image.html"
```

Every page uses the same picture with its own title and description (`src/app/layout.tsx`).

The icon is `src/app/icon.svg`, an 8 x 8 drawing. `apple-icon.png` (180 x 180) and `favicon.ico` (48 x 48) are the same drawing; remake them when it changes.

## The pictures of what the bot built

The pictures in `public/images/world/` show a world the bot really played in. They are drawn block for block from the saved game, in plain colours, with no game textures:

1. `scripts/world-pictures/dump.ts` reads a box of blocks out of a copy of one of the save's region files. Run it from a checkout of the bot (it uses its `prismarine-nbt`).
2. `scripts/world-pictures/render.py` builds a small 3D model from that and renders it with Blender, with a see-through background. It can cut blocks away to look inside (the mine), and render by night with the torches lit.

Both files say at the top how to run them. The pictures are saved as WebP, at most 1800 pixels wide.

## Styling

- The Minecraft look comes from a few classes in `globals.css`: `.minecraft-button` (beveled button), `.pixel-border` (hard black outline), `.pixelated` (blocky images), `.hide-scrollbar` (the card rows).
- The palette is in `:root` as `--minecraft-*` variables; section markup uses the hex values in Tailwind classes (for example `bg-[#232B2B]`).
- The site is dark only.

## Deployment

Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`). The custom domain is set in the repository's Pages settings. A deploy can also be started by hand from the **Actions** tab.

## Who the landing page is for

Kids who play Minecraft and their parents. It shows what the bot does with real pictures and a line or two each, and has a section for parents (who it listens to, what it costs, how it's set up). The details and the numbers belong in the docs, not here.

## The videos

The landing shows the channel's newest Shorts ([youtube.com/@minecraft-gpt](https://www.youtube.com/@minecraft-gpt)). The list is `src/content/videos.json`, written from the channel's public feed; the pictures come straight from YouTube. After new videos are out, run:

```bash
npm run videos
```

and commit the changed JSON file. This also happens by itself every 6 hours (`.github/workflows/refresh.yml`), together with the command reference: when either changed, the workflow commits it and deploys the site.

A title with a slip in it on YouTube (a file's name stuck on its end) is shown as it should read: see `TITLE_FIXES` in `scripts/sync-videos.mjs`.

## Placeholders still on the landing page

- The TikTok and Instagram tiles are greyed out until those channels exist.

## Disclaimer

This project is not affiliated with Mojang or Microsoft. Minecraft is a trademark of Mojang Synergies AB.
