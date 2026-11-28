"use client";

interface RailButtonsProps {
  /** The id of the scrolling row these buttons move. */
  railId: string;
  /** What the row holds, for the buttons' labels ("capabilities", "videos"). */
  what: string;
}

const BUTTON =
  "hidden md:flex lg:hidden absolute top-1/2 -translate-y-1/2 z-20 w-10 h-10 items-center justify-center bg-[#4C4C4C] hover:bg-[#5D7C15] text-white text-2xl pixel-border transition";

// The two arrows beside a horizontal row of cards, on middle-sized screens:
// a phone swipes the row, and a wide screen shows every card at once.
const RailButtons = ({ railId, what }: RailButtonsProps): React.JSX.Element => {
  const scroll = (left: number): void => {
    document.getElementById(railId)?.scrollBy({ left });
  };
  return (
    <>
      <button type="button" aria-label={`Scroll ${what} left`} onClick={() => scroll(-320)} className={`${BUTTON} left-2`}>
        &lsaquo;
      </button>
      <button type="button" aria-label={`Scroll ${what} right`} onClick={() => scroll(320)} className={`${BUTTON} right-2`}>
        &rsaquo;
      </button>
    </>
  );
};

export default RailButtons;
