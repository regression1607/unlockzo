# Unlockzo — unlockzo.in

Anyone signs in with Google, makes a public **creator card**, and posts **drops**: a title, a price
and either a link (Drive, MEGA, Notion, anything) or an uploaded file up to 10 MB. Each drop gets a
clean share link — `unlockzo.in/<handle>/<slug>` — to paste under a YouTube video. Buyers sign in,
pay with Razorpay (UPI, cards, netbanking) and the drop unlocks in their library.

## Run it locally

Requires Node 20.9+.

```bash
npm install
cp .env.example .env.local        # then set BETTER_AUTH_SECRET (openssl rand -base64 32) and DEV_LOGIN=true
npm run db:local                  # terminal 1 — MongoDB on :27017, no install needed
npm run dev                       # terminal 2 — http://localhost:3000
```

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
            ├─ /library                everything a user has unlocked
            ├─ /:handle                public creator card
            ├─ /:handle/:slug          drop page + checkout (+ opengraph-image for WhatsApp/Telegram previews)
            └─ /api
               ├─ auth/[...all]        Better Auth (Google)
               ├─ uploads              presigned PUT → private Cloudflare R2 (≤ 10 MB, type allow-list)
               ├─ checkout             creates Razorpay order (+ Route transfer to the creator)
               ├─ checkout/verify      verifies Checkout signature → order paid
               ├─ webhooks/razorpay    verifies webhook signature → order paid (source of truth)
               └─ access/:postId       paid? → redirect to link, or 5-minute R2 download URL
MongoDB Atlas: users/sessions/accounts (Better Auth), profiles, posts, orders
```

- **No files on your servers.** Links stay where the creator keeps them; uploads go browser → R2
  directly. The bucket is private; buyers only ever get a 5-minute signed URL.
- **The link/file key never reaches the browser** until `/api/access` confirms the buyer paid.
- **Payments are idempotent**: the Checkout callback and the webhook both call `markOrderPaid`,
  which only flips `created → paid` once.
- **Creator payouts** use Razorpay Route: if a creator's profile has `razorpayAccountId` (a linked
  account `acc_…`), each order carries a transfer of their share, held for `PAYOUT_HOLD_DAYS`.

Code map: `src/lib` (env, mongo, auth, data, r2, razorpay, validators), `src/actions` (server
actions), `src/components` (`ticket.tsx` and `creator-card.tsx` are the core visuals),
`src/proxy.ts` (redirects signed-out visitors away from private pages).

## Going live

1. **MongoDB Atlas** — free M0 cluster → `MONGODB_URI`.
2. **Google OAuth** — Google Cloud Console → OAuth client (Web). Redirect URI:
   `https://unlockzo.in/api/auth/callback/google` → `GOOGLE_CLIENT_ID/SECRET`.
3. **Razorpay** — keys → `RAZORPAY_KEY_ID/SECRET`. Webhook to `https://unlockzo.in/api/webhooks/razorpay`
   with `payment.captured` and `order.paid` → `RAZORPAY_WEBHOOK_SECRET`. Ask Razorpay to enable
   **Route** for creator payouts, then onboard creators as linked accounts.
4. **Cloudflare R2** (optional, for uploads) — private bucket + API token → `R2_*`. Add a CORS rule
   allowing `PUT` from `https://unlockzo.in` with header `content-type`.
5. **Vercel** — import the folder, set the env vars from `.env.example`, `NEXT_PUBLIC_SITE_URL` and
   `BETTER_AUTH_URL` = `https://unlockzo.in`, then add the domain.
6. Review `src/app/legal/[doc]/page.tsx` (terms, privacy, refunds, grievance officer) with a
   professional before taking payments.
