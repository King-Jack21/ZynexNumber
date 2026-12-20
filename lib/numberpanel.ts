import { numberpanelConfig } from "@/lib/env";

/* ------------------------------------------------------------------ */
/* Tipe hasil: discriminated union agar error tidak pernah tercampur  */
/* ------------------------------------------------------------------ */

export type ApiError = {
  kind: "http" | "timeout" | "parse" | "network";
  message: string;
  status?: number;
};

export type Result<T, E = ApiError> = { ok: true; data: T } | { ok: false; error: E };

/* ------------------------------------------------------------------ */
/* Tipe data NumberPanel (bentuk longgar, field aman dipakai di UI)   */
/* ------------------------------------------------------------------ */

export interface NpService {
  id: string;
  name: string;
  count?: number;
}

export interface NpCountry {
  code: string;
  name: string;
  count?: number;
}

export interface NpNumber {
  number: string;
  service: string;
  country: string;
}

export interface NpOtp {
  otp: string;
  message: string;
  date?: string;
}

export interface NpMailMessage {
  id: string;
  from: string;
  subject: string;
  date: string;
  preview?: string;
}

export interface NpMailbox {
  email: string;
  domain: string;
  createdAt?: string;
}

/* ------------------------------------------------------------------ */
/* HTTP internal                                                        */
/* ------------------------------------------------------------------ */

const TIMEOUT_MS = 15_000;

async function request<T>(path: string, init?: RequestInit): Promise<Result<T>> {
  if (!numberpanelConfig.apiKey) {
    return {
      ok: false,
      error: { kind: "network", message: "Kunci API NumberPanel belum dikonfigurasi di environment." },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${numberpanelConfig.baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${numberpanelConfig.apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ok: false,
        error: {
          kind: "http",
          status: response.status,
          message: `Layanan NumberPanel mengembalikan ${response.status}. Coba lagi sebentar.`,
        },
      };
    }

    let json: unknown;
    try {
      json = await response.json();
    } catch {
      return {
        ok: false,
        error: { kind: "parse", message: "Respons dari NumberPanel tidak valid (bukan JSON)." },
      };
    }

    return { ok: true, data: json as T };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        ok: false,
        error: { kind: "timeout", message: "Permintaan ke NumberPanel melebihi 15 detik. Coba lagi." },
      };
    }
    return {
      ok: false,
      error: { kind: "network", message: "Tidak terhubung ke NumberPanel. Periksa koneksi internet." },
    };
  } finally {
    clearTimeout(timer);
  }
}

const query = (params: Record<string, string | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, value);
  });
  const suffix = search.toString();
  return suffix ? `?${suffix}` : "";
};

/* ------------------------------------------------------------------ */
/* Endpoint nomor sekali pakai                                          */
/* ------------------------------------------------------------------ */

export async function getServices(): Promise<Result<NpService[]>> {
  const res = await request<{ services?: Record<string, { name?: string; count?: number }> } | NpService[]>(
    "/api/services",
  );
  if (!res.ok) return res;

  const raw = res.data;
  if (Array.isArray(raw)) {
    return { ok: true, data: raw as NpService[] };
  }
  const services = Object.entries(raw.services ?? {}).map(([id, meta]) => ({
    id,
    name: meta.name ?? id,
    count: meta.count,
  }));
  return { ok: true, data: services };
}

export async function getCountries(service?: string): Promise<Result<NpCountry[]>> {
  const res = await request<Record<string, { name?: string; count?: number }> | NpCountry[]>(
    `/api/countries${query({ service })}`,
  );
  if (!res.ok) return res;
  if (Array.isArray(res.data)) return { ok: true, data: res.data as NpCountry[] };
  const countries = Object.entries(res.data ?? {}).map(([code, meta]) => ({
    code,
    name: meta.name ?? code,
    count: meta.count,
  }));
  return { ok: true, data: countries };
}

export async function requestNumber(
  service: string,
  country = "random",
): Promise<Result<NpNumber>> {
  return request<NpNumber>("/api/request_number", {
    method: "POST",
    body: JSON.stringify({ service, country }),
  });
}

export async function getLatestOtp(number: string): Promise<Result<NpOtp | null>> {
  const res = await request<NpOtp | { otp?: NpOtp | string; code?: string; message?: string } | null>(
    `/api/latest_otp${query({ number })}`,
  );
  if (!res.ok) return res;

  const raw = res.data;
  if (!raw || typeof raw !== "object") return { ok: true, data: null };

  const record = raw as Record<string, unknown>;
  if (record.error || record.status === "no_otp") return { ok: true, data: null };

  const otp = typeof record.otp === "string" ? record.otp : ((record.code as string) ?? (record.otpCode as string) ?? "");
  const message = (record.message as string) ?? (record.text as string) ?? "";
  if (!otp) return { ok: true, data: null };

  return { ok: true, data: { otp, message, date: record.date as string | undefined } };
}

export async function getMyNumbers(): Promise<Result<unknown[]>> {
  const res = await request<unknown[] | { numbers?: unknown[] }>("/api/my_numbers");
  if (!res.ok) return res;
  return {
    ok: true,
    data: Array.isArray(res.data) ? res.data : ((res.data as { numbers?: unknown[] }).numbers ?? []),
  };
}

export async function getMyOtps(number?: string, limit?: number): Promise<Result<unknown[]>> {
  const res = await request<unknown[] | { otps?: unknown[] }>(
    `/api/my_otps${query({ number, limit: limit ? String(limit) : undefined })}`,
  );
  if (!res.ok) return res;
  return {
    ok: true,
    data: Array.isArray(res.data) ? res.data : ((res.data as { otps?: unknown[] }).otps ?? []),
  };
}

export async function releaseNumber(number: string): Promise<Result<{ released: boolean }>> {
  return request<{ released: boolean }>("/api/release_number", {
    method: "POST",
    body: JSON.stringify({ number }),
  });
}

/* ------------------------------------------------------------------ */
/* Endpoint email sementara                                            */
/* ------------------------------------------------------------------ */

export async function mailDomains(): Promise<Result<string[]>> {
  const res = await request<string[] | { domains?: string[] }>("/api/mail/domains");
  if (!res.ok) return res;
  const raw = res.data;
  return {
    ok: true,
    data: Array.isArray(raw) ? raw : ((raw as { domains?: string[] }).domains ?? []),
  };
}

export async function mailGenerate(domain?: string): Promise<Result<NpMailbox>> {
  return request<NpMailbox>("/api/mail/generate", {
    method: "POST",
    body: JSON.stringify({ domain }),
  });
}

export async function mailHistory(): Promise<Result<NpMailbox[]>> {
  const res = await request<NpMailbox[] | { history?: NpMailbox[] }>("/api/mail/history");
  if (!res.ok) return res;
  const raw = res.data;
  return {
    ok: true,
    data: Array.isArray(raw) ? raw : ((raw as { history?: NpMailbox[] }).history ?? []),
  };
}

export async function mailMessages(email: string): Promise<Result<NpMailMessage[]>> {
  const res = await request<NpMailMessage[] | { messages?: NpMailMessage[] }>(
    `/api/mail/messages${query({ email })}`,
  );
  if (!res.ok) return res;
  const raw = res.data;
  return {
    ok: true,
    data: Array.isArray(raw) ? raw : ((raw as { messages?: NpMailMessage[] }).messages ?? []),
  };
}
