import { NextResponse } from "next/server";
import { auth } from "@/auth";

export const ORDER_TTL_MS = 20 * 60 * 1000;

/**
 * Guard untuk semua API internal: wajib ada sesi pengguna.
 * Mengembalikan user bila lolos, atau NextResponse error yang langsung dikembalikan.
 */
export async function requireUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      user: null,
      error: NextResponse.json(
        { message: "Kamu harus masuk terlebih dahulu sebelum melakukan aksi ini." },
        { status: 401 },
      ),
    };
  }

  return { user: session.user, error: null };
}

/** Pesan error terstandar dari hasil NumberPanel. */
export function npErrorMessage(error: { message: string }): string {
  return error.message || "Terjadi kesalahan pada layanan nomor. Coba lagi.";
}
