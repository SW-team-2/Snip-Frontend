// 브랜치별 배포 대상 (백엔드 레포의 Jenkinsfile 과 같은 구조)
//   deploy → 운영(prod): 포트 8080, 컨테이너 snip-web,     API 는 운영 백엔드(:8000)
//   main   → 개발(dev):  포트 8081, k8s snip-dev/deploy/snip-web, API 는 개발 백엔드(:8888)
//   runtime: 'docker' 는 docker run, 'k8s' 는 쿠버네티스 Deployment 의 이미지를 바꾼다
//            (매니페스트: Snip-Backend 레포 ops/k8s/app)
//   demo/* → 시연(demo): Build · Test 까지만 실행 (Push · Deploy 없음). 일부러 실패시키는 시연용이며 main 에 머지하지 않는다.
// 브라우저가 호출할 백엔드 주소는 Jenkins Credentials(Secret text)에서 주입 (레포에 서버 주소를 남기지 않음)
def TARGETS = [
    'deploy': [name: 'prod', port: '8080', container: 'snip-web',     apiUrlCredential: 'snip-api-url-prod', runtime: 'k8s'   ],
    'main'  : [name: 'dev',  port: '8081', container: 'snip-dev-web', apiUrlCredential: 'snip-api-url-dev',  runtime: 'k8s'],
]
def DEMO_TARGET = [name: 'demo', port: '0', container: 'none', apiUrlCredential: 'snip-api-url-dev', runtime: 'none']

