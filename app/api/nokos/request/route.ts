import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { requestNumber } from "@/lib/numberpanel";
import { requireUser, npErrorMessage, ORDER_TTL_MS } from "@/lib/session";
import { requestNumberSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Body request tidak valid." }, { status: 400 });
  }

  const parsed = requestNumberSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Layanan wajib dipilih." },
      { status: 400 },
    );
  }

  const { service, country } = parsed.data;

  const result = await requestNumber(service, country);
  if (!result.ok) {
    return NextResponse.json({ message: npErrorMessage(result.error) }, { status: 502 });
  }

  const number = result.data.number;
  if (!number) {
    return NextResponse.json(
      { message: "Layanan provider tidak mengembalikan nomor. Coba layanan lain." },
      { status: 502 },
    );
  }

  const order = await db.order.create({
    data: {
      userId: user!.id,
      service,
      country: country === "random" ? "random" : country,
      number,
      status: "ACTIVE",
      expiresAt: new Date(Date.now() + ORDER_TTL_MS),
    },
  });

  return NextResponse.json({ order }, { status: 201 });
}
