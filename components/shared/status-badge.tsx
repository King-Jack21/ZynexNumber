import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_MAP: Record<OrderStatus, { label: string; variant: "default" | "blue" | "red" | "green" | "neutral" }> = {
  ACTIVE: { label: "Aktif", variant: "blue" },
  OTP_RECEIVED: { label: "OTP Masuk", variant: "green" },
  EXPIRED: { label: "Kedaluwarsa", variant: "neutral" },
  RELEASED: { label: "Dilepas", variant: "default" },
  CANCELLED: { label: "Dibatalkan", variant: "red" },
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const meta = STATUS_MAP[status] ?? STATUS_MAP.ACTIVE;
  return (
    <Badge variant={meta.variant} className={cn("uppercase tracking-wide", className)}>
      {meta.label}
    </Badge>
  );
}
