# <img src="public/logo/z-halftone.svg" width="42" align="absmiddle" /> ZynexNumber

> **Built with Neobrutalism × Manga.**  
> The displayed product name is environment-driven through `NEXT_PUBLIC_APP_NAME`; the repository folder and package identifier are not used as UI branding.

A responsive Indonesian-language panel for virtual-number sessions, OTP monitoring, and temporary inbox workflows. Provider credentials remain on the server and browser requests are routed through authenticated Next.js endpoints.

## Product preview

| Area | Visual direction |
|---|---|
| Landing | Dark Vanta NET hero, yellow CTA, manga-inspired feature panels |
| Login & Register | Compact cream forms, heavy ink borders, speech-bubble errors |
| Dashboard | Service selector, active number cards, countdown and live OTP state |
| Riwayat | Filterable history cards with status and OTP details |
| Temp Mail | Email generator, inbox stream and previous addresses |
| Pengaturan | Account identity and provider information |

Screenshots can be added to `docs/screenshots/` and linked here when captured from a configured deployment.

## Features

- Google OAuth and username/email credentials authentication.
- Password hashing with bcrypt cost factor 12.
- Provider API proxy with server-only bearer token, timeout and response validation.
- Virtual-number request flow with persisted order lifecycle.
- OTP polling while an order remains active.
- Countdown, release, cancellation and order history.
- Temporary email generation, inbox polling and provider history.
- Scheduled expiration cleanup through Vercel Cron.
- Responsive neobrutalism interface with manga panel details.

## Technology

| Layer | Technology |
|---|---|
| Application | Next.js 14 App Router, React 18, TypeScript |
| Styling | Tailwind CSS, custom neobrutalism UI primitives |
| Authentication | Auth.js / NextAuth v5, Google, Credentials |
| Database | Neon PostgreSQL, Prisma ORM |
| Client data | SWR |
| Motion | Motion for React, Lenis, Vanta.js NET |
| Validation | Zod |
| Password security | bcryptjs |

## Architecture

```text
Browser
  │  Session cookie + same-origin requests
  ▼
Next.js App Router
  ├── Auth.js routes ───────────────► Prisma / Neon
  ├── Authenticated /api/nokos/* ──► lib/numberpanel.ts
  ├── Authenticated /api/mail/* ───► lib/numberpanel.ts
  └── /api/cron/expire ────────────► Prisma / Neon
                                      │
                                      ▼
                                NumberPanel API
                         Authorization: Bearer API_KEY
```

The NumberPanel key is read only by server-side code. Never prefix it with `NEXT_PUBLIC_`.

## Environment variables

| Variable | Required | Description |
|---|---:|---|
| `NEXT_PUBLIC_APP_NAME` | No | UI brand name; defaults to `ZynexNumber` |
| `NEXTAUTH_URL` | Yes | Canonical application URL |
| `NEXTAUTH_SECRET` | Yes | Auth.js signing/encryption secret |
| `GOOGLE_CLIENT_ID` | For Google | OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | For Google | OAuth client secret |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string |
| `NUMBERPANEL_API_KEY` | For provider | NumberPanel bearer token |
| `NUMBERPANEL_BASE_URL` | No | Provider base URL; defaults to `https://numberpanel.tech` |
| `CRON_SECRET` | For cron | Secret used by the expiration endpoint |

Create a local environment file:

```bash
cp .env.example .env
```

Generate a secret:

```bash
openssl rand -base64 32
```

## Local setup

1. Install Node.js 20 or later and Git.
2. Clone the repository and enter its directory.
3. Install dependencies.
4. Fill in `.env` with Neon, Auth.js, Google and NumberPanel settings.
5. Generate the Prisma client and apply the database migration.
6. Start the development server.

```bash
git clone <your-repository-url>
cd zynexnumber
npm install
npx prisma migrate dev --name init
npm run dev
```

Open `http://localhost:3000`.

## Neon PostgreSQL setup

