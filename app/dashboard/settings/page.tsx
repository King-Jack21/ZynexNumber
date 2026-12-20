import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogoutButton } from "@/components/dashboard/logout-button";

export default async function SettingsPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) return null;

  const displayName = user.username ?? user.name ?? user.email ?? "Pengguna";
  const initial = (displayName.slice(0, 1) || "U").toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl">Pengaturan</h1>
        <p className="mt-1 font-body text-sm text-ink/70">Profil dan keamanan akunmu.</p>
      </div>

      <Card className="max-w-xl">
        <CardHeader className="flex-row items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.image ?? undefined} alt={displayName} />
            <AvatarFallback className="text-xl">{initial}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle>{displayName}</CardTitle>
            <Badge variant={user.provider === "GOOGLE" ? "blue" : "neutral"} className="mt-1">
              {user.provider === "GOOGLE" ? "Masuk lewat Google" : "Akun Email"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-neo border-2 border-ink bg-paper px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink/60">Nama</p>
            <p className="font-heading font-bold">{user.name ?? "-"}</p>
          </div>
          <div className="rounded-neo border-2 border-ink bg-paper px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink/60">Username</p>
            <p className="font-heading font-bold">@{user.username ?? "-"}</p>
          </div>
          <div className="rounded-neo border-2 border-ink bg-paper px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-ink/60">Email</p>
            <p className="font-heading font-bold">{user.email ?? "-"}</p>
          </div>

          <div className="pt-3">
            <LogoutButton />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
