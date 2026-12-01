# 인터랙션 명세

인터랙션을 "적당히 부드럽게"로 두지 않기 위한 양식과 부품. 새 인터랙션은 이 네 칸을 채운 뒤 만든다.

## 명세 양식

| 칸         | 쓰는 것                                                        |
| ---------- | -------------------------------------------------------------- |
| **트리거** | 무엇이 시작시키는가 (hover, focus, 클릭, 화면 진입, 상태 변화) |
| **변화**   | 무엇이 어떻게 바뀌는가 (색, 불투명도, 위치, 크기)              |
| **시간**   | 지속시간과 커브 (아래 표에서 고른다)                           |
| **종료**   | 언제 원래대로 돌아가는가 (벗어남, 클릭 해제, 다시 진입)        |

### 예시

| 요소        | 트리거        | 변화                       | 시간               | 종료            |
| ----------- | ------------- | -------------------------- | ------------------ | --------------- |
| 링크 밑줄   | hover · focus | 밑줄이 좌→우로             | 150ms ease-default | 벗어나면 즉시   |
| 카드 부상   | hover         | 위로 4px                   | 250ms 골든스냅     | 벗어나면 원위치 |
| 카드 누름   | active        | 위로 1px                   | 250ms 골든스냅     | 클릭 해제       |
| 아이콘 너지 | hover         | 2px 대각 이동              | 250ms 골든스냅     | 벗어나면 즉시   |
| 패널 페이드 | 상태 변화     | 불투명도 0→1, 아래에서 6px | 150ms ease-out     | 상태가 돌아가면 |
| 스크롤 진입 | 화면 진입     | 불투명도 0→1, 아래에서 16px | 250ms ease-out     | 한 번만         |

## 값

| 이름               | 값                                  |
| ------------------ | ----------------------------------- |
| 골든스냅           | `cubic-bezier(0.15, 0.85, 0.35, 1)` |
| ease-default       | `cubic-bezier(0.4, 0, 0.2, 1)`      |
| ease-out           | `cubic-bezier(0, 0, 0.2, 1)`        |
| fast · base · slow | 100ms · 150ms · 250ms               |

- 색·불투명도는 `base`, 이동·확대는 `slow` + 골든스냅, 나타남은 `base` + ease-out.
- 포커스는 지연 없이 즉시. 2px 아웃라인, 오프셋 2px.

## 부품

`app/globals.css`의 `@layer utilities`에 있다. 페이지에서 `transition-*`을 직접 쓰지 않고 이 클래스를 쓴다.

| 클래스        | 쓰임                                               |
| ------------- | -------------------------------------------------- |
| `.mds-link`   | 링크 밑줄이 좌에서 그어진다                        |
| `.mds-lift`   | 카드·행이 hover에서 4px, active에서 1px 뜬다       |
| `.mds-nudge`  | 아이콘이 hover에서 2px 이동한다 (`translate` 전환) |
| `.mds-state`  | 상태가 바뀔 때 회전한다 (`rotate` 전환, 열림/닫힘) |
| `.mds-fade`   | `data-state="out"`일 때 불투명도 0, 아래로 6px     |
| `.mds-reveal` | `data-visible="true"`가 되면 한 번 올라온다        |

### 변수로 덮어쓰기

프리미티브는 두 변수를 읽는다. 값이 없으면 토큰 기본값을 쓴다.

```css
.scope {
  --motion-ease: cubic-bezier(0.2, 0.9, 0.3, 1);
  --motion-duration: 250ms;
}
```

`demo.sonagi.space/motion/`에서 고른 값이 이 블록으로 나온다. 페이지 전체가 아니라 섹션 단위로 다르게 줄 때만 쓴다. 남용하면 지면마다 모션이 달라진다.

포커스와 감속 모션은 전역이다. `:focus-visible`에 2px 아웃라인이 붙고, `prefers-reduced-motion: reduce`에서는 움직임이 꺼지고 색·투명도만 남는다.

## 라우트 인벤토리 및 역할표

8개 라우트와 공통 레이아웃의 인터랙션 표면은 아래 역할 규칙을 따른다. (BLOG-59 파일럿 비교 후 `.mds-link` 밑줄 규칙으로 통일)

