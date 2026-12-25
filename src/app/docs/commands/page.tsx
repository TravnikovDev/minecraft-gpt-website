import type { Metadata } from "next";
import Link from "next/link";
import commands from "@/content/commands.json";

export const metadata: Metadata = {
  title: "Command reference",
  description: "Everything you can ask Minecraft-GPT to do, with example phrases.",
};

interface Command {
  name: string;
  title: string;
  summary: string;
  examples: string[];
  parameters: { name: string; optional: boolean; text: string }[];
}

// The list comes from the bot's own command definitions
// (scripts/sync-commands.mjs writes src/content/commands.json).
export default function CommandsPage(): React.JSX.Element {
  const list = commands as Command[];
  return (
    <article className="doc">
      <h1>Command reference</h1>
      <p className="lede">
        The bot knows {list.length} commands. Say what you want in chat, in your own words. The bot recognizes
        common phrases itself. For other messages, it asks the AI model to choose a command.
      </p>
      <p className="note">
        These descriptions and examples come from the bot&apos;s command definitions. Other wordings work too. See{" "}
        <Link href="/docs/talking/">Talking to the bot</Link> for who it listens to.
      </p>

      {list.map((command) => (
        <section key={command.name} className="command" id={command.name}>
          <h3>{command.title}</h3>
          <p>{command.summary}</p>
          {command.examples.length > 0 && (
            <div className="examples">
              {command.examples.map((example) => (
                <span key={example} className="chat-line">
                  {example}
                </span>
              ))}
            </div>
          )}
          {command.parameters.some((p) => p.text) && (
            <dl>
              {command.parameters
                .filter((p) => p.text)
                .map((p) => (
                  <div key={p.name} style={{ display: "contents" }}>
                    <dt>{p.name}</dt>
                    <dd>
                      {p.text}
                      {p.optional ? " (optional)" : ""}
                    </dd>
                  </div>
                ))}
            </dl>
          )}
        </section>
      ))}
    </article>
  );
}
