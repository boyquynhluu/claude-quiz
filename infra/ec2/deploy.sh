#!/usr/bin/env bash
# Deploy một phiên bản lên EC2. Chạy trong /opt/claude-quiz (workflow Deploy gọi tự động):
#   bash deploy.sh <image-tag>        # tag = commit SHA do GitHub Actions build
# Quay về bản trước:
#   bash deploy.sh "$(cat .previous_tag)"
# Trước khi deploy luôn backup DB, vì backend tự chạy Flyway migration lúc khởi động và migration không tự quay lại.
set -euo pipefail

APP_DIR=$(cd "$(dirname "$0")" && pwd)
cd "$APP_DIR"

TAG=${1:?"Thiếu image tag. Dùng: bash deploy.sh <image-tag>"}
COMPOSE=(docker compose -f docker-compose.prod.yml --env-file .env)
HEALTH_TIMEOUT=${HEALTH_TIMEOUT:-300}

[[ -f .env ]] || { echo "Thiếu $APP_DIR/.env (chép từ .env.example)." >&2; exit 1; }
[[ $TAG =~ ^[A-Za-z0-9._-]+$ ]] || { echo "Tag không hợp lệ: $TAG" >&2; exit 1; }

current_tag=$(grep -E '^IMAGE_TAG=' .env | cut -d= -f2- || true)

echo "==> [1/5] Backup DB trước khi deploy"
if "${COMPOSE[@]}" ps --status running --services 2>/dev/null | grep -qx mysql; then
  bash backup.sh
else
  echo "MySQL chưa chạy (lần deploy đầu), bỏ qua backup."
fi

echo "==> [2/5] Kéo image $TAG (bản đang chạy: ${current_tag:-chưa có})"
# Biến môi trường ghi đè .env khi compose nội suy; .env chỉ được sửa sau khi pull thành công,
# để tag sai / mất mạng không để lại .env trỏ tới image không tồn tại.
IMAGE_TAG=$TAG "${COMPOSE[@]}" pull --quiet

echo "==> [3/5] Ghi IMAGE_TAG=$TAG vào .env"
if [[ -n $current_tag && $current_tag != "$TAG" ]]; then
  echo "$current_tag" > .previous_tag
fi
if grep -qE '^IMAGE_TAG=' .env; then
  sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$TAG/" .env
else
  echo "IMAGE_TAG=$TAG" >> .env
fi

echo "==> [4/5] Khởi động lại dịch vụ"
"${COMPOSE[@]}" up -d --remove-orphans

echo "==> [5/5] Chờ backend healthy (tối đa ${HEALTH_TIMEOUT}s)"
backend_id=$("${COMPOSE[@]}" ps -q backend)
deadline=$((SECONDS + HEALTH_TIMEOUT))
status=starting
while (( SECONDS < deadline )); do
  status=$(docker inspect -f '{{.State.Health.Status}}' "$backend_id" 2>/dev/null || echo missing)
  [[ $status == healthy ]] && break
  sleep 5
done

if [[ $status != healthy ]]; then
  echo "!! Backend không healthy (trạng thái: $status). 80 dòng log cuối:" >&2
  "${COMPOSE[@]}" logs --tail 80 backend >&2 || true
  if [[ -f .previous_tag ]]; then
    echo "!! Quay về bản trước: bash deploy.sh $(cat .previous_tag)" >&2
    echo "!! Nếu bản mới đã chạy migration, kiểm tra code cũ có tương thích schema mới không;" >&2
    echo "!! không được thì khôi phục DB: bash restore.sh backups/<file trước giờ deploy>.sql.gz" >&2
  fi
  exit 1
fi

echo "$TAG" > .deployed_tag
docker image prune -f > /dev/null
echo "==> Deploy xong: $TAG"
"${COMPOSE[@]}" ps --format 'table {{.Service}}\t{{.Status}}'
