import React from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { remarkWikilinks } from '@/lib/remark-wikilinks';
import {
  rehypeObsidianFeatures,
  rehypeRichMediaBlocks,
  rehypeUnwrapImages,
} from '@/lib/rehype-media';
import {
  parseDrawFence,
  parseVideoFence,
  sanitizeMarkdownHref,
} from '@/lib/media-embed';
import Link from 'next/link';
import { WikiLinkPreview } from './WikiLinkPreview';
import { Sidenote } from './Sidenote';
import { Figure, MediaFigure } from './MediaFigure';
import { Embed } from './MediaEmbed';
import { MediaVideo, Video } from './MediaVideo';
import { AbcNotation, AbcNotationBlock } from './AbcNotationBlock';
import { MermaidDiagram, MermaidDiagramBlock } from './MermaidDiagramBlock';
import { DrawBoard, SonagiDrawBlock } from './SonagiDrawBlock';
import {
  BaselineMeasurePlate,
  MotionPhysicsComparatorPlate,
  ParasolSeedMorphPlate,
} from './plates';
import { getNoteBySlug } from '@/lib/notes';
import GithubSlugger from 'github-slugger';
import { visit } from 'unist-util-visit';
import type { Root, Element, Text } from 'hast';

interface MDXContentProps {
  content: string;
}

const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

/**
 * 헤딩에 id 를 부여해 목차(TOC)의 앵커 링크가 동작하도록 한다.
 *
 * rehype-slug 를 쓰지 않는 이유:
 * 이 프로젝트의 next-mdx-remote 조합에서 rehype-slug 가
 * MDX 컴파일을 실패시키기 때문에 동일 동작을 직접 구현한다.
 *
 * [주의] lib/headings.ts 의 extractHeadings 와 반드시 동일한 규칙이어야 한다.
 *    (둘 다 github-slugger 로 h1~h6 을 문서 순서대로 slug)
 */
function rehypeCustomSlug() {
  return (tree: Root) => {
    const slugger = new GithubSlugger();

    visit(tree, 'element', (node: Element) => {
      if (!HEADING_TAGS.has(node.tagName)) return;

      let text = '';
      visit(node, 'text', (textNode: Text) => {
        text += textNode.value;
      });

      node.properties = node.properties ?? {};
      if (!node.properties.id) {
        node.properties.id = slugger.slug(text);
      }
    });
  };
}

// HoverPreview에서 노트를 가져오기 위한 Server Action (또는 헬퍼)
async function fetchNoteSummary(slug: string) {
  'use server';
  const note = getNoteBySlug(slug);
  if (!note) return { title: slug, excerpt: '문서를 찾을 수 없습니다.' };
  return { title: note.title, excerpt: note.excerpt };
}

interface CustomAnchorProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  'data-slug'?: string;
}

interface CustomImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  'data-inline'?: string;
}

interface CustomPreProps extends React.HTMLAttributes<HTMLPreElement> {
  'data-abc-notation'?: string;
  'data-mermaid-source'?: string;
  'data-video-fence'?: string;
  'data-draw-fence'?: string;
}

interface CustomVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  caption?: string;
}

function extractVideoSourceFromChildren(children: React.ReactNode): string {
  let found = '';
  React.Children.forEach(children, (child) => {
    if (found || !React.isValidElement(child)) return;
    const props = child.props as { src?: unknown; children?: React.ReactNode };
    if (child.type === 'source' && typeof props.src === 'string' && props.src.trim()) {
      found = props.src.trim();
      return;
    }
    if (props.children) {
      found = extractVideoSourceFromChildren(props.children);
    }
  });
  return found;
}

