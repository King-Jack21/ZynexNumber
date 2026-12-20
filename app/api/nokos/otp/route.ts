import { NextResponse } from "next/server";
import { getLatestOtp } from "@/lib/numberpanel";
import { db } from "@/lib/db";
import { requireUser, npErrorMessage } from "@/lib/session";

export async function GET(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const number = new URL(request.url).searchParams.get("number");
  if (!number) {
    return NextResponse.json({ message: "Parameter number wajib diisi." }, { status: 400 });
  }

  const result = await getLatestOtp(number);
  if (!result.ok) {
    return NextResponse.json({ message: npErrorMessage(result.error) }, { status: 502 });
  }

  if (!result.data) {
    return NextResponse.json({ status: "WAITING" }, { headers: { "Cache-Control": "no-store" } });
  }

  // Catat OTP ke Order milik pengguna ini.
  await db.order.updateMany({
    where: { userId: user!.id, number },
    data: {
      status: "OTP_RECEIVED",
      otpCode: result.data.otp,
      otpMessage: result.data.message,
      otpReceivedAt: new Date(),
    },
  });

  const order = await db.order.findFirst({
    where: { userId: user!.id, number },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    {
      status: "OTP_RECEIVED",
      otpCode: result.data.otp,
      otpMessage: result.data.message,
      order,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
