#!/usr/bin/env bash
set -euo pipefail

# VONG ELECTRONICS - PostgreSQL Backup Script
# Requires DATABASE_URL environment variable and pg_dump installed.

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: DATABASE_URL environment variable is required" >&2
  exit 1
fi

BACKUP_DIR="${1:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
FILENAME="vong_electronics_${TIMESTAMP}.dump"

mkdir -p "$BACKUP_DIR"

pg_dump --format=custom --no-owner --no-privileges --dbname="$DATABASE_URL" --file="${BACKUP_DIR}/${FILENAME}"
sha256sum "${BACKUP_DIR}/${FILENAME}" > "${BACKUP_DIR}/${FILENAME}.sha256"

# Prune backups older than retention window
find "$BACKUP_DIR" -type f -name "vong_electronics_*.dump*" -mtime +"$RETENTION_DAYS" -delete

echo "Backup completed: ${BACKUP_DIR}/${FILENAME}"
