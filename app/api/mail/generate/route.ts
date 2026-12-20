import { NextResponse } from "next/server";
import { mailGenerate } from "@/lib/numberpanel";
import { requireUser, npErrorMessage } from "@/lib/session";

export async function POST(request: Request) {
  const { error } = await requireUser();
  if (error) return error;

  let body: { domain?: string } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const result = await mailGenerate(body.domain);
  if (!result.ok) {
    return NextResponse.json({ message: npErrorMessage(result.error) }, { status: 502 });
  }

  return NextResponse.json({ mailbox: result.data }, { status: 201 });
}
