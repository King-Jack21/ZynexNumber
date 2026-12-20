import { z } from "zod";

/**
 * Validasi environment variable saat boot.
 * Nama aplikasi SELALU berasal dari NEXT_PUBLIC_APP_NAME (lihat .env.example) —
 * tidak ada nilai default yang di-hardcode di source UI.
 */
const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).optional(),

  NEXTAUTH_URL: z.string().url().optional().or(z.literal("")),
  NEXTAUTH_SECRET: z.string().min(8, "NEXTAUTH_SECRET wajib diisi (min. 8 karakter)"),

  GOOGLE_CLIENT_ID: z.string().optional().or(z.literal("")),
  GOOGLE_CLIENT_SECRET: z.string().optional().or(z.literal("")),

  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi"),

  NUMBERPANEL_API_KEY: z.string().optional().or(z.literal("")),
  NUMBERPANEL_BASE_URL: z.string().url().default("https://numberpanel.tech"),

  CRON_SECRET: z.string().optional().or(z.literal("")),
});

type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  DATABASE_URL: process.env.DATABASE_URL,
  NUMBERPANEL_API_KEY: process.env.NUMBERPANEL_API_KEY,
  NUMBERPANEL_BASE_URL: process.env.NUMBERPANEL_BASE_URL,
  CRON_SECRET: process.env.CRON_SECRET,
});

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  console.error(`[env] Konfigurasi environment tidak valid:\n${issues}`);
  if (process.env.NODE_ENV === "production") {
    throw new Error("Environment variable tidak valid. Periksa .env / Vercel env vars.");
  }
}

/**
 * Saat development dan parsing gagal, sediakan shell kosong agar modul
 * tetap bisa diimpor; field wajib tetap divalidasi saat dipakai runtime.
 */
const fallback: Env = {
  NEXT_PUBLIC_APP_NAME: undefined,
  NEXTAUTH_URL: "",
  NEXTAUTH_SECRET: "",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  DATABASE_URL: "",
  NUMBERPANEL_API_KEY: "",
  NUMBERPANEL_BASE_URL: "https://numberpanel.tech",
  CRON_SECRET: "",
};

export const env: Env = parsed.success ? parsed.data : fallback;

/** Nama aplikasi untuk UI; kosong bila env belum diset (UI tetap tidak melempar error). */
export const appName = env.NEXT_PUBLIC_APP_NAME ?? "";

export const numberpanelConfig = {
  apiKey: env.NUMBERPANEL_API_KEY ?? "",
  baseUrl: env.NUMBERPANEL_BASE_URL,
};

export const googleOAuthConfig = {
  clientId: env.GOOGLE_CLIENT_ID ?? "",
  clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
  enabled: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
};
