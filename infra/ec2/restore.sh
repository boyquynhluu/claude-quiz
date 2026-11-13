#!/usr/bin/env bash
# Khôi phục DB từ một bản backup. GHI ĐÈ toàn bộ dữ liệu hiện tại.
#   bash restore.sh backups/claude_quiz-20261113T180000Z.sql.gz
# Backend được dừng trong lúc khôi phục rồi bật lại. Trước khi ghi đè, script tự backup dữ liệu hiện tại.
set -euo pipefail

APP_DIR=$(cd "$(dirname "$0")" && pwd)
cd "$APP_DIR"

FILE=${1:?"Dùng: bash restore.sh backups/<file>.sql.gz"}
[[ -f $FILE ]] || { echo "Không thấy file $FILE" >&2; exit 1; }
gzip -t "$FILE"
COMPOSE=(docker compose -f docker-compose.prod.yml --env-file .env)

read -r -p "Ghi đè toàn bộ DB bằng $FILE? Gõ 'restore' để tiếp tục: " answer
[[ $answer == restore ]] || { echo "Đã huỷ."; exit 1; }

echo "==> Backup dữ liệu hiện tại trước khi ghi đè"
bash backup.sh

echo "==> Dừng backend và web"
"${COMPOSE[@]}" stop web backend

echo "==> Nạp $FILE"
# Nháy đơn có chủ đích: biến được mở rộng bên trong container MySQL, không phải trên host.
# shellcheck disable=SC2016
gzip -dc "$FILE" | "${COMPOSE[@]}" exec -T mysql sh -c \
  'MYSQL_PWD="$MYSQL_PASSWORD" exec mysql -u"$MYSQL_USER" "$MYSQL_DATABASE"'

echo "==> Bật lại dịch vụ"
"${COMPOSE[@]}" up -d
echo "Xong. Kiểm tra: ${COMPOSE[*]} ps"
