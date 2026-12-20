"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Inbox, MailPlus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CopyButton } from "@/components/shared/copy-button";
import { EmptyState } from "@/components/shared/empty-state";
import { fetcher } from "@/lib/fetcher";
import type { MailboxItem, MailMessageItem } from "@/lib/types";

export default function TempMailPage() {
  const [domain, setDomain] = useState("");
  const [mailbox, setMailbox] = useState<MailboxItem | null>(null);
  const [generating, setGenerating] = useState(false);

  const { data: domainsData } = useSWR<{ domains: string[] }>("/api/mail/domains", fetcher);
  const { data: historyData, mutate: mutateHistory } = useSWR<{ history: MailboxItem[] }>(
    "/api/mail/history",
    fetcher,
  );
  const { data: messagesData, isLoading: messagesLoading } = useSWR<{ messages: MailMessageItem[] }>(
    mailbox ? `/api/mail/messages?email=${encodeURIComponent(mailbox.email)}` : null,
    fetcher,
    { refreshInterval: 5000 },
  );

  const domains = domainsData?.domains ?? [];
  const messages = messagesData?.messages ?? [];
  const history = historyData?.history ?? [];

  async function generateMailbox() {
    setGenerating(true);
    try {
      const response = await fetch("/api/mail/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: domain || undefined }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? "Gagal membuat email.");
      setMailbox(body.mailbox as MailboxItem);
      mutateHistory();
      toast.success("Email sementara dibuat!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal membuat email sementara.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl">Temp Mail</h1>
        <p className="mt-1 font-body text-sm text-ink/70">
          Email sekali pakai untuk verifikasi pendaftaran yang tidak ingin menyentuh inbox utama.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MailPlus className="h-5 w-5 text-zy-blue" />
                Buat Email
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Domain (opsional)</Label>
                <Select value={domain} onValueChange={setDomain}>
                  <SelectTrigger>
                    <SelectValue placeholder="Domain acak dari provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="random">Domain acak</SelectItem>
                    {domains.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={generateMailbox} disabled={generating}>
                {generating ? "Membuat..." : "Generate Email"}
              </Button>

              {mailbox ? (
                <div className="rounded-neo border-neo border-ink bg-zy-yellow/20 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ink/60">
                    Email aktif
                  </p>
                  <p className="mt-1 break-all font-heading text-sm font-bold">{mailbox.email}</p>
                  <CopyButton text={mailbox.email} label="Salin Email" className="mt-2" />
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat Email</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {history.length === 0 ? (
                <p className="font-body text-xs text-ink/60">Belum ada email yang dibuat.</p>
              ) : (
                history.map((item) => (
                  <button
                    key={item.email}
                    type="button"
                    onClick={() => setMailbox(item)}
                    className="w-full rounded-neo border-2 border-ink bg-paper px-3 py-2 text-left font-heading text-xs font-bold transition-transform hover:-translate-y-0.5"
                  >
                    {item.email}
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Inbox className="h-5 w-5 text-zy-red" />
              Kotak Masuk
            </CardTitle>
            {mailbox ? <Badge variant="green">Dipantau otomatis</Badge> : null}
          </CardHeader>
          <CardContent>
            {!mailbox ? (
              <EmptyState
                title="Belum ada email aktif."
                description="Klik Generate Email untuk membuat alamat sementara."
              />
            ) : messagesLoading ? (
              <div className="space-y-3">
                {[0, 1].map((index) => (
                  <Skeleton key={index} className="h-20 w-full" />
                ))}
              </div>
            ) : messages.length === 0 ? (
              <EmptyState
                title="Kotak masuk kosong."
                description="Email yang masuk akan muncul di sini, diperbarui setiap 5 detik."
              />
            ) : (
              <div className="space-y-3">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className="rounded-neo border-neo-sm border-ink bg-paper p-4 shadow-neo-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-heading text-sm font-bold">{message.from}</p>
                      <span className="font-body text-[11px] text-ink/50">{message.date}</span>
                    </div>
                    <p className="mt-1 font-heading text-sm">{message.subject}</p>
                    {message.preview ? (
                      <p className="mt-1 font-body text-xs text-ink/60">{message.preview}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
