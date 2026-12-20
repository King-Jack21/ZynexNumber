import { NextResponse } from "next/server";
import { getCountries } from "@/lib/numberpanel";
import { requireUser, npErrorMessage } from "@/lib/session";

export async function GET(request: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const service = new URL(request.url).searchParams.get("service") ?? undefined;
  const result = await getCountries(service);
  if (!result.ok) {
    return NextResponse.json({ message: npErrorMessage(result.error) }, { status: 502 });
  }

  return NextResponse.json({ countries: result.data }, { headers: { "Cache-Control": "no-store" } });
}
