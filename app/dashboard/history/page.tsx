"use client";

import { useState } from "react";
import useSWR from "swr";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CopyButton } from "@/components/shared/copy-button";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetcher } from "@/lib/fetcher";
import type { OrderItem, OrderStatus } from "@/lib/types";

type Filter = "ALL" | OrderStatus;

const FILTER_OPTIONS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "Semua Status" },
  { value: "OTP_RECEIVED", label: "OTP Diterima" },
  { value: "EXPIRED", label: "Kedaluwarsa" },
  { value: "RELEASED", label: "Dilepas" },
  { value: "CANCELLED", label: "Dibatalkan" },
];

function formatDate(iso: string | null) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryPage() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const { data, isLoading } = useSWR<{ orders: OrderItem[] }>("/api/nokos/history", fetcher);

  const orders = (data?.orders ?? []).filter((order) => filter === "ALL" || order.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl">Riwayat Nomor</h1>
          <p className="mt-1 font-body text-sm text-ink/70">Semua nomor yang pernah kamu tarik.</p>
        </div>
        <Select value={filter} onValueChange={(value) => setFilter(value as Filter)}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            {FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat nomor."
          description="Nomor yang selesai, kedaluwarsa, atau dibatalkan akan muncul di sini."
        />
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={order.status} />
                    <Badge variant="blue">{order.service}</Badge>
                    <Badge variant="neutral">{order.country === "random" ? "Negara Acak" : order.country}</Badge>
                  </div>
                  <p className="font-display text-xl">{order.number}</p>
                  <p className="font-body text-xs text-ink/60">
                    Dibuat {formatDate(order.createdAt)} · Berakhir {formatDate(order.expiresAt)}
                  </p>
                </div>

                {order.otpCode ? (
                  <div className="flex items-center gap-3 rounded-neo border-2 border-ink bg-zy-green/20 px-3 py-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-ink/60">OTP</p>
                      <p className="font-display text-xl tracking-widest">{order.otpCode}</p>
                    </div>
                    <CopyButton text={order.otpCode} label="Salin" variant="green" />
                  </div>
                ) : (
                  <p className="font-body text-xs text-ink/50">Tidak ada OTP tersimpan</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
