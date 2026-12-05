# Database Migrations Guide — PostgreSQL & Prisma

## Schema Location
- Prisma schema: `apps/api/prisma/schema.prisma`
- SQL migrations: `apps/api/prisma/migrations/`
- Initial migration: `apps/api/prisma/migrations/20261205000000_init/migration.sql`

## Applying Existing Migrations (Production & CI)
```bash
npm --workspace=@vong/api run db:migrate
```
Runs `prisma migrate deploy` safely without dropping or resetting existing tables.

## Creating a New Migration (Development)
After editing `apps/api/prisma/schema.prisma`:
```bash
npm --workspace=@vong/api run db:migrate:dev -- --name describe_change
npm --workspace=@vong/api run db:generate
```

## Seeding Reference Data
```bash
npm run db:seed
```
`prisma/seed.ts` uses idempotent `upsert` calls so it can be re-run safely without duplicating roles, categories, or settings.
