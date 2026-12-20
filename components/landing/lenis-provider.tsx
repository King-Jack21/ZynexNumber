"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Smooth scroll Lenis — hanya dipakai di halaman landing. */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    let rafId = 0;

    function frame(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
