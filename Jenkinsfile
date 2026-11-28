// Deploy claude-quiz lên EC2 bằng Jenkins, tương đương "cách A" (build ngay trên server).
// Hướng dẫn cài đặt: infra/jenkins/README.md
//
// So với GitHub Actions:
//   on: push / workflow_run      →  triggers { pollSCM(...) }   (Jenkins trong LAN, GitHub không gọi webhook vào được)
//   secrets.EC2_SSH_KEY          →  Jenkins Credentials, id "ec2-ssh"
//   jobs.<job>.steps             →  stages { stage { steps { ... } } }
//   workflow_dispatch inputs     →  parameters { ... }  (nút "Build with Parameters")
pipeline {
  agent any

  options {
    disableConcurrentBuilds()            // như concurrency: không chạy 2 lần deploy cùng lúc
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  // Mỗi ~5 phút hỏi GitHub có commit mới trên nhánh đã cấu hình không; có thì chạy.
  triggers {
    pollSCM('H/5 * * * *')
  }

  parameters {
    booleanParam(name: 'RUN_CHECKS', defaultValue: false,
      description: 'Chạy lint + build frontend trước khi deploy (máy Jenkins cần có Docker)')
    booleanParam(name: 'DEPLOY', defaultValue: true,
      description: 'Bỏ chọn để chỉ kiểm tra, không deploy')
    string(name: 'BATCH_DATE', defaultValue: '', description: 'Ngày chạy batch, dạng yyyy-MM-dd')
    choice(name: 'ENV_NAME', choices: ['prod', 'staging'], description: 'Môi trường')
  }

  environment {
    EC2_HOST = '13.251.79.22'
    EC2_USER = 'ubuntu'
    APP_DIR  = '/home/ubuntu/claude-quiz'          // nơi đã git clone trên EC2
    DOMAIN   = 'claude-quiz.quanlychitieu.online'
  }

  stages {
    stage('Thông tin') {
      steps {
        // GIT_COMMIT do bước checkout của Jenkins điền sẵn
        sh 'echo "Commit: ${GIT_COMMIT}" && git log -1 --pretty="%h %s (%an)"'
      }
    }

    stage('Kiểm tra frontend') {
      when { expression { params.RUN_CHECKS } }
      steps {
        sh '''
          docker run --rm -v "$WORKSPACE/frontend":/app -w /app node:22-alpine \
            sh -c "npm ci && npm run lint && npm run build"
        '''
      }
    }

    stage('Deploy lên EC2') {
      when { expression { params.DEPLOY } }
      steps {
        // Khoá SSH chỉ tồn tại dưới dạng file tạm trong khối này, Jenkins tự che nó trong log
        withCredentials([sshUserPrivateKey(credentialsId: 'ec2-ssh', keyFileVariable: 'SSH_KEY')]) {
          sh '''
            ssh -i "$SSH_KEY" -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 \
                "$EC2_USER@$EC2_HOST" \
                "APP_DIR='$APP_DIR' COMMIT='$GIT_COMMIT' bash -s" <<'REMOTE'
set -euo pipefail
cd "$APP_DIR"
git fetch --quiet origin main
git checkout --quiet main
# Chỉ tiến tới đúng commit Jenkins vừa lấy; server có sửa tay thì dừng, không ghi đè
git merge --ff-only "$COMMIT"
docker compose -f infra/docker-compose.prod.yml -f infra/docker-compose.build.yml \
  --env-file infra/.env up -d --build
docker image prune -f > /dev/null
docker compose -f infra/docker-compose.prod.yml --env-file infra/.env ps
REMOTE
          '''
        }
      }
    }

    stage('Kiểm tra từ internet') {
      when { expression { params.DEPLOY } }
      steps {
        sh '''
          for i in $(seq 1 18); do
            if curl -fsS "https://$DOMAIN/api/health" | grep -q '"UP"'; then
              echo "OK: https://$DOMAIN"; exit 0
            fi
            echo "Chưa sẵn sàng, thử lại ($i/18)..."; sleep 10
          done
          echo "Không truy cập được https://$DOMAIN/api/health" >&2
          exit 1
        '''
      }
    }

    // Ví dụ dùng parameter: chỉ chạy khi có nhập BATCH_DATE (build tự động do poll sẽ bỏ qua)
    stage('Ví dụ parameter') {
      when { expression { params.BATCH_DATE?.trim() as boolean } }   // Groovy: đọc bằng params.TÊN
      steps {
        echo "Groovy: ngày ${params.BATCH_DATE}, môi trường ${params.ENV_NAME}"
        // Bên trong sh là lệnh shell: đọc bằng $TÊN, chú thích dùng dấu #
        sh '''
          # Kiểm tra định dạng trước khi dùng giá trị người dùng nhập
          # (sh của Jenkins là /bin/sh = dash, không có [[ ]] nên dùng case)
          case "$BATCH_DATE" in
            [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]) ;;
            *) echo "BATCH_DATE sai định dạng yyyy-MM-dd: $BATCH_DATE" >&2; exit 1 ;;
          esac
          echo "Shell: ngày $BATCH_DATE, môi trường $ENV_NAME"
        '''
      }
    }
  }

  post {
    success { echo 'Deploy xong.' }
    failure { echo 'Thất bại: xem log của stage bị đỏ.' }
  }
}
