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
        Everything you can ask the bot to do: {list.length} commands. You don&apos;t type their names. You say what
        you want in chat, in your own words, and the AI model picks the command and fills in its details.
      </p>
      <p className="note">
        This page is made from the bot&apos;s own command definitions, so the descriptions are the ones the model
        reads. The phrases are examples; other wordings work too. See{" "}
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
