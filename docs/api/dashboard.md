# Dashboard API 명세 (v1)

`/app/dashboard/page.tsx`에서 사용하는 대시보드 조회 화면을 위한 API 명세입니다.
링크(단축 URL)를 리소스로 두고, 그 하위 리소스로 분석(analytics) 데이터를 제공합니다.

## Base URL

```
{NEXT_PUBLIC_API_URL}/api
```

## 공통 사항

### 사용자 식별

대시보드 페이지에 처음 접속하면 고유한 닉네임을 입력받습니다. 입력한 닉네임으로 `POST /api/users`를 호출하고, 응답의 `id`를 이후 모든 요청의 `X-User-Id` 헤더로 보냅니다.

프런트에서는 받은 `id`를 `lib/api/user.ts`의 `setStoredUserId(id)`로 저장합니다. 대시보드는 이 값을 읽어 헤더에 넣으므로 따로 수정할 필요가 없습니다.

| Header | 타입 | 설명 |
| --- | --- | --- |
| `X-User-Id` | integer, 필수 | `POST /api/users` 응답의 `id` |

### 공통 응답 형식

성공 시 데이터는 `data` 필드에 담아 반환합니다.

```json
{
  "data": { ... }
}
```

### 에러 응답 형식

```json
{
  "error": {
    "code": "LINK_NOT_FOUND",
    "message": "해당 링크를 찾을 수 없습니다."
  }
}
```

| Status | Code | 설명 |
| --- | --- | --- |
| 401 | `USER_REQUIRED` | `X-User-Id` 헤더 없음 또는 알 수 없는 사용자 |
| 404 | `LINK_NOT_FOUND` | 존재하지 않거나 **내 소유가 아닌** 링크 |
| 422 | `VALIDATION_ERROR` | 쿼리 파라미터 값 오류 |

> 소유자가 아닐 때 403이 아니라 404를 반환합니다. 403을 주면 "그 id에 링크가 있다"는 정보가 샙니다.

## 엔드포인트 목록

| Method | Path | 설명 |
| --- | --- | --- |
| GET | `/links` | 내 링크 목록 조회 (페이지네이션) |
| GET | `/links/{linkId}/analytics` | 대시보드 분석 데이터 일괄 조회 |

---

## 1. GET `/links`

**요청한 사용자가 소유한 링크만** 반환합니다. 삭제된 링크는 제외됩니다.

### Query

| 파라미터 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `page` | integer | 1 | 페이지 번호 |
| `pageSize` | integer | 20 | 페이지당 개수 (최대 100) |
| `sort` | `createdAtDesc` \| `createdAtAsc` \| `clicksDesc` | `createdAtDesc` | 정렬 기준 |

### Response 200

```json
{
  "data": {
    "items": [
      {
        "id": 12,
        "code": "aB3xY9",
        "shortUrl": "https://snip.example.com/aB3xY9",
        "originalUrl": "https://www.sogang.ac.kr/very/long/path",
        "createdAt": "2026-09-20T05:12:33Z",
        "expiresAt": null,
        "status": "active",
        "totalClicks": 1284
      }
    ],
    "page": 1,
    "pageSize": 20,
    "total": 37
  }
}
```

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | integer | DB PK. `/links/{linkId}/analytics` 경로에 사용 |
| `code` | string | 단축 코드. 리다이렉트 `GET /{code}` 에만 사용 |
| `status` | `active` \| `expired` | 링크 상태 |

### 응답 코드

- `200` 조회 성공
- `401 USER_REQUIRED`

---

## 2. GET `/links/{linkId}/analytics`

대시보드 화면 한 곳에 필요한 데이터를 한 번에 반환합니다. **차트별로 따로 호출하지 않습니다.**

**MVP 지표 5개** — 전체 클릭 수 / 순 방문자 수 / 현재 활성 방문자 / 유입경로 분석 / 방문 시간대 분석

`devices` · `browsers` 는 **수집은 하되 응답에 포함하지 않습니다.** `regions`(국가) · `os` · `revisits` 는 v0.9 이후 과제입니다.

### 집계 기준

| 항목 | 기준 |
| --- | --- |
| `totalClicks` / `uniqueVisitors` | **이번 주**(월요일 00:00 KST 시작) 집계. `changeRate`는 지난 주 대비 증감률(%). 지난 주 데이터가 없는 첫째 주에는 `0` |
| `trend` | 최근 7일 일별 값. 값이 0인 날도 생략하지 않고 항상 7개 |
| `activeVisitors` | 조회 시점 기준 **최근 5분** 동안의 distinct `visitorHash` 수 |
| `referrers` | 최근 7일 고정 |
| 방문자 식별 | `sha256(ip + userAgent + 주간 salt)`. 원본 IP 미저장, salt는 주 단위 교체 |