| 라우트 / 표면 | 트리거 | 역할 | 적용 프리미티브 | 예외·비고 |
| --- | --- | --- | --- | --- |
| `/` 리드·서브·최근 글 행 | hover · focus | 탐색 | `.mds-link` · `.mds-nudge` · `transition-colors` | 행 제목 밑줄은 `.group:hover .mds-link`로 작동 |
| `/notes` 목록 행 · 카드 · 지도 | hover · focus · click | 탐색 · 피드백 · 전환 | `.mds-link`(행) · `.mds-lift`(카드) · `.mds-nudge` · `.mds-state` · `.mds-fade` | 목록 행 배경은 `li` 처리(BLOG-58), 지식 지도 토글·툴팁(BLOG-60) |
| `/notes/[slug]` 본문 · 보조 패널 | hover · scroll · click | 탐색 · 피드백 · 전환 | `.mds-link` · `.mds-nudge` · `.mds-state` · `.mds-fade` · `.mds-reveal` | `1px` 진행선(`scaleX`), `:target` 하이라이트, 하단 보조 섹션 1회 등장(BLOG-60) |
| `/series` 시리즈 카드 | hover · active | 탐색 | `.mds-lift` | 파일럿 비교(`lift` vs `link`) 후 카드 그리드에는 부상 채택 |
| `/series/[id]` 에피소드 행 · CTA | hover · focus | 탐색 | `.mds-nudge` · `transition-colors` · `transition-opacity` | — |
| `/projects` 프로젝트 링크 · 아카이브 | hover · focus · scroll | 탐색 · 전환 | `.mds-link` · `.mds-reveal` | 하단 `ELSEWHERE` 섹션에만 1회 등장 적용(BLOG-60) |
| `/search` 검색바 · 필터 · 결과 행 | hover · focus · input | 탐색 · 피드백 | `.mds-link` · `.mds-nudge` · `transition-colors` | — |
| `/privacy` 약관 본문 | — | 정적 지면 | 없음 | 의도적 무모션 예외(헤더·푸터만 적용) |
| 공통 `Header` · `Footer` · `ThemeToggle` | hover · focus · click | 탐색 · 피드백 | `.mds-link` · `.mds-nudge` · `transition-colors` | — |

## 예외

- **`@mindulle/ui`의 Button**은 패키지 내부에서 `transition-all`과 `transition-transform`을 쓴다. 실제로 바뀌는 것은 색·테두리뿐이라 두고, 패키지를 고칠 때 함께 정리한다.
- **카드 이미지 확대(`scale`)**는 잘린 상자(`overflow: hidden`) 안에서만 쓴다. 레이아웃을 흔들지 않으므로 허용한다.
- **`/privacy` 정적 지면**: 법률·정책 약관 본문만 있는 페이지로, 공통 헤더·푸터 외 별도 인터랙션 모션을 두지 않는다.

## 금지

- `transition-all` — 무엇이 바뀌는지 알 수 없다
- 토큰 밖 지속시간(`duration-200`, `duration-300`) — 스케일은 fast/base/slow뿐이다
- 등속(`linear`) — 이동에는 쓰지 않는다
- hover에서 크기 변경(`scale`) — 레이아웃이 흔들린다. 위치 이동으로 대신한다

## 비교

인터랙션은 정지 화면으로 판단할 수 없다. 변주를 나란히 두고 시간축으로 비교한다.

- 페이지: `demo.sonagi.space/compare/` (변주 정의는 `public/compare/variants.json`)
- 도구: MCP `compare_motion(url, variants, frames)` 또는 `compare_motion.py`
- 출력: 행=변주, 열=시각인 프레임 보드 PNG URL

페이지가 WAAPI로 애니메이션을 멈춘 채 `window.__seek(ms)`로 이동하므로, 언제 돌려도 같은 프레임이 나온다. 변주를 추가하려면 JSON에 항목을 넣고 배포하면 된다.

## 검증

- `probe_page(url, as_json=True)`로 대비·탭 타깃·글자 크기를 수치로 확인
- 움직임 비교는 `demo.sonagi.space/motion/?c=...&d=...`
- 모션 일관성은 `mcp-gateway/motion_report.py <url>`로 잰다. 100·150·250ms, 세 커브, 역할별 시간·커브 드리프트를 결정론적으로 채점한다. 여러 라우트는 `--consistency-only <url...>`
- 크리틱 판정은 `sonagi-graph`의 `visual_consistency`에 모션 하나씩 넘겨 참고한다(묶음 입력은 판정이 흔들린다). 골든스냅 정본은 위 표의 값
