# Installation Guide — VONG ELECTRONICS

## 1. Prerequisites
- **Node.js:** `v22+` (verified on `v24.6.0`)
- **npm:** `v10+`
- **PostgreSQL:** `v15+` or Docker Desktop

## 2. Environment Setup
1. Copy `.env.example` to `.env` in the repository root (and optionally `apps/api/.env` for Prisma CLI):
   ```bash
   cp .env.example .env
   ```
2. Set `DATABASE_URL` and generate a strong `SESSION_SECRET` (minimum 32 random characters).
3. To bootstrap the initial Administrator account on seed, set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` in `.env` before running `npm run db:seed`. Remove those two variables afterwards or keep them out of client configs.

## 3. Install Dependencies & Build Shared Package
```bash
npm install
npm --workspace=@vong/shared run build
npm --workspace=@vong/api run db:generate
```

## 4. Start Local PostgreSQL (Optional via Docker)
```bash
docker compose up -d postgres
```

## 5. Run Migrations & Base Seed
```bash
npm run db:migrate
npm run db:seed
```
The seed populates:
- RBAC roles (`ADMINISTRATOR`, `MANAGER`, `SALES_STAFF`, `REPAIR_TECHNICIAN`) & permissions.
- Official `business_settings` defaults (Phone `098578910`, Telegram, Facebook, Google Maps).
- Product root categories & subcategories (zero fabricated products or reviews).
- Optional initial Administrator account when `ADMIN_BOOTSTRAP_*` variables are set.

## 6. Run Development Servers
Terminal 1 (API):
```bash
npm run dev:api
```
Terminal 2 (Frontend):
```bash
npm run dev:web
```
Frontend runs on `http://localhost:5173` and proxies `/api` and `/uploads` to `http://localhost:4000`.
