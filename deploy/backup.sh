#!/usr/bin/env bash
# Creates backups only. Never restores data or removes old backups.
set -euo pipefail
umask 077
source /etc/eventszvision/backup.env
: "${DB_NAME:?Set the original database name}"
: "${DUMP_CONFIG:?Set the protected MongoDB tool config path}"
: "${BACKUP_ROOT:?Set the persistent backup root}"
: "${UPLOADS:?Set the persistent uploads directory}"
command -v mongodump >/dev/null
command -v tar >/dev/null
command -v sha256sum >/dev/null
test -r "$DUMP_CONFIG"
test -d "$UPLOADS"
case "$BACKUP_ROOT" in /srv/eventszvision/shared/backups) ;; *) echo 'Unexpected backup root' >&2; exit 1 ;; esac
destination="$BACKUP_ROOT/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$destination"
mongodump --config="$DUMP_CONFIG" --db="$DB_NAME" --gzip --archive="$destination/database.archive.gz" \
  >"$destination/database-tool.log" 2>&1
tar -C "$UPLOADS" -czf "$destination/uploads.tar.gz" .
cd "$destination"
sha256sum database.archive.gz uploads.tar.gz > SHA256SUMS
touch COMPLETE
echo 'Backup complete. Copy it to an independent device and verify its checksums.'
