# Production Deployment Guide

> Never deploy without explicit owner approval and verified environment secrets.

## Option A — All-in-One Render Blueprint (Recommended)
`render.yaml` deploys **both** the React frontend (`apps/web/dist`) + Express API (`apps/api`) on a single origin alongside a managed PostgreSQL database (`vong-electronics-db`), ensuring first-party `HttpOnly` cookies and CSRF work cleanly with zero cross-domain CORS issues.

1. Push this folder (`website Vong electronic`) to its own GitHub repository.
2. In the Render Dashboard (or `render blueprints`), connect your GitHub repository using `render.yaml`.
3. Render automatically runs:
   - **Build:** `npm ci && npm --workspace=@vong/shared run build && npm --workspace=@vong/api run db:generate && npm --workspace=@vong/api run build && npm --workspace=@vong/web run build`
   - **Start:** `npm run db:migrate && npm run db:seed && npm --workspace=@vong/api run start`
4. Optional Environment Variables in Render Service Settings:
   - **Initial Admin Bootstrap:** `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, `ADMIN_BOOTSTRAP_NAME` (set before first boot so `db:seed` creates your owner Administrator account; remove or rotate after login).
   - **Persistent Cloud Uploads (Recommended over ephemeral local disk):**
     - `STORAGE_DRIVER=supabase`
     - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`
   - **Bakong KHQR (Optional):** `BAKONG_API_BASE_URL`, `BAKONG_API_TOKEN`, `BAKONG_MERCHANT_ID`, `BAKONG_WEBHOOK_SECRET`
   - **Telegram Notifications (Optional):** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`
   - **SMTP Email / Password Reset (Optional):** `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

---

## Option B — Split Hosting (Vercel Frontend + Render API)
1. Deploy `apps/api` + PostgreSQL on Render with `CORS_ORIGIN=https://your-domain.com` and `APP_BASE_URL=https://your-domain.com`.
2. Deploy `apps/web` on Vercel using `vercel.json` and set `VITE_API_URL=https://api.your-domain.com/api` and `VITE_SITE_URL=https://your-domain.com`.
3. Bind a custom domain (or API subdomain under the same apex domain) with HTTPS enabled so `SameSite=Lax` + `Secure` session cookies work cleanly.
