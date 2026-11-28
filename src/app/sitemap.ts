// sitemap.xml: the landing page, the docs front page and every written docs page.
import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/docs";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${SITE_URL}/`, priority: 1 },
  { url: `${SITE_URL}/docs/`, priority: 0.8 },
  ...DOCS.filter((doc) => doc.ready).map((doc) => ({ url: `${SITE_URL}/docs/${doc.slug}/`, priority: 0.6 })),
];

export default sitemap;
