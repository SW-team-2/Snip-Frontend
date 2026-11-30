## E2E 테스트 규칙 (Playwright)
- 주요 사용자 흐름을 우선한다: 닉네임 입력 → 링크 생성 → 목록 확인 → 링크 삭제, 대시보드 조회
- 선택자는 역할(getByRole)과 보이는 텍스트(getByText) 기준으로 쓴다. CSS 클래스나 DOM 구조에 의존하지 않는다
- 고정 대기(waitForTimeout, sleep)는 쓰지 않는다. 요소가 나타날 때까지 자동 대기하는 expect를 쓴다
- 테스트가 실패하면 기대값을 바꿔 통과시키지 않는다. 원인을 보고하고 멈춘다
- 테스트는 mock 모드(NEXT_PUBLIC_API_MOCK=true)에서 실행되고 서로 독립적이어야 한다