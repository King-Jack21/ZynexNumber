import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validations";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Body request tidak valid (bukan JSON)." },
      { status: 400 },
    );
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { message: firstIssue?.message ?? "Data registrasi tidak valid." },
      { status: 400 },
    );
  }

  const { name, username, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existingEmail = await db.user.findUnique({ where: { email: normalizedEmail } });
  if (existingEmail) {
    return NextResponse.json(
      { message: "Email sudah terdaftar. Gunakan email lain atau masuk." },
      { status: 409 },
    );
  }

  const existingUsername = await db.user.findUnique({ where: { username } });
  if (existingUsername) {
    return NextResponse.json(
      { message: "Username sudah dipakai. Coba kombinasi lain." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await db.user.create({
    data: {
      name,
      username,
      email: normalizedEmail,
      passwordHash,
      provider: "CREDENTIALS",
    },
    select: { id: true, username: true, email: true, name: true },
  });

  return NextResponse.json(
    { message: "Registrasi berhasil.", user },
    { status: 201 },
  );
}
