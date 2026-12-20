"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";

const VantaBackground = dynamic(
  () => import("./vanta-background").then((mod) => mod.VantaBackground),
  { ssr: false },
);

/** Garis bawah coretan tangan bergaya rough notation. */
function RoughUnderline() {
  return (
    <svg
      className="rough-underline absolute -bottom-3 left-0 h-4 w-full"
      viewBox="0 0 300 20"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M4 12 C 60 4, 140 16, 190 9 S 280 6, 296 12"
        stroke="#FFD93D"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Hero() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "";

  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <VantaBackground />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink" />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 flex items-center gap-2 rounded-neo border-2 border-zy-yellow bg-ink/70 px-3 py-1.5"
        >
          <Logo variant="speed" className="h-6 w-6 text-zy-yellow" />
          <span className="font-heading text-xs font-bold uppercase tracking-widest text-zy-yellow">
            {appName || "Layanan Nokos"}
          </span>
          <Sparkles className="h-4 w-4 text-zy-yellow" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display text-4xl leading-tight md:text-6xl"
        >
          Terima OTP Tanpa
          <span className="relative mx-2 inline-block text-zy-yellow">
            Nomor Asli
            <RoughUnderline />
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 max-w-xl font-body text-base text-paper/80 md:text-lg"
        >
          Gacha nomor virtual sekali pakai untuk verifikasi cepat, pantau kode OTP secara
          real-time, dan buatkan email sementara tanpa harus memakai nomor pribadimu.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col gap-3 sm:flex-row"
        >
          <Button asChild size="lg" variant="default">
            <Link href="/login">
              Masuk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="text-paper hover:text-ink">
            <a href="#fitur">Lihat Fitur</a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
