import Link from 'next/link';
import { getAllNotes } from '@/lib/notes';
import { Container } from '@/components/ui/Container';
import { NotesGarden } from '@/components/blog/NotesGarden';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import { GrowthGlyph } from '@/components/blog/GrowthGlyph';

export const metadata = {
  title: '기록 아카이브 • Archive',
  description:
    '민들레 발행지(Mindulle Journal)의 모든 공개 에세이, 디자인 시스템 케이스 스터디, UI 엔지니어링 기록을 탐색합니다.',
};

export default async function NotesPage({
  searchParams,
}: {
  searchParams?: Promise<{ tag?: string; category?: string }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const initialTag = resolved.tag ?? null;
  const initialCategory = resolved.category ?? null;
  const publishedNotes = getAllNotes().filter((note) => note.published);

  return (
    <main className="relative overflow-hidden py-8 sm:py-12 select-text">
      <Container>
        <div className="max-w-5xl mx-auto">
          <EditorialPageHeader
            kicker="MINDULLE JOURNAL • ARCHIVE"
            metaRight={`TOTAL ${publishedNotes.length} DISPATCHES`}
            title="발행 기록 아카이브"
            description="디자인 시스템, 조판 규율, 인터랙티브 모션과 UI 엔지니어링 에세이를 날짜와 주제별로 탐색합니다."
            action={
              <div className="flex items-center gap-3">
                <GrowthGlyph stage="pappus" size={36} className="shrink-0" />
                <Link
                  href="/series"
                  className="text-xs font-mono font-semibold mds-link inline-flex items-center min-h-11 gap-1.5 transition-colors"
                  style={{ color: 'var(--mds-color-brand-primary-hover)' }}
                >
                  <span>특집호 책장(/series)</span>
                  <span>→</span>
                </Link>
              </div>
            }
            className="mb-8"
          />

          {/* 필터 및 1px 헤어라인 목록 */}
          <NotesGarden
            initialNotes={publishedNotes}
            initialTag={initialTag}
            initialCategory={initialCategory}
          />

          <EditorialEndRule />
        </div>
      </Container>
    </main>
  );
}
