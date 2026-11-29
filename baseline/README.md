# 기준선 (Round 1, BLOG-42)

리디자인 **전** 블로그 화면이다. 이후 적용 단계(BLOG-45)에서 같은 뷰포트로 다시
캡처해 before/after 보드를 만든다.

## 캡처 조건

| 항목      | 값                                               |
| --------- | ------------------------------------------------ |
| 날짜      | 2026-11-29                                       |
| 서버      | `next dev` (`http://localhost:3000`)             |
| 뷰포트    | 1440 × 900 CSS px                                |
| DPR       | 2 (픽셀 크기는 CSS의 2배)                        |
| 캡처      | `fullPage: true`                                 |
| 테마 고정 | `localStorage.theme` (next-themes, `data-theme`) |
| 폰트      | `document.fonts.ready` 대기 후 600ms             |

정본은 `2026-11-29-meta.json`이다. 파일·라우트·CSS 크기·픽셀 크기가 함께 남는다.

## 파일

- `2026-11-29-home-light.png` — `/`, 라이트
- `2026-11-29-home-dark.png` — `/`, 다크
- `2026-11-29-blog-list-light.png` — `/blog`, 라이트
- `2026-11-29-article-light.png` — `/blog/Design-Token-Variables`, 라이트

## 재캡처

```bash
pnpm dev                                  # 다른 터미널
node scripts/capture-baseline.mjs
```

`BASELINE_BASE_URL`로 주소를, `CHROMIUM_PATH`로 브라우저 실행 파일을 바꿀 수 있다.
