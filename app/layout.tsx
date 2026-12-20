import type { Metadata } from "next";

import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { env, appName } from "@/lib/env";

export const metadata: Metadata = {
  title: {
    default: appName || "Dashboard",
    template: `%s | ${appName || "Dashboard"}`,
  },
  description:
    "Gacha nomor OTP sekali pakai dan email sementara, antarmuka neobrutalism x manga.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-paper font-body text-ink antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
