import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // A fully static site for GitHub Pages
  output: "export",
  // Docs pages are written as .mdx files in src/app/docs
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  images: {
    unoptimized: true,
  },
  // Every route exports as directory/index.html
  trailingSlash: true,
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
