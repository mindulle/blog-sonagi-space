import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllPosts } from '@/lib/mdx';
import { searchPosts } from '@/lib/search';
import { SearchBar } from '@/components/blog/SearchBar';
import { SearchResults } from '@/components/blog/SearchResults';
import { Container } from '@/components/ui/Container';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q: query = '' } = await searchParams;

  return {
    title: query ? `Search results for "${query}"` : 'Search',
    description: query
      ? `Search results for "${query}" in the blog`
      : 'Search for blog posts, tutorials, and articles',
  };
}

function SearchContent({ query }: { query: string }) {
  const allPosts = getAllPosts();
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
            title="지면과 정원 검색"
            description="발행된 아티클과 디지털 정원의 노트를 제목, 본문, 태그로 찾아봅니다."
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
                className="font-mono text-xs uppercase tracking-[0.18em]"
                style={{ color: 'var(--mds-color-brand-primary)' }}
              >
                READY TO QUERY
              </p>
              <p
                className="text-base font-serif"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                검색어를 입력해 지면과 정원 기록을 찾아보세요.
              </p>
            </div>
          )}

          <EditorialEndRule />
        </div>
      </Container>
    </div>
  );
}
