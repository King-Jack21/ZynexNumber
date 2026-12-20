"use client";

import useSWR from "swr";
import { motion } from "motion/react";

import { GachaPanel } from "@/components/dashboard/gacha-panel";
import { OrderCard } from "@/components/dashboard/order-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { fetcher } from "@/lib/fetcher";
import type { OrderItem } from "@/lib/types";

export function GachaDashboard() {
  const { data, mutate, isLoading } = useSWR<{ orders: OrderItem[] }>(
    "/api/nokos/my-numbers",
    fetcher,
    { refreshInterval: 5000 },
  );

  const orders = data?.orders ?? [];

  return (
    <div className="relative space-y-7 pb-8">
      {/* MANGA DASHBOARD HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden border-[3px] border-black bg-[#FFD83D] p-5 shadow-[6px_6px_0_#000] sm:p-7"
      >
        {/* Manga screentone decoration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "radial-gradient(#000 1px, transparent 1px)",
            backgroundSize: "8px 8px",
          }}
        />

        <div className="relative z-10">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="border-2 border-black bg-black px-3 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-white">
              ZYNEX / CONTROL CENTER
            </span>

            <span className="border-2 border-black bg-white px-3 py-1 font-display text-[10px] font-black uppercase tracking-wider text-black">
              SYSTEM ONLINE
            </span>
          </div>

          <h1 className="font-display text-3xl font-black uppercase leading-[0.95] tracking-tight text-black sm:text-5xl">
            Dashboard
            <span className="block text-white [text-shadow:3px_3px_0_#000,-1px_-1px_0_#000,1px_-1px_0_#000,-1px_1px_0_#000,1px_1px_0_#000]">
              Gacha!!
            </span>
          </h1>

          <div className="mt-5 flex items-start gap-3">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-2 border-black bg-white text-sm font-black shadow-[2px_2px_0_#000]">
              !
            </div>

            <p className="max-w-xl font-body text-xs font-bold leading-relaxed text-black sm:text-sm">
              Tarik nomor sekali pakai, pantau OTP masuk, dan kelola semua
              aktivitas nomor lo dari satu tempat.
            </p>
          </div>
        </div>

        {/* Comic burst decoration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-8 h-40 w-40 rotate-12 opacity-20 sm:h-52 sm:w-52"
          style={{
            background:
              "repeating-conic-gradient(#000 0deg 8deg, transparent 8deg 16deg)",
          }}
        />

        <div className="absolute right-5 top-5 hidden rotate-6 border-[3px] border-black bg-white px-4 py-2 shadow-[4px_4px_0_#000] sm:block">
          <span className="font-display text-xl font-black uppercase italic text-black">
            LET'S GO!
          </span>
        </div>
      </motion.div>

      {/* GACHA PANEL */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="relative"
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center border-[3px] border-black bg-[#FFD83D] font-display text-lg font-black shadow-[3px_3px_0_#000]">
            01
          </div>

          <div>
            <h2 className="font-display text-lg font-black uppercase tracking-tight text-ink sm:text-xl">
              Gacha Machine
            </h2>
            <p className="font-body text-[10px] font-bold uppercase tracking-widest text-ink/50">
              Choose your service
            </p>
          </div>
        </div>

        <GachaPanel onGenerated={() => mutate()} />
      </motion.section>

      {/* ACTIVE ORDERS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border-[3px] border-black bg-[#FF765E] font-display text-lg font-black text-white shadow-[3px_3px_0_#000]">
              02
            </div>

            <div>
              <h2 className="font-display text-lg font-black uppercase tracking-tight text-ink sm:text-xl">
                Active Numbers
              </h2>
              <p className="font-body text-[10px] font-bold uppercase tracking-widest text-ink/50">
                Your latest gacha results
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 border-2 border-black bg-white px-3 py-2 shadow-[3px_3px_0_#000]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-black bg-green-500" />
            </span>

            <span className="font-display text-[10px] font-black uppercase tracking-wider text-black">
              Live Monitor
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1].map((index) => (
              <div
                key={index}
                className="border-[3px] border-black bg-white p-1 shadow-[5px_5px_0_#000]"
              >
                <Skeleton className="h-56 rounded-none" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="relative border-[3px] border-black bg-[#FFFDF5] p-2 shadow-[5px_5px_0_#000]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "radial-gradient(#000 1px, transparent 1px)",
                backgroundSize: "7px 7px",
              }}
            />

            <div className="relative z-10">
              <EmptyState
                title="Belum ada nomor aktif. Gacha sekarang!"
                description="Pilih layanan di panel atas lalu klik Gacha Nomor."
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {orders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.05,
                }}
                className="min-w-0"
              >
                <OrderCard
                  order={order}
                  onChanged={() => mutate()}
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
