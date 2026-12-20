import { NextResponse } from "next/server";
import { releaseNumber } from "@/lib/numberpanel";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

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

  // Batal = lepaskan nomor ke provider dengan label status CANCELLED.
  await releaseNumber(body.number);

  const result = await db.order.updateMany({
    where: { userId: user!.id, number: body.number, status: { in: ["ACTIVE"] } },
    data: { status: "CANCELLED", releasedAt: new Date() },
  });

  if (result.count === 0) {
    return NextResponse.json(
      { message: "Nomor sudah tidak aktif atau bukan milikmu." },
      { status: 404 },
    );
  }

  const updated = await db.order.findFirst({
    where: { userId: user!.id, number: body.number },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ order: updated });
}
