"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOCS } from "@/lib/docs";

// The list of docs pages, with the open one marked. Pages still to be
// written are listed greyed out.
const DocsNav = (): React.JSX.Element => {
  const path = usePathname().replace(/\/+$/, "");
  return (
    <ul className="doc-nav">
      <li>
        <Link href="/docs/" aria-current={path === "/docs" ? "page" : undefined}>
          All docs
        </Link>
      </li>
      {DOCS.map((doc) => (
        <li key={doc.slug}>
          {doc.ready ? (
            <Link href={`/docs/${doc.slug}/`} aria-current={path === `/docs/${doc.slug}` ? "page" : undefined}>
              {doc.title}
            </Link>
          ) : (
            <span className="soon">
              {doc.title}
              <small>soon</small>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
};

export default DocsNav;
