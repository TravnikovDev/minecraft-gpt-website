"use client";

import { useEffect, useRef } from "react";
import { sourceUrl } from "@/lib/site";
import { mountMineExplorer } from "./explorer";

// The step-by-step block map of the mine (see explorer.ts)
const MineExplorer = (): React.JSX.Element => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return mountMineExplorer(ref.current, sourceUrl("src/skills/mine.ts"));
  }, []);
  return (
    <>
      <div ref={ref} className="mine" data-mine-explorer />
      <noscript>The map needs JavaScript. The guide below says the same in words.</noscript>
    </>
  );
};

export default MineExplorer;
