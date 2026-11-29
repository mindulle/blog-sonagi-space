import { getAllNotes } from '@/lib/notes';
import { Container } from '@/components/ui/Container';
import { BlogListClient } from '@/components/blog/BlogListClient';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '기록과 지면 • Blog',
  description:
    '정원에서 무르익은 생각들을 정돈하여 활판 인쇄의 지면으로 발행합니다.',
};

export default async function BlogPage() {
  const notes = getAllNotes().filter((note) => note.published);
  const categories = Array.from(
    new Set(notes.map((n) => n.category).filter(Boolean))
  ) as string[];

  return (
    <div className="py-8 sm:py-12">
      <Container>
        <div className="max-w-5xl mx-auto">
          <EditorialPageHeader
            kicker="DISPATCHES & ARTICLES"
            metaRight={`TOTAL ${notes.length} ARTICLES`}
            title="기록과 지면"
            description="정원에서 무르익은 사유와 기술적 통찰을 정돈하여 발행하는 에디토리얼 아티클입니다."
            className="mb-8"
          />

          <BlogListClient posts={notes} categories={categories} />

          <EditorialEndRule />
        </div>
      </Container>
    </div>
  );
}
