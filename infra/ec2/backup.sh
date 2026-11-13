#!/usr/bin/env bash
# Backup MySQL ra backups/claude_quiz-<thời gian UTC>.sql.gz, xoá bản cũ quá BACKUP_KEEP_DAYS ngày,
# và chép lên S3 nếu có BACKUP_S3_BUCKET. Chạy trong /opt/claude-quiz:  bash backup.sh
# Cron hằng ngày do bootstrap.sh cài. Backup chỉ có giá trị khi phục hồi được: thỉnh thoảng thử restore.sh.
set -euo pipefail

APP_DIR=$(cd "$(dirname "$0")" && pwd)
cd "$APP_DIR"

set -a
# shellcheck disable=SC1091
. ./.env
set +a
KEEP_DAYS=${BACKUP_KEEP_DAYS:-14}
COMPOSE=(docker compose -f docker-compose.prod.yml --env-file .env)

mkdir -p backups
file="backups/claude_quiz-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"
tmp="$file.part"
trap 'rm -f "$tmp"' EXIT

# MYSQL_PWD thay cho -p để mật khẩu không hiện trong danh sách tiến trình.
# Nháy đơn có chủ đích: biến được mở rộng bên trong container MySQL, không phải trên host.
# shellcheck disable=SC2016
"${COMPOSE[@]}" exec -T mysql sh -c \
  'MYSQL_PWD="$MYSQL_PASSWORD" exec mysqldump -u"$MYSQL_USER" --single-transaction --no-tablespaces --routines --triggers "$MYSQL_DATABASE"' \
  | gzip -9 > "$tmp"

# File hỏng hoặc không có bảng nào thì không được thay thế bản tốt
gzip -t "$tmp"
tables=$(gzip -dc "$tmp" | grep -c '^CREATE TABLE' || true)
(( tables > 0 )) || { echo "Backup không có bảng nào, huỷ." >&2; exit 1; }
mv "$tmp" "$file"
chmod 600 "$file"
echo "$(date -u +%FT%TZ) backup: $file ($(du -h "$file" | cut -f1))"

find backups -name 'claude_quiz-*.sql.gz' -mtime "+$KEEP_DAYS" -delete

if [[ -n ${BACKUP_S3_BUCKET:-} ]]; then
  aws s3 cp --only-show-errors "$file" "s3://${BACKUP_S3_BUCKET}/claude-quiz/$(basename "$file")"
  echo "$(date -u +%FT%TZ) đã chép lên s3://${BACKUP_S3_BUCKET}/claude-quiz/"
fi