pipeline {
    agent any

    // 브랜치 push 시 GitHub Webhook으로 실행 (Job: Pipeline script from SCM)
    // 웹훅이 끊겨도 dev 는 5분마다 GitHub 변경을 확인해 빌드 (백엔드 #148 과 같음). 운영 잡은 빈 값 → 폴링 없음
    //   트리거는 이 Jenkinsfile 로 빌드가 한 번 돈 뒤 잡에 등록된다
    triggers {
        githubPush()
        pollSCM(env.JOB_NAME == 'snip-frontend-dev' ? 'H/5 * * * *' : '')
    }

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
                    // 이전 빌드의 로그·분석 결과가 섞이지 않게 비운다 (Build · Test 출력은 ci.log 에 모은다)
                    sh 'rm -f ci.log ci-failure.log ci.passed analysis.json'

                    def branch = (env.GIT_BRANCH ?: '').replaceFirst('^origin/', '')
                    def t = TARGETS[branch]
                    if (t == null && branch.startsWith('demo/')) {
                        t = DEMO_TARGET
                    }
                    if (t == null) {
                        error("배포 대상이 아닌 브랜치입니다: '${env.GIT_BRANCH}' (가능: ${TARGETS.keySet()}, demo/*)")
                    }
                    env.CI_BRANCH             = branch
                    env.DEPLOY_ENV            = t.name
                    env.DEPLOY_PORT           = t.port
                    env.DEPLOY_CONTAINER      = t.container
                    env.API_URL_CREDENTIAL    = t.apiUrlCredential
                    env.DEPLOY_RUNTIME        = t.runtime
                    env.K8S_NAMESPACE         = "snip-${t.name}"
                    env.IMAGE_TAG             = "${t.name}-${env.BUILD_NUMBER}"
                    currentBuild.displayName = "#${env.BUILD_NUMBER} ${t.name} (${branch})"
                    echo "배포 대상: ${t.name} → 팀 서버 포트 ${t.port}, 컨테이너 ${t.container}"

                    // 웹훅 대신 폴링(pollSCM)으로 시작한 빌드면 웹훅 점검을 알린다.
                    // GitHub push 로 시작한 빌드도 SCM 변경 원인에 속할 수 있어 두 원인을 나눠 본다.
                    // 알림 실패는 빌드에 영향 없음.
                    def scmCauses  = currentBuild.getBuildCauses('hudson.triggers.SCMTrigger$SCMTriggerCause')
                    def pushCauses = currentBuild.getBuildCauses('com.cloudbees.jenkins.GitHubPushCause')
                    if (scmCauses && !pushCauses) {
                        echo '웹훅 대신 폴링으로 시작한 빌드입니다. Discord 로 웹훅 점검을 알립니다.'
                        try {
                            withCredentials([string(credentialsId: 'discord-ci-webhook', variable: 'DISCORD_WEBHOOK_URL')]) {
                                sh 'bash ci/run_poll_notify.sh || echo "폴링 시작 알림을 보내지 못했습니다 (빌드에는 영향 없음)"'
                            }
                        } catch (err) {
                            echo "폴링 시작 알림 오류 (빌드에는 영향 없음): ${err}"
                        }
                    }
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
echo "===== [Build] docker build =====" >> ci.log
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
echo "===== [Test] docker build (Dockerfile.e2e) =====" >> ci.log
docker build -f Dockerfile.e2e -t "e2e-${BUILD_NUMBER}" . 2>&1 | tee -a ci.log
echo "===== [Test] playwright e2e =====" >> ci.log
docker run --rm --shm-size=1gb --memory=2g --cpus=2 "e2e-${BUILD_NUMBER}" 2>&1 | tee -a ci.log
# Build · Test 를 모두 통과했다는 표시. 이후(SonarQube · Push · Deploy) 실패에서는 AI 분석을 호출하지 않는다.
touch ci.passed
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
ssh "$REMOTE" "IMAGE='${IMAGE_NAME}:${IMAGE_TAG}' CONTAINER='${DEPLOY_CONTAINER}' PORT='${DEPLOY_PORT}' RUNTIME='${DEPLOY_RUNTIME}' NS='${K8S_NAMESPACE}' bash -se" <<'ENDSSH'
{
set -euo pipefail

if [ "$RUNTIME" = k8s ]; then
  # 롤링 업데이트(maxUnavailable 0): readinessProbe(GET /) 가 통과해야 기존 Pod 가 내려간다.
  kubectl -n "$NS" set image deploy/snip-web snip-web="$IMAGE"
  if kubectl -n "$NS" rollout status deploy/snip-web --timeout=180s; then
    kubectl -n "$NS" get pods -l app.kubernetes.io/name=snip-web
    exit 0
  fi
  echo "롤아웃 실패. 이전 ReplicaSet 으로 되돌립니다 (기존 Pod 는 계속 서비스 중)."
  kubectl -n "$NS" logs deploy/snip-web --tail 50 || true
  kubectl -n "$NS" rollout undo deploy/snip-web
  kubectl -n "$NS" rollout status deploy/snip-web --timeout=120s || true
  exit 1
fi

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
        // Build · Test 가 실패하면 Claude API 로 원인을 분석해 Discord 로 보고한다 (백엔드 ci/README.md, #36 / 프론트 #16).
        // 분석·보고가 실패해도 빌드 결과(실패)는 바뀌지 않는다.
        failure {
            script {
                if (!fileExists('ci.log')) {
                    echo 'AI 실패 분석 건너뜀: Build 이전 단계에서 실패했습니다.'
                    return
                }
                if (fileExists('ci.passed')) {
                    echo 'AI 실패 분석 건너뜀: Build · Test 는 통과했고 이후 단계에서 실패했습니다.'
                    return
                }
                try {
                    withCredentials([
                        string(credentialsId: 'anthropic-api-key', variable: 'ANTHROPIC_API_KEY'),
                        string(credentialsId: 'discord-ci-webhook', variable: 'DISCORD_WEBHOOK_URL'),
                        // Build 가 쓰는 API 주소는 콘솔과 달리 ci.log 에 가려지지 않은 채 남는다. 보내기 전에 가리도록 넘긴다.
                        string(credentialsId: env.API_URL_CREDENTIAL, variable: 'API_URL')
                    ]) {
                        // 분석은 별도 python 컨테이너에서 한다 (앱 이미지에는 anthropic 이 없고, Build 가 실패하면 이미지도 없다).
                        // 키는 -e 로 이름만 넘겨 명령줄에 값이 남지 않게 한다.
                        sh '''#!/bin/bash
set -u
tail -n 200 ci.log > ci-failure.log
cid=$(docker create \
  -e ANTHROPIC_API_KEY -e DISCORD_WEBHOOK_URL \
  -e API_URL -e CI_REDACT_ENV=API_URL \
  -e JOB_NAME -e BUILD_NUMBER -e BUILD_URL -e GIT_COMMIT -e CI_BRANCH \
  -e PIP_DISABLE_PIP_VERSION_CHECK=1 -e PIP_ROOT_USER_ACTION=ignore -e PYTHONUTF8=1 \
  -w /ci python:3.13-slim \
  sh -c 'pip install -q -r requirements.txt && python analyze_failure.py ci-failure.log --out analysis.json && python notify.py analysis.json')
trap 'docker rm -f "$cid" >/dev/null' EXIT
docker cp ci/. "$cid":/ci
docker cp ci-failure.log "$cid":/ci/ci-failure.log
docker start -a "$cid" || echo "AI 실패 분석을 보내지 못했습니다 (빌드 결과에는 영향 없음)"
docker cp "$cid":/ci/analysis.json analysis.json || true
'''
                    }
                    archiveArtifacts artifacts: 'analysis.json', allowEmptyArchive: true
                } catch (err) {
                    echo "AI 실패 분석 단계 오류 (빌드 결과에는 영향 없음): ${err}"
                }
            }
        }
    }
}