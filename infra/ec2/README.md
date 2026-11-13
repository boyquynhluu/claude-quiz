# Deploy claude-quiz lên AWS EC2

```
GitHub push main ──CI xanh──▶ workflow "Deploy"
   ├─ build image backend + web ──▶ GHCR  (ghcr.io/<owner>/claude-quiz-{backend,web}:<commit SHA>)
   └─ SSH vào EC2 ──▶ /opt/claude-quiz/deploy.sh <SHA>
                         backup DB → pull image → up -d → chờ backend healthy

EC2 (Ubuntu 24.04)
   Caddy :80/:443 (HTTPS Let's Encrypt) ─▶ web (nginx, SPA + proxy /api) ─▶ backend (Spring Boot) ─▶ mysql
   Chỉ Caddy mở cổng ra ngoài. Dữ liệu MySQL nằm trong volume Docker "claude-quiz_mysql-data".
```

Server **không build** code: GitHub Actions build image rồi EC2 chỉ kéo về. Mỗi bản deploy có tag là commit SHA, nên quay về bản cũ chỉ là deploy lại một tag.

## Các file

| File | Nằm ở EC2 | Vai trò |
|---|---|---|
| `infra/docker-compose.prod.yml` | `/opt/claude-quiz/` | Định nghĩa 4 dịch vụ, giới hạn bộ nhớ, healthcheck, xoay log |
| `infra/Caddyfile` | `/opt/claude-quiz/` | HTTPS tự động cho `DOMAIN` |
| `infra/.env.example` | `/opt/claude-quiz/.env` (tự tạo, `chmod 600`) | Biến môi trường và mật khẩu |
| `infra/ec2/bootstrap.sh` | chạy 1 lần | Cài Docker, swap 2 GB, thư mục app, cron backup |
| `infra/ec2/deploy.sh` | `/opt/claude-quiz/` | Backup → pull → up → chờ healthy |
| `infra/ec2/backup.sh` | `/opt/claude-quiz/` | `mysqldump` nén gzip, giữ N ngày, tuỳ chọn chép lên S3 |
| `infra/ec2/restore.sh` | `/opt/claude-quiz/` | Khôi phục DB từ một bản backup |
| `.github/workflows/deploy.yml` | — | Build, push GHCR, SSH deploy, kiểm tra `/api/health` |

Workflow tự chép compose, Caddyfile và các script lên server mỗi lần deploy, nên server luôn khớp với repo. Riêng `.env` chỉ nằm trên server.

## 0. Dùng lại EC2 đang chạy vietnam-quiz (`vietnam-quiz-prod`)

Không cần tạo máy mới. Giữ nguyên instance, Elastic IP và security group; dọn project cũ rồi làm tiếp từ bước 2.

**Trên AWS Console**
1. Đổi tag `Name` của instance thành `claude-quiz-prod`; đổi tên/mô tả security group cho khỏi nhầm (tuỳ chọn).
2. Kiểm tra **Instance type**: claude-quiz có MySQL + JVM, cần **tối thiểu `t3.small` (2 GB)**. Nếu đang là `t3.micro`/`t2.micro` (1 GB): Stop → Actions → Instance settings → Change instance type → Start. Elastic IP giữ nguyên nên không phải đổi DNS.
3. Security group: giữ 80/443 TCP, thêm 443/UDP (tuỳ chọn). Cổng 22 xem mục 1.

**Trên GitHub, repo vietnam-quiz** (làm trước khi dọn server, để nó không tự deploy lại đè lên):
1. Actions → workflow **CD** → `…` → **Disable workflow**.
2. Settings → Environments → `production` → xoá các secret `EC2_SSH_KEY`, `EC2_HOST`, `EC2_USER` (không còn dùng).

**Trên server** (`ssh ubuntu@<elastic-ip>`):

```bash
# 1. Xem những gì đang chạy
docker compose ls
ls /opt/vietnam-quiz

# 2. Dừng và xoá stack vietnam-quiz (giải phóng cổng 80/443).
#    vietnam-quiz không có database; volume chỉ chứa chứng chỉ certbot, Caddy sẽ tự xin chứng chỉ mới.
cd /opt/vietnam-quiz/infra
docker compose -f docker-compose.prod.yml --env-file .env down --volumes --remove-orphans

# 3. Giữ lại cấu hình cũ một thời gian cho chắc, rồi xoá thư mục ứng dụng
sudo tar czf ~/vietnam-quiz-backup-$(date +%F).tar.gz -C /opt vietnam-quiz
sudo rm -rf /opt/vietnam-quiz

# 4. Dọn image và cache Docker cũ
docker system prune -af

# 5. Gỡ deploy key cũ của vietnam-quiz khỏi authorized_keys (của user ubuntu, và /home/deploy nếu có)
nano ~/.ssh/authorized_keys          # xoá dòng key deploy cũ, giữ key bạn đang dùng để SSH
sudo nano /home/deploy/.ssh/authorized_keys   # nếu trước đây tạo user deploy

# 6. Kiểm tra cổng 80/443 đã trống
sudo ss -tlnp | grep -E ':(80|443)\s' || echo "80/443 đã trống"
```

