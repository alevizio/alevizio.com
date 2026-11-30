import { motion, useReducedMotion } from "motion/react";
import { SocialLinks } from "./SocialLinks";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The page's last screen, after the timeline (the page used to end on 1985
 * and blank paper): the hero's invitation again, at the headline's size, then
 * the seven profiles and the way to the About page. The line copies the email
 * like the hero's button and shares its "copied" state. It rises out of a
 * blur as it scrolls into view, the way the hero's text does.
 */
export const ClosingBlock = ({
  copied,
  onCopyEmail,
  className,
}: {
  copied: boolean;
  onCopyEmail: () => void;
  className?: string;
}) => {
  const reduce = useReducedMotion();
  return (
    <motion.footer
      className={`relative z-10 flex flex-col items-start gap-10 px-[28px] pb-[96px] pt-[36px] font-['Instrument_Sans',sans-serif] text-[#1E1E1E] [font-variation-settings:'wdth'_100] md:px-[140px] md:pb-[140px] md:pt-0 ${className ?? ""}`}
      initial={{ opacity: 0, y: 24, ...(reduce ? {} : { filter: "blur(8px)" }) }}
      whileInView={{ opacity: 1, y: 0, ...(reduce ? {} : { filter: "blur(0px)" }) }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <button
        onClick={onCopyEmail}
        // Below md the size follows the column, so "something meaningful →"
        // (kept together with no-break spaces, 11.6em wide) always fits on
        // the second line: 22px on a 320px phone, the headline's 28px from 390.
        className="relative cursor-pointer border-none bg-transparent p-0 text-left text-[clamp(22px,calc(8.4vw-4.8px),28px)] font-normal leading-[1.05] md:text-[clamp(28px,4vw,52px)] after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:w-0 after:bg-[#1E1E1E] after:transition-all after:duration-300 after:content-[''] hover:after:w-full"
      >
        {copied ? "email copied ✓" : "let's make something\u00a0meaningful\u00a0→"}
      </button>
      <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
        <SocialLinks />
        <a
          href="/about"
          className="py-1 text-[16px] underline decoration-zinc-400 underline-offset-2 transition-colors duration-300 hover:decoration-[#1E1E1E] md:text-[clamp(14px,1.25vw,18px)]"
        >
          about &amp; faq
        </a>
      </div>
    </motion.footer>
  );
};
