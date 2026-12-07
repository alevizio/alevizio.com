import { motion } from "motion/react";
import { useState } from "react";
import { HoverVideoPreview, type HoverPreviewPoint } from "./HoverVideoPreview";

// Meanwhere — a world clock and time zone planner for iPhone (meanwhere.com,
// on the App Store since December 2026). Same chrome as the Globestudio, curb
// and saboteurs cards (pixel-corners, cream-tint, ink monochrome, status pill,
// foreground mark + wordmark + tagline). The mark is the app icon's dial, its
// ticks and its pointer, drawn in ink (public/meanwhere-mark.svg; the pointer
// is orange in the app). The ambient background is a wall of the app's LCD
// clocks at one instant, 9:41 in San Francisco, so the half and quarter hour
// zones stand out (public/meanwhere-clocks.svg, from the app's own segment
// geometry): the analog to globestudio's globe / curb's street map.
export default function MeanwhereCard() {
  const [previewEntry, setPreviewEntry] = useState<HoverPreviewPoint | null>(null);

  return (
    <motion.a
      href="https://meanwhere.com/"
      target="_blank"
      rel="noopener noreferrer"
      className="pixel-corners relative flex w-[77vw] max-w-[320px] shrink-0 snap-start flex-col items-start gap-8 overflow-hidden lg:w-full bg-[#1E1E1E]/[0.06] px-5 py-4 backdrop-blur-sm font-['Instrument_Sans',sans-serif] text-[#1E1E1E] transition-colors hover:bg-[#1E1E1E]/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E1E1E]"
      style={{ fontVariationSettings: "'wdth' 100" }}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 2.0, ease: [0.22, 1, 0.36, 1] }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse")
          setPreviewEntry({ x: e.clientX, y: e.clientY });
      }}
      onPointerLeave={() => setPreviewEntry(null)}
    >
      {/* The clocks (ink on cream), fading in from the left so the wordmark +
          tagline stay legible. Ambient weight to match the globe / maps on
          the sibling cards. */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-[0.22] [mask-image:linear-gradient(to_right,transparent,#000_45%)] [-webkit-mask-image:linear-gradient(to_right,transparent,#000_45%)]">
        <img
          src="/meanwhere-clocks.svg"
          alt=""
          aria-hidden="true"
          // object-right keeps the three columns of clocks on the card's
          // right at every width; the left-fade mask hides that side anyway.
          className="h-full w-full object-cover object-right"
        />
      </div>

      {/* "NEW" pill — top-right corner */}
      <span className="pixel-corners-sm absolute right-4 top-4 z-20 bg-[#1E1E1E] px-[5px] py-[3px] text-[8px] font-bold uppercase leading-none tracking-[0.14em] text-[#dedbd1]">
        new
      </span>

      {/* Foreground content */}
      <img
        src="/meanwhere-mark.svg"
        alt=""
        aria-hidden="true"
        // Same 34px-tall slot as the sibling marks, so the titles line up and
        // the cards come out the same height.
        className="relative z-10 shrink-0 h-[34px] w-auto"
      />
      <div className="relative z-10 flex flex-col gap-0.5">
        <div className="text-[14px] font-semibold leading-tight">meanwhere</div>
        <p className="max-w-[185px] text-balance text-[12px] leading-snug text-[#1E1E1E]/75">
          a calm world clock for the people who matter.
        </p>
      </div>

      {/* Cursor-following preview (desktop mouse only) — meanwhere.com's link
          card, four of its clocks. Portals to <body>, so it floats above the
          card; flips to the left of the cursor near the right edge. */}
      <HoverVideoPreview
        entry={previewEntry}
        image="/work/meanwhere-og.jpg"
        label="meanwhere.com"
      />
    </motion.a>
  );
}
