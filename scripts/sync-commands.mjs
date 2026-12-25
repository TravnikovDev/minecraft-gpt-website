// Rebuilds src/content/commands.json from the bot's source, for the command
// reference page. Run it after the bot's commands change:
//
//   npm run docs:commands -- ../minecraft-gpt
//
// The argument is the path to a checkout of the bot (default: ../minecraft-gpt).
// Each command module there exports `description` (a template string) and
// `parameters` (a Zod object whose fields carry `.describe("...")`).

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = resolve(process.argv[2] ?? join(here, "..", "..", "minecraft-gpt"));
const commandsDir = join(botDir, "src", "commands");
const outFile = join(here, "..", "src", "content", "commands.json");

/** "GoToPlayer" -> "Go to player" */
const title = (name) => {
  const words = name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return words[0].toUpperCase() + words.slice(1);
};

/** Keep chat phrases and single-word commands such as "Stop". */
function examplesOf(name, description) {
  const examples = new Map();
  // Match every pair before filtering. Even "4" in a floor argument has two quotes.
  for (const [, text] of description.matchAll(/"([^"\n]*)"/g)) {
    const phrase = text.trim();
    if (phrase.length > 90 || !/^[A-Za-z]/.test(phrase)) continue;
    if (!phrase.includes(" ") && !/^[A-Z][a-z]+$/.test(phrase)) continue;
    const key = phrase.toLowerCase();
    // The chat gateway always routes this question to TellLocation.
    if (name === "Progress" && key === "how far are you?") continue;
    if (!examples.has(key)) examples.set(key, phrase);
    if (examples.size === 6) break;
  }
  return [...examples.values()];
}

/** What the command does: the description up to its examples, cut at a sentence end when long. */
function summaryOf(description) {
  const flat = description.replace(/\s+/g, " ").trim();
  let head = flat.split(/\s*\(?\b(?:Examples?(?: usage)?(?: \([a-z ]+\))?|Expected usage|For example)\s*:|\s\bwhat: "/)[0].trim();
  if (head.length > 340) {
    // The last sentence end (a full stop before a capital letter) inside the limit
    const ends = [...head.slice(0, 340).matchAll(/\. (?=[A-Z])/g)];
    if (ends.length > 0) head = head.slice(0, ends[ends.length - 1].index + 1);
  }
  return head.replace(/[\s(:,;]+$/, "");
}

/** The text of a string or template literal starting at `from` (after its opening quote). */
function literal(source, from, quote) {
  let out = "";
  for (let i = from; i < source.length; i++) {
    const ch = source[i];
    if (ch === "\\") {
      out += source[i + 1];
      i++;
    } else if (ch === quote) return out;
    else out += ch;
  }
  return out;
}

/** The fields of `export const parameters = z.object({ ... })` with their descriptions. */
function parameters(source) {
  const start = source.indexOf("export const parameters = z.object({");
  if (start < 0) return [];
  // The object's body: up to the matching closing brace
  let depth = 0;
  let end = start;
  for (let i = source.indexOf("{", start); i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}") depth--;
    if (depth === 0) {
      end = i;
      break;
    }
  }
  const body = source.slice(source.indexOf("{", start) + 1, end);
  const out = [];
  const field = /^ {2}([A-Za-z_][A-Za-z0-9_]*):\s*z\b/gm;
  const starts = [...body.matchAll(field)];
  starts.forEach((m, n) => {
    const chunk = body.slice(m.index, n + 1 < starts.length ? starts[n + 1].index : body.length);
    const describe = chunk.match(/\.describe\(\s*(["'`])/);
    const text = describe ? literal(chunk, describe.index + describe[0].length, describe[1]) : "";
    out.push({ name: m[1], optional: /\.nullable\(\)|\.optional\(\)/.test(chunk), text: text.replace(/\s+/g, " ").trim() });
  });
  return out;
}

const all = readFileSync(join(commandsDir, "all.ts"), "utf8");
const names = [...all.matchAll(/^export \* as (\w+) from/gm)].map((m) => m[1]);
const commands = [];
for (const name of names) {
  const source = readFileSync(join(commandsDir, `${name}.ts`), "utf8");
  const at = source.match(/export const description\s*=\s*(["'`])/);
  if (!at) {
    console.warn(`${name}: no description, skipped`);
    continue;
  }
  const description = literal(source, at.index + at[0].length, at[1]).trim();
  commands.push({ name, title: title(name), summary: summaryOf(description), examples: examplesOf(name, description), parameters: parameters(source) });
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(commands, null, 2) + "\n");
console.log(`${commands.length} commands written to ${outFile}`);
