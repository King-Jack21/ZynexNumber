"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { History, LayoutDashboard, LogOut, Mail, Settings } from "lucide-react";

import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/history", label: "Riwayat", icon: History },
  { href: "/dashboard/tempmail", label: "Temp Mail", icon: Mail },
  { href: "/dashboard/settings", label: "Pengaturan", icon: Settings },
];

interface DashboardShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    username?: string | null;
    image?: string | null;
    provider?: string | null;
  };
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const displayName = user.username ?? user.name ?? user.email ?? "Pengguna";
  const initial = (displayName.slice(0, 1) || "U").toUpperCase();

  return (
    <div className="min-h-screen bg-paper">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r-neo-lg border-ink bg-zy-yellow lg:flex">
        <div className="flex items-center gap-2 border-b-neo border-ink px-5 py-4">
          <Logo variant="halftone" className="h-8 w-8" />
          <span className="font-display text-base">{process.env.NEXT_PUBLIC_APP_NAME || "Dashboard"}</span>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 p-4">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-neo border-2 border-transparent px-3 py-2.5 font-heading font-bold transition-all",
                  active
                    ? "border-ink bg-paper shadow-neo-sm"
                    : "hover:border-ink/40 hover:bg-paper/60",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t-neo border-ink p-4">
          <div className="mb-3 flex items-center gap-3">
            <Avatar>
              <AvatarImage src={user.image ?? undefined} alt={displayName} />
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-bold">{displayName}</p>
              <Badge variant={user.provider === "GOOGLE" ? "blue" : "neutral"} className="mt-0.5 text-[10px]">
                {user.provider === "GOOGLE" ? "Google" : "Email"}
              </Badge>
            </div>
          </div>
          <Button
            variant="red"
            size="sm"
            className="w-full"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </aside>

      {/* Header mobile */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b-neo-lg border-ink bg-zy-yellow px-4 py-2.5 lg:hidden">
        <div className="flex items-center gap-2">
          <Logo variant="halftone" className="h-7 w-7" />
          <span className="font-display text-sm">{process.env.NEXT_PUBLIC_APP_NAME || "Dashboard"}</span>
        </div>
        <Avatar>
          <AvatarImage src={user.image ?? undefined} alt={displayName} />
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
      </header>

      {/* Konten */}
      <main className="px-4 pb-24 pt-6 lg:ml-64 lg:px-8 lg:pb-10">
        <div className="mx-auto w-full max-w-5xl">{children}</div>
      </main>

      {/* Nav bawah mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t-neo-lg border-ink bg-paper lg:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 font-heading text-[11px] font-bold",
                active ? "text-zy-red" : "text-ink/60",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
