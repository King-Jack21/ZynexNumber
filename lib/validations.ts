import { z } from "zod";

/** Form registrasi klien + validasi ulang di server /api/auth/register. */
export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(60, "Nama maksimal 60 karakter"),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter")
    .max(20, "Username maksimal 20 karakter")
    .regex(/^[a-z0-9_]+$/, "Username hanya boleh huruf kecil, angka, dan garis bawah"),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
});

export type RegisterInput = z.infer<typeof registerSchema>;

/** Form login: identitas boleh username ATAU email. */
export const loginSchema = z.object({
  identifier: z.string().min(1, "Username atau email wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Body POST /api/nokos/request. */
export const requestNumberSchema = z.object({
  service: z.string().min(1, "Layanan wajib dipilih"),
  country: z.string().min(1).default("random"),
});

export type RequestNumberInput = z.infer<typeof requestNumberSchema>;
