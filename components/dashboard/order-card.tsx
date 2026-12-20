"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Ban, Radio, RotateCcw, Unlock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { CopyButton } from "@/components/shared/copy-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { fetcher } from "@/lib/fetcher";
import { cn, formatCountdown } from "@/lib/utils";
import type { OrderItem, OrderStatus } from "@/lib/types";

const TTL_MS = 20 * 60 * 1000;

interface OrderCardProps {
  order: OrderItem;
  onChanged: () => void;
}

type ConfirmKind = "cancel" | "release" | "reroll" | null;

export function OrderCard({ order, onChanged }: OrderCardProps) {
  const [local, setLocal] = useState<OrderItem>(order);
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState<ConfirmKind>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setLocal(order), [order]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remaining = new Date(local.expiresAt).getTime() - now;
  const expiredLocally = remaining <= 0 && local.status === "ACTIVE";
  const effectiveStatus: OrderStatus = expiredLocally ? "EXPIRED" : local.status;
  const progress = Math.max(0, Math.min(1, remaining / TTL_MS));

  // Polling OTP tiap 3 detik selama kartu masih aktif.
  const { data } = useSWR<{ status: string; otpCode?: string; otpMessage?: string }>(
    effectiveStatus === "ACTIVE" ? `/api/nokos/otp?number=${encodeURIComponent(local.number)}` : null,
    fetcher,
    { refreshInterval: 3000, revalidateOnFocus: false },
  );

  useEffect(() => {
    if (data?.status === "OTP_RECEIVED" && data.otpCode) {
      setLocal((prev) => ({
        ...prev,
        status: "OTP_RECEIVED",
        otpCode: data.otpCode ?? null,
        otpMessage: data.otpMessage ?? null,
        otpReceivedAt: new Date().toISOString(),
      }));
      onChanged();
    }
  }, [data, onChanged]);

  async function callApi(url: string, body: Record<string, unknown>) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message ?? "Aksi gagal diproses.");
    return payload;
  }

  async function handleCancel() {
    setBusy(true);
    try {
      await callApi("/api/nokos/cancel", { number: local.number });
      toast.success("Nomor dibatalkan.");
      setConfirm(null);
      onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal membatalkan nomor.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRelease() {
    setBusy(true);
    try {
      await callApi("/api/nokos/release", { number: local.number });
      toast.success("Nomor dilepas dari layanan.");
      setConfirm(null);
      onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal melepas nomor.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReroll() {
    setBusy(true);
    try {
      await callApi("/api/nokos/cancel", { number: local.number });
      await callApi("/api/nokos/request", { service: local.service, country: local.country });
      toast.success("Nomor baru sedang ditarik ulang.");
      setConfirm(null);
      onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal re-roll nomor.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={cn(effectiveStatus === "EXPIRED" && "opacity-60")}>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={effectiveStatus} />
          <Badge variant="blue">{local.service}</Badge>
          <Badge variant="neutral">{local.country === "random" ? "Negara Acak" : local.country}</Badge>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink/60">Nomor</p>
            <p className="font-display text-2xl tracking-wide">{local.number}</p>
          </div>
          <CopyButton text={local.number} label="Salin Nomor" />
        </div>

        {effectiveStatus === "OTP_RECEIVED" ? (
          <div className="rounded-neo border-neo border-ink bg-zy-green/25 p-4">
            <p className="flex items-center gap-1.5 font-heading text-sm font-bold">
              <Radio className="h-4 w-4" />
              Kode OTP Masuk
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="font-display text-3xl tracking-[0.2em]">{local.otpCode ?? "-"}</span>
              <CopyButton text={local.otpCode ?? ""} label="Salin OTP" variant="green" />
            </div>
            {local.otpMessage ? (
              <p className="mt-2 border-t-2 border-dashed border-ink/30 pt-2 font-body text-xs text-ink/70">
                {local.otpMessage}
              </p>
            ) : null}
          </div>
        ) : effectiveStatus === "ACTIVE" ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-heading text-sm font-bold">
                <span className="h-2.5 w-2.5 animate-blink rounded-full bg-zy-red" />
                Memantau OTP tiap 3 detik
              </span>
              <span className={cn("font-display text-2xl", remaining < 60_000 && "text-zy-red")}>
                {formatCountdown(remaining)}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-paper">
              <div
                className={cn("h-full transition-all", progress > 0.3 ? "bg-zy-blue" : "bg-zy-red")}
                style={{ width: `${progress * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="red" size="sm" onClick={() => setConfirm("cancel")}>
                <Ban className="h-4 w-4" />
                Batal
              </Button>
              <Button variant="blue" size="sm" onClick={() => setConfirm("release")}>
                <Unlock className="h-4 w-4" />
                Release
              </Button>
              <Button variant="default" size="sm" onClick={() => setConfirm("reroll")}>
                <RotateCcw className="h-4 w-4" />
                Re-roll
              </Button>
            </div>
          </div>
        ) : (
          <p className="rounded-neo border-2 border-dashed border-ink/40 p-3 font-body text-xs text-ink/60">
            Kartu ini sudah {effectiveStatus === "EXPIRED" ? "kedaluwarsa" : "selesai"}. Riwayat lengkap ada di halaman Riwayat.
          </p>
        )}
      </CardContent>

      <ConfirmDialog
        open={confirm === "cancel"}
        onOpenChange={(value) => !value && setConfirm(null)}
        title="Batalkan nomor ini?"
        description="Nomor akan dilepas ke provider dan tidak bisa dipakai lagi."
        confirmLabel="Ya, batalkan"
        loading={busy}
        onConfirm={handleCancel}
      />
      <ConfirmDialog
        open={confirm === "release"}
        onOpenChange={(value) => !value && setConfirm(null)}
        title="Lepas nomor ini?"
        description="Nomor dikembalikan ke pool provider dan ditandai selesai."
        confirmLabel="Ya, lepas"
        danger={false}
        loading={busy}
        onConfirm={handleRelease}
      />
      <ConfirmDialog
        open={confirm === "reroll"}
        onOpenChange={(value) => !value && setConfirm(null)}
        title="Tarik ulang nomor baru?"
        description="Nomor saat ini akan dibatalkan, lalu nomor baru ditarik dengan layanan yang sama."
        confirmLabel="Re-roll sekarang"
        danger={false}
        loading={busy}
        onConfirm={handleReroll}
      />
    </Card>
  );
}
