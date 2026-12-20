"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Chrome, LockKeyhole, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";
import { SpeechBubble } from "@/components/shared/speech-bubble";

const ERROR_MAP: Record<string, string> = {
  google_only: "Akun ini hanya bisa masuk lewat Google.",
  invalid_credentials: "Username/email atau password salah. Coba lagi.",
  Configuration: "Layanan Google belum dikonfigurasi. Gunakan login email.",
  CredentialsSignin: "Identitas atau password salah.",
};

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";
  const urlError = params.get("error");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCredentialsSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      toast.error(ERROR_MAP[result.error] ?? "Gagal masuk. Periksa kembali data kamu.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  async function handleGoogle() {
    await signIn("google", { callbackUrl });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="items-center text-center">
        <Logo variant="halftone" className="h-12 w-12" />
        <CardTitle className="mt-2 text-2xl">Masuk ke Akunmu</CardTitle>
        <CardDescription>
          Belum punya akun?{" "}
          <Link href="/register" className="font-bold text-zy-blue underline underline-offset-2">
            Daftar sekarang
          </Link>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {urlError ? (
          <SpeechBubble tone="error">{ERROR_MAP[urlError] ?? "Terjadi kesalahan saat masuk."}</SpeechBubble>
        ) : null}

        <Tabs defaultValue="credentials">
          <TabsList>
            <TabsTrigger value="google">Google</TabsTrigger>
            <TabsTrigger value="credentials">Username / Email</TabsTrigger>
          </TabsList>

          <TabsContent value="google">
            <Button variant="blue" className="w-full" size="lg" onClick={handleGoogle}>
              <Chrome className="h-4 w-4" />
              Masuk dengan Google
            </Button>
          </TabsContent>

          <TabsContent value="credentials">
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="identifier">Username atau Email</Label>
                <div className="relative">
                  <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                  <Input
                    id="identifier"
                    className="pl-9"
                    placeholder="contoh: budi123 / budi@email.com"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                  <Input
                    id="password"
                    type="password"
                    className="pl-9"
                    placeholder="Minimal 8 karakter"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Memproses..." : "Masuk"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zy-blue/10 px-4 py-10">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-neo border-2 border-ink bg-paper" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
