<div align="center">

<img src="./public/logo/z-halftone.svg" alt="Logo halftone Z" width="96" height="96" />

# Nama Aplikasi (Env-Driven)

> Nama aplikasi dibaca dari environment variable `NEXT_PUBLIC_APP_NAME` (lihat `.env.example`).
> Tidak ada nama yang di-hardcode di source; seluruh navbar, footer, dan metadata memakai helper `lib/env.ts`.

**Built with Neobrutalism × Manga**

Nomor OTP sekali pakai (nokos) bergacha, email sementara, dan pantau OTP real-time — dengan UI border tebal, hard shadow, halftone dot, dan panel manga.

</div>

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Pratinjau Halaman (Placeholder)](#pratinjau-halaman-placeholder)
- [Tech Stack](#tech-stack)
- [Arsitektur](#arsitektur)
- [Environment Variables](#environment-variables)
- [Cara Menjalankan Lokal](#cara-menjalankan-lokal)
- [Setup Neon Postgres (3 Langkah)](#setup-neon-postgres-3-langkah)
- [Setup Google OAuth](#setup-google-oauth)
- [Setup NumberPanel API Key](#setup-numberpanel-api-key)
- [Deploy ke Vercel](#deploy-ke-vercel)
- [Referensi API Routes](#referensi-api-routes)
- [Skema Database](#skema-database)
- [Keamanan](#keamanan)
- [Struktur Folder](#struktur-folder)
- [Lisensi](#lisensi)

---

## Fitur Utama

- **Gacha Nokos** — pilih layanan dan negara (default Random), tarik nomor aktif 20 menit lewat provider NumberPanel.
- **OTP Real-time** — polling SWR setiap 3 detik selama kartu aktif; kode OTP tampil besar dengan tombol salin.
- **Kartu Nomor Interaktif** — countdown 20:00, badge status, aksi Batal, Release, dan Re-roll dengan dialog konfirmasi.
- **Temp Mail** — generate email sementara, pilih domain, inbox dipantau tiap 5 detik, plus riwayat mailbox.
- **Dua Metode Masuk** — Google OAuth dan Credentials (username ATAU email + password), dengan penolakan khusus untuk akun Google-only.
- **Riwayat Lengkap** — filter status OTP_RECEIVED, EXPIRED, RELEASED, CANCELLED.
- **Proteksi Middleware** — seluruh `/dashboard/*` wajib sesi aktif; API internal wajib user terautentikasi.
- **Cron Expire** — Vercel Cron tiap 1 menit menandai nomor kedaluwarsa secara otomatis.
- **UI Neobrutalism × Manga** — border 3–4px hitam, hard shadow 6px, palet kuning/merah/biru/krim, halftone dots, speed lines, balon ucapan untuk error.
- **Responsif Mobile-first** — sidebar desktop berubah menjadi bottom navigation di 320px.

---

## Pratinjau Halaman (Placeholder)

> Folder `docs/screenshots/` dikosongkan untuk screenshot produksi. Deskripsi tiap halaman berikut menjadi panduan pengambilan gambar.

- **`/` Landing page** — hero hitam dengan jaringan Vanta NET kuning, judul "Terima OTP Tanpa Nomor Asli" bergaris bawah coretan tangan, tombol kuning "Masuk", grid 4 kartu fitur, 3 panel manga "Cara Kerja", satu kartu harga gratis, footer logo solid.
- **`/login`** — kartu tengah dengan tab "Google" | "Username / Email", tombol biru "Masuk dengan Google", form identitas + password, error tampil sebagai balon ucapan merah.
- **`/register`** — kartu dengan field Nama, Username, Email, Password; validasi zod tiap field dengan balon error.
- **`/dashboard`** — panel gacha (dropdown layanan + negara, tombol "Gacha Nomor"), kartu nomor dengan countdown dan badge status, kartu hijau saat OTP masuk.
- **`/dashboard/history`** — daftar kartu riwayat dengan filter status; kartu hijau bila menyimpan OTP.
- **`/dashboard/tempmail`** — kolom kiri pembuat email + riwayat, kolom kanan kotak pesan yang diperbarui otomatis.
- **`/dashboard/settings`** — kartu profil dengan avatar, username, email, badge metode login, tombol keluar merah.

---

## Tech Stack

| Kategori | Teknologi | Versi yang dipin |
| --- | --- | --- |
| Framework | Next.js (App Router) | `14.2.15` |
| Bahasa | TypeScript | `^5.7.3` |
| Autentikasi | NextAuth v5 (Auth.js), Google + Credentials | `5.0.0-beta.25` |
| ORM / DB | Prisma + Neon Postgres | `prisma ^5.22.0` |
| Styling | Tailwind CSS + Radix UI (shadcn-style, custom neobrutal) | `tailwindcss ^3.4.17` |
| Polling data | SWR | `^2.2.5` |
| Animasi | Motion (`motion/react`) | `^11.15.0` |
| Smooth scroll | Lenis (landing saja) | `^1.1.18` |
| Hero background | Vanta.js NET + three.js | `vanta ^0.5.24` |
| Password hash | bcryptjs (cost 12) | `^2.4.3` |
| Validasi | zod | `^3.24.1` |
| Deploy | Vercel (serverless functions + Cron) | — |

---

## Arsitektur

```
┌────────────────────────────┐        ┌──────────────────────────────────┐        ┌────────────────────┐
│ Browser (React Client)      │        │ Next.js 14 Server Runtime        │        │ NumberPanel API    │
│                             │        │                                  │        │ (external)         │
│  Landing / Login /          │  fetch │  Route Handlers (keynya server)  │  HTTPS │                    │
│  Dashboard (SWR polling) ───├──────► │  /api/nokos/*  /api/mail/*       ├──────► │ /api/services      │
│                             │ ◄───── │  /api/auth/*  /api/cron/*        │ ◄───── │ /api/request_number│
│  Tidak ada API key di UI    │  data  │  Prisma ──► Neon Postgres        │  data  │ /api/latest_otp    │
└────────────────────────────┘        └──────────────────────────────────┘        │ /api/mail/*        │
                                                                                   └────────────────────┘
```

Alur singkat:

1. Browser hanya memanggil route internal `/api/nokos/*` dan `/api/mail/*`.
2. Route internal menyuntikkan `Authorization: Bearer {NUMBERPANEL_API_KEY}` ke provider.
3. Data hasil dipetakan ke skema Prisma (`Order`) sebelum dikembalikan ke klien.
4. Cron tiap menit membersihkan order `ACTIVE` yang melewati `expiresAt`.

---

## Environment Variables

Salin `.env.example` menjadi `.env` dan isi nilainya.

| Variable | Wajib | Deskripsi |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | Ya | Nama aplikasi yang dirender di UI (aman dibaca klien). |
| `NEXTAUTH_URL` | Ya (lokal) | Base URL aplikasi, mis. `http://localhost:3000`. |
| `NEXTAUTH_SECRET` | Ya | Secret JWT. Buat dengan `openssl rand -base64 32`. |
| `GOOGLE_CLIENT_ID` | Opsional | Client ID Google OAuth; kosongkan jika tab Google dimatikan. |
| `GOOGLE_CLIENT_SECRET` | Opsional | Client secret Google OAuth. |
| `DATABASE_URL` | Ya | Connection string Neon Postgres, wajib memuat `?sslmode=require`. |
| `NUMBERPANEL_API_KEY` | Ya | Bearer key NumberPanel; tidak pernah dikirim ke browser. |
| `NUMBERPANEL_BASE_URL` | Ya | Default `https://numberpanel.tech`. |
| `CRON_SECRET` | Produksi | Rahasia header `x-cron-secret` untuk memproteksi `/api/cron/expire`. |

---

## Cara Menjalankan Lokal

Prasyarat: Node.js 20+ dan akun Neon (atau Postgres lokal).

```bash
# 1. Clone
git clone <repo-kamu> && cd <folder-proyek>

# 2. Install dependency
npm install

# 3. Siapkan environment
cp .env.example .env
# isi DATABASE_URL, NEXTAUTH_SECRET, NUMBERPANEL_API_KEY, dll.

# 4. Siapkan skema database
npx prisma generate
npx prisma migrate dev --name init

# 5. Jalankan development server
npm run dev
# buka http://localhost:3000
```

Build produksi:

```bash
npm run build
npm start
```

---

## Setup Neon Postgres (3 Langkah)

1. Masuk ke [neon.tech](https://neon.tech) → **New Project** → pilih region terdekat.
2. Pada tab **Connection Details**, salin string `postgresql://user:pass@host/db?sslmode=require` ke `DATABASE_URL` di `.env`.
3. Jalankan `npx prisma migrate dev --name init` — tabel `User` dan `Order` dibuat otomatis. Cek data di Neon SQL Editor atau `npx prisma studio`.

---

## Setup Google OAuth

1. Buka [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **Create Project**.
2. **APIs & Services → Credentials → Create OAuth client ID** → tipe **Web application**.
3. Tambah Authorized redirect URI:
   - Lokal: `http://localhost:3000/api/auth/callback/google`
   - Produksi: `https://domain-kamu.vercel.app/api/auth/callback/google`
4. Salin **Client ID** ke `GOOGLE_CLIENT_ID` dan **Client secret** ke `GOOGLE_CLIENT_SECRET`.
5. Pada **OAuth consent screen**, tambahkan akun penguji (Test user) selama mode External.

Pertama kali pengguna Google masuk, baris `User` baru dibuat otomatis dengan `provider = GOOGLE` dan `passwordHash = null` — akun ini ditolak di form password dengan pesan "Akun ini hanya bisa masuk lewat Google".

---

## Setup NumberPanel API Key

1. Daftar / masuk di [numberpanel.tech](https://numberpanel.tech).
2. Buka halaman profil / API, lalu buat **API Key** baru.
3. Salin key ke `NUMBERPANEL_API_KEY` di `.env` (dan Environment Variables Vercel).
4. Pastikan `NUMBERPANEL_BASE_URL` mengikuti dokumentasi provider (default sudah benar).
5. Verifikasi: buka `/dashboard` setelah login; dropdown layanan harus terisi dari `GET /api/nokos/services`.

Key hanya pernah muncul di server route (`lib/numberpanel.ts`), tidak pernah sampai ke bundle klien.

---

## Deploy ke Vercel

1. Push repo ke GitHub/GitLab/Bitbucket.
2. Vercel → **Add New Project** → import repo; framework preset **Next.js** terdeteksi otomatis.
3. Pada **Settings → Environment Variables**, isi seluruh variable wajib (lihat tabel di atas), termasuk `CRON_SECRET`.
4. Deploy. File `vercel.json` sudah mendaftarkan Cron:

```json
{
  "crons": [{ "path": "/api/cron/expire", "schedule": "* * * * *" }]
}
```

5. Cron memanggil route dengan header `x-cron-secret: <CRON_SECRET>` di sisi Vercel; route menolak tanpa secret yang cocok.
6. Jalankan migrasi di database produksi (mis. `npx prisma migrate deploy` dari CI atau shell Neon) sebelum deploy pertama.

Catatan: paket Hobby Vercel membatasi frekuensi Cron; untuk jadwal tiap menit aktif penuh gunakan paket Pro, atau turunkan jadwal di `vercel.json`.

---

## Referensi API Routes

Semua route berikut (kecuali cron) wajib sesi aktif; balasan error berbahasa Indonesia.

| Method | Route | Fungsi |
| --- | --- | --- |
| POST | `/api/auth/register` | Daftar akun credentials; validasi zod + bcrypt cost 12. |
| GET/POST | `/api/auth/[...nextauth]` | Handler NextAuth v5 (Google + Credentials). |
| GET | `/api/nokos/services` | Proxy `getServices` ke provider. |
| GET | `/api/nokos/countries?service=` | Proxy `getCountries`. |
| POST | `/api/nokos/request` | Tarik nomor baru, buat `Order` ACTIVE ber-`expiresAt` 20 menit. |
| GET | `/api/nokos/otp?number=` | Polling OTP; bila ditemukan, update order ke `OTP_RECEIVED`. |
| POST | `/api/nokos/release` | Lepas nomor provider, status `RELEASED`. |
| POST | `/api/nokos/cancel` | Lepas nomor provider, status `CANCELLED`. |
| GET | `/api/nokos/my-numbers` | Order aktif milik pengguna. |
| GET | `/api/nokos/history` | Order `OTP_RECEIVED` / `EXPIRED` / `RELEASED` / `CANCELLED`, terbaru dulu. |
| GET | `/api/mail/domains` | Daftar domain email sementara. |
| POST | `/api/mail/generate` | Buat mailbox baru (domain opsional). |
| GET | `/api/mail/messages?email=` | Isi inbox mailbox. |
| GET | `/api/mail/history` | Daftar mailbox yang pernah dibuat. |
| GET | `/api/cron/expire` | Tandai order `ACTIVE` kedaluwarsa; proteksi `x-cron-secret`. |

---

## Skema Database

```
┌──────────────────────┐                         ┌──────────────────────────────┐
│ User                  │                         │ Order                         │
├──────────────────────┤                         ├──────────────────────────────┤
│ id          PK cuid  │◄──────────┐          │ id            PK cuid          │
│ name          ?      │           │          │ userId        FK -> User.id    │
│ username    unique   │           │          │ service                       │
│ email      unique   │           └────────────│ country                       │
│ emailVerified ?     │                          │ number                        │
│ passwordHash  ?      │                          │ status  (OrderStatus enum)    │
│ image         ?      │                          │ otpCode        ?              │
│ provider    enum     │                          │ otpMessage     ?              │
│ createdAt           │                          │ otpReceivedAt  ?              │
│ updatedAt           │                          │ expiresAt                     │
└──────────────────────┘                          │ releasedAt     ?              │
                                                 │ createdAt / updatedAt         │
                                                 └──────────────────────────────┘

OrderStatus:  ACTIVE | OTP_RECEIVED | EXPIRED | RELEASED | CANCELLED
AuthProvider: GOOGLE | CREDENTIALS

Index: (userId, status) pada Order, (number) pada Order.
```

---

## Keamanan

- **API key server-only** — `NUMBERPANEL_API_KEY` hanya dibaca oleh route handler di Node runtime; bundle klien tidak pernah memuatnya.
- **Password ter-hash** — `bcrypt.hash(password, 12)`; login memakai `bcrypt.compare`; akun Google (`passwordHash = null`) ditolak di Credentials provider.
- **Proteksi route** — `middleware.ts` mengalihkan `/dashboard/*` tanpa sesi ke `/login?callbackUrl=...`; setiap API internal memanggil `requireUser()`.
- **Cron privat** — `/api/cron/expire` memvalidasi `x-cron-secret` / Bearer `CRON_SECRET`.
- **Validasi ganda** — skema zod dipakai di klien (form) dan server (route register / request nomor).
- **Timeout provider** — klien NumberPanel memakai `AbortController` 15 detik dan menolak JSON yang rusak dengan `Result` discriminated union.

---

## Struktur Folder

```
.
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── auth/register/route.ts
│   │   ├── nokos/{services,countries,request,otp,release,cancel,my-numbers,history}/route.ts
│   │   ├── mail/{domains,generate,messages,history}/route.ts
│   │   └── cron/expire/route.ts
│   ├── dashboard/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── history/page.tsx
│   │   ├── tempmail/page.tsx
│   │   └── settings/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                 # komponen gaya shadcn, di-restyle neobrutal
│   ├── landing/            # navbar, hero (Vanta), fitur, cara kerja, harga, footer
│   ├── dashboard/          # shell, panel gacha, kartu order, temp mail, tombol keluar
│   └── shared/             # logo, tombol salin, balon ucapan, dialog konfirmasi
├── lib/
│   ├── env.ts              # validasi env dengan zod (sumber appName)
│   ├── db.ts               # PrismaClient singleton
│   ├── numberpanel.ts      # klien provider server-only + Result<T,E>
│   ├── session.ts          # guard requireUser + TTL order
│   ├── validations.ts      # skema zod
│   ├── fetcher.ts          # fetcher SWR
│   ├── types.ts
│   └── utils.ts            # cn(), formatCountdown()
├── prisma/schema.prisma
├── public/logo/            # z-solid, z-halftone, z-speed, z-panel (SVG)
├── types/                  # augmentasi next-auth, deklarasi vanta
├── auth.ts / auth.config.ts
├── middleware.ts
├── vercel.json
└── .env.example
```

---

## Lisensi

Proyek ini disediakan untuk keperluan pengembangan dan portofolio. Silakan fork dan modifikasi sesuai kebutuhan; patuhi ketentuan layanan NumberPanel saat memakai API pihak ketiga.

---

<div align="center">

**Built with Neobrutalism × Manga** — border tebal, shadow keras, dan sedikit kekacauan halftone.

</div>
