"use client";

import { motion } from "motion/react";

import { MotionSection } from "@/components/shared/motion-section";

const STEPS = [
  {
    step: "01",
    title: "Daftar / Masuk",
    description: "Buat akun gratis dengan email dan password, atau masuk cepat lewat Google.",
  },
  {
    step: "02",
    title: "Gacha Nomor",
    description: "Pilih layanan (mis. WhatsApp, Telegram, Google) dan negara, lalu klik Gacha Nomor.",
  },
  {
    step: "03",
    title: "Terima OTP",
    description: "Kode verifikasi masuk otomatis ke kartu nomor, tinggal salin dan pakai.",
  },
];

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="border-y-neo-lg border-ink bg-zy-yellow/30 px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <MotionSection>
          <h2 className="font-display text-3xl md:text-4xl">
            Cara <span className="text-zy-blue">Kerja</span>
          </h2>
          <p className="mt-2 max-w-lg font-body text-ink/70">
            Tiga panel manga dari pendaftaran sampai kode OTP di tangan.
          </p>
        </MotionSection>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <motion.article
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
              className="panel-frame relative overflow-hidden p-6"
            >
              <div className="halftone-corners pointer-events-none absolute right-0 top-0 h-20 w-20 opacity-25" />
              <span className="font-display text-5xl text-zy-red">{step.step}</span>
              <h3 className="mt-4 font-display text-xl">{step.title}</h3>
              <p className="mt-2 font-body text-sm text-ink/70">{step.description}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
