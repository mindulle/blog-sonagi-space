import Link from 'next/link';
import { getAllNotes } from '@/lib/notes';
import { Container } from '@/components/ui/Container';
import { NotesGarden } from '@/components/blog/NotesGarden';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import { GrowthGlyph } from '@/components/blog/GrowthGlyph';

export const metadata = {
  title: '민들레 정원 • Digital Garden',
  description:
    '민들레 정원(Mindulle Garden). 척박한 바위 틈에서도 단단히 뿌리내리고 자라나는 생각의 기록과 유기적 지식 네트워크입니다.',
};

export default async function NotesPage({
  searchParams,
}: {
  searchParams?: Promise<{ tag?: string; category?: string }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const initialTag = resolved.tag ?? null;
  const initialCategory = resolved.category ?? null;
  const allNotes = getAllNotes();

  return (
    <main className="relative overflow-hidden py-8 sm:py-12 select-text">
      <Container>
        <div className="max-w-5xl mx-auto">
          <EditorialPageHeader
            kicker="DIGITAL GARDEN ARCHIVE"
            metaRight={`TOTAL ${allNotes.length} NOTES`}
            title="지식의 정원 (Digital Garden)"
            description="돌 틈에서도 단단히 뿌리내리는 생각의 씨앗(Seed)부터 세상으로 비상하는 홀씨(Pappus)에 이르는 유기적 지식 네트워크를 탐색합니다."
            action={
              <div className="flex items-center gap-3">
                <GrowthGlyph stage="pappus" size={36} className="shrink-0" />
                <Link
                  href="/notes/The-Gardener"
                  className="text-xs font-mono font-semibold hover:underline inline-flex items-center min-h-11 gap-1.5 transition-colors"
                  style={{ color: 'var(--mds-color-brand-primary-hover)' }}
                >
                  <span>[[The Gardener]]: 정원사의 사유</span>
                  <span>→</span>
                </Link>
              </div>
            }
            className="mb-8"
          />

          {/* 필터 및 1px 헤어라인 목록 */}
          <NotesGarden
            initialNotes={allNotes}
            initialTag={initialTag}
            initialCategory={initialCategory}
          />

          <EditorialEndRule />
        </div>
      </Container>
    </main>
  );
}
