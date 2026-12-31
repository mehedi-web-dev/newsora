# Newsora — Production Deployment Guide (Vercel + MongoDB Atlas + Cloudinary)

This guide covers deploying **Newsora** to production on Vercel. Never commit `.env` or real credentials to Git.

---

## 1. MongoDB Atlas Setup

1. Create a MongoDB Atlas project and cluster (M0/M2+ for staging/preview, M10+ recommended for production).
2. Create a dedicated database user with `readWrite` permissions scoped to the `newsora` database (avoid `atlasAdmin` for runtime).
3. Enable TLS/SRV connection strings (`mongodb+srv://...`).

## 2. Database Network Access

- Because Vercel serverless functions use dynamic IP addresses, add `0.0.0.0/0` (or configure Vercel Secure Compute / Atlas Private Endpoint on Enterprise plans) under **Network Access** in Atlas, paired with strong database credentials and TLS.

## 3. Production Environment Variables

Configure these variables in Vercel (**Project Settings → Environment Variables**):

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas SRV connection string |
| `SESSION_SECRET` | Yes | Random 32+ character secret (`openssl rand -hex 32`) |
| `APP_URL` | Yes | Canonical HTTPS origin (e.g., `https://newsora.example`) |
| `CRON_SECRET` | Yes | Random 32+ character secret for Vercel Cron authorization |
| `CLOUDINARY_CLOUD_NAME` | For Media | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For Media | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For Media | Server-side only; never prefix with `NEXT_PUBLIC_` |
| `ENABLE_DEMO_FALLBACK` | Yes | Set to `false` in Production and Preview |

Run the secret-free preflight check locally before provisioning:

```bash
npm run env:check
```

## 4. Secure Initial Super Admin Provisioning

Newsora does **not** use default admin credentials or environment-based admin passwords. Provision the first `SUPER_ADMIN` once from a trusted operator terminal connected to your target `MONGODB_URI`:

```bash
npm run admin:create
```

- Prompts interactively for **Name**, **Email**, and masked **Password** (minimum 12 characters).
- Uses an atomic `SystemSetupLock` (`super_admin_setup`) in MongoDB so repeated or concurrent setup attempts are rejected.
- All subsequent staff accounts (`ADMIN`, `EDITOR`, `JOURNALIST`, `CONTRIBUTOR`) must be created inside `/admin/users` by an authenticated `SUPER_ADMIN` or `ADMIN`.

### Optional Demonstration Content Seed

To populate categories, demonstration authors, and bilingual demonstration drafts (`isDemo: true`, `status: "DRAFT"`) idempotently:

```bash
npm run seed
```

## 5. Cloudinary Configuration

1. In Cloudinary, create an API key/secret pair and keep `CLOUDINARY_API_SECRET` server-side only.
2. `POST /api/media` (`action: "sign"`) issues short-lived SHA-1 upload signatures only to authenticated editorial users after validating MIME type (`jpeg`, `png`, `webp`, `avif`) and size (max `5 MB`).
3. `next.config.ts` whitelists `res.cloudinary.com` under `images.remotePatterns`.

## 6. Connect GitHub Repository to Vercel

1. Import `mehedi-web-dev/newsora` in Vercel.
2. Set the production branch to `main`.

## 7. Production vs. Preview vs. Development Environments

- **Development (`.env.local`):** Local or dedicated dev Atlas database, `APP_URL=http://localhost:3000`.
- **Preview:** Separate staging Atlas database and separate `SESSION_SECRET` / `CRON_SECRET` so preview deployments never mutate production data.
- **Production:** Production Atlas cluster, production `APP_URL`, HTTPS-only cookies (`NODE_ENV=production`).

## 8. Build Settings

- **Framework Preset:** Next.js
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Node.js Runtime:** 20.x or 22.x (serverless Node.js runtime; required for Mongoose & `bcryptjs`).

## 9. Domain Configuration

1. Add your primary domain in Vercel (**Project Settings → Domains**).
2. Set `APP_URL` to match the exact HTTPS canonical domain (used for CSRF origin validation).

## 10. Scheduled Publishing Cron Configuration

`vercel.json` schedules:

```json
{
  "crons": [
    {
      "path": "/api/cron/publish-scheduled",
      "schedule": "0 0 * * *"
    }
  ]
}
```