### Path

| 파라미터 | 타입 | 설명 |
| --- | --- | --- |
| `linkId` | integer | 링크의 DB PK. `GET /links` 응답의 `id` |

### Query

화면에 토글이 있는 것만 파라미터로 둡니다. 그 외 쿼리 파라미터는 없습니다.

| 파라미터 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `visitTimeGranularity` | `hour` \| `day` | `day` | 방문 시간대 분석 집계 단위 (시간별/일별 토글) |

예시:

```
GET /api/links/12/analytics?visitTimeGranularity=hour
```

### Response 200

```json
{
  "data": {
    "link": {
      "id": 12,
      "code": "aB3xY9",
      "shortUrl": "https://snip.example.com/aB3xY9",
      "originalUrl": "https://www.sogang.ac.kr/very/long/path",
      "createdAt": "2026-09-20T05:12:33Z",
      "expiresAt": null,
      "status": "active",
      "totalClicks": 325000
    },
    "generatedAt": "2026-09-23T05:30:01Z",
    "summary": {
      "totalClicks": {
        "value": 325000,
        "changeRate": 18.34,
        "trend": [820, 932, 1180, 1042, 1390, 1510, 1687]
      },
      "uniqueVisitors": {
        "value": 1321,
        "changeRate": -7.69,
        "trend": [620, 732, 980, 842, 1190, 1310, 1087]
      },
      "activeVisitors": {
        "value": 635,
        "windowMinutes": 5
      }
    },
    "referrers": {
      "range": { "days": 7, "from": "2026-09-17", "to": "2026-09-23" },
      "series": [
        {
          "date": "2026-09-17",
          "day": "수",
          "items": [
            { "name": "Instagram", "value": 200000 },
            { "name": "Google", "value": 300000 }
          ]
        }
      ],
      "categories": [
        { "name": "Instagram", "percentage": 37.0 },
        { "name": "Google", "percentage": 23.0 },
        { "name": "Direct", "percentage": 5.0 }
      ]
    },
    "visitTimes": {
      "granularity": "day",
      "series": [
        { "label": "월", "value": 1300 },
        { "label": "화", "value": 1800 }
      ]
    }
  }
}
```

`link` 객체를 포함하는 이유 — 단건 조회 엔드포인트를 만들지 않기로 했으므로, 대시보드 URL을 직접 열거나 새로고침했을 때 링크 정보를 여기서 얻습니다.

### 값 집합

- `referrer` — 호스트만 저장. 값이 없으면 `Direct`, 상위 N 밖은 `Others`
- `visitTimes.label` — `granularity=day` → `월`~`일`, `hour` → `00`~`23`

### `referrers.series` 구조

유입 경로 이름을 JSON 키로 두지 않고 `items` 배열로 내려줍니다. 타입이 고정되고, 새 유입 경로가 생겨도 구조가 바뀌지 않습니다. Recharts용 행(`{ day, Instagram, Google, ... }`)으로의 변환은 프런트에서 합니다.

### 응답 코드

- `200` 조회 성공
- `401 USER_REQUIRED`
- `404 LINK_NOT_FOUND` — 존재하지 않거나 내 소유가 아닌 링크
- `422 VALIDATION_ERROR` — `visitTimeGranularity` 값 오류 등

---

## 참고: 프런트엔드 연동 메모

- `linkId`는 셀렉트에 표시되는 URL 문자열이 아니라 `GET /links` 응답의 `id`를 사용합니다. 선택한 링크는 `/dashboard?linkId={id}`로 URL에 유지합니다.
- 시간별/일별 토글을 바꾸면 `visitTimeGranularity`만 바꿔 `/analytics`를 다시 호출합니다.
- 유입 경로 차트가 안정적으로 그려지도록 백엔드에 다음을 요청합니다.
  - 상위 N은 7일 전체 합계로 한 번만 정하고, 날마다 `categories`의 모든 이름을 `items`에 넣습니다(값이 없으면 `0`).
  - `items` 순서는 `categories` 순서와 맞춥니다.
  - `series`는 값이 0인 날도 생략하지 않고 항상 7개를 채웁니다.
