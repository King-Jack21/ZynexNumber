import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

/**
 * Cron Vercel (vercel.json: setiap 1 menit).
 * Memindai Order ACTIVE yang sudah melewati expiresAt lalu menandai EXPIRED.
 *
 * Proteksi: header `x-cron-secret` sama dengan CRON_SECRET,
 * atau Authorization: Bearer <CRON_SECRET>.
 */
export async function GET(request: Request) {
  const provided =
    request.headers.get("x-cron-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    "";

  if (env.CRON_SECRET && provided !== env.CRON_SECRET) {
    return NextResponse.json({ message: "Tidak diizinkan." }, { status: 401 });
  }
  if (!env.CRON_SECRET && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { message: "CRON_SECRET belum dikonfigurasi di environment produksi." },
      { status: 503 },
    );
  }

  const result = await db.order.updateMany({
    where: { status: "ACTIVE", expiresAt: { lt: new Date() } },
    data: { status: "EXPIRED" },
  });

  return NextResponse.json({
    ok: true,
    expired: result.count,
    timestamp: new Date().toISOString(),
  });
}
