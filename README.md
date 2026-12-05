# VONG ELECTRONICS — Platform Documentation

**ហាងលក់កង់អាគុយ និងជួសជុលកង់អាគុយគ្រប់ប្រភេទ។**  
*Your Trusted Electric Bicycle Sales & Repair Center (Cambodia).*

## Official Business Contact
- **Phone:** `098578910`
- **Telegram:** https://t.me/kreusna4015
- **Facebook:** https://www.facebook.com/share/1dkvNYbxwT/?mibextid=wwXIfr
- **Google Maps:** https://maps.app.goo.gl/maEm3ShJ6N5FoB4f6?g_st=ic

## Architecture Overview
This repository is a TypeScript npm workspaces monorepo:
- `packages/shared`: Shared Zod schemas, RBAC permission matrix, enums, and DTO contracts (`@vong/shared`).
- `apps/api`: Node.js + Express 5 + TypeScript + Prisma + PostgreSQL REST API (`@vong/api`).
- `apps/web`: React 19 + Vite + TypeScript + Tailwind CSS v4 + Framer Motion + Lucide storefront & Admin system (`@vong/web`).
- `docs/`: Detailed installation, database migration, deployment, and backup/recovery guides.

## Key Capabilities
- **Khmer Default + English Localization** (`km` / `en` switcher, `Noto Sans Khmer` typography).
- **Dual Currency Support** (`USD` and `KHR` using configurable `exchangeRateKhr`).
- **E-Commerce Storefront**: 19 public routes, category/brand/price filtering, editable product specifications & warranties, persistent stock-validated cart, checkout with 4 payment methods (`COD`, `PAY_AT_STORE`, `ABA_TRANSFER`, `KHQR_BAKONG`), and server-side pricing.
- **Repair Management System**: 13 repair categories, multi-photo magic-byte verified uploads, unique booking numbers (`VE-REP-...`), phone-verified public tracking, technician assignment, spare parts stock deduction, and printable repair receipts.
- **Private Admin Dashboard**: 4-role RBAC (`ADMINISTRATOR`, `MANAGER`, `SALES_STAFF`, `REPAIR_TECHNICIAN`), analytics KPIs & charts, Product CRUD, Inventory movements & low-stock alerts, Order & payment verification, Customer directory, Reports (CSV + print), Settings, and Audit logs.

## Documentation Index
- [Installation Guide](docs/INSTALLATION.md)
- [Database Migration Guide](docs/DATABASE_MIGRATIONS.md)
- [Production Deployment Guide](docs/DEPLOYMENT.md)
- [Backup & Recovery Guide](docs/BACKUP_AND_RECOVERY.md)

## Quick Commands
```bash
npm install
npm run db:generate
npm run typecheck
npm run lint
npm run test
npm run build
```
