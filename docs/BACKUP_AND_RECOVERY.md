# Backup & Recovery Guide — PostgreSQL

## 1. Automated Backups
Use the provided scripts in `scripts/`:
- Linux/macOS: `./scripts/backup-postgres.sh ./backups`
- Windows PowerShell: `.\scripts\backup-postgres.ps1 -BackupDir .\backups`

Both scripts create compressed custom-format PostgreSQL dumps (`pg_dump --format=custom`), generate SHA-256 checksums, and prune backups older than `RETENTION_DAYS` (default 14 days).

For managed hosting (Render / Supabase), also enable daily automated platform snapshots with point-in-time recovery where available.

## 2. Verifying Backup Integrity
Before trusting any backup:
```bash
sha256sum -c vong_electronics_YYYYMMDD_HHMMSS.dump.sha256
pg_restore --list vong_electronics_YYYYMMDD_HHMMSS.dump | head -n 30
```

## 3. Restoring to a Clean Database
1. Create an empty target PostgreSQL database.
2. Restore with `pg_restore`:
   ```bash
   pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$TARGET_DATABASE_URL" vong_electronics_YYYYMMDD_HHMMSS.dump
   ```
3. Verify schema migration status:
   ```bash
   npm --workspace=@vong/api run db:migrate
   ```
4. Verify record counts (`orders`, `repair_bookings`, `products`, `inventory`, `audit_logs`) and test application `/api/health`.
