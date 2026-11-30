# self-contest 라운드 2 — 읽기 경험 정합

## 적용

Gemini 앱이 MCP 게이트웨이 도구로 PR #89를 만들고 머지했다 (`c059a29e`, 머지 커밋 `dd39dc6`).

- 본문 최대폭 760 → 720px, 헤드라인 56 → 48px, 덱은 46ch로 좁혀 3줄
- 상단 이중 괘선과 마이크로 라벨을 홈 D++ 문법으로 통일 (`ALL DISPATCHES`, `CONTENTS • 목차`)
- 시리즈 카드 상단 굵은 괘선, 백링크는 `BACKLINKS • 연결된 사유` 라벨로 위계 정리
- 본문 종결 표식을 괘선 + EndMark 조합으로 교체
- 라우트·데이터·토큰 이름은 그대로

## 캡처 조건

- 대상: `/blog/Design-Token-Variables` (시리즈 4 of 5)
- 데스크톱 1440×900 CSS, 모바일 390×844, DPR 2, fullPage
- 테마는 `localStorage.theme`로 고정
- 전: PR 머지 직전 커밋 `0fe00de` 로컬 프로덕션 빌드
- 후: 머지 후 라이브 `https://blog.sonagi.space`
- 캡처 도구: MCP 게이트웨이 `capture_screenshot` (호스트 Playwright)

## 보드

- `before-after-article-desktop.png`: 전/후 상단 헤더 + 하단 시리즈·백링크
- `before-after-article-mobile.png`: 전/후 첫 화면 844px

## 검증

- PR #89 머지 후 Vercel 자동 배포, 라이브 반영 확인
- 문서 높이 변화: 데스크톱 5394 → 5280px, 모바일 6298 → 6096px

---

## BLOG-48 목록·검색·시리즈 정합

Gemini 앱이 게이트웨이 도구로 PR #92를 머지했다 (`a49c2be9`).

- `/blog`, `/notes`, `/search`, `/series` 헤더를 홈 D++ 문법으로 통일
  (`DISPATCHES & ARTICLES`, `ARCHIVE SEARCH · INDEX`, `SPECIAL ISSUES · INDEX`)
- `components/editorial/EditorialPageHeader`와 `EditorialEndRule`로 헤더·종결 괘선 공통화
- 검색 결과·시리즈 카드의 위계 정리, 페이지네이션 스타일 통일
- 라우트·데이터·토큰 이름은 그대로

### 캡처 조건

- 대상: `/blog`, `/notes`, `/search`, `/series`
- 데스크톱 1440×900, 모바일 390×844, 라이트, fullPage
- 전: 머지 직전 커밋 `7329889a` 로컬 프로덕션 빌드 (포트 3412)
- 후: 머지 후 라이브 `https://blog.sonagi.space`
- 보드 합성: 게이트웨이 `compose_board`

### 보드

- `before-after-listing-desktop.png`: 네 라우트 전/후 (데스크톱)
- `before-after-listing-mobile.png`: 네 라우트 전/후 (모바일 첫 화면)