- Vercel automatically sends `Authorization: Bearer <CRON_SECRET>` when invoking `/api/cron/publish-scheduled`.
- Only articles with `status: "SCHEDULED"` and `reviewStatus: "APPROVED"` whose `scheduledAt <= now` are atomically transitioned to `PUBLISHED`.
- **Vercel Plan Note:** The default `0 0 * * *` (daily at 00:00 UTC) schedule is compatible with the **Vercel Hobby** plan, which restricts cron jobs to once per day. Because the endpoint publishes all due approved articles (`scheduledAt <= now`), scheduled articles whose `scheduledAt` falls between runs are automatically published on the daily sweep. On **Vercel Pro**, you may optionally increase the frequency (e.g., `*/5 * * * *`).

## 11. First Deployment Procedure

1. Configure all Production environment variables in Vercel.
2. Run `npm run admin:create` against the production `MONGODB_URI` from a secure operator terminal.
3. Deploy `main` on Vercel and verify build succeeds.

## 12. Post-Deployment Smoke Tests

1. Visit `/bn` and `/en` — confirm `200 OK` and bilingual navigation.
2. Visit `/admin` while signed out — confirm redirect to `/admin/login`.
3. Sign in at `/admin/login` with your provisioned `SUPER_ADMIN` account.
4. Create a draft in `/admin/news/create`, submit for review, approve, and publish.
5. Verify `GET /api/news` returns only `PUBLISHED` articles when unauthenticated.
6. Verify `GET /api/cron/publish-scheduled` without `Authorization` returns `401`.

## 13. Backup & Recovery Recommendations

- Enable **Atlas Continuous Backups** (point-in-time recovery) on your production cluster.
- Retain `AuditLog` and `Media` metadata records; before restoring a snapshot, verify `SystemSetupLock` and active `Session` collections.

---

## 14. Preview Deployment Verification Checklist

Before promoting to Production, deploy a **Vercel Preview** using a separate staging/preview Atlas database and rotated Preview secrets:

- [ ] `/bn` and `/en` homepages load with `200 OK` and `html[lang]` set properly
- [ ] Article detail pages (`/bn/news/[slug]`, `/en/news/[slug]`) render sanitized content, images, and JSON-LD
- [ ] Category archives and `/[locale]/search?q=...` return accurate published-only results
- [ ] `/admin/login` authenticates and redirects unauthenticated `/admin` requests
- [ ] Session cookies are `HttpOnly`, `Secure`, `SameSite=Lax`
- [ ] Bilingual draft → submit → approve → publish workflow updates public pages
- [ ] Cloudinary signed upload & `409 MEDIA_IN_USE` deletion protection work
- [ ] Scheduled publishing rejects past dates (`400`) and transitions future dates to `SCHEDULED`
- [ ] `/sitemap.xml` and `/robots.txt` return valid output using Preview `APP_URL`
- [ ] Responsive layouts verified at `320px`, `375px`, `768px`, `1024px`, `1280px`, `1440px`

## 15. Production Launch Checklist (Requires Explicit Operator Approval)

- [ ] Dedicated Production MongoDB Atlas cluster with `0.0.0.0/0` (or Private Endpoint) and least-privilege `readWrite` user
- [ ] Independent Production `SESSION_SECRET` (32+ chars) and `CRON_SECRET` (32+ chars) — rotated and distinct from local/preview
- [ ] `APP_URL` set to canonical `https://` production domain and `ENABLE_DEMO_FALLBACK=false`
- [ ] Production Cloudinary credentials configured (`CLOUDINARY_API_SECRET` server-side only)
- [ ] Initial Production `SUPER_ADMIN` provisioned once via `npm run admin:create` against Production `MONGODB_URI`
- [ ] Vercel Cron schedule (`vercel.json`) verified against target Vercel plan (`0 0 * * *` daily for Hobby; optionally `*/5 * * * *` on Pro)
- [ ] Atlas Continuous Backups enabled and Vercel instant rollback target identified

---

## Public Website Data Integration Status

The public-facing routes (`/bn`, `/en`, `/[locale]/news/[slug]`, `/[locale]/category/[slug]`, `/[locale]/search`, `/[locale]/author/[slug]`) currently read from the `newsProvider` abstraction (`src/lib/data-access/news-provider.ts`) backed by demonstration data so static/bilingual pages work even without a database connection. Switching `newsProvider` to query `NewsModel` (`status: "PUBLISHED"`) is isolated to `src/lib/data-access/news-provider.ts` and `src/repositories/news.repository.ts`.
