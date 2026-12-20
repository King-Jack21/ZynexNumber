import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const orders = await db.order.findMany({
    where: {
      userId: user!.id,
      status: { in: ["OTP_RECEIVED", "EXPIRED", "RELEASED", "CANCELLED"] },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders }, { headers: { "Cache-Control": "no-store" } });
}
