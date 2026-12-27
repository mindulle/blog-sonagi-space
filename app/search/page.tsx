import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllNotes } from '@/lib/notes';
import { searchPosts, type SearchablePost } from '@/lib/search';
import { SearchBar } from '@/components/blog/SearchBar';
import { SearchResults } from '@/components/blog/SearchResults';
import { Container } from '@/components/ui/Container';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import type { Category } from '@/types/blog';

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q: query = '' } = await searchParams;

  return {
    title: query ? `검색: "${query}"` : '지면 검색 • Search',
    description: query
      ? `민들레 발행지 "${query}" 검색 결과`
      : '민들레 발행지의 공개 에세이, 특집호 연재, 디자인 시스템 기록을 검색합니다.',
  };
}

function getSearchableNotes(): SearchablePost[] {
  return getAllNotes()
    .filter((note) => note.published)
    .map((note) => ({
      slug: note.slug,
      title: note.title,
      description: note.excerpt,
      date: note.publishedDate || note.created,
      category: (note.category as Category) || 'design',
      tags: note.tags || [],
      coverImage: note.coverImage || undefined,
      readingTime: 5,
      content: `${note.title} ${note.excerpt} ${(note.tags || []).join(' ')} ${note.series || ''}`,
    }));
}

function SearchContent({ query }: { query: string }) {
  const allPosts = getSearchableNotes();
  const results = query ? searchPosts(query, allPosts) : [];

  return <SearchResults results={results} query={query} />;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q: query = '' } = await searchParams;

  return (
    <div className="py-8 sm:py-12">
      <Container>
        <div className="max-w-5xl mx-auto">
          <EditorialPageHeader
            kicker="ARCHIVE SEARCH • INDEX"
            metaRight={query ? `QUERY: ${query}` : 'FULL-TEXT INDEX'}
            title="민들레 발행지 검색"
            description="발행된 특집호 에세이와 아카이브 기록을 제목, 요약, 태그로 찾아봅니다."
            className="mb-8"
          />

          <SearchBar className="mb-10" />

          {query && (
            <Suspense
              fallback={
                <div
                  className="border-t divide-y"
                  style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                >
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="py-6 animate-pulse"
                      style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                    >
                      <div
                        className="h-5 w-2/3 mb-3"
                        style={{
                          backgroundColor: 'var(--mds-color-border-default)',
                        }}
                      />
                      <div
                        className="h-4 w-full mb-2"
                        style={{
                          backgroundColor: 'var(--mds-color-border-default)',
                        }}
                      />
                      <div
                        className="h-4 w-1/2"
                        style={{
                          backgroundColor: 'var(--mds-color-border-default)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              }
            >
              <SearchContent query={query} />
            </Suspense>
          )}

          {!query && (
            <div
              className="border-y py-12 text-center space-y-2"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <p
                className="font-mono text-xs uppercase tracking-widest"
                style={{ color: 'var(--mds-color-brand-primary)' }}
              >
                READY TO QUERY
              </p>
              <p
                className="text-base font-serif"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                검색어를 입력해 민들레 발행지의 특집호와 기록을 찾아보세요.
              </p>
            </div>
          )}

          <EditorialEndRule />
        </div>
      </Container>
    </div>
  );
}
