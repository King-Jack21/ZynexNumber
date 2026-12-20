/** Fetcher standar untuk SWR: melempar Error berisi pesan bahasa Indonesia. */
export async function fetcher<T = unknown>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message ?? "Gagal memuat data. Coba lagi sebentar.");
  }
  return body as T;
}
