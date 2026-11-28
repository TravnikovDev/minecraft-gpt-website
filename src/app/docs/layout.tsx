import DocsNav from "@/components/DocsNav";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

// Every docs page: the site's top bar, the list of docs (a column on wide
// screens, a fold-out on phones) and the page itself.
export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>): React.JSX.Element {
  return (
    <div className="min-h-screen bg-[#1D1F21] text-white flex flex-col">
      <SiteHeader />
      <div className="doc-shell flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-6 py-6 md:py-10 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-6">
            <DocsNav />
          </div>
        </aside>
        <details className="lg:hidden mb-6 bg-[#232B2B] pixel-border">
          <summary className="font-minecraft text-xl px-4 py-2 text-[#E7A83B] cursor-pointer">Docs menu</summary>
          <div className="pb-3">
            <DocsNav />
          </div>
        </details>
        <main className="doc min-w-0">{children}</main>
      </div>
      <SiteFooter />
    </div>
  );
}
