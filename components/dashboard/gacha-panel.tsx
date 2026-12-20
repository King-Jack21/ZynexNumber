"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Dices } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetcher } from "@/lib/fetcher";
import type { NpCountryItem, NpServiceItem, OrderItem } from "@/lib/types";

interface GachaPanelProps {
  onGenerated: (order: OrderItem) => void;
}

export function GachaPanel({ onGenerated }: GachaPanelProps) {
  const [service, setService] = useState("");
  const [country, setCountry] = useState("random");
  const [submitting, setSubmitting] = useState(false);

  const { data: servicesData, isLoading: servicesLoading } = useSWR<{ services: NpServiceItem[] }>(
    "/api/nokos/services",
    fetcher,
  );
  const { data: countriesData } = useSWR<{ countries: NpCountryItem[] }>(
    service ? `/api/nokos/countries?service=${encodeURIComponent(service)}` : null,
    fetcher,
  );

  const services = servicesData?.services ?? [];
  const countries = countriesData?.countries ?? [];

  async function handleSubmit() {
    if (!service) {
      toast.error("Pilih layanan dulu sebelum menarik nomor.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/nokos/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, country }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? "Gagal menarik nomor.");

      toast.success("Nomor berhasil ditarik! Pantau kartu di bawah.");
      onGenerated(body.order as OrderItem);
      setCountry("random");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menarik nomor. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dices className="h-5 w-5 text-zy-red" />
          Panel Gacha Nomor
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="service">Layanan</Label>
          {servicesLoading ? (
            <Skeleton className="h-11 w-full" />
          ) : (
            <Select value={service} onValueChange={setService}>
              <SelectTrigger id="service">
                <SelectValue placeholder="Pilih layanan (mis. WhatsApp, Telegram)" />
              </SelectTrigger>
              <SelectContent>
                {services.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                    {typeof item.count === "number" ? ` (${item.count})` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="country">Negara</Label>
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger id="country">
              <SelectValue placeholder="Random (Gacha)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="random">Random (Gacha)</SelectItem>
              {countries.map((item) => (
                <SelectItem key={item.code} value={item.code}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button size="lg" onClick={handleSubmit} disabled={submitting || servicesLoading}>
          <Dices className="h-4 w-4" />
          {submitting ? "Menarik..." : "Gacha Nomor"}
        </Button>
      </CardContent>
    </Card>
  );
}
