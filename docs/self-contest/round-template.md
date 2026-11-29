# self-contest 회차 템플릿

다음 라운드에서 그대로 복사해 쓰는 체크리스트. 브리프 스키마는 `briefs/blog-round1.json`을 기준으로 한다.

## 1. 브리프

- [ ] `briefs/blog-roundN.json` 작성
  - `spec.profile`: `web`
  - `spec.platform`: `self`
  - `spec.themes`: `["light", "dark"]`
  - `spec.variant_cap`: `12`
  - `spec.layouts`: 데스크톱 아키타입 (모바일은 자동 단일 컬럼)
  - `spec.palette`: MDS 값 (`light`/`dark`)
- [ ] `content.md`를 `import_content.py --check`로 검증
- [ ] `contest_entry.sh --dry-run` 통과

## 2. 기준선

- [ ] 라이브 `blog.sonagi.space` 홈 라이트/다크, 아티클, 모바일 캡처
- [ ] 뷰포트(1440×900, 390×844), DPR 2, fullPage 기록

## 3. 팩

- [ ] `entry_pack` 런 → HITL에서 후보 확인
- [ ] 선택 이유를 `graph_cli approve --reason/--tag`로 기록
- [ ] 팩 경로·thread_id를 Plane에 남김

## 4. 적용

- [ ] 홈 + 아티클 템플릿에 선택 방향 적용
- [ ] `--mds-*` 토큰만 사용, 라우트·데이터 로직 유지
- [ ] `pnpm build`, `pnpm lint:tokens` 통과
- [ ] 모바일에서 단일 컬럼 확인

## 5. 산출물

- [ ] before/after 보드 1920×1080 (`docs/self-contest/roundN/`)
- [ ] 적용 커밋과 팩 경로를 에픽에 링크
- [ ] 보드·브리프·체크리스트를 다음 회차에 복사
