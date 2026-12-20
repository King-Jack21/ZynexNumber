"use client";

import Link from "next/link";
import { Gift } from "lucide-react";

import { MotionSection } from "@/components/shared/motion-section";
import { Button } from "@/components/ui/button";

export function Pricing() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <MotionSection className="flex justify-center">
        <div className="panel-frame w-full max-w-lg p-8 text-center">
          <div className="mx-auto mb-4 inline-flex rounded-neo border-neo border-ink bg-zy-green p-3">
            <Gift className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <h2 className="font-display text-3xl">Gratis, Tanpa Saldo</h2>
          <p className="mt-3 font-body text-sm text-ink/70">
            Nomor dan email sementara diambil dari penyedia NumberPanel. Pengguna cukup
            mendaftar, memilih layanan, dan menarik nomor — tanpa deposit, tanpa kartu kredit.
          </p>
          <ul className="mt-5 space-y-2 text-left font-heading text-sm">
            <li className="rounded-neo border-2 border-ink bg-paper px-3 py-2">Tanpa biaya pendaftaran</li>
            <li className="rounded-neo border-2 border-ink bg-paper px-3 py-2">Tanpa saldo awal</li>
            <li className="rounded-neo border-2 border-ink bg-paper px-3 py-2">Riwayat nomor tersimpan otomatis</li>
          </ul>
          <Button asChild size="lg" className="mt-6 w-full">
            <Link href="/register">Buat Akun Gratis</Link>
          </Button>
        </div>
      </MotionSection>
    </section>
  );
}