Sau đó làm tiếp **bước 2 → 6** bên dưới. Lưu ý riêng cho server này:
- `bootstrap.sh` chạy lại an toàn: Docker và swap đã có sẽ được bỏ qua. Server đã đổi múi giờ sang `Asia/Ho_Chi_Minh`; script tự quy đổi để backup vẫn chạy lúc 01:00 giờ VN.
- Nếu muốn deploy bằng user `deploy` có sẵn (không có sudo) thay vì `ubuntu`: `sudo APP_USER=deploy bash bootstrap.sh`, rồi đặt secret `EC2_USER=deploy` và thêm deploy key mới vào `/home/deploy/.ssh/authorized_keys`.
- **Dùng lại domain cũ:** bản ghi A đã trỏ đúng Elastic IP, không phải đổi gì. **Dùng domain mới:** tạo bản ghi A mới trỏ cùng IP.
- Host key SSH của server không đổi, nhưng vẫn phải tạo secret `EC2_KNOWN_HOSTS` cho repo claude-quiz (`ssh-keyscan -t ed25519 <elastic-ip>`).
- Image cũ trên GHCR (`vietnam-quiz/*`) không ảnh hưởng gì; muốn dọn thì vào GitHub → Packages → xoá.

## 1. Tạo EC2

| Mục | Giá trị |
|---|---|
| AMI | Ubuntu Server 24.04 LTS (x86_64) |
| Loại máy | `t3.small` (2 vCPU, 2 GB) là tối thiểu, compose đã giới hạn bộ nhớ cho cỡ này. Nhiều người dùng cùng lúc thì chọn `t3.medium`. |
| Ổ đĩa | gp3, 20–30 GB |
| Key pair | Key dùng cho bạn SSH vào (khác deploy key ở bước 4) |
| Elastic IP | Gắn vào instance, để IP không đổi khi stop/start |

**Security group (inbound):**

| Cổng | Nguồn | Lý do |
|---|---|---|
| 80/TCP | 0.0.0.0/0, ::/0 | Let's Encrypt xác minh domain, chuyển hướng sang HTTPS |
| 443/TCP | 0.0.0.0/0, ::/0 | HTTPS |
| 443/UDP | 0.0.0.0/0, ::/0 | HTTP/3 (tuỳ chọn) |
| 22/TCP | xem bên dưới | SSH |

**Về cổng 22:** GitHub Actions SSH vào từ dải IP thay đổi liên tục. Có hai cách:
- Mở 22 cho `0.0.0.0/0` và chỉ cho đăng nhập bằng key. Ubuntu AMI mặc định đã tắt đăng nhập bằng mật khẩu. Đây là cách đơn giản nhất.
- Chỉ mở 22 cho IP của bạn và **deploy tay** (bước 7), bỏ job `deploy` của workflow. Cách này an toàn hơn.

**Không mở 3306 hay 8080.** MySQL và backend chỉ nằm trong mạng Docker nội bộ.

## 2. Trỏ domain

Tạo bản ghi **A** `quiz.your-domain.com` → Elastic IP. Đợi DNS cập nhật (`nslookup quiz.your-domain.com`) rồi mới deploy lần đầu, vì Caddy cần domain trỏ đúng thì mới xin được chứng chỉ.

## 3. Khởi tạo server

```bash
ssh -i <key>.pem ubuntu@<elastic-ip>
curl -fsSL https://raw.githubusercontent.com/<owner>/claude-quiz/main/infra/ec2/bootstrap.sh -o bootstrap.sh
sudo bash bootstrap.sh
exit            # đăng xuất để nhóm docker có hiệu lực, rồi SSH lại
```

Nếu repo private, link `raw.githubusercontent.com` không dùng được. Khi đó chép file từ máy bạn:
`scp -i <key>.pem infra/ec2/bootstrap.sh ubuntu@<elastic-ip>:~`.

Tạo file `.env` trên server:

```bash
cd /opt/claude-quiz
nano .env            # dán nội dung infra/.env.example rồi điền
chmod 600 .env
```

| Biến | Điền |
|---|---|
| `DOMAIN` | `quiz.your-domain.com` |
| `IMAGE_REGISTRY` | `ghcr.io/<github-user-viết-thường>` |
| `IMAGE_TAG` | để `latest`; `deploy.sh` sẽ tự ghi SHA vào |
| `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD` | `openssl rand -base64 24` (mỗi biến một giá trị khác nhau) |
| `BACKUP_S3_BUCKET` | tên bucket nếu muốn chép backup lên S3 (xem mục 8), không thì để trống |

`DB_PASSWORD` chỉ có tác dụng **lần đầu MySQL tạo volume**. Đổi giá trị sau đó không đổi được mật khẩu trong DB.

