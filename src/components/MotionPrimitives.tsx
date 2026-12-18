"use client";

import { useRef, type ReactNode } from "react";
import {
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="never" transition={{ ease: EDITORIAL_EASE }}>
      {children}
    </MotionConfig>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[#F99DE3]"
    />
  );
}

export function FadeUpReveal({
  children,
  className = "",
  delay = 0,
  y = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function DiagonalBestsellersBackdrop({
  word = "BESTSELLERS",
}: {
  word?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.25,
  });

  const xLeft = useTransform(smooth, [0, 1], ["4%", "-22%"]);
  const xRight = useTransform(smooth, [0, 1], ["-22%", "4%"]);

  const rows = [
    { solid: true, x: xLeft, key: "r1" },
    { solid: false, x: xRight, key: "r2" },
    { solid: true, x: xLeft, key: "r3" },
    { solid: false, x: xRight, key: "r4" },
  ];

  const repeated = Array.from({ length: 6 }, (_, i) => `${word}-${i}`);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <div className="flex h-full w-[144%] -ml-[22%] flex-col justify-center gap-6 -rotate-[9deg] md:gap-8">
        {rows.map((row) => (
          <motion.div
            key={row.key}
            style={{ x: row.x }}
            className="flex w-max items-center gap-10 whitespace-nowrap will-change-transform"
          >
            {repeated.map((token) => (
              <span
                key={token}
                className={`font-display text-[13vw] leading-[0.86] uppercase tracking-[-0.02em] md:text-[8.6vw] ${row.solid ? "text-[#0E7895]" : "text-outline-teal"
                  }`}
              >
                {word}
              </span>
            ))}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function StoryPhotoStrip({
  frames,
}: {
  frames: { src: string; alt: string; shape: "arch" | "rect"; position: string }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.25,
  });
  const x = useTransform(smooth, [0, 1], ["2%", "-12%"]);

  return (
    <div ref={ref} className="w-full overflow-x-clip py-2">
      <motion.div
        style={{ x }}
        className="flex w-max items-end gap-5 px-5 md:gap-7 md:px-10 will-change-transform"
      >
        {frames.map((frame, i) => (
          <div
            key={i}
            className={`shrink-0 overflow-hidden bg-[#E8E2D6] ${frame.shape === "arch"
                ? "h-[260px] w-[220px] rounded-t-[999px] rounded-b-[18px] md:h-[340px] md:w-[270px]"
                : "h-[220px] w-[260px] rounded-[20px] md:h-[290px] md:w-[340px]"
              }`}
          >
            <img
              src={frame.src}
              alt={frame.alt}
              className={`h-full w-full object-cover transition-transform duration-700 hover:scale-105 ${frame.position}`}
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}