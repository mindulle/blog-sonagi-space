import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MDXContent } from './MDXContent';
import { TableOfContents } from './TableOfContents';
import { BacklinksSection } from './BacklinksSection';
import type { Backlink } from './BacklinksSection';
import { CollapsibleSection } from './CollapsibleSection';
import { ShareButtons } from './ShareButtons';
import { ReadingProgress } from './ReadingProgress';
import { SeriesNav } from './SeriesNav';
import { SeriesRibbon } from './SeriesRibbon';
import { SeriesPageFlip } from './SeriesPageFlip';
import { ArticleRightRail } from './ArticleRightRail';
import { ColophonStamp } from './ColophonStamp';
import { LocalGraph } from './LocalGraph';
import { MindulleSymbol } from '@/components/ui';
import { HairlineRule, EndMark } from '@/components/editorial';
import {
  SeriesMarginBackdrop,
  StandaloneMarginBackdrop,
  resolveArticleBookplate,
} from '@/components/editorial/bookplates';
import { RevealSection } from '@/components/common';

import { extractHeadings } from '@/lib/headings';
import { getSeriesContext } from '@/lib/series';
import { getEditorialDispatchLabel } from '@/lib/curation';
import { getLocalGraphNeighbors } from '@/lib/relations';
import { getAllNotes, type NoteWithContent, shouldShowDeck } from '@/lib/notes';

interface UnifiedDetailProps {
  note: NoteWithContent;
  backlinks: Backlink[];
  relatedNotes?: Backlink[];
  isBlogView?: boolean;
}

