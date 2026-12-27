---
title: '문서에서 표본집으로 — design.sonagi.space를 체험형 에디토리얼 디자인 시스템(ED. 06)으로 다시 짓기'
tags:
  - design-system
  - mds
  - tokens
  - editorial
  - architecture
created: '2026-12-27'
publishedDate: '2026-12-27'
category: design
series: 소나기 디자인 시스템 만들기
seriesOrder: 7
published: true
status: evergreen
excerpt: '293개 W3C DTCG 토큰과 22종 UI 프리미티브, 35장의 스펙 문서를 넘어 design.sonagi.space를 직접 만져 보는 체험형 표본집(ED. 06)으로 완성한 완결편 기록.'
---

# 문서에서 표본집으로 — design.sonagi.space를 체험형 에디토리얼 디자인 시스템(ED. 06)으로 다시 짓기

디자인 시스템을 처음 세울 때 대부분은 컴포넌트를 모으고 문서 페이지를 채우는 데 집중합니다. 그러나 문서가 35장으로 불어나고 토큰이 293개에 이르는 순간, 새로운 질문이 찾아옵니다. **"처음 방문한 디자이너와 엔지니어가 이 시스템의 조형 감각을 10초 안에 체감할 수 있는가?"**

[[case-study-editorial-system|앞선 케이스 스터디]]에서 조판 규칙을 코드로 잠갔다면, 이번 완결편은 [민들레 디자인 시스템(Mindulle Design System, MDS)](https://design.sonagi.space/)을 딱딱한 규격 매뉴얼에서 **직접 만져 보고 시험하는 체험형 표본집(ED. 06)**으로 다시 지은 전체 아키텍처와 마감 기록입니다.

## 1. 코드 1차 정본(Code-First SSOT) 경계 확정

가장 먼저 바로잡은 것은 "무엇이 진짜 기준인가"라는 경계였습니다. 초기 단계에서는 디자인 도구와 코드 저장소 양쪽을 수시로 맞추려다 동기화 비용이 커졌습니다. 이를 해결하기 위해 **코드 1차 정본(SSOT, Single Source of Truth — 모든 시각·컴포넌트 규칙의 유일한 원천)** 원칙을 확정했습니다.<Sidenote number="1" label="CODE-FIRST SSOT">코드 저장소를 1차 정본으로 고정하고, 외부 공유와 포트폴리오 제출용 Figma 파일은 메이저 개편 시점에만 1회 동기화하는 동결 스냅샷 1파일 체계로 분리했습니다.</Sidenote>

토큰 규격은 **W3C DTCG(World Wide Web Consortium Design Tokens Community Group, 웹 표준 디자인 토큰 규격)**의 3계층 구조(`Primitive → Semantic → Component`)를 따릅니다. 모든 색·간격·곡률·모션 값은 **CSS(Cascading Style Sheets, 웹 스타일 시트)** 커스텀 프로퍼티(`--mds-*`)로 컴파일되어 공개 6대 표면(`design` · `atelier` · `blog` · `check` · `draw` · `demo`)으로 일관되게 전파됩니다.

| 패키지 / 자산 | 규모 · 규격 | 핵심 역할 |
| :--- | :--- | :--- |
| **`@mindulle/tokens`** | **293개 시맨틱 토큰** (`--mds-*`) | 3계층 DTCG 토큰 및 DAY/NIGHT 테마 변수 자동 전환 |
| **`@mindulle/ui`** | **22+종 React 19 UI(User Interface, 사용자 인터페이스) 프리미티브** | 2px 구조선, 평면 위계(No-Shadow), 3px 포커스 링 |
| **`@mindulle/icons`** | **25종 2px 단색 SVG(Scalable Vector Graphics, 확대해도 깨지지 않는 벡터 그래픽) 아이콘** | UI 내 컬러 이모지 0% 원칙을 지키는 모노라인 아이콘 세트 |
| **`@mindulle/brand-assets`** | **`THE SINGLE SEED` 단일 심볼** | [[mindulle-single-seed-symbol|4획 기하 심볼]]의 전 표면 규격 통일 |

이 네 패키지는 **CI(Continuous Integration, 지속적 통합)** 단계에서 정적 린트, 타입 검사, 그리고 시각 회귀 테스트를 통과해야만 배포됩니다.

## 2. 조형 법칙 수치 통일: 2px · 1px · 4px · 6px · 85:15

표면이 늘어날수록 가장 위험한 적은 "비슷하지만 조금씩 다른 수치"입니다. `ED. 06` 개편에서는 라이브 표본집과 자매 발행지(`blog.sonagi.space`)가 공유하는 조형 법칙을 숫자로 완전히 잠갔습니다.

- **선 두께 역할 분리**: 버튼·카드·입력창 등 상호작용 UI 윤곽선은 **`2px`**, 에디토리얼 보조 구분선과 모노라인 도판은 **`1px`**로 분리해 구조와 장식의 충돌을 없앴습니다.
- **곡률과 기준선**: 모서리 반경은 **`4px`**, 수직 리듬의 최소 공약수는 **`6px` Baseline**으로 고정했습니다.
- **85:15 물성 팔레트**: 지면의 85% 이상을 종이와 먹색으로 채우고, 앰버(Amber) 악센트는 15% 이내로 절제합니다.
  - **DAY(주광 화지)**: 바탕 `#FBF9F5` · 먹선 `#161616` · 악센트 `#9E5A03`
  - **NIGHT(야간 도면)**: 바탕 `#161616` · 잉크 `#F5F2EB` · 악센트 `#EAB308`

이 수치 체계 덕분에 독자가 `design.sonagi.space`에서 `blog.sonagi.space`로 건너와도 같은 출판사의 단행본을 펼친 듯한 자매 발행지 일관성이 유지됩니다.

## 3. 문서 4대 아키타입(35장)과 업계 벤치마크

실무 문서가 길어지면 페이지마다 목차 순서가 제각각으로 흐트러집니다. 이를 막기 위해 [IBM Carbon](https://carbondesignsystem.com/)의 엄격한 **A11y(Accessibility, 웹 접근성)**·상태 체크리스트와 [Shopify Polaris](https://polaris.shopify.com/)의 계층 분리 방식을 참고해, 35장의 문서를 **4대 아키타입(Page Archetypes)**으로 표준화했습니다.

| 아키타입 | 대상 · 분량 | 표준 섹션 순서 | 필수 가드 규칙 |
| :--- | :--- | :--- | :--- |
| **A. Landing / Quickstart** | 시작 문서 (`1장`) | 히어로 한 줄 정의 → 설치 단계 → 다음 탐색 카드 | 장황한 Props 표 금지 |
| **B. Component Spec** | 컴포넌트 문서 (`22장`) | 프리뷰 → Props → 상태·사이즈 표 → 토큰 → 사용 규칙 → 접근성(`role`·키보드·포커스) | 상태·접근성 최소 행 검증 |
| **C. Foundation Reference** | 파운데이션·브랜드 (`8장`) | 정의 → 토큰표 → 시각 표본 → 코드 예시 → 사용 규칙 | 금지 기준 1줄 이상 필수 |
| **D. Guide / Policy / Case** | 거버넌스·사례 (`4장`) | 리드 → 본문 → 정본 기준 링크 | 허용 · 승인 필요 · 금지 3분류 |

또한 모든 문서 본문은 사전에 등록된 7종 **MDX(Markdown + JSX, 마크다운 안에 인터랙티브 컴포넌트를 섞는 문서 형식)** 조립 블록만 사용하도록 제한해, 임의의 하드코딩 **HEX(Hexadecimal Color Code, 16진수 색상 코드)** 색상이나 인라인 스타일이 문서로 새어 들어오는 경로를 원천 차단했습니다.

## 4. `Specimen ↔ Docs` 2축 IA와 12칼럼 비대칭 벤토

아무리 잘 정리된 35장의 문서라도 첫 화면에 텍스트 목록만 펼쳐 놓으면 "읽기 전부터 피곤한 매뉴얼"이 됩니다. 그래서 **IA(Information Architecture, 정보 구조)**를 과감하게 두 축으로 압축했습니다.<Sidenote number="2" label="2-AXIS IA">기존 5개 상단 탭을 감상·체험용 Specimen과 실무 레퍼런스용 Docs 두 축으로 압축하고, 우측에 2px 모노라인 해/달 아이콘이 슬라이드하는 DAY↔NIGHT 스위치를 고정 배치했습니다.</Sidenote>

1. **상단 바 64px 0.0px 고정 정렬**: `Specimen` 표지 화면과 `Docs` 실무 문서의 상단 바 높이와 알약 토글 좌표를 픽셀 단위로 일치시켰습니다.
2. **살아있는 히어로와 12칼럼 비대칭 벤토 8타일**: `Specimen` 첫 화면은 3행 8타일 비대칭 격자(`6+3+3` / `4+5+3` / `6+6`)로 구성해, 모션 곡선(`05 Motion`), 2px·4px·6px 법칙(`01 Laws`), 85:15 색면 반전(`02 Color`), 한글·영문 서체 표본(`03 Type`), 25종 2px 아이콘(`04 Icons`), 금지/정답 스냅(`07 Errata`), 실물 UI 플레이그라운드(`06 UI`), 공개 표면 지도(`08 Surfaces`)를 클릭 한 번으로 시험할 수 있게 했습니다.
3. **포스터형 점진적 노출(Progressive Disclosure)**: 평상시 타일 내부의 보조 설명 문구를 숨겨 거대한 단일 오브제와 코너 번호만 남기고, 호버나 키보드 포커스가 닿을 때만 조작 힌트를 드러내 시각 소음을 덜어냈습니다.

## 5. 네이티브 MPA `@view-transition`과 2px 앰버 와이프

`Specimen`과 `Docs` 사이를 오갈 때, 그리고 지금 이 발행지에서 연재의 이전 편과 다음 편을 넘길 때 가장 공을 들인 부분은 **화면 전환의 물성**입니다.

무거운 자바스크립트 라우터 전환 라이브러리 대신, 브라우저 네이티브 **MPA(Multi-Page Application, 다중 페이지 웹 애플리케이션)** `@view-transition { navigation: auto; }`를 채택했습니다.<Sidenote number="3" label="85% TENSION WIPE">전환 시간 280ms에 cubic-bezier(0.15, 0.85, 0.25, 1) 곡선을 걸면 초반 20% 구간에서 이미 85%의 거리를 통과해 2px 앰버 기준선이 지면을 경쾌하게 가로지르는 손맛이 살아납니다.</Sidenote>

- **양방향 2px 앰버 와이프**: 다음 문서로 넘어갈 때는 오른쪽에서 왼쪽으로, 이전 문서로 돌아갈 때는 왼쪽에서 오른쪽으로 `2px` 앰버 기준선이 화면을 가로지릅니다.
- **화이트리스트 기반 사전 페인트 스크립트**: `<head>` 내부의 정적 스크립트는 `next`와 `prev` 두 방향 값만 엄격히 허용해 보안 위험을 차단하고, `pagereveal` 완료 즉시 속성을 정리합니다.
- **접근성 모션 폴백**: 운영체제에서 동작 줄이기(`prefers-reduced-motion: reduce`)가 켜져 있으면 와이프와 기준선 이동을 생략하고 `120ms` 투명도 전환으로 정중하게 대체합니다.

## 6. 에피로그 — 표본집이 다음 표면으로 번져 나가는 방식

2025년 첫 토큰 실험([[sonagi-design-system|소나기 디자인 시스템 소개]])에서 시작한 연재가 다섯 번째 완결편에 닿았습니다. 돌아보면 가장 큰 변화는 컴포넌트 개수가 아니라 **시스템을 대하는 태도**였습니다.

규칙을 숨겨 둔 문서 대신 누구나 슬라이더를 밀어 규칙을 망가뜨려 보고 복원할 수 있는 표본집을 만들자, 그 문법은 곧장 자매 표면인 [민들레 아틀리에](https://atelier.sonagi.space/)와 [민들레 발행지](https://blog.sonagi.space/)로 자연스럽게 번졌습니다. 지금 보고 있는 이 페이지의 64px 상단 바, `[G]` 키로 열리는 6px 기준선 투시 격자, 2px 앰버 읽기 리본과 하단 완독 검인 역시 모두 `ED. 06` 표본집에서 빚어낸 같은 문법의 연장선입니다.
