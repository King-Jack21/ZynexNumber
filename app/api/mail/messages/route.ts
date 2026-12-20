import { NextResponse } from "next/server";
import { mailMessages } from "@/lib/numberpanel";
import { requireUser, npErrorMessage } from "@/lib/session";

export async function GET(request: Request) {
  const { error } = await requireUser();
  if (error) return error;

  const email = new URL(request.url).searchParams.get("email");
  if (!email) {
    return NextResponse.json({ message: "Parameter email wajib diisi." }, { status: 400 });
  }

  const result = await mailMessages(email);
  if (!result.ok) {
    return NextResponse.json({ message: npErrorMessage(result.error) }, { status: 502 });
  }

  return NextResponse.json({ messages: result.data }, { headers: { "Cache-Control": "no-store" } });
}
