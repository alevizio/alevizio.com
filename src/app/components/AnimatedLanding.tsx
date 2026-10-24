import { motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import SlidingBlocks from "./SlidingBlocks";
import CompanyLogos from "./CompanyLogos";
import GlobestudioCard from "./GlobestudioCard";
import SaboteursCard from "./SaboteursCard";
import CurbCard from "./CurbCard";
import HoraCeroCard from "./HoraCeroCard";
import { LogoMark } from "./LogoMark";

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

// The intro, in order: the mark turns in (0 to 1.8 s), the background
// develops across the hero (0.6 to 2.2 s), the headline comes up word by
// word as the front passes it (from 1.1 s), then the copy, the cards and
// the logos. Everything but the mark rises out of a blur.
const HEADLINE = "a relentless mind shaping product, brand & interaction".split(" ");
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
      {/* The hero: the box the background covers. The dithered field (drawn
          on the GPU, rippling under the mouse) fades out at its foot and
          scrolls away with it, so the timeline sits on plain colour. */}
      <div className="relative flex flex-col">
      <SlidingBlocks />
      {/* Project cards, ≥lg (1024px): a vertical stack, top-right, 300px
          wide, absolute so it scrolls away with the hero instead of covering
          the timeline's right end (the present) below it. The stack waits
          until lg so the column never collides with the headline on narrow
          desktops (the overlap clears around 1146px). Below lg the cards are
          in the content, between the copy and the logos. */}
      {large && <div className="absolute right-8 top-8 z-20 flex w-[300px] flex-col gap-3">{cards}</div>}

      {/* Foreground Content */}
      {/* ≥lg: 140px all round (the cards sit top-right there). Below md the
          bottom padding also holds the 96px fade the timeline paints above
          itself, so the fade lands on padding and not on the last logo. */}
      <div className="relative z-10 flex flex-col justify-between items-start p-[60px] pb-[156px] md:p-[140px] md:pb-[80px] lg:pb-[140px] max-w-[1440px] min-h-screen">
        <div className="flex flex-col gap-[96px] items-start">
        {/* The AV mark in 3D: it turns in on load, and once per hover or tap.
            64px tall on phones, 72px from md (the old flat mark was 53px). */}
        <LogoMark className="h-16 w-auto shrink-0 md:h-[72px]" />

        {/* Animated Text Content */}
        <div className="flex flex-col font-['Instrument_Sans',sans-serif] font-normal gap-4 items-start leading-[normal] text-[#1E1E1E] max-w-[674px] lg:max-w-[520px] xl:max-w-[674px]">
          <h1
            className="text-[clamp(28px,4vw,52px)] font-normal leading-[1.05]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {HEADLINE.map((word, i) => (
              <motion.span
                key={word + i}
                className="inline-block"
                initial={{ opacity: 0, y: 24, ...blurred }}
                animate={{ opacity: 1, y: 0, ...sharp }}
                transition={{ duration: 0.8, delay: 1.1 + i * 0.07, ease: EASE }}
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
          <a className="sr-only" href="/about">
            About Alejandro Vizio and frequently asked questions
          </a>
          <motion.p
            className="text-[clamp(14px,1.25vw,18px)] leading-[1.5] max-w-[625px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
            initial={{ opacity: 0, y: 20, ...blurred }}
            animate={{ opacity: 1, y: 0, ...sharp }}
            transition={{ duration: 0.9, delay: 1.7, ease: EASE }}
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
            className="text-[clamp(14px,1.25vw,18px)] font-semibold text-[#1E1E1E] cursor-pointer bg-transparent border-none p-0 text-left relative after:content-[''] after:absolute after:left-0 after:bottom-[-2px] after:h-[1px] after:bg-[#1E1E1E] after:w-0 hover:after:w-full after:transition-all after:duration-300 hover:opacity-80 transition-opacity"
            style={{ fontVariationSettings: "'wdth' 100" }}
            initial={{ opacity: 0, y: 15, ...blurred }}
            animate={{ opacity: 1, y: 0, ...sharp }}
            transition={{ duration: 0.8, delay: 1.95, ease: EASE }}
          >
            {copied ? "email copied ✓" : "let's make something meaningful →"}
          </motion.button>
          <div className="flex items-center gap-7 mt-4">
            {/* LinkedIn - Pixelarticons Pro */}
            <motion.a href="https://www.linkedin.com/in/alevizio/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer" className="text-[#1E1E1E] hover:opacity-60 transition-opacity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.1 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="1" y="8" width="6" height="2"/><rect x="1" y="20" width="6" height="2"/><rect x="1" y="10" width="2" height="10"/><rect x="5" y="10" width="2" height="10"/><rect x="9" y="20" width="6" height="2"/><rect x="9" y="10" width="2" height="10"/><rect x="13" y="8" width="6" height="2"/><rect x="17" y="20" width="6" height="2"/><rect x="21" y="12" width="2" height="8"/><rect x="17" y="14" width="2" height="6"/><rect x="13" y="12" width="4" height="2"/><rect x="9" y="8" width="4" height="2"/><rect x="19" y="10" width="2" height="2"/><rect x="13" y="14" width="2" height="6"/><rect x="3" y="1" width="2" height="2"/><rect x="1" y="3" width="2" height="2"/><rect x="3" y="5" width="2" height="2"/><rect x="5" y="3" width="2" height="2"/>
              </svg>
            </motion.a>
            {/* Dribbble - Custom Pixel Art */}
            <motion.a href="https://dribbble.com/alevizio" aria-label="Dribbble" target="_blank" rel="noopener noreferrer" className="text-[#1E1E1E] hover:opacity-60 transition-opacity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.2 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="8" y="0" width="8" height="2"/><rect x="4" y="2" width="4" height="2"/><rect x="16" y="2" width="4" height="2"/><rect x="2" y="4" width="2" height="4"/><rect x="20" y="4" width="2" height="4"/><rect x="0" y="8" width="2" height="8"/><rect x="22" y="8" width="2" height="8"/><rect x="2" y="16" width="2" height="4"/><rect x="20" y="16" width="2" height="4"/><rect x="4" y="20" width="4" height="2"/><rect x="16" y="20" width="4" height="2"/><rect x="8" y="22" width="8" height="2"/><rect x="0" y="10" width="24" height="2"/><rect x="6" y="2" width="2" height="2"/><rect x="8" y="4" width="2" height="2"/><rect x="10" y="6" width="2" height="2"/><rect x="12" y="8" width="2" height="2"/><rect x="12" y="12" width="2" height="2"/><rect x="14" y="14" width="2" height="2"/><rect x="16" y="16" width="2" height="2"/><rect x="18" y="18" width="2" height="2"/>
              </svg>
            </motion.a>
            {/* GitHub - Pixelarticons Pro */}
            <motion.a href="https://github.com/alevizio" aria-label="GitHub" target="_blank" rel="noopener noreferrer" className="text-[#1E1E1E] hover:opacity-60 transition-opacity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.3 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M5 2H9V4H7V6H5V2Z"/><path d="M5 12H3V6H5V12Z"/><path d="M7 14H5V12H7V14Z"/><path fillRule="evenodd" clipRule="evenodd" d="M9 16V14H7V16H3V14H1V16H3V18H7V22H9V18H11V16H9ZM9 16V18H7V16H9Z"/><path d="M15 4V6H9V4H15Z"/><path d="M19 6H17V4H15V2H19V6Z"/><path d="M19 12V6H21V12H19Z"/><path d="M17 14V12H19V14H17Z"/><path d="M15 16V14H17V16H15Z"/><path d="M15 18H13V16H15V18Z"/><path d="M15 18H17V22H15V18Z"/>
              </svg>
            </motion.a>
            {/* Instagram - Pixelarticons Pro */}
            <motion.a href="https://www.instagram.com/alevizio" aria-label="Instagram" target="_blank" rel="noopener noreferrer" className="text-[#1E1E1E] hover:opacity-60 transition-opacity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.4 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="2" width="12" height="2"/><rect x="6" y="20" width="12" height="2"/><rect x="2" y="6" width="2" height="12"/><rect x="20" y="6" width="2" height="12"/><rect x="16" y="6" width="2" height="2"/><rect x="18" y="4" width="2" height="2"/><rect x="18" y="18" width="2" height="2"/><rect x="4" y="4" width="2" height="2"/><rect x="4" y="18" width="2" height="2"/><rect x="10" y="8" width="4" height="2"/><rect x="8" y="10" width="2" height="4"/><rect x="10" y="14" width="4" height="2"/><rect x="14" y="10" width="2" height="4"/>
              </svg>
            </motion.a>
            {/* X / Twitter - Pixelarticons Pro */}
            <motion.a href="https://x.com/alevizio" aria-label="X (Twitter)" target="_blank" rel="noopener noreferrer" className="text-[#1E1E1E] hover:opacity-60 transition-opacity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.5 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="2" y="4" width="6" height="2"/><rect x="4" y="6" width="2" height="2"/><rect x="6" y="8" width="2" height="2"/><rect x="8" y="10" width="2" height="2"/><rect x="10" y="12" width="2" height="2"/><rect x="12" y="14" width="2" height="2"/><rect x="14" y="16" width="2" height="2"/><rect x="16" y="18" width="5" height="2"/><rect x="8" y="6" width="2" height="2"/><rect x="10" y="8" width="2" height="2"/><rect x="12" y="10" width="2" height="2"/><rect x="14" y="8" width="2" height="2"/><rect x="4" y="18" width="2" height="2"/><rect x="16" y="6" width="2" height="2"/><rect x="6" y="16" width="2" height="2"/><rect x="18" y="4" width="2" height="2"/><rect x="8" y="14" width="2" height="2"/><rect x="14" y="12" width="2" height="2"/><rect x="16" y="14" width="2" height="2"/><rect x="18" y="16" width="2" height="2"/><rect x="20" y="18" width="2" height="2"/>
              </svg>
            </motion.a>
            {/* SoundCloud - Pixelarticons Pro (music) */}
            <motion.a href="https://soundcloud.com/alevizio" aria-label="SoundCloud" target="_blank" rel="noopener noreferrer" className="text-[#1E1E1E] hover:opacity-60 transition-opacity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.6 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="4" y="12" width="4" height="2"/><rect x="2" y="14" width="2" height="4"/><rect x="4" y="18" width="4" height="2"/><rect x="8" y="6" width="2" height="12"/><rect x="18" y="6" width="2" height="12"/><rect x="12" y="14" width="2" height="4"/><rect x="14" y="12" width="4" height="2"/><rect x="14" y="18" width="4" height="2"/><rect x="10" y="4" width="8" height="2"/>
              </svg>
            </motion.a>
          </div>
        </div>

        </div>

        {/* Project cards, <lg: a snap-scrolling row in the flow between the
            copy and the logos, swiped edge to edge, the first card on the
            copy's left edge. They used to pin to the bottom of the screen
            and covered whatever text scrolled under them. */}
        {!large && (
          <div className="mt-[96px] -mx-[60px] flex flex-row gap-3 self-stretch overflow-x-auto scroll-px-[60px] px-[60px] snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:-mx-[140px] md:scroll-px-[140px] md:px-[140px]">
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
    </main>
  );
}
