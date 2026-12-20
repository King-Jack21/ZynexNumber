"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "#fitur", label: "Fitur" },
  { href: "#cara-kerja", label: "Cara Kerja" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "";

  return (
    <header className="sticky top-0 z-40 border-b-neo-lg border-ink bg-zy-yellow/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <Logo variant="panel" className="h-9 w-9" />
          <span className="font-display text-lg tracking-tight">{appName || "NOKOS"}</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="font-heading font-bold transition-colors hover:text-zy-red">
              {link.label}
            </a>
          ))}
          <Button asChild size="sm">
            <Link href="/login">Masuk</Link>
          </Button>
        </div>

        <button
          type="button"
          className="rounded-neo border-2 border-ink bg-paper p-2 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Buka menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <div className={cn("border-t-2 border-ink bg-zy-yellow px-4 py-3 md:hidden", open ? "block" : "hidden")}>
        <div className="flex flex-col gap-3">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="font-heading font-bold"
            >
              {link.label}
            </a>
          ))}
          <Button asChild size="sm">
            <Link href="/login">Masuk</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