export function UnifiedDetail({
  note,
  backlinks,
  isBlogView = false,
}: UnifiedDetailProps) {
  const headings = extractHeadings(note.rawContent);
  const h2Count = headings.filter((h) => h.level === 2).length;
  const seriesContext = getSeriesContext(note.series, note.slug);
  const isSerialized = Boolean(seriesContext);
  const standaloneBookplate = isSerialized
    ? null
    : resolveArticleBookplate({
        slug: note.slug,
        series: note.series,
        category: note.category,
        tags: note.tags,
      });
  const showCollapsibleToc = !isSerialized && h2Count >= 4;
  const dispatchLabel = seriesContext
    ? `ISSUE ${seriesContext.issueNumber} · EP ${String(seriesContext.seriesOrder).padStart(2, '0')}`
    : getEditorialDispatchLabel(note);
  const showCategoryBadge =
    Boolean(note.category) &&
    note.category!.trim().toLowerCase() !== dispatchLabel.trim().toLowerCase();
  const localRelations = isSerialized
    ? []
    : getLocalGraphNeighbors(note.slug, 5);
  const relatedNotes = !seriesContext
    ? getAllNotes()
        .filter((n) => n.published && n.slug !== note.slug)
        .map((n) => {
          let score = 0;
          if (note.category && n.category === note.category) score += 3;
          const shared = n.tags.filter((t) => note.tags.includes(t)).length;
          score += shared;
          return { n, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((x) => x.n)
    : [];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const currentUrl = `${siteUrl}/notes/${note.slug}`;

  const wordCount = note.rawContent.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const displayDate = note.publishedDate || note.created;

  // 리드문(Deck) 중복 방지:
  // 대부분의 노트는 본문 첫 단락에서 excerpt를 추출하므로, 그대로 노출하면
  // 제목 아래 이탤릭 리드문과 드롭캡 첫 문단이 같은 문장을 두 번 읽힌다.
  // 첫 본문 단락과 사실상 같은 문장이면 리드를 숨기고 본문만 남긴다.
  const showDeck =
    note.excerpt.trim() !== note.title.trim() &&
    shouldShowDeck(note.excerpt, note.rawContent);

  return (
    <>
      <ReadingProgress />
      {seriesContext ? (
        <SeriesMarginBackdrop series={seriesContext.series} />
      ) : (
        <StandaloneMarginBackdrop plateId={standaloneBookplate?.id} />
      )}
      {seriesContext && (seriesContext.prev || seriesContext.next) && (
        <SeriesPageFlip prev={seriesContext.prev} next={seriesContext.next} />
      )}
      <div
        className="mds-article-layout"
        data-reading-mode={isSerialized ? 'series' : 'standalone'}
      >
        {/* Left editorial breathing column on >=1280px standalone mode */}
        {!isSerialized && <div className="hidden xl:block" aria-hidden="true" />}

        {/* Untouched 720px Center Article Column */}
        <div className="mds-article-stage px-4 sm:px-6 py-8 sm:py-12">
        <header className="mb-10">
          {/* 상단 신문 이중선 (홈 D++ 문법) */}
          <HairlineRule double thick className="mt-0 mb-5" />

          {/* 상단 바이라인: 섹션 복귀 + 발행일/읽기시간 */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 mb-5 font-mono text-xs uppercase"
            style={{ letterSpacing: '0.18em' }}
          >
            <Link
              href={
                seriesContext
                  ? `/series/${encodeURIComponent(seriesContext.series)}`
                  : '/notes'
              }
              data-article-backlink={seriesContext ? 'series' : 'notes'}
              className="inline-flex items-center min-h-11 gap-1.5 font-semibold transition-colors hover:text-brand-primary"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              {seriesContext
                ? `← ISSUE ${seriesContext.issueNumber}`
                : '← ALL DISPATCHES'}
            </Link>
            <div
              className="flex items-center gap-2 tabular-nums"
              style={{
                color: 'var(--mds-color-text-secondary)',
                letterSpacing: '0.14em',
              }}
            >
              {displayDate && <span>{displayDate}</span>}
              {displayDate && <span aria-hidden="true">•</span>}
              <span>{readingMinutes} MIN READ</span>
            </div>
          </div>

          {/* 발행 분류 / 카테고리 / 태그 */}
          <div
            data-article-meta-strip=""
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-3 font-mono text-xs"
          >
            <span
              className="inline-flex items-center gap-1.5 py-0.5 leading-5 font-bold uppercase"
              style={{
                color: 'var(--mds-color-brand-primary-hover)',
                letterSpacing: '0.18em',
              }}
            >
              <MindulleSymbol size={14} aria-hidden="true" />
              <span>{dispatchLabel}</span>
            </span>
            {showCategoryBadge && note.category && (
              <Link
                href={`/notes?category=${note.category}`}
                className="mds-meta-chip inline-flex items-center px-1 py-0.5 leading-5 uppercase mds-link"
                style={{
                  color: 'var(--mds-color-text-secondary)',
                  letterSpacing: '0.16em',
                }}
              >
                • {note.category}
              </Link>
            )}
            {note.tags.slice(0, 3).map((tag) => (
              <Link
                key={tag}
                href={`/notes?tag=${encodeURIComponent(tag)}`}
                data-article-tag={tag}
                className="mds-meta-chip inline-flex items-center justify-center px-1 py-0.5 leading-5 tracking-wide mds-link transition-colors"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* 기사 헤드라인 */}
          <h1
            className="mb-4 text-3xl sm:text-5xl font-bold leading-tight tracking-tight break-keep"
            style={{
              color: 'var(--mds-color-text-primary)',
              fontFamily: 'var(--font-cinematic, serif)',
            }}
          >
            {note.title}
          </h1>

          {/* 리드문(Deck) */}
          {showDeck && (
            <p
              className="mds-editorial-deck italic break-keep"
              style={{
                color: 'var(--mds-color-text-secondary)',
                fontFamily: 'var(--font-cinematic, serif)',
                maxWidth: '46ch',
              }}
            >
              {note.excerpt}
            </p>
          )}

          <HairlineRule thick className="mt-7 mb-0" />
        </header>

        {seriesContext && (
          <SeriesRibbon
            series={seriesContext.series}
            issueNumber={seriesContext.issueNumber}
            seriesOrder={seriesContext.seriesOrder}
            total={seriesContext.total}
            prev={seriesContext.prev}
            next={seriesContext.next}
            entries={seriesContext.entries}
            currentSlug={note.slug}
          />
        )}

        {!seriesContext && showCollapsibleToc && (
          <div className="mb-8 xl:hidden">
            <CollapsibleSection
              title="CONTENTS • 목차 보기"
              defaultExpanded={false}
            >
              <TableOfContents headings={headings} />
            </CollapsibleSection>
          </div>
        )}

        <MDXContent content={note.rawContent} />

        {/* 본문 종결 괘선 + EndMark (홈 D++ 문법) */}
        <div className="mt-12 flex items-center gap-4" aria-hidden="true">
          <HairlineRule className="flex-1 my-0" />
          <EndMark size={16} className="ml-0" />
          <HairlineRule className="flex-1 my-0" />
        </div>

        {/* 완독 콜로폰 인장 (THE SINGLE SEED · READ) */}
        <ColophonStamp
          slug={note.slug}
          series={seriesContext?.series}
          seriesOrder={seriesContext?.seriesOrder}
          total={seriesContext?.total}
          readingMinutes={readingMinutes}
        />

        {seriesContext && (
          <div className="mt-12 mb-8">
            <SeriesNav
              series={seriesContext.series}
              seriesOrder={seriesContext.seriesOrder}
              total={seriesContext.total}
              prev={seriesContext.prev}
              next={seriesContext.next}
            />
          </div>
        )}

        {relatedNotes.length > 0 && (
          <RevealSection>
            <section
              className="mt-12 pt-6 border-t-2"
              style={{ borderColor: 'var(--mds-color-text-primary)' }}
            >
              <h3
                className="font-mono text-xs font-bold uppercase mb-4"
                style={{
                  color: 'var(--mds-color-brand-primary-hover)',
                  letterSpacing: '0.18em',
                }}
              >
                FURTHER READING • 관련 기록
              </h3>
              <div
                className="divide-y border-t border-b"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                {relatedNotes.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={
                      isBlogView && rel.published
                        ? `/notes/${rel.slug}`
                        : `/notes/${rel.slug}`
                    }
                    className="group flex items-baseline justify-between gap-4 py-3.5 transition-colors hover:bg-bg-surface px-2 -mx-2 mds-link"
                    style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                  >
                    <span
                      className="font-bold text-base group-hover:text-brand-primary transition-colors"
                      style={{
                        color: 'var(--mds-color-text-primary)',
                        fontFamily: 'var(--font-cinematic, serif)',
                      }}
                    >
                      {rel.title}
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 font-mono text-xs shrink-0 uppercase"
                      style={{
                        color: 'var(--mds-color-text-secondary)',
                        letterSpacing: '0.14em',
                      }}
                    >
                      <span>{rel.category || 'note'}</span>
                      <ArrowUpRight
                        size={14}
                        className="mds-nudge group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </RevealSection>
        )}

        {backlinks.length > 0 && (
          <RevealSection className="mt-10">
            <CollapsibleSection
              title={`BACKLINKS • 연결된 사유 (${backlinks.length})`}
              defaultExpanded={false}
            >
              <BacklinksSection backlinks={backlinks} embedded />
            </CollapsibleSection>
          </RevealSection>
        )}

        {!isBlogView && (
          <div className="mt-8">
            <CollapsibleSection
              title="KNOWLEDGE GRAPH • 로컬 지식 지도"
              defaultExpanded={false}
            >
              <LocalGraph slug={note.slug} />
            </CollapsibleSection>
          </div>
        )}

        {isBlogView && (
          <div
            className="mt-12 pt-6 border-t"
            style={{ borderColor: 'var(--mds-color-border-default)' }}
          >
            <h3
              className="font-mono text-xs font-bold uppercase mb-4"
              style={{
                color: 'var(--mds-color-brand-primary-hover)',
                letterSpacing: '0.18em',
              }}
            >
              SHARE THIS DISPATCH • 공유하기
            </h3>
            <ShareButtons title={note.title} url={currentUrl} />
          </div>
        )}
        </div>

        {/* Dedicated 240px Desktop Right Sticky Rail (>=1280px Standalone ONLY) */}
        {!isSerialized && (
          <ArticleRightRail
            slug={note.slug}
            title={note.title}
            headings={headings}
            relations={localRelations}
            seriesContext={null}
          />
        )}
      </div>
    </>
  );
}