1. Create a project at [Neon](https://neon.tech/) and select a region close to your deployment.
2. Open the project dashboard, select **Connect**, and copy the pooled or direct connection string. Include `sslmode=require`.
3. Set the string as `DATABASE_URL`, then run `npx prisma migrate dev --name init`.

For serverless deployments, use Neon's pooled connection string for the runtime. Keep credentials private.

## Google OAuth setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Configure the OAuth consent screen and add the required test users while the app is in testing.
3. Create an OAuth Client ID with application type **Web application**.
4. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`.
5. For production, add `https://YOUR_DOMAIN/api/auth/callback/google`.
6. Copy the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

Google sign-in is shown only when both OAuth variables are configured.

## NumberPanel provider setup

1. Sign in to your NumberPanel provider account.
2. Open its API documentation/account area and create or reveal an API key.
3. Confirm that the account has access to the services, countries, number requests, OTP, release and mail endpoints used by this application.
4. Set the key in `NUMBERPANEL_API_KEY` on the server environment.
5. Keep `NUMBERPANEL_BASE_URL` set to the provider's API origin.
6. Restart the app and test the services endpoint after signing in.

This integration expects the provider endpoint paths and JSON response shapes represented in `lib/numberpanel.ts`. Provider plans and endpoint response fields can vary; adjust the typed adapters if the provider publishes a different contract. The application does not fabricate inventory or OTP messages.

## Deploy to Vercel

1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Add every required environment variable in **Project → Settings → Environment Variables** for Preview and Production as appropriate.
4. Set `NEXTAUTH_URL` to the production domain and generate a strong `NEXTAUTH_SECRET`.
5. Add the production Google OAuth callback URI in Google Cloud Console.
6. Confirm `DATABASE_URL`, `NUMBERPANEL_API_KEY`, `NUMBERPANEL_BASE_URL`, and `CRON_SECRET` are configured.
7. Deploy. The included `vercel.json` schedules `/api/cron/expire` every minute.
8. Redeploy after changing environment variables.

Run Prisma migrations as a deployment step before serving traffic:

```bash
npx prisma migrate deploy
```

The cron endpoint requires `Authorization: Bearer $CRON_SECRET`. Vercel Cron supports the configured schedule on eligible plans; confirm your plan's cron frequency limits before relying on one-minute execution.

## API reference

All listed endpoints require an authenticated session, except the Auth.js endpoints and the cron endpoint which uses its own secret.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/nokos/services` | Provider service catalog |
| GET | `/api/nokos/countries?service=` | Country catalog |
| POST | `/api/nokos/request` | Request a number and persist an order |
| GET | `/api/nokos/otp?number=` | Retrieve latest OTP and update order |
| POST | `/api/nokos/release` | Release an active number |
| POST | `/api/nokos/cancel` | Cancel an active number |
| GET | `/api/nokos/my-numbers` | Current user's active orders |
| GET | `/api/nokos/history` | Completed and expired orders |
| GET | `/api/mail/domains` | Available temporary-mail domains |
| POST | `/api/mail/generate` | Generate a temporary email |
| GET | `/api/mail/messages?email=` | Read messages for an address |
| GET | `/api/mail/history` | Provider email history |
| GET | `/api/cron/expire` | Expire overdue orders; cron secret required |
| GET/POST | `/api/auth/*` | Auth.js handlers |
| POST | `/api/auth/register` | Create a credentials account |

## Database model

```text
User
 ├── id (PK)
 ├── username (unique)
 ├── email (unique)
 ├── provider
 ├── passwordHash (nullable for Google accounts)
 └── orders ───────────────┐
                           │ one-to-many
                           ▼
                         Order
                          ├── id (PK)
                          ├── userId (FK → User.id)
                          ├── service / country / number
                          ├── status
                          ├── otpCode / otpMessage
                          └── expiresAt / releasedAt
```

Order statuses: `ACTIVE`, `OTP_RECEIVED`, `EXPIRED`, `RELEASED`, `CANCELLED`.

## Security notes

- NumberPanel API keys are accessed only by server-side modules and never returned to client components.
- Passwords are hashed with bcrypt cost 12; plaintext passwords are not stored.
- Dashboard pages and internal provider routes require an authenticated session.
- Cron cleanup requires a dedicated bearer secret.
- Validate provider account permissions and comply with the provider's and destination services' terms.
- Use HTTPS in production and rotate leaked secrets immediately.

## Folder structure

```text
.
├── app/
│   ├── api/                 # Auth, provider proxy, cron and registration
│   ├── dashboard/           # Dashboard, history, temporary mail, settings
│   ├── login/
│   ├── register/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                  # Customized neobrutalism primitives
│   ├── gacha-dashboard.tsx
│   ├── dashboard-shell.tsx
│   ├── landing-effects.tsx
│   └── vanta-hero.tsx
├── lib/                     # Environment, database, provider client
├── prisma/schema.prisma
├── public/logo/             # Four Z manga marks
├── auth.ts
├── middleware.ts
├── vercel.json
└── README.md
```

## License

This project is provided as a private starter implementation. Add an explicit license file before redistributing or publishing it as open source.

---

**Built with Neobrutalism × Manga.**
