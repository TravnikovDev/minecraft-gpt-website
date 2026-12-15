# Notes for AI models working on this site

This repository is the website of Minecraft-GPT: the landing page and the docs at https://minecraft-gpt.com. The bot itself is a separate repository, https://github.com/TravnikovDev/Minecraft-GPT.

## Read these first

1. `AGENTS.local.md`, if it exists in your checkout. It is not in git and holds the maintainer's private working rules.
2. [README.md](README.md). It explains the stack, where everything lives, the command reference, the mine explorer, the share picture and the pictures of the bot's world.
3. For any fact about the bot, the bot's own repository: its `CLAUDE.md` (the design reference, with the file behind each rule) and its `README.md`. A local checkout is usually next to this one, at `../minecraft-gpt`.

## Commands

```sh
npm install
npm run dev      # development server on port 3000
npm run build    # static export into out/
npm run lint
npm run docs:commands -- ../minecraft-gpt   # the command reference, from the bot's source
```

Node.js 20, like the deploy. Run `npm run build` before every push: it is what the deploy runs, and a page that fails to compile stops the whole deploy.

## Deploying

Every push to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`). A push is a release: the change is live a few minutes later. Check the run in the Actions tab, then the live page.

## What the site says

- Every claim about the bot is something it does today, checked against the bot's code. Numbers on a docs page come from the code the page links to. When the bot changes, the matching page changes with it.
- The landing page is for kids who play Minecraft and their parents: real pictures of what the bot built, a line or two each, no numbers. The details belong in the docs.
- New content goes into the layout the landing page already has: another row, another card. A change of layout is a separate proposal, never part of adding content.
- No invented reviews, download counts, quotes or social accounts. The "Coming soon" badge stays until the bot has an installer an ordinary player can run.
- Pictures of the bot's world are drawn from real saved games (`scripts/world-pictures/`). A world's own name never appears on the site.
- The site doesn't name a video channel's videos as published until they are.

## Writing

Docs pages are written in plain sentences: no bold labels, no em dashes, ordinary words, one point per sentence where that reads well. A page starts with what the bot does, not with how the code is arranged.

## Commits

This repository is public, and everything committed is published under the maintainer's name.

- A commit message says what changed on the site, in a line or a short list.
- Never commit personal details: names of players, dates of game sessions, spending, lines copied from the bot's log, local paths, email addresses.
- Stage files by path. Never `git add -A` or `git add .`.
- The default branch is `main`. There are no local hooks here, so check the added lines yourself before committing.