export const mdxComponents = {
  Sidenote,
  Figure,
  Embed,
  Video,
  AbcNotation,
  MermaidDiagram,
  DrawBoard,
  ParasolSeedMorphPlate,
  MotionPhysicsComparatorPlate,
  BaselineMeasurePlate,
  h2: ({
    children,
    className = '',
    style,
    ...rest
  }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      {...rest}
      className={`pb-2 border-b ${className}`}
      style={{
        fontFamily: 'var(--mds-font-cinematic)',
        borderColor: 'var(--mds-color-border-default)',
        ...style,
      }}
    >
      {children}
    </h2>
  ),
  h3: ({
    children,
    className = '',
    style,
    ...rest
  }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      {...rest}
      className={className}
      style={{ fontFamily: 'var(--mds-font-cinematic)', ...style }}
    >
      {children}
    </h3>
  ),
  pre: ({
    children,
    className = '',
    style,
    'data-abc-notation': abcNotation,
    'data-mermaid-source': mermaidSource,
    'data-video-fence': videoFence,
    'data-draw-fence': drawFence,
    ...rest
  }: CustomPreProps) => {
    if (typeof abcNotation === 'string' && abcNotation.trim().length > 0) {
      return <AbcNotationBlock notation={abcNotation} />;
    }
    if (typeof mermaidSource === 'string' && mermaidSource.trim().length > 0) {
      return <MermaidDiagramBlock source={mermaidSource} />;
    }
    if (typeof videoFence === 'string' && videoFence.trim().length > 0) {
      const parsed = parseVideoFence(videoFence);
      return (
        <MediaVideo
          src={parsed.src}
          poster={parsed.poster}
          caption={parsed.caption}
          title={parsed.title}
          loop={parsed.loop}
          muted={parsed.muted}
          autoPlay={parsed.autoplay}
          aspect={parsed.aspect}
        />
      );
    }
    if (typeof drawFence === 'string' && drawFence.trim().length > 0) {
      const parsed = parseDrawFence(drawFence);
      return (
        <SonagiDrawBlock
          src={parsed.src}
          title={parsed.title}
          file={parsed.file}
          href={parsed.href}
          caption={parsed.caption}
          credit={parsed.credit}
        />
      );
    }
    return (
      <pre
        {...rest}
        className={`overflow-x-auto max-w-full border rounded-none ${className}`}
        style={{ borderColor: 'var(--mds-color-border-default)', ...style }}
      >
        {children}
      </pre>
    );
  },
  video: ({
    src,
    poster,
    title,
    caption,
    loop,
    muted,
    autoPlay,
    className = '',
    children,
  }: CustomVideoProps) => {
    const resolvedSrc =
      typeof src === 'string' && src.trim().length > 0
        ? src
        : extractVideoSourceFromChildren(children);
    return (
      <MediaVideo
        src={resolvedSrc}
        poster={typeof poster === 'string' ? poster : undefined}
        title={typeof title === 'string' ? title : undefined}
        caption={typeof caption === 'string' ? caption : undefined}
        loop={Boolean(loop)}
        muted={Boolean(muted)}
        autoPlay={Boolean(autoPlay)}
        className={className}
      />
    );
  },
  img: ({
    src,
    alt = '',
    title,
    width,
    height,
    className = '',
    'data-inline': dataInline,
  }: CustomImgProps) => {
    const srcStr = typeof src === 'string' ? src : undefined;
    if (srcStr && /\.(?:mp4|webm)(?:[?#].*)?$/i.test(srcStr.trim())) {
      return (
        <MediaVideo
          src={srcStr}
          caption={(typeof title === 'string' && title.trim()) || alt || undefined}
          className={className}
        />
      );
    }
    return (
      <MediaFigure
        src={srcStr}
        alt={alt}
        title={typeof title === 'string' ? title : undefined}
        width={width}
        height={height}
        inline={dataInline === 'true'}
        className={className}
      />
    );
  },
  blockquote: ({
    children,
    className = '',
    style,
    ...rest
  }: React.BlockquoteHTMLAttributes<HTMLQuoteElement> & {
    'data-callout'?: string;
  }) => {
    const calloutType = rest['data-callout'];
    if (calloutType) {
      return (
        <aside
          data-callout={calloutType}
          className={`mds-callout ${className}`.trim()}
        >
          <div className="mds-callout__label font-mono text-xs font-bold uppercase mb-1.5">
            {calloutType}
          </div>
          <div className="mds-callout__body text-sm leading-relaxed">
            {children}
          </div>
        </aside>
      );
    }
    return (
      <blockquote
        {...rest}
        className={`my-7 border-l-2 pl-5 py-1 not-italic ${className}`}
        style={{
          fontFamily: 'var(--font-cinematic, serif)',
          borderColor: 'var(--mds-color-brand-primary)',
          color: 'var(--mds-color-text-secondary)',
          ...style,
        }}
      >
        {children}
      </blockquote>
    );
  },
  a: (props: CustomAnchorProps) => {
    const { href, className, 'data-slug': dataSlug, children, ...rest } = props;

    // 위키링크인 경우 HoverPreview 적용
    if (className && className.includes('wikilink')) {
      const isBroken = className.includes('broken');
      const slug = dataSlug || href || '';

      // 미승격(broken) 위키링크는 404 이동 대신 점선 밑줄 평문으로 폴백
      if (isBroken) {
        return (
          <span
            className="underline decoration-dotted underline-offset-4 cursor-help"
            style={{ color: 'var(--mds-color-text-secondary)' }}
            title="아직 공개되지 않은 노트입니다"
            data-slug={dataSlug}
          >
            {children}
          </span>
        );
      }

      return (
        <WikiLinkPreview
          slug={slug}
          href={`/notes/${slug}`}
          fetchNote={fetchNoteSummary}
          data-slug={dataSlug}
        >
          {children}
        </WikiLinkPreview>
      );
    }

    const safeHref = sanitizeMarkdownHref(href);
    if (!safeHref) {
      return (
        <span
          className="underline decoration-dotted underline-offset-4"
          style={{ color: 'var(--mds-color-text-secondary)' }}
          data-unsafe-link="blocked"
        >
          {children}
        </span>
      );
    }

    // 일반 외부 링크
    if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
      return (
        <a href={safeHref} target="_blank" rel="noopener noreferrer" {...rest}>
          {children}
        </a>
      );
    }

    // 내부 링크 및 앵커/mailto
    return (
      <Link href={safeHref} {...rest}>
        {children}
      </Link>
    );
  },
};

export function normalizeMarkdownForMdx(raw: string): string {
  // 1) 페이지 상단 H1과 중복되는 본문 첫 줄 H1 제거
  const text = raw.replace(/^\s*#\s+[^\n]+\n+/, '');
  // 2) 코드 블록/인라인 코드 제외 구간에서 CommonMark 우측 경계 실패(**...**조사) 보정
  //    앞선 굵은 구간의 닫는 ** 와 다음 굵은 구간의 여는 ** 가 잘못 짝지어지거나
  //    표 셀(|) 경계를 넘지 않도록 좌→우 순차 매칭한다.
  const segments = text.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((seg, idx) => {
      if (idx % 2 === 1) return seg;
      return seg.replace(
        /\*\*([^\n*|]+?)\*\*(?=[가-힣])|\*\*([^\n*|]+?)\*\*/g,
        (match, followedByKo?: string) =>
          followedByKo !== undefined ? `<strong>${followedByKo}</strong>` : match
      );
    })
    .join('');
}

export const mdxOptions = {
  remarkPlugins: [remarkGfm, remarkWikilinks],
  rehypePlugins: [
    rehypeRichMediaBlocks,
    rehypeHighlight,
    rehypeUnwrapImages,
    rehypeObsidianFeatures,
    rehypeCustomSlug,
  ],
};

export function MDXContent({ content }: MDXContentProps) {
  const normalizedContent = normalizeMarkdownForMdx(content);
  return (
    <article className="editorial-article prose max-w-none break-keep">
      <MDXRemote
        source={normalizedContent}
        components={mdxComponents}
        options={{
          mdxOptions,
        }}
      />
    </article>
  );
}
