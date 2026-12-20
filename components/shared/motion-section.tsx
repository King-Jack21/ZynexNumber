"use client";

import { motion } from "motion/react";

interface MotionSectionProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

/** Animasi masuk standar: fade + naik 20px saat section terlihat di viewport. */
export function MotionSection({ children, delay = 0, className, y = 20 }: MotionSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
