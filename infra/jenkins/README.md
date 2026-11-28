# Deploy bằng Jenkins

`Jenkinsfile` ở thư mục gốc làm đúng việc deploy tay: SSH vào EC2, `git pull`, build lại bằng compose, rồi kiểm tra `/api/health`. Không cần GHCR hay GitHub Secrets.

```
Jenkins (LAN) --poll 5 phút--> GitHub (có commit mới?)
      |
      +--SSH (credential ec2-ssh)--> EC2: git merge --ff-only <commit> && docker compose up -d --build
      |
      +--curl https://DOMAIN/api/health
```

## 1. Cài plugin

Manage Jenkins → Plugins. Bộ "suggested plugins" lúc cài Jenkins đã đủ. Nếu thiếu, cài:
- **Pipeline**
- **Git**
- **Credentials Binding**: cung cấp `withCredentials` / `sshUserPrivateKey`.

## 2. Tạo credential SSH tới EC2

Manage Jenkins → Credentials → System → Global credentials → **Add Credentials**:

| Trường | Giá trị |
|---|---|
| Kind | SSH Username with private key |
| ID | `ec2-ssh` (đúng tên này, `Jenkinsfile` dùng nó) |
| Username | `ubuntu` |
| Private Key | Enter directly → dán nội dung khoá |

Nên tạo khoá riêng cho Jenkins thay vì dùng file `.pem` quản trị. Thu hồi khoá riêng chỉ cần xoá một dòng trên server.

```bash
# Trên máy Jenkins
ssh-keygen -t ed25519 -f jenkins-ec2 -N "" -C "jenkins-deploy"
# Thêm public key vào EC2 (từ máy đang SSH được vào EC2):
ssh vietnam-quiz-aws "cat >> ~/.ssh/authorized_keys" < jenkins-ec2.pub
# Dán nội dung jenkins-ec2 (private) vào credential, rồi xoá file khỏi đĩa
```

## 3. Tạo job

New Item → tên `claude-quiz-deploy` → **Pipeline** → OK, rồi điền:

- **Pipeline → Definition:** Pipeline script from SCM.
- **SCM:** Git.
  - Repository URL: URL repo GitHub.
  - Repo private: thêm credential "Username with password", với password là GitHub Personal Access Token chỉ có quyền đọc repo.
- **Branch:** `*/main`
- **Script Path:** `Jenkinsfile`

Bấm **Build Now** một lần để Jenkins đọc `Jenkinsfile`. Sau lần đó, mục "Build with Parameters" và lịch poll mới có hiệu lực.

## 4. Kiểm tra máy Jenkins

Máy Jenkins cần có sẵn `ssh`, `git` và `curl`. Tham số `RUN_CHECKS` cần thêm Docker, và user `jenkins` phải nằm trong nhóm `docker`:

```bash
sudo usermod -aG docker jenkins && sudo systemctl restart jenkins
```

Security group của EC2 phải mở cổng 22 cho IP public của mạng nhà bạn.

## Lưu ý

- **Lần SSH đầu tiên:** `StrictHostKeyChecking=accept-new` tự ghi nhận host key vào `~jenkins/.ssh/known_hosts`. Những lần sau, nếu key đổi thì Jenkins sẽ từ chối kết nối.
- **Server có file bị sửa tay:** `git merge --ff-only` sẽ dừng với lỗi, không ghi đè. Vào server chạy `git status` xem.
- **Dùng cùng GitHub Actions:** nếu đã dùng Jenkins thì tắt workflow **Deploy** trên GitHub, tránh hai bên cùng deploy.
- **Rollback:** dùng **Replay** trên một build cũ không đưa code về bản cũ được, vì bước deploy chỉ tiến (`--ff-only`). Muốn quay lại thì `git revert` rồi push.
