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
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl">Dashboard Gacha</h1>
        <p className="mt-1 font-body text-sm text-ink/70">
          Tarik nomor sekali pakai, pantau OTP masuk, kelola dari satu tempat.
        </p>
      </div>

      <GachaPanel onGenerated={() => mutate()} />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((index) => (
            <Skeleton key={index} className="h-56" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="Belum ada nomor aktif. Gacha sekarang!"
          description="Pilih layanan di panel atas lalu klik Gacha Nomor."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {orders.map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
            >
              <OrderCard order={order} onChanged={() => mutate()} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
