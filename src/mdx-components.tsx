import type { MDXComponents } from "mdx/types";

// Docs pages (.mdx) are styled by the `.doc` rules in globals.css, so the
// default elements are used as they are.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...components };
}
