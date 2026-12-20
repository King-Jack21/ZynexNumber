import { NextResponse } from "next/server";
import { mailDomains } from "@/lib/numberpanel";
import { requireUser, npErrorMessage } from "@/lib/session";

export async function GET() {
  const { error } = await requireUser();
  if (error) return error;

  const result = await mailDomains();
  if (!result.ok) {
    return NextResponse.json({ message: npErrorMessage(result.error) }, { status: 502 });
  }

  return NextResponse.json({ domains: result.data });
}
