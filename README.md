# Unlockzo — unlockzo.in

Anyone signs in with Google, makes a public **creator card**, and posts **drops**: a title, a price
and either a link (Drive, Notion, GitHub, anything) or an uploaded file. Each drop gets a clean share
link — `unlockzo.in/<handle>/<slug>` — to paste under a YouTube video.

**Business model: SaaS, 0% commission.** Creators connect *their own* Razorpay account; buyers pay the
creator directly and Unlockzo never holds that money. Unlockzo earns from creator plans
(Free / Basic ₹59 / Pro ₹199 / Studio ₹599 / Custom, also billed in USD), defined in `src/lib/plans.ts`.
Buyers need no account: they enter an email, pay, and get a private access link (`/a/<token>`).

## Run it locally

Requires Node 20.9+.

```bash
npm install
cp .env.example .env              # set MONGODB_URI (Atlas), BETTER_AUTH_SECRET, ENCRYPTION_KEY, DEV_LOGIN=true
npm run dev                       # http://localhost:3000
```

`.env` is for local development only; keep `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` at
`http://localhost:3000` there. Production values live in Vercel → Settings → Environment Variables.
No Atlas yet? `npm run db:local` starts a throwaway MongoDB on :27017 instead.

With `DEV_LOGIN=true`, the sign-in page shows an email box so you can test without Google.
It is ignored when `NODE_ENV=production`. Free drops work end to end without any keys.

| Command | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` | TypeScript, ESLint |
| `npm run db:local` | Local MongoDB (single-node replica set, data in `.localdb/`) |

## Architecture

```
Browser ──► Next.js 16 (App Router, Cache Components) on Vercel
            ├─ /                       landing (static shell)
            ├─ /login, /onboarding     Google sign-in → complete profile (name, handle, phone…)
            ├─ /dashboard[/new|/posts/:id|/profile]   creator tools
            ├─ /dashboard/payments     creator connects their Razorpay (PayU, Cashfree: coming soon)
            ├─ /dashboard/plan         plan, every usage meter, change / cancel plan
            ├─ /pricing                public plans + Custom request form
            ├─ /library                everything a signed-in user has unlocked (incl. guest buys, same email)
            ├─ /a/:token, /a           a buyer's private access page · "Find my purchases" (email)
            ├─ /:handle                public creator card
            ├─ /:handle/:slug          drop page + checkout (+ opengraph-image for WhatsApp/Telegram previews)
            └─ /api
               ├─ auth/[...all]        Better Auth (Google)
               ├─ uploads              presigned PUT → private Cloudflare R2 (≤ 10 MB, type allow-list)
               ├─ checkout             guest or signed-in; checks plan limits; order on the CREATOR's Razorpay
               ├─ checkout/verify      verifies with the creator's secret → order paid → access token
               ├─ billing/subscribe    creator plan → Razorpay Subscription on Unlockzo's account
               ├─ billing/verify       confirms the subscription after Checkout
               ├─ webhooks/creator/:id optional per-creator webhook (their dashboard) → unlocks orders
               ├─ leads                Custom-plan requests → DB + email to SALES_EMAIL
               ├─ webhooks/razorpay    Unlockzo's account: subscription.* events → creator's plan
               ├─ access/:postId       signed-in buyer → redirect to link, or 5-minute R2 download URL
               ├─ open/:token          same, for a guest's private access link
               └─ access/recover       emails all access links for an address (rate-limited)
MongoDB Atlas: users/sessions/accounts (Better Auth), profiles, posts, orders
```

- **No files on your servers.** Links stay where the creator keeps them; uploads go browser → R2
  directly. The bucket is private; buyers only ever get a 5-minute signed URL.
- **The link/file key never reaches the browser** until `/api/access` confirms the buyer paid.
- **Lists are paginated** (`?page=n`): dashboard 10, creator page 12, library 12. Dashboard totals
  are aggregated across all drops, not just the visible page.
- **Payments are idempotent**: the Checkout callback and the webhook both call `markOrderPaid`,
  which only flips `created → paid` once.
- **Plans & limits** (`src/lib/plans.ts`, `src/lib/billing.ts`): paid drops, downloads per period
  (one buyer unlocking one drop; resets each billing period, calendar month on Free), max file size
  and storage are enforced in checkout, uploads and post actions. At a limit new unlocks pause;
  existing buyers keep access. Usage emails go out at 80% and 100%.
- **Creator gateways** (`src/lib/gateway.ts`): Key Secrets are validated with Razorpay, then stored
  AES-256-GCM encrypted with `ENCRYPTION_KEY` and never sent to the browser. If a buyer closes the tab
  after paying, the creator webhook or "Find my purchases" (which re-checks pending orders with the
  creator's Razorpay) still unlocks it.

Code map: `src/lib` (env, mongo, auth, data, r2, razorpay, validators), `src/actions` (server
actions), `src/components` (`ticket.tsx` and `creator-card.tsx` are the core visuals),
`src/proxy.ts` (redirects signed-out visitors away from private pages).

## Going live

1. **MongoDB Atlas** — free M0 cluster → `MONGODB_URI`.
2. **Google OAuth** — Google Cloud Console → OAuth client (Web). Redirect URI:
   `https://unlockzo.in/api/auth/callback/google` → `GOOGLE_CLIENT_ID/SECRET`.
3. **Razorpay (your account, for plan billing)** — keys → `RAZORPAY_KEY_ID/SECRET`. Enable
   **Subscriptions** and, for USD plans, **International payments**. Webhook to
   `https://unlockzo.in/api/webhooks/razorpay` with all `subscription.*` events →
   `RAZORPAY_WEBHOOK_SECRET`. Razorpay plans are created automatically on first subscribe.
   Set `ENCRYPTION_KEY` (`openssl rand -base64 32`) and never change it afterwards.
4. **Resend** (optional, recommended) — API key → `RESEND_API_KEY`; verify your domain and set
   `EMAIL_FROM`. Without it, buyers still get their link on screen, but nothing is emailed.
5. **Cloudflare R2** (optional, for uploads) — private bucket + API token → `R2_*`. Add a CORS rule
   allowing `PUT` from `https://unlockzo.in` with header `content-type`.
6. **Vercel** — import the folder, set the env vars from `.env.example`, `NEXT_PUBLIC_SITE_URL` and
   `BETTER_AUTH_URL` = `https://unlockzo.in`, then add the domain.
7. Review `src/app/legal/[doc]/page.tsx` (terms, privacy, refunds, grievance officer) with a
   professional before taking payments.
