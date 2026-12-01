import Link from "next/link";
import { FaBars } from "react-icons/fa";
import { REPO_URL } from "@/lib/site";

const NAV_LINKS = [
  { href: "/#look", label: "What it does" },
  { href: "/#videos", label: "Videos" },
  { href: "/docs/", label: "Docs" },
  { href: "/#about", label: "For parents" },
  { href: REPO_URL, label: "GitHub" },
];

// The bar at the top of every page. The phone menu is a <details> element,
// so it opens without any script.
const SiteHeader = (): React.JSX.Element => (
  <nav className="site-nav bg-[#232B2B] px-6 py-4 border-b-2 border-[#5D7C15] font-minecraft" aria-label="Site">
    <details className="site-menu">
      <summary className="flex justify-between items-center list-none">
        <Link href="/" className="text-2xl font-bold text-[#7DAF2B]">
          Minecraft<span className="text-[#E7A83B]">-GPT</span>
        </Link>
        <span className="hidden md:flex space-x-7 text-xl">
          {NAV_LINKS.map((link) => (
            <a key={link.label} href={link.href} className="hover:text-[#7DAF2B] transition">
              {link.label}
            </a>
          ))}
        </span>
        <span className="site-menu-button md:hidden p-2 text-[#E7A83B]" role="button" aria-label="Menu">
          <FaBars size={24} />
        </span>
      </summary>
      <div className="md:hidden mt-4 pb-2 flex flex-col space-y-3 border-t-2 border-[#2F2F2F] pt-4">
        {NAV_LINKS.map((link) => (
          <a key={link.label} href={link.href} className="hover:text-[#7DAF2B] transition text-lg">
            {link.label}
          </a>
        ))}
      </div>
    </details>
  </nav>
);

export default SiteHeader;