## 4. Deploy key cho GitHub Actions

Trên máy bạn, tạo một key riêng chỉ dùng để deploy:

```bash
ssh-keygen -t ed25519 -C "claude-quiz-deploy" -f claude-quiz-deploy -N ""
ssh -i <key>.pem ubuntu@<elastic-ip> "cat >> ~/.ssh/authorized_keys" < claude-quiz-deploy.pub
ssh-keyscan -t ed25519 <elastic-ip>      # in ra dòng known_hosts
```

## 5. Khai báo trên GitHub

**Settings → Secrets and variables → Actions:**

| Loại | Tên | Giá trị |
|---|---|---|
| Secret | `EC2_HOST` | Elastic IP (hoặc domain) |
| Secret | `EC2_USER` | `ubuntu` |
| Secret | `EC2_SSH_KEY` | Toàn bộ nội dung file `claude-quiz-deploy` (private key) |
| Secret | `EC2_KNOWN_HOSTS` | Dòng in ra từ `ssh-keyscan` ở bước 4 |
| Variable | `APP_DOMAIN` | `quiz.your-domain.com` (để workflow kiểm tra `/api/health` sau deploy) |

Workflow dùng environment `production`. Có thể vào **Settings → Environments → production** bật "Required reviewers" nếu muốn phải bấm duyệt trước mỗi lần deploy.

Image đẩy lên GHCR dưới tài khoản của bạn. Lần deploy đầu, workflow đăng nhập GHCR trên server bằng `GITHUB_TOKEN` của chính lần chạy đó, nên không cần tạo Personal Access Token.

## 6. Deploy

- **Tự động:** push vào `main` → CI xanh → workflow **Deploy** chạy.
- **Chạy tay:** Actions → Deploy → Run workflow, để trống `tag`.

Kiểm tra: mở `https://quiz.your-domain.com`. Footer phải hiện "Máy chủ hoạt động · 2 bộ đề".

Lần đầu backend mất khoảng 1 phút: Flyway tạo bảng và nạp 397 câu hỏi (V1–V4). Caddy xin chứng chỉ trong vài giây đầu.

## 7. Vận hành

```bash
cd /opt/claude-quiz
C="docker compose -f docker-compose.prod.yml --env-file .env"

$C ps                                  # trạng thái
$C logs -f --tail 100 backend          # log backend
cat .deployed_tag .previous_tag        # bản đang chạy / bản trước

bash deploy.sh "$(cat .previous_tag)"  # rollback về bản trước
bash backup.sh                         # backup ngay
ls -lh backups/                        # danh sách backup (cron chạy 01:00 giờ VN mỗi ngày)
bash restore.sh backups/<file>.sql.gz  # khôi phục (hỏi xác nhận, tự backup trước khi ghi đè)
```

**Deploy tay không qua GitHub** (khi đóng cổng 22 với bên ngoài):

```bash
echo <PAT có quyền read:packages> | docker login ghcr.io -u <github-user> --password-stdin
bash deploy.sh <commit-sha>
```

**Rollback cũng có thể chạy trên GitHub:** Actions → Deploy → Run workflow, điền `tag` = SHA cũ. Workflow sẽ không build lại, chỉ deploy image đó.

**Khi bản mới đã chạy migration:** quay về image cũ chỉ an toàn khi code cũ chạy được với schema mới. Các migration hiện có (V3, V4) chỉ *thêm* cột và bảng nên code cũ vẫn chạy được. Nếu không chắc, khôi phục DB từ bản backup mà `deploy.sh` tạo ngay trước lần deploy đó.

## 8. Backup lên S3 (khuyến nghị)

Backup chỉ nằm trên đĩa EC2 thì mất cùng với máy. Để chép ra ngoài:
1. Tạo bucket S3 (bật Block Public Access) và lifecycle rule xoá sau 30–90 ngày.
2. Tạo IAM role cho EC2 với quyền `s3:PutObject` vào `arn:aws:s3:::<bucket>/claude-quiz/*`, rồi gắn vào instance (Actions → Security → Modify IAM role).
3. Điền `BACKUP_S3_BUCKET=<bucket>` trong `.env`.

Dùng IAM role nên không có access key nào nằm trên server.

**Hãy thử khôi phục định kỳ.** Backup chưa từng khôi phục thử thì chưa chắc dùng được.

## Lưu ý bảo mật

- Repo **public** thì image trên GHCR mặc định cũng public, ai cũng kéo về được, kể cả câu hỏi và đáp án nằm trong migration V2. Muốn tránh, để repo private hoặc chỉnh **Package settings → Change visibility → Private**.
- `.env` chứa mật khẩu DB. Giữ quyền `600`, không chép ra ngoài server.
- `/actuator` không đi qua nginx nên không truy cập được từ internet. API có giới hạn 10 request/giây cho mỗi IP.
