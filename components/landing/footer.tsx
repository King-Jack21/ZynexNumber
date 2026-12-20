import Link from "next/link";

import { Logo } from "@/components/shared/logo";

export function Footer() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "";

  return (
    <footer className="border-t-neo-lg border-ink bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-10 text-center md:flex-row md:justify-between md:text-left">
        <div className="flex items-center gap-2">
          <Logo variant="solid" className="h-8 w-8 text-zy-yellow" />
          <span className="font-display text-lg">{appName || "Nokos"}</span>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-4 font-heading text-sm">
          <a href="#fitur" className="hover:text-zy-yellow">Fitur</a>
          <a href="#cara-kerja" className="hover:text-zy-yellow">Cara Kerja</a>
          <Link href="/dashboard" className="hover:text-zy-yellow">Dashboard</Link>
          <Link href="/login" className="hover:text-zy-yellow">Masuk</Link>
        </nav>
        <p className="font-body text-xs text-paper/60">
          Dibuat dengan gaya Neobrutalism x Manga.
        </p>
      </div>
    </footer>
  );
}
