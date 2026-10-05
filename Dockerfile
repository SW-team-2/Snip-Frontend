# ---- 1) 의존성 설치 (package*.json 이 바뀔 때만 다시 실행 → 빌드 캐시) ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- 2) 빌드 ----
FROM node:22-alpine AS builder
WORKDIR /app

# NEXT_PUBLIC_* 는 빌드 시점에 브라우저용 JS 에 박힌다 → 런타임 환경변수로는 바꿀 수 없음
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_API_MOCK=false
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    NEXT_PUBLIC_API_MOCK=${NEXT_PUBLIC_API_MOCK} \
    NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN test -n "$NEXT_PUBLIC_API_URL" || { echo "NEXT_PUBLIC_API_URL 빌드 인자가 필요합니다"; exit 1; } \
 && npm run build

# ---- 3) 실행 (standalone 결과물만 복사 → 이미지 크기 최소화) ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=builder /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# node 이미지에 기본으로 있는 비 root 사용자
USER node

EXPOSE 3000
CMD ["node", "server.js"]
