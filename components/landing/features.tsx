"use client";

import { motion } from "motion/react";
import { Dices, Mail, RefreshCcw, Zap } from "lucide-react";

import { MotionSection } from "@/components/shared/motion-section";

const FEATURES = [
  {
    icon: Dices,
    title: "Nokos Gacha",
    description: "Pilih layanan lalu tarik nomor acak ala gacha; nomor langsung aktif siap pakai.",
    accent: "bg-zy-yellow",
  },
  {
    icon: Mail,
    title: "Temp Mail",
    description: "Buat email sekali pakai untuk pendaftaran cepat tanpa membocorkan inbox utama.",
    accent: "bg-zy-blue",
  },
  {
    icon: RefreshCcw,
    title: "Auto Release",
    description: "Nomor bisa dilepas atau dibatalkan sebelum masa berlaku habis, hemat sumber daya.",
    accent: "bg-zy-red",
  },
  {
    icon: Zap,
    title: "OTP Real-time",
    description: "Polling tiap 3 detik saat kartu aktif; kode OTP muncul otomatis begitu masuk.",
    accent: "bg-zy-green",
  },
];

export function Features() {
  return (
    <section id="fitur" className="mx-auto max-w-6xl px-4 py-20">
      <MotionSection>
        <h2 className="font-display text-3xl md:text-4xl">
          Fitur <span className="text-zy-red">Utama</span>
        </h2>
        <p className="mt-2 max-w-lg font-body text-ink/70">
          Empat komponen inti yang bekerja dari dashboard yang sama, tanpa biaya saldo.
        </p>
      </MotionSection>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: index * 0.05 }}
            whileHover={{ y: -4 }}
            className="panel-frame p-5"
          >
            <div className={`mb-4 inline-flex rounded-neo border-neo border-ink p-3 ${feature.accent}`}>
              <feature.icon className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h3 className="font-display text-lg">{feature.title}</h3>
            <p className="mt-2 font-body text-sm text-ink/70">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
