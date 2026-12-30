import type { Metadata } from 'next';
import { MDXContent } from '@/components/blog/MDXContent';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';

export const metadata: Metadata = {
  title: 'Media & Embed Specimen',
  description:
    '비공개(noindex) 에디토리얼 미디어·임베드 표준 검증용 표본 지면입니다.',
  robots: {
    index: false,
    follow: false,
  },
};

const SPECIMEN_MDX = `
이 지면은 민들레 발행지의 실제 \`<MDXContent>\` 파이프라인으로 컴파일되는 **에디토리얼 미디어·임베드 표준 표본**입니다. 본문 속 ==형광펜 하이라이트==와 클릭형 각주<Sidenote number="1" label="표본 검증">이 표본은 robots noindex 상태로 유지되며 /notes, /series, /search, sitemap.xml, rss.xml, blog-graph.json 어디에도 노출되지 않습니다.</Sidenote>, 사진 라이트박스, 화이트리스트 임베드, 모션 클립 비디오, 그리고 옵시디언 콜아웃을 한 지면에서 함께 검증합니다.

## 1. Editorial Photo Figure & Lightbox

일반 마크다운 이미지는 별도 JSX 없이도 \`rehypeUnwrapImages\`를 거쳐 유효한 HTML5 \`<figure>\` 프레임과 클릭 확대 라이트박스로 승격됩니다.

![엔지니어링 감사 지면 — 클릭해 확대해 보세요](/case-study/study-projects.png)

출처 크레딧이나 별도 캡션이 필요한 도판은 명시적 \`<Figure>\` 컴포넌트로 조판합니다.

<Figure
  src="/case-study/study-notes.png"
  alt="디지털 가든 아카이브 지면"
  caption="디지털 가든 아카이브(/notes) 4컬럼 인덱스 — 클릭 시 라이트박스로 확대됩니다"
  credit="blog.sonagi.space"
/>

## 2. Allowlisted Embed & Safety Guard

YouTube URL은 프라이버시 강화 도메인(\`youtube-nocookie.com/embed/...?rel=0\`)으로 자동 정규화되며, 허용된 공개 표면만 샌드박스 \`<iframe>\`으로 마운트합니다.

<Embed
  url="https://www.youtube.com/watch?v=aqz-KE-bpKQ"
  title="Big Buck Bunny — YouTube No-Cookie Specimen"
  caption="YouTube watch URL이 youtube-nocookie.com/embed 로 자동 정규화됩니다"
  aspect="16/9"
/>

<Embed
  url="https://design.sonagi.space"
  title="Mindulle Design System (ED. 06) Live Specimen"
  caption="허용된 공개 소나기 표면(design.sonagi.space) 라이브 임베드"
  aspect="16/10"
/>

<Embed
  url="https://draw.sonagi.space/?file=blog-space-cross-architecture.tldr"
  title="blog.sonagi.space 전 페이지 와이어플로우"
  aspect="16/10"
  caption="sonagi-draw (.tldr) 멀티페이지 도면 라이브 임베드 (?embed=1 자동 적용)"
/>

허용 목록에 없는 출처나 비보안 프로토콜은 \`<iframe>\`을 마운트하지 않고 정적 안전 폴백 카드로 차단합니다.

<Embed
  url="https://untrusted-example.invalid/widget"
  title="허용되지 않은 외부 위젯 차단 데모"
  caption="비신뢰 도메인은 iframe 없이 정적 폴백 카드로 안전하게 대체됩니다"
/>

## 3. Editorial Video & Reduced Motion

\`<Video>\`는 로컬 정적 경로 또는 안전한 HTTPS 소스만 허용하며, \`loop\` 모션 쇼케이스 모드에서는 \`prefers-reduced-motion: reduce\` 감지 시 자동 재생을 멈추고 네이티브 컨트롤을 복원합니다.

<Video
  src="/specimen/motion-clip.mp4"
  poster="/case-study/study-projects.png"
  caption="표준 컨트롤 비디오 프레임 — 1px 에디토리얼 경계선과 모노스페이스 캡션"
/>

<Video
  src="/specimen/motion-clip.mp4"
  poster="/case-study/study-notes.png"
  loop
  caption="모션 루프 쇼케이스 — reduced-motion 환경에서는 자동 일시정지 후 컨트롤 표시"
/>

## 4. Obsidian Callouts & Inline Marks

> [!note]
> 이 콜아웃은 \`rehypeObsidianFeatures\`가 마크다운 인용구를 시맨틱 \`<aside data-callout="note">\`로 변환한 결과입니다. ==핵심 구문 하이라이트==도 콜아웃 본문 안에서 그대로 동작합니다.

> [!tip]
> \`==highlight==\` 변환기는 \`<pre>\`와 \`<code>\` 하위 토큰을 건너뛰므로 코드 블록 안의 \`==\` 연산자는 절대 변형되지 않습니다.

> [!warning]
> 비공개 내부 표면이나 \`http:\`, \`javascript:\`, \`data:\` 경로는 임베드·비디오 컴포넌트에서 일괄 차단됩니다.

\`\`\`ts
// 코드 블록 안의 == 연산자는 <mark>로 변환되지 않아야 합니다.
const isStrictEqual = a == b && c === d;
\`\`\`

## 5. Dynamic ABC.js Sheet Music (Score & Synth)

일반 마크다운 펜스 코드 블록(\`\`\`abc)으로 작성한 악보는 \`rehypeAbcBlocks\`가 원문을 보존한 채 지연 로딩 \`AbcNotationBlock\`으로 승격합니다. \`abcjs\`는 클라이언트 마운트 시점에만 동적 임포트되므로 악보가 없는 일반 노트 번들에는 0 KB로 유지됩니다.

\`\`\`abc
X:1
T:Mindulle Rain Motif
M:4/4
L:1/8
Q:1/4=84
K:C
"C" E2 G2 c2 B2 | "Am" A2 E2 G4 | "F" F2 A2 c2 A2 | "G" G6 z2 |
"C" e2 d2 c2 G2 | "F" A2 c2 B2 A2 | "Dm7" G2 F2 "G7" E2 D2 | "C" C8 |]
\`\`\`

## 6. Dynamic Mermaid Diagram (\`\`\`mermaid)

\`\`\`\`mermaid\`\`\`\` 펜스 코드 블록은 클라이언트에서 \`mermaid\`를 지연 로딩해 \`securityLevel: "strict"\` 모드로 렌더링하며, DAY/NIGHT 토큰 전환 시 자동으로 팔레트를 갱신합니다.

\`\`\`mermaid
%% title: Editorial Media Pipeline
flowchart LR
  MD["Markdown Note"] --> REHYPE["rehypeRichMediaBlocks"]
  REHYPE --> ABC["AbcNotationBlock"]
  REHYPE --> MERMAID["MermaidDiagramBlock"]
  REHYPE --> VIDEO["MediaVideo"]
  REHYPE --> DRAW["SonagiDrawBlock"]
\`\`\`

## 7. Fenced Video & Sonagi Draw Snapshot (\`\`\`video / \`\`\`draw)

JSX 없이 순수 마크다운 펜스 문법(\`\`\`video, \`\`\`draw)만으로도 16:9 반응형 비디오와 \`sonagi-draw\` \`.tldr\` 정적 스냅샷 도판을 안전하게 삽입할 수 있습니다.

\`\`\`video
src: /specimen/motion-clip.mp4
poster: /case-study/study-projects.png
caption: 펜스 문법(\`\`\`video)으로 임베드한 16:9 반응형 비디오
\`\`\`

\`\`\`draw
src: /case-study/study-notes.png
title: Blog Space Cross Architecture
file: blog-space-cross-architecture.tldr
href: https://draw.sonagi.space/?file=blog-space-cross-architecture.tldr
caption: sonagi-draw에서 내보낸 정적 스냅샷 도판 카드
\`\`\`
`;

