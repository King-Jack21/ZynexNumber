"use client";

import { useEffect, useRef } from "react";
import NET from "vanta/dist/vanta.net.min";
import * as THREE from "three";

interface VantaEffect {
  destroy: () => void;
}

/**
 * Efek Vanta NET untuk hero landing saja.
 * SSR dimatikan lewat dynamic import di pemanggil; komponen ini client-only.
 */
export function VantaBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const effectRef = useRef<VantaEffect | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    effectRef.current = NET({
      el: containerRef.current,
      THREE,
      color: 0xffd93d,
      backgroundColor: 0x000000,
      points: 10,
      maxDistance: 22,
      spacing: 18,
      showDots: true,
      mouseControls: true,
    });

    return () => {
      effectRef.current?.destroy();
      effectRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />;
}
