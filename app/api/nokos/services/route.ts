import { NextResponse } from "next/server";
import { getServices } from "@/lib/numberpanel";
import { requireUser, npErrorMessage } from "@/lib/session";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const result = await getServices();
  if (!result.ok) {
    return NextResponse.json({ message: npErrorMessage(result.error) }, { status: 502 });
  }

  return NextResponse.json({ services: result.data }, { headers: { "Cache-Control": "no-store" } });
}
