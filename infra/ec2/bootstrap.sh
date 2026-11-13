#!/usr/bin/env bash
# Chuẩn bị EC2 Ubuntu 24.04 LTS để chạy claude-quiz. Chạy MỘT LẦN, bằng user ubuntu:
#   curl -fsSL https://raw.githubusercontent.com/<owner>/claude-quiz/main/infra/ec2/bootstrap.sh -o bootstrap.sh
#   sudo bash bootstrap.sh
# Chạy lại an toàn: các bước đã làm sẽ được bỏ qua, nên dùng được cả trên server đã có Docker/swap
# (ví dụ EC2 trước đây chạy project khác).
# User sở hữu /opt/claude-quiz và chạy deploy: mặc định là user gọi sudo; đổi bằng
#   sudo APP_USER=deploy bash bootstrap.sh
set -euo pipefail

APP_DIR=/opt/claude-quiz
APP_USER=${APP_USER:-${SUDO_USER:-ubuntu}}
SWAP_SIZE=2G

# Máy vừa khởi động thường đang chạy unattended-upgrades (giữ khoá dpkg): chờ tối đa 10 phút thay vì lỗi ngay
apt-get() { command apt-get -o DPkg::Lock::Timeout=600 "$@"; }

if [[ $EUID -ne 0 ]]; then
  echo "Cần chạy bằng sudo: sudo bash $0" >&2
  exit 1
fi
if ! id "$APP_USER" >/dev/null 2>&1; then
  echo "Không có user $APP_USER" >&2
  exit 1
fi
if ! grep -q 'Ubuntu' /etc/os-release; then
  echo "Script viết cho Ubuntu 24.04 LTS." >&2
  exit 1
fi

echo "==> Cập nhật hệ thống, bật tự cập nhật bản vá bảo mật"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl gnupg unattended-upgrades cron
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "==> Cài Docker Engine + Compose plugin (repo chính thức của Docker)"
if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  # shellcheck disable=SC1091
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker
usermod -aG docker "$APP_USER"

echo "==> Swap ${SWAP_SIZE} (máy 2 GB RAM chạy MySQL + JVM cần thêm vùng đệm)"
if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l "$SWAP_SIZE" /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl -w vm.swappiness=10
  echo 'vm.swappiness=10' > /etc/sysctl.d/99-claude-quiz.conf
fi

echo "==> AWS CLI (dùng cho backup lên S3, tuỳ chọn)"
if ! command -v aws >/dev/null 2>&1; then
  snap install aws-cli --classic || echo "Không cài được aws-cli, bỏ qua (chỉ cần khi dùng BACKUP_S3_BUCKET)"
fi

echo "==> Thư mục ứng dụng ${APP_DIR}"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$APP_DIR" "$APP_DIR/backups"

# cron chạy theo múi giờ của server (EC2 mặc định UTC, nhưng có server đã đổi sang Asia/Ho_Chi_Minh):
# quy đổi để backup luôn chạy lúc 01:00 giờ Việt Nam = 18:00 UTC.
offset=$(date +%z)                                   # ví dụ +0000, +0700
offset_min=$(( (10#${offset:1:2} * 60 + 10#${offset:3:2}) * (${offset:0:1}1) ))
local_min=$(( (18 * 60 + offset_min + 1440) % 1440 ))
cron_hour=$((local_min / 60))
cron_minute=$((local_min % 60))
echo "==> Backup DB hằng ngày lúc 01:00 giờ VN (= ${cron_hour}:$(printf '%02d' "$cron_minute") theo múi giờ server ${offset})"
cat > /etc/cron.d/claude-quiz-backup <<EOF
SHELL=/bin/bash
${cron_minute} ${cron_hour} * * * ${APP_USER} cd ${APP_DIR} && bash backup.sh >> ${APP_DIR}/backups/backup.log 2>&1
EOF
chmod 644 /etc/cron.d/claude-quiz-backup

echo "==> Dọn image cũ hằng tuần"
cat > /etc/cron.d/claude-quiz-prune <<EOF
0 19 * * 0 root docker image prune -af --filter "until=168h" > /dev/null 2>&1
EOF
chmod 644 /etc/cron.d/claude-quiz-prune

cat <<EOF

Xong. Việc tiếp theo (xem infra/ec2/README.md):
  1. Đăng xuất rồi SSH lại để user ${APP_USER} dùng được lệnh docker không cần sudo.
  2. Tạo ${APP_DIR}/.env từ .env.example (chmod 600) và điền mật khẩu, DOMAIN, IMAGE_REGISTRY.
  3. Khai báo GitHub Secrets rồi chạy workflow "Deploy".
EOF
