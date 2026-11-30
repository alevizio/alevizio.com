import { motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import SlidingBlocks from "./SlidingBlocks";
import CompanyLogos from "./CompanyLogos";
import GlobestudioCard from "./GlobestudioCard";
import SaboteursCard from "./SaboteursCard";
import CurbCard from "./CurbCard";
import HoraCeroCard from "./HoraCeroCard";
import { LogoMark } from "./LogoMark";
import { SocialLinks } from "./SocialLinks";
import { ClosingBlock } from "./ClosingBlock";

// Below the fold, so it loads after the hero instead of with it (~25 KB
// gzipped: the timeline component plus tailwind-merge for its cn()).
const CareerTimeline = lazy(() => import("./CareerTimeline"));

// Tailwind's lg. Below it the project cards sit in the page's flow, between
// the hero copy and the logos; from it they stack top-right. One copy is in
// the DOM at a time: the Globestudio card carries a live globe, which must
// not load twice.
const LARGE = "(min-width: 64rem)";
const useLarge = () => {
  const [large, setLarge] = useState(() => window.matchMedia(LARGE).matches);
  useEffect(() => {
    const query = window.matchMedia(LARGE);
    const update = () => setLarge(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return large;
};

// A link inside the hero copy, underlined like the timeline's links.
const InlineLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="underline decoration-zinc-400 underline-offset-2 transition-colors duration-300 hover:decoration-[#1E1E1E]"
  >
    {children}
  </a>
);

// The intro. The text comes first: the headline word by word from 0.1 s,
// the copy at 0.25 s, the button at 0.4 s, all there within a second (the
// headline used to wait 1.1 s and the copy 1.7 s; on a slow phone the copy
// counted as loaded at 4 s). Behind it the mark turns in (0 to 1.8 s) and
// the background develops across the hero (0.6 to 2.2 s); then the icons,
// the cards and the logos, from 2 s as before. Everything but the mark
// rises out of a blur.
// "& interaction" is one unit (a no-break space), so the last line never is
// one word; the h1 also balances its lines where the browser can.
const HEADLINE = "a relentless mind shaping product, brand &\u00a0interaction".split(" ");
// A link for the keyboard only (the skip link, the About page): unseen until
// Tab reaches it, then an ink tab in the top-left corner of the window.
const KEYBOARD_LINK =
  "sr-only font-['Instrument_Sans',sans-serif] focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:m-0 focus-visible:size-auto focus-visible:overflow-visible focus-visible:bg-[#1E1E1E] focus-visible:px-3 focus-visible:py-2 focus-visible:text-[13px] focus-visible:leading-none focus-visible:text-[#dedbd1] focus-visible:[clip-path:none] focus-visible:[clip:auto]";
const EASE = [0.22, 1, 0.36, 1] as const;

export default function AnimatedLanding() {
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const blurred = reduce ? {} : { filter: "blur(8px)" };
  const sharp = reduce ? {} : { filter: "blur(0px)" };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("viziomas@gmail.com").then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const large = useLarge();
  // Globestudio → curb → saboteurs → hora cero (a slim line under saboteurs).
  const cards = (
    <>
      <GlobestudioCard />
      <CurbCard />
      <SaboteursCard />
      <HoraCeroCard />
    </>
  );

  return (
    // overflow-clip: nothing in the hero widens the page.
    <main className="bg-[#dedbd1] relative w-full h-full min-h-screen overflow-clip" data-name="alevizio.com">
      {/* First stop for the keyboard: past the hero's links, to the
          timeline. */}
      <a className={KEYBOARD_LINK} href="#career-timeline">
        skip to the timeline
      </a>
      {/* The hero: the box the background covers. The dithered field (drawn
          on the GPU, rippling under the mouse) fades out at its foot and
          scrolls away with it, so the timeline sits on plain colour. */}
      <div className="relative flex flex-col">
      <SlidingBlocks />
      {/* Foreground Content */}
      {/* ≥lg: 140px all round (the cards sit top-right there). Below md:
          28px at the sides (it was 60px, a 270px column on a phone), and
          the bottom padding also holds the 96px fade the timeline paints
          above itself, so the fade lands on padding and not on the last logo.
          Not `relative` on purpose (z-10 still applies, it is a flex item):
          the ≥lg card stack inside it is placed against the hero wrapper. */}
      <div className="z-10 flex flex-col justify-between items-start px-[28px] pt-[60px] pb-[156px] md:p-[140px] md:pb-[80px] lg:pb-[140px] max-w-[1440px] min-h-screen">
        <div className="flex flex-col gap-[96px] items-start">
        {/* The AV mark in 3D: it turns in on load, and once per hover or tap.
            64px tall on phones, 72px from md (the old flat mark was 53px). */}
        <LogoMark className="h-16 w-auto shrink-0 md:h-[72px]" />

        {/* Animated Text Content */}
        <div className="flex flex-col font-['Instrument_Sans',sans-serif] font-normal gap-4 items-start leading-[normal] text-[#1E1E1E] max-w-[674px] lg:max-w-[520px] xl:max-w-[674px]">
          <h1
            className="text-[clamp(28px,4vw,52px)] font-normal leading-[1.05] text-balance"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {HEADLINE.map((word, i) => (
              <motion.span
                key={word + i}
                className="inline-block"
                initial={{ opacity: 0, y: 24, ...blurred }}
                animate={{ opacity: 1, y: 0, ...sharp }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.05, ease: EASE }}
              >
                {word}
                {i < HEADLINE.length - 1 ? "\u00a0" : ""}
              </motion.span>
            ))}
          </h1>
          {/* Canonical positioning + named clients as real text for JS-rendering
              crawlers (the logos are SVGs); visually hidden, read by Google + a11y. */}
          <p className="sr-only">
            Alejandro Vizio is a product and brand designer in San Francisco who
            designs product and brand as one system. He was a partner and later
            CEO at Aerolab (8+ years) and led design at Pachama (5+ years,
            acquired by Carbon Direct in 2025), and has worked on product and
            brand for Planta, Messa, Earthscale, Limai, Fudo, and Djooni.
          </p>
          {/* It used to be a focus stop nobody could see. */}
          <a className={KEYBOARD_LINK} href="/about">
            About Alejandro Vizio and frequently asked questions
          </a>
          <motion.p
            className="text-[16px] md:text-[clamp(14px,1.25vw,18px)] leading-[1.5] max-w-[625px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
            initial={{ opacity: 0, y: 20, ...blurred }}
            animate={{ opacity: 1, y: 0, ...sharp }}
            transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          >
            I bring clarity to complex ideas, from early concepts to polished systems used by real people. Previously at{" "}
            <InlineLink href="https://www.linkedin.com/company/pachama/">Pachama</InlineLink>, acquired by{" "}
            <InlineLink href="https://relae.co/">Relae</InlineLink>; now building{" "}
            <InlineLink href="https://djooni.com">Djooni</InlineLink> and building products at{" "}
            <InlineLink href="https://www.bocho.com/">Bocho</InlineLink>. I started and led{" "}
            <InlineLink href="https://aerolab.co/">Aerolab</InlineLink>, and on the side I build{" "}
            <InlineLink href="https://saboteurs.app/">videogames</InlineLink> and I’m a{" "}
            <InlineLink href="https://soundcloud.com/alevizio">vinyl{"\u00a0"}DJ</InlineLink>. Originally from Argentina but living in
            San{"\u00a0"}Francisco.
          </motion.p>
          <motion.button
            onClick={handleCopyEmail}
            className="text-[16px] md:text-[clamp(14px,1.25vw,18px)] font-semibold text-[#1E1E1E] cursor-pointer bg-transparent border-none p-0 text-left relative after:content-[''] after:absolute after:left-0 after:bottom-[-2px] after:h-[1px] after:bg-[#1E1E1E] after:w-0 hover:after:w-full after:transition-all after:duration-300 hover:opacity-80 transition-opacity"
            style={{ fontVariationSettings: "'wdth' 100" }}
            initial={{ opacity: 0, y: 15, ...blurred }}
            animate={{ opacity: 1, y: 0, ...sharp }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
          >
            {copied ? "email copied ✓" : "let's make something meaningful →"}
          </motion.button>
          <SocialLinks intro className="mt-4" />
        </div>

        </div>

        {/* Project cards, in one place in the document at every width, after
            the copy and before the logos, so the keyboard meets them there
            (the ≥lg stack used to come first in the document: Tab started
            on the cards, before the headline's links).
            ≥lg (1024px): a vertical stack, top-right of the hero, 300px
            wide, absolute so it scrolls away with the hero instead of
            covering the timeline's right end (the present) below it. The
            stack waits until lg so the column never collides with the
            headline on narrow desktops (the overlap clears around 1146px).
            <lg: a snap-scrolling row in the flow, swiped edge to edge, the
            first card on the copy's left edge. They used to pin to the
            bottom of the screen and covered whatever text scrolled under
            them. */}
        {large ? (
          <div className="absolute right-8 top-8 z-20 flex w-[300px] flex-col gap-3">{cards}</div>
        ) : (
          <div className="mt-[96px] -mx-[28px] flex flex-row gap-3 self-stretch overflow-x-auto scroll-px-[28px] px-[28px] snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:-mx-[140px] md:scroll-px-[140px] md:px-[140px]">
            {cards}
          </div>
        )}

        {/* Companies Section — appears last with gentle fade up */}
        <motion.div
          className="mt-auto pt-[120px] md:pt-[80px]"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 2.2, ease: EASE }}
        >
          <CompanyLogos />
        </motion.div>
      </div>
      </div>

      <Suspense fallback={null}>
        <CareerTimeline />
      </Suspense>
      <ClosingBlock copied={copied} onCopyEmail={handleCopyEmail} />
    </main>
  );
}
