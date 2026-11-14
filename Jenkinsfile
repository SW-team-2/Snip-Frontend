// 브랜치별 배포 대상 (백엔드 레포의 Jenkinsfile 과 같은 구조)
//   deploy → 운영(prod): 포트 5002, 컨테이너 snip-web,     API 는 운영 백엔드(:5001)
//   main   → 개발(dev):  포트 5004, 컨테이너 snip-dev-web, API 는 개발 백엔드(:5003)
//   demo/* → 시연(demo): Build · Test 까지만 실행 (Push · Deploy 없음). 일부러 실패시키는 시연용이며 main 에 머지하지 않는다.
// 브라우저가 호출할 백엔드 주소는 Jenkins Credentials(Secret text)에서 주입 (레포에 서버 주소를 남기지 않음)
def TARGETS = [
    'deploy': [name: 'prod', port: '5002', container: 'snip-web',     apiUrlCredential: 'snip-api-url-prod'],
    'main'  : [name: 'dev',  port: '5004', container: 'snip-dev-web', apiUrlCredential: 'snip-api-url-dev'],
]
def DEMO_TARGET = [name: 'demo', port: '0', container: 'none', apiUrlCredential: 'snip-api-url-dev']

pipeline {
    agent any

    // 브랜치 push 시 GitHub Webhook으로 실행 (Job: Pipeline script from SCM)
    triggers { githubPush() }

    environment {
        DOCKERHUB_CREDENTIALS = 'dockerhub-credentials'
        IMAGE_NAME = 'hjkim18/snip-frontend'   // [본인 DockerHub Username]/[이미지명]
        // 팀 서버 접속 정보(user@host)는 Jenkins Credentials(Secret text, id: team-server-target)에서 주입
        // IMAGE_TAG, DEPLOY_* 는 'Resolve target' 단계에서 브랜치에 따라 정해진다.
    }

    options {
        // Test 단계에서 Playwright 이미지를 처음 받을 때 시간이 걸리므로 20분 → 30분
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    stages {
        stage('Resolve target') {
            steps {
                script {
                    // 이전 빌드의 로그가 섞이지 않게 비운다 (Build · Test 출력은 ci.log 에 모은다)
                    sh 'rm -f ci.log'

                    def branch = (env.GIT_BRANCH ?: '').replaceFirst('^origin/', '')
                    def t = TARGETS[branch]
                    if (t == null && branch.startsWith('demo/')) {
                        t = DEMO_TARGET
                    }
                    if (t == null) {
                        error("배포 대상이 아닌 브랜치입니다: '${env.GIT_BRANCH}' (가능: ${TARGETS.keySet()}, demo/*)")
                    }
                    env.DEPLOY_ENV            = t.name
                    env.DEPLOY_PORT           = t.port
                    env.DEPLOY_CONTAINER      = t.container
                    env.API_URL_CREDENTIAL    = t.apiUrlCredential
                    env.IMAGE_TAG             = "${t.name}-${env.BUILD_NUMBER}"
                    currentBuild.displayName = "#${env.BUILD_NUMBER} ${t.name} (${branch})"
                    echo "배포 대상: ${t.name} → 팀 서버 포트 ${t.port}, 컨테이너 ${t.container}"
                }
            }
        }

        stage('Build') {
            steps {
                withCredentials([string(credentialsId: env.API_URL_CREDENTIAL, variable: 'API_URL')]) {
                    // --pull: 베이스 이미지(node:22-alpine)의 최신 보안 패치를 항상 반영
                    // 출력은 ci.log 에도 남긴다. pipefail 이 없으면 docker build 가 실패해도 tee 의 성공 코드로 가려진다.
                    sh '''#!/bin/bash
set -euo pipefail
docker build --pull \
  --build-arg NEXT_PUBLIC_API_URL="$API_URL" \
  --build-arg NEXT_PUBLIC_API_MOCK=false \
  -t "$IMAGE_NAME:$IMAGE_TAG" . 2>&1 | tee -a ci.log
'''
                }
            }
        }

        // Playwright E2E (mock 모드): 백엔드·DB 없이 화면 흐름만 검증한다.
        // 실패하면 이후 단계(SonarQube, Push, Deploy)는 실행되지 않는다.
        stage('Test') {
            steps {
                sh '''#!/bin/bash
set -euo pipefail
docker build -f Dockerfile.e2e -t "e2e-${BUILD_NUMBER}" . 2>&1 | tee -a ci.log
docker run --rm --shm-size=1gb --memory=2g --cpus=2 "e2e-${BUILD_NUMBER}" 2>&1 | tee -a ci.log
'''
            }
            post {
                always {
                    sh 'docker rmi "e2e-${BUILD_NUMBER}" 2>/dev/null || true'
                }
            }
        }

        // 정적 분석은 개발(main) 빌드에서만 실행한다 (백엔드 Jenkinsfile 과 같은 구조).
        // SonarQube Community 는 프로젝트당 브랜치 하나의 결과만 보관하므로, 두 브랜치를 모두 분석하면 이력이 섞인다.
        stage('SonarQube Analysis') {
            when { expression { env.DEPLOY_ENV == 'dev' } }
            steps {
                script {
                    // 'sonar', 'sonarqube' 는 Jenkins 관리 → Tools / System 에 등록한 이름
                    def scannerHome = tool 'sonar'
                    // 서버 URL·토큰은 withSonarQubeEnv 가 주입 (콘솔 로그에서도 마스킹)
                    // projectKey·sources 는 sonar-project.properties 에서 읽음
                    withSonarQubeEnv('sonarqube') {
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }

        stage('Quality Gate') {
            when { expression { env.DEPLOY_ENV == 'dev' } }
            steps {
                // SonarQube 가 웹훅으로 결과를 알려줄 때까지 대기.
                // abortPipeline: false → 기준 미달이어도 배포는 진행 (결과만 기록). true 로 바꾸면 배포를 막는다.
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: false
                }
            }
        }

        // 시연 브랜치(demo/*)에서는 Push · Deploy 를 건너뛴다.
        stage('Push') {
            when { expression { env.DEPLOY_ENV != 'demo' } }
            steps {
                script {
                    docker.withRegistry('https://index.docker.io/v1/', DOCKERHUB_CREDENTIALS) {
                        def img = docker.image("${IMAGE_NAME}:${env.IMAGE_TAG}")
                        img.push()                   // :prod-빌드번호
                        if (env.DEPLOY_ENV == 'prod') {
                            img.push('latest')       // :latest 는 운영 배포만 가리킨다
                        }
                    }
                }
            }
        }

        stage('Deploy') {
            when { expression { env.DEPLOY_ENV != 'demo' } }
            steps {
                withCredentials([string(credentialsId: 'team-server-target', variable: 'REMOTE')]) {
                    sshagent(credentials: ['admin']) {
                        sh '''
set -eu
# 원격 스크립트는 stdin 으로 전달되므로 전체를 { } 로 감싼다 (백엔드 Jenkinsfile 참고).
ssh "$REMOTE" "IMAGE='${IMAGE_NAME}:${IMAGE_TAG}' CONTAINER='${DEPLOY_CONTAINER}' PORT='${DEPLOY_PORT}' bash -se" <<'ENDSSH'
{
set -euo pipefail

docker pull "$IMAGE"
docker rm -f "$CONTAINER" 2>/dev/null || true
docker run -d --name "$CONTAINER" \
  --restart unless-stopped \
  --security-opt no-new-privileges:true \
  --cap-drop ALL \
  -p "$PORT:3000" \
  "$IMAGE"

# 헬스 체크 (첫 페이지가 200 으로 응답하는지)
for i in $(seq 1 15); do
  if docker exec "$CONTAINER" node -e "fetch('http://localhost:3000/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))" < /dev/null; then
    docker image prune -f
    docker ps --filter "name=^${CONTAINER}$"
    exit 0
  fi
  sleep 2
done
docker logs --tail 50 "$CONTAINER"
exit 1
}
exit 1
ENDSSH
'''
                    }
                }
            }
        }
    }

    post {
        always {
            // Jenkins 서버에 쌓이는 이미지 정리
            sh 'docker rmi "${IMAGE_NAME}:${IMAGE_TAG}" 2>/dev/null || true'
            sh 'if [ "${DEPLOY_ENV:-}" = prod ]; then docker rmi "${IMAGE_NAME}:latest" 2>/dev/null || true; fi'
            sh 'docker image prune -f || true'
            echo 'Docker Hub 기반 배포 파이프라인 실행 완료.'
        }
    }
}