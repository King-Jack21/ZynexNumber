import { NextResponse } from "next/server";
import { releaseNumber } from "@/lib/numberpanel";
import { db } from "@/lib/db";
import { requireUser, npErrorMessage } from "@/lib/session";

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  let body: { number?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Body request tidak valid." }, { status: 400 });
  }

  if (!body.number) {
    return NextResponse.json({ message: "Nomor wajib disertakan." }, { status: 400 });
  }

  // Pembebasan ke provider dijalankan; kegagalan jaringan tidak membatalkan update lokal.
  const released = await releaseNumber(body.number);

  const order = await db.order.updateMany({
    where: { userId: user!.id, number: body.number, status: { in: ["ACTIVE", "OTP_RECEIVED"] } },
    data: { status: "RELEASED", releasedAt: new Date() },
  });

  if (order.count === 0) {
    return NextResponse.json({ message: "Nomor tidak ditemukan di riwayatmu." }, { status: 404 });
  }

  const updated = await db.order.findFirst({
    where: { userId: user!.id, number: body.number },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    order: updated,
    providerReleased: released.ok,
  });
}
