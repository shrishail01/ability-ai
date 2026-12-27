import React from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useCmsRuntime } from "./DesignSystemProvider";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });
  const prefersReduced = useReducedMotion();
  const { design } = useCmsRuntime();

  if (prefersReduced || !design.animationsEnabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-[72px] left-0 right-0 h-[2px] z-50 bg-gradient-to-r from-[#3B6BFF] via-[#C99A2E] to-[#3B6BFF] pointer-events-none"
    />
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  yOffset = 28,
}: ScrollRevealProps) {
  const prefersReduced = useReducedMotion();
  const { design } = useCmsRuntime();

  if (prefersReduced || !design.animationsEnabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.62,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
