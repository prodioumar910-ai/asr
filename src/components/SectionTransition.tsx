import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

interface SectionTransitionProps {
  fromLabel: string;
  toLabel: string;
}

export function SectionTransition({ fromLabel, toLabel }: SectionTransitionProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 92%', 'end 25%'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const lineScaleX = useTransform(smooth, [0, 1], [0.08, 1]);
  const glowX = useTransform(smooth, [0, 1], ['0%', '94%']);
  const textOpacity = useTransform(smooth, [0.1, 0.55, 1], [0.35, 1, 0.85]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative z-20 bg-white/75 backdrop-blur-sm py-5 md:py-7 border-y border-[#DCEEFF]/80 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 flex items-center gap-4 md:gap-8">
        <motion.span
          style={{ opacity: textOpacity }}
          className="font-tech text-[11px] font-semibold tracking-[0.22em] text-[#063A9B]/70 uppercase shrink-0"
        >
          {fromLabel}
        </motion.span>

        {/* Scroll-driven electric-blue horizon beam & gliding light node */}
        <div className="relative flex-1 h-[2px] bg-[#DCEEFF]">
          <motion.div
            style={{ scaleX: lineScaleX }}
            className="absolute inset-0 origin-left bg-gradient-to-r from-[#65B9F2] via-[#075BFF] to-[#063A9B]"
          />
          <motion.div
            style={{ left: glowX }}
            className="absolute top-1/2 -translate-y-1/2 w-10 sm:w-14 h-[4px] bg-gradient-to-r from-transparent via-[#075BFF] to-[#FFFFFF] shadow-[0_0_14px_rgba(7,91,255,0.75)]"
          />
        </div>

        <motion.span
          style={{ opacity: textOpacity }}
          className="font-tech text-[11px] font-semibold tracking-[0.22em] text-[#075BFF] uppercase shrink-0"
        >
          {toLabel}
        </motion.span>
      </div>
    </div>
  );
}
