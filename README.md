# Snip Frontend Repository

단축 URL을 통해 발생하는 방문 데이터를 확인하고 분석할 수 있는 **URL 트래킹 서비스 Snip** 의 Frontend repository입니다.

사용자가 생성한 단축 URL의 클릭 데이터를 기반으로 유입경로, 방문 추이, 디바이스 등의 통계 정보를 시각화하여 제공합니다.





## ✨ 주요 기능

### 🔗 Short URL 관리

* 단축 URL 목록 조회
* 단축 URL 생성 및 관리
* 원본 URL 확인
* 단축 URL별 클릭 수 확인

### 📊 Analytics Dashboard

단축 URL별 방문 데이터를 대시보드에서 확인할 수 있습니다.

* 전체 클릭 수
* 순 방문자 수
* 시간별 / 일별 / 주별 방문 추이
* 유입경로(Referrer) 분석
* 국가 / 지역별 방문 통계

### 📈 데이터 시각화

`Recharts`를 활용하여 수집된 데이터를 차트 형태로 제공합니다.

* 방문 추이 Line Chart
* 유입경로 Bar Chart
* 국가별 방문 통계

---

## 🛠 Tech Stack

| 기술           | 용도                 |
| ------------ | ------------------ |
| Next.js      | Frontend Framework |
| TypeScript   | 정적 타입 관리           |
| Tailwind CSS | UI 스타일링            |
| Recharts     | Analytics 데이터 시각화  |


---

## 🚀 실행 방법

### 1. Repository Clone

```bash
git clone https://github.com/SW-team-2/Snip-Frontend.git
```

### 2. 패키지 설치

```bash
npm install
```

### 3. 환경변수 설정

프로젝트 루트에 `.env` 파일을 생성합니다.

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
# 백엔드 없이 mock 응답으로 실행하려면 true
NEXT_PUBLIC_API_MOCK=false
```

`NEXT_PUBLIC_API_URL`은 FastAPI Backend의 주소입니다.

`NEXT_PUBLIC_API_MOCK=true`이면 API를 호출하지 않고 스펙(`POST /api/users`, `POST·GET /api/links`, `GET /api/links/{linkId}/analytics`)과 같은 형태의 가짜 응답을 사용합니다.


### 4. 개발 서버 실행

```bash
# 개발 서버
npm run dev
```
참고:
```bash
# Production Build
npm run build

# Production 실행
npm run start

# Lint
npm run lint
```


---

## 📊 Dashboard Example

대시보드에서는 다음과 같은 데이터를 확인할 수 있습니다.

```text
Total Clicks
12,481

Unique Visitors
9,321

Top Referrers
Instagram    42.3%
Google       28.7%
Naver        12.4%
Facebook      7.8%
Direct        5.0%
```

방문 데이터를 시간별로 확인하고, 유입경로 및 디바이스별 통계를 차트로 시각화합니다.

---

## 🌐 서비스 동작 구조

```text
User
 │
 │ Short URL Click
 ▼
Tracking URL
 │
 ▼
FastAPI
 │
 ├── Referrer 분석
 ├── 방문 데이터 수집
 └── Original URL Redirect
 │
 ▼
Original Website
```

