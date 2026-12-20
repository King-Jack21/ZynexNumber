"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";
import { SpeechBubble } from "@/components/shared/speech-bubble";
import { registerSchema } from "@/lib/validations";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form) {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
      setErrors((current) => ({ ...current, [field]: "" }));
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      setLoading(false);
      toast.error(payload.message ?? "Registrasi gagal. Coba lagi.");
      return;
    }

    // Auto sign-in setelah registrasi berhasil.
    const signInResult = await signIn("credentials", {
      identifier: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    setLoading(false);

    if (signInResult?.error) {
      toast.success("Akun dibuat. Silakan masuk manual.");
      router.push("/login");
      return;
    }

    toast.success("Akun berhasil dibuat. Selamat datang!");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zy-blue/10 px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <Logo variant="speed" className="h-12 w-12" />
          <CardTitle className="mt-2 text-2xl">Buat Akun Baru</CardTitle>
          <CardDescription>
            Sudah punya akun?{" "}
            <Link href="/login" className="font-bold text-zy-blue underline underline-offset-2">
              Masuk di sini
            </Link>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input id="name" value={form.name} onChange={update("name")} placeholder="Nama kamu" />
              {errors.name ? <SpeechBubble tone="error">{errors.name}</SpeechBubble> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="username">Username</Label>
              <Input id="username" value={form.username} onChange={update("username")} placeholder="huruf-kecil123" />
              {errors.username ? <SpeechBubble tone="error">{errors.username}</SpeechBubble> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={update("email")} placeholder="nama@email.com" />
              {errors.email ? <SpeechBubble tone="error">{errors.email}</SpeechBubble> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={update("password")}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
              />
              {errors.password ? <SpeechBubble tone="error">{errors.password}</SpeechBubble> : null}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
