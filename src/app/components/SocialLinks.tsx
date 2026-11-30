import { motion } from "motion/react";

// The pointer adds ink, on every page: an icon rests at 70% and goes to full
// under it. The opacity is on the svg, not on its motion.a: Motion writes
// the anchor's opacity inline, which beats any hover class there (the icons
// never answered the pointer).
const ICON = "opacity-70 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100";

/**
 * The seven profiles as pixel icons, in a row. In the hero (`intro`) they fade
 * in one by one at the end of the page's intro, from 2.1 s; anywhere else
 * they are simply there.
 */
export const SocialLinks = ({ intro = false, className }: { intro?: boolean; className?: string }) => (
  // gap-5 below 375px: seven icons at gap-7 are 322px, wider than a 320px
  // phone's column and margin.
  <div className={`flex items-center gap-5 min-[375px]:gap-7 ${className ?? ""}`}>
    {/* LinkedIn - Pixelarticons Pro */}
    <motion.a href="https://www.linkedin.com/in/alevizio/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer" className="group text-[#1E1E1E]" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.1 }}>
      <svg className={ICON} width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="1" y="8" width="6" height="2"/><rect x="1" y="20" width="6" height="2"/><rect x="1" y="10" width="2" height="10"/><rect x="5" y="10" width="2" height="10"/><rect x="9" y="20" width="6" height="2"/><rect x="9" y="10" width="2" height="10"/><rect x="13" y="8" width="6" height="2"/><rect x="17" y="20" width="6" height="2"/><rect x="21" y="12" width="2" height="8"/><rect x="17" y="14" width="2" height="6"/><rect x="13" y="12" width="4" height="2"/><rect x="9" y="8" width="4" height="2"/><rect x="19" y="10" width="2" height="2"/><rect x="13" y="14" width="2" height="6"/><rect x="3" y="1" width="2" height="2"/><rect x="1" y="3" width="2" height="2"/><rect x="3" y="5" width="2" height="2"/><rect x="5" y="3" width="2" height="2"/>
      </svg>
    </motion.a>
    {/* Dribbble - Custom Pixel Art */}
    <motion.a href="https://dribbble.com/alevizio" aria-label="Dribbble" target="_blank" rel="noopener noreferrer" className="group text-[#1E1E1E]" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.2 }}>
      <svg className={ICON} width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="8" y="0" width="8" height="2"/><rect x="4" y="2" width="4" height="2"/><rect x="16" y="2" width="4" height="2"/><rect x="2" y="4" width="2" height="4"/><rect x="20" y="4" width="2" height="4"/><rect x="0" y="8" width="2" height="8"/><rect x="22" y="8" width="2" height="8"/><rect x="2" y="16" width="2" height="4"/><rect x="20" y="16" width="2" height="4"/><rect x="4" y="20" width="4" height="2"/><rect x="16" y="20" width="4" height="2"/><rect x="8" y="22" width="8" height="2"/><rect x="0" y="10" width="24" height="2"/><rect x="6" y="2" width="2" height="2"/><rect x="8" y="4" width="2" height="2"/><rect x="10" y="6" width="2" height="2"/><rect x="12" y="8" width="2" height="2"/><rect x="12" y="12" width="2" height="2"/><rect x="14" y="14" width="2" height="2"/><rect x="16" y="16" width="2" height="2"/><rect x="18" y="18" width="2" height="2"/>
      </svg>
    </motion.a>
    {/* GitHub - Pixelarticons Pro */}
    <motion.a href="https://github.com/alevizio" aria-label="GitHub" target="_blank" rel="noopener noreferrer" className="group text-[#1E1E1E]" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.3 }}>
      <svg className={ICON} width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5 2H9V4H7V6H5V2Z"/><path d="M5 12H3V6H5V12Z"/><path d="M7 14H5V12H7V14Z"/><path fillRule="evenodd" clipRule="evenodd" d="M9 16V14H7V16H3V14H1V16H3V18H7V22H9V18H11V16H9ZM9 16V18H7V16H9Z"/><path d="M15 4V6H9V4H15Z"/><path d="M19 6H17V4H15V2H19V6Z"/><path d="M19 12V6H21V12H19Z"/><path d="M17 14V12H19V14H17Z"/><path d="M15 16V14H17V16H15Z"/><path d="M15 18H13V16H15V18Z"/><path d="M15 18H17V22H15V18Z"/>
      </svg>
    </motion.a>
    {/* Instagram - Pixelarticons Pro */}
    <motion.a href="https://www.instagram.com/alevizio" aria-label="Instagram" target="_blank" rel="noopener noreferrer" className="group text-[#1E1E1E]" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.4 }}>
      <svg className={ICON} width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="6" y="2" width="12" height="2"/><rect x="6" y="20" width="12" height="2"/><rect x="2" y="6" width="2" height="12"/><rect x="20" y="6" width="2" height="12"/><rect x="16" y="6" width="2" height="2"/><rect x="18" y="4" width="2" height="2"/><rect x="18" y="18" width="2" height="2"/><rect x="4" y="4" width="2" height="2"/><rect x="4" y="18" width="2" height="2"/><rect x="10" y="8" width="4" height="2"/><rect x="8" y="10" width="2" height="4"/><rect x="10" y="14" width="4" height="2"/><rect x="14" y="10" width="2" height="4"/>
      </svg>
    </motion.a>
    {/* X / Twitter - Pixelarticons Pro */}
    <motion.a href="https://x.com/alevizio" aria-label="X (Twitter)" target="_blank" rel="noopener noreferrer" className="group text-[#1E1E1E]" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.5 }}>
      <svg className={ICON} width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="2" y="4" width="6" height="2"/><rect x="4" y="6" width="2" height="2"/><rect x="6" y="8" width="2" height="2"/><rect x="8" y="10" width="2" height="2"/><rect x="10" y="12" width="2" height="2"/><rect x="12" y="14" width="2" height="2"/><rect x="14" y="16" width="2" height="2"/><rect x="16" y="18" width="5" height="2"/><rect x="8" y="6" width="2" height="2"/><rect x="10" y="8" width="2" height="2"/><rect x="12" y="10" width="2" height="2"/><rect x="14" y="8" width="2" height="2"/><rect x="4" y="18" width="2" height="2"/><rect x="16" y="6" width="2" height="2"/><rect x="6" y="16" width="2" height="2"/><rect x="18" y="4" width="2" height="2"/><rect x="8" y="14" width="2" height="2"/><rect x="14" y="12" width="2" height="2"/><rect x="16" y="14" width="2" height="2"/><rect x="18" y="16" width="2" height="2"/><rect x="20" y="18" width="2" height="2"/>
      </svg>
    </motion.a>
    {/* SoundCloud - Pixelarticons Pro (music) */}
    <motion.a href="https://soundcloud.com/alevizio" aria-label="SoundCloud" target="_blank" rel="noopener noreferrer" className="group text-[#1E1E1E]" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.6 }}>
      <svg className={ICON} width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="4" y="12" width="4" height="2"/><rect x="2" y="14" width="2" height="4"/><rect x="4" y="18" width="4" height="2"/><rect x="8" y="6" width="2" height="12"/><rect x="18" y="6" width="2" height="12"/><rect x="12" y="14" width="2" height="4"/><rect x="14" y="12" width="4" height="2"/><rect x="14" y="18" width="4" height="2"/><rect x="10" y="4" width="8" height="2"/>
      </svg>
    </motion.a>
    {/* YouTube - drawn here in the other icons' pixels: a screen with a play mark */}
    <motion.a href="https://www.youtube.com/@AlejandroVizio" aria-label="YouTube" target="_blank" rel="noopener noreferrer" className="group text-[#1E1E1E]" initial={intro ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 2.7 }}>
      <svg className={ICON} width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="6" y="4" width="12" height="2"/><rect x="6" y="18" width="12" height="2"/><rect x="2" y="8" width="2" height="8"/><rect x="20" y="8" width="2" height="8"/><rect x="4" y="6" width="2" height="2"/><rect x="18" y="6" width="2" height="2"/><rect x="4" y="16" width="2" height="2"/><rect x="18" y="16" width="2" height="2"/><rect x="10" y="8" width="2" height="8"/><rect x="12" y="10" width="2" height="4"/>
      </svg>
    </motion.a>
  </div>
);
