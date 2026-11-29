# self-contest 라운드 1 — 적용 기록

## 선택

- 팩 방향: `magazine` 스타일 · `asymmetric-2col` 아키타입
- 팩: `/home/ubuntu/entry_pack/entry-d31ffe12/pack/`
- 스레드: `01a228b3-1f49-7711-ae33-0453f1862e43` (run `entry-d31ffe12`)
- 팔레트: `spec.palette`로 MDS 값 적용 (`#b86a04` / `#ffc837`)

## 적용안

5초 테스트와 취향 비교 뒤, 팩의 비대칭 히어로 대신 **신문 1면 구조를 유지한 D++**로
적용했다. 팩은 스타일(세리프·괘선·액션 라벨) 참고로만 썼다.

- 중앙 마스트헤드·VOL·날짜 유지, 목적 한 줄 추가
- 긴 리드 제목을 kicker + "민들레 정원 케이스 스터디"로 분리
- 사이드 단신 3 → 2건
- CTA는 채운 버튼 대신 2px 괘선 라벨 (`기사 전문 읽기 →`)
- `components/blog/UnifiedDetail.tsx`: 아티클 최대폭 760px, 헤드라인 56px 세리프, 덱 20px

## 캡처 조건

- 데스크톱 1440×900 CSS, DPR 2, fullPage
- 테마는 `localStorage.theme`로 고정
- 전: `https://blog.sonagi.space` (2026-11-29 캡처)
- 후: 로컬 프로덕션 빌드 (`pnpm build && pnpm start`)

## 검증

- `pnpm build` 통과
- `pnpm lint:tokens` 오류 0 (경고 1: 기존 `<img>` 경고)
- 보드: `before-after-home-1920.png` (1920×1080), `before-after-home-mobile.png`
