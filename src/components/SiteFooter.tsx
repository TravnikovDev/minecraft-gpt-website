import { REPO_URL } from "@/lib/site";

const SiteFooter = (): React.JSX.Element => (
  <footer className="bg-[#1D1F21] py-8 px-6 border-t-2 border-[#5D7C15] font-minecraft">
    <div className="max-w-5xl mx-auto text-center">
      <p className="text-gray-400 mb-4">
        This project is not affiliated with Mojang or Microsoft. Minecraft is a trademark of Mojang Synergies AB.
      </p>
      <p className="text-gray-400">
        &copy; {new Date().getFullYear()} Roman Travnikov. The bot is open source under the{" "}
        <a href={`${REPO_URL}/blob/master/LICENSE`} className="underline hover:text-[#7DAF2B]">
          GPL-3.0 license
        </a>
        .
      </p>
    </div>
  </footer>
);

export default SiteFooter;
