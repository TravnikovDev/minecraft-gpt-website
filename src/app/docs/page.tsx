import type { Metadata } from "next";
import Link from "next/link";
import { DOCS } from "@/lib/docs";

export const metadata: Metadata = {
  title: "Docs",
  description: "How to run Minecraft-GPT, how to talk to it, and how it mines, builds and survives.",
};

// The docs' front page: every page that's written, and the ones planned
export default function DocsIndex(): React.JSX.Element {
  const planned = DOCS.filter((doc) => !doc.ready);
  return (
    <article className="doc">
      <h1>Docs</h1>
      <p className="lede">How to run the bot, how to talk to it, and how it does what it does.</p>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5" style={{ marginTop: "1.8em" }}>
        {DOCS.filter((doc) => doc.ready).map((doc) => (
          <Link
            key={doc.slug}
            href={`/docs/${doc.slug}/`}
            className="block bg-[#232B2B] pixel-border p-5 hover:bg-[#2F2F2F] transition"
            style={{ textDecoration: "none" }}
          >
            <span className="block font-minecraft text-2xl text-[#7DAF2B] mb-1">{doc.title}</span>
            <span className="block text-[#C9CDC6]">{doc.blurb}</span>
          </Link>
        ))}
      </div>

      {planned.length > 0 && (
        <>
          <h2>Still to be written</h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {planned.map((doc) => (
              <div key={doc.slug} className="bg-[#232B2B] pixel-border p-5 opacity-60">
                <span className="block font-minecraft text-2xl text-gray-200 mb-1">
                  {doc.title} <small className="text-base px-1 text-[#1D1F21] bg-[#828282]">soon</small>
                </span>
                <span className="block text-[#C9CDC6]">{doc.blurb}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </article>
  );
}
