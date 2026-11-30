# self-contest 라운드 3 — 지면 밖 표면 정합

라운드 1·2는 홈·아티클·목록·검색·시리즈를 신문(D++) 문법으로 맞췄다. 라운드 3은
그 문법 밖에 남은 표면을 정리한다.

## /projects 지면화 (BLOG-51)

옛 세대 디자인(둥근 카드, 파란 배지)으로 남아 있던 감사 아카이브를 D++ 문법으로 옮겼다.
PR #98 머지 (`b481f73f`).

- 헤드라인·감사 제목을 세리프 위계로, 본문은 산세리프 유지
- 파란 배지·파란 링크 제거, 상태는 모노 대문자 + `--color-state-*` 점
- 둥근 카드·패널 → 평평한 행과 2px/1px 괘선
- 제목 링크·액션 링크 44px 히트 영역

### 함께 고친 토큰 버그

`--mds-font-cinematic`이 자기 자신을 참조해 계산값이 비어 있었다
(`--mds-font-cinematic: var(--mds-font-cinematic), ...`). 그 결과
`font-serif` 유틸이 Pretendard로 떨어지고, 아티클 제목만 브라우저 기본 serif로
렌더되고 있었다. 정본 `--mds-font-cinematic-display`를 가리키도록 고쳤고,
같은 이유로 비어 있던 `--mds-font-mono`도 실제 스택으로 바꿨다.

## 캡처 조건

- 대상: `/projects`
- 데스크톱 1440×900, 모바일 390×844, 라이트, fullPage
- 전: PR 머지 직전 배포본, 후: 머지 후 라이브
- 캡처·합성: 게이트웨이 `capture_screenshot`, `compose_board`

## 보드

- `before-after-projects-desktop.png`
- `before-after-projects-mobile.png`

## 검증

- `probe_page`: 9개 라우트 × 데스크톱·모바일 × 라이트·다크 = 36개 조합 전부 통과
- `pnpm build`, `pnpm lint:tokens` 통과