export default function MediaSpecimenPage() {
  return (
    <div className="mds-article-layout" data-specimen-page="media">
      <div className="mds-article-stage px-4 sm:px-6 py-8 sm:py-12">
        <EditorialPageHeader
          kicker="UNLISTED SPECIMEN · NOINDEX"
          metaRight="DAY · NIGHT · 360PX"
          title="Media & Embed Specimen"
          description="민들레 발행지 에디토리얼 미디어·임베드·옵시디언 콜아웃 표준 검증용 비공개 표본 지면입니다."
          className="mb-8"
        />

        <div
          className="mds-specimen-banner px-4 py-3 mb-8 text-xs leading-relaxed"
          role="note"
        >
          <p className="font-mono font-bold uppercase mb-1 mds-media-caption__tag">
            VERIFICATION NOTICE · ROBOTS NOINDEX
          </p>
          <p className="m-0">
            이 경로(<code>/specimen/media</code>)는 검색 엔진 색인 제외(
            <code>noindex, nofollow</code>) 상태로 유지되며, 공개 목차(
            <code>/notes</code>, <code>/series</code>, <code>/search</code>,{' '}
            <code>sitemap.xml</code>, <code>rss.xml</code>,{' '}
            <code>blog-graph.json</code>)에 노출되지 않습니다. DAY, NIGHT 및
            360px 모바일 뷰포트에서 사진 라이트박스, 화이트리스트 임베드,
            비디오, 콜아웃 조판을 검증하기 위한 표본입니다.
          </p>
        </div>

        <MDXContent content={SPECIMEN_MDX} />

        <EditorialEndRule className="mt-12" />
      </div>
    </div>
  );
}
