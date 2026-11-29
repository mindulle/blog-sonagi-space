# self-contest 라운드 1 — 적용 기록

## 선택

- 방향: `magazine` 스타일 · `asymmetric-2col` 아키타입
- 팩: `/home/ubuntu/entry_pack/entry-d31ffe12/pack/`
- 스레드: `01a228b3-1f49-7711-ae33-0453f1862e43` (run `entry-d31ffe12`)
- 선택 항목: `magazine-asymmetric-2col-desktop-light`, `magazine-asymmetric-2col-desktop-dark`
- 팔레트: `spec.palette`로 MDS 값 적용 (`#b86a04` / `#ffc837`)

## 적용 범위

- `app/page.tsx`: 중앙 대형 마스트헤드를 작은 가제트 띠(워드마크·VOL·날짜)로 낮추고,
  좌측 리드 + 우측 도판의 비대칭 2단, 번호가 붙은 최근 기록 인덱스,
  인용 지면, DATE/SECTION/TITLE 아카이브 표로 재구성
- `components/blog/UnifiedDetail.tsx`: 아티클 최대폭 760px, 헤드라인 56px 세리프, 덱 20px
- `app/globals.css`: `.font-editorial` 유틸 추가(Tailwind `font-serif`가 Pretendard로
  떨어지는 문제 보정)
- 라우트·토큰 이름·데이터 로직은 유지

## 캡처 조건

- 데스크톱 1440×900 CSS, DPR 2, fullPage
- 테마는 `localStorage.theme`로 고정
- 전: `https://blog.sonagi.space` (2026-11-29 캡처)
- 후: 로컬 프로덕션 빌드 (`pnpm build && pnpm start`)

## 검증

- `pnpm build` 통과
- `pnpm lint:tokens` 오류 0 (경고 1: 기존 `<img>` 경고)
- 보드: `before-after-home-1920.png` (1920×1080)
