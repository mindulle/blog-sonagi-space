/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { WikiGraph } from './WikiGraph';

interface LocalGraphProps {
  slug: string;
}

// 컴포넌트 외부(모듈 스코프)에 전역 캐시 선언하여 여러 번 로드 방지
let cachedGraphPromise: Promise<{ nodes: any[]; links: any[] }> | null = null;

function fetchWikiGraph() {
  if (!cachedGraphPromise) {
    // 발행 노트 + 1-hop으로 접은 지도만 읽는다. 규칙: docs/graph.md
    cachedGraphPromise = fetch('/blog-graph.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch graph');
        return res.json();
      })
      .catch((err) => {
        cachedGraphPromise = null; // 에러 발생 시 재시도 가능하도록 초기화
        throw err;
      });
  }
  return cachedGraphPromise;
}

export function LocalGraph({ slug }: LocalGraphProps) {
  const [data, setData] = useState<{ nodes: any[]; links: any[] } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    fetchWikiGraph()
      .then((fullData) => {
        if (!isCurrent) return;

        // 1. 현재 노트와 직접 연결된 링크만 (1-hop)
        // D3 force-graph가 link 객체를 변이(mutate)시키므로 typeof 체크 필요
        const isDummy = (id: string) =>
          !id || id === '노트-이름' || id === '노트 이름';
        const relevantLinks = fullData.links.filter((link: any) => {
          const sourceId =
            typeof link.source === 'object' ? link.source.id : link.source;
          const targetId =
            typeof link.target === 'object' ? link.target.id : link.target;
          if (isDummy(sourceId) || isDummy(targetId)) return false;
          return sourceId === slug || targetId === slug;
        });

        // Deep clone links to avoid polluting the global cached object
        let finalLinks = relevantLinks.map((link: any) => ({
          source:
            typeof link.source === 'object' ? link.source.id : link.source,
          target:
            typeof link.target === 'object' ? link.target.id : link.target,
        }));
        const relevantNodeIds = new Set<string>([slug]);
        finalLinks.forEach((link: any) => {
          relevantNodeIds.add(link.source);
          relevantNodeIds.add(link.target);
        });

        const relevantNodes = fullData.nodes
          .filter((node: any) => relevantNodeIds.has(node.id))
          .map((node: any) => ({ ...node }));

        // 예산(노트당 8개) 밖으로 잘린 이웃은 +N 노드로만 표시한다.
        const rootNode = fullData.nodes.find((node: any) => node.id === slug);
        const hiddenNeighbors: number = rootNode?.hiddenNeighbors || 0;
        if (hiddenNeighbors > 0) {
          const dummyId = `dummy-more-${slug}`;
          finalLinks = [...finalLinks, { source: slug, target: dummyId }];
          relevantNodes.push({
            id: dummyId,
            title: `+ ${hiddenNeighbors} links`,
            group: 'dummy',
            val: 1,
          });
        }

        setData({ nodes: relevantNodes, links: finalLinks });
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isCurrent) return;
        console.error('Failed to load graph data:', err);
        setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [slug]);

  if (!isLoading && (!data || data.nodes.length <= 1)) return null;

  return (
    <div className="mt-12 mb-8 relative">
      <div
        className="font-mono text-xs uppercase tracking-widest mb-2"
        style={{ color: 'var(--mds-color-text-muted)' }}
      >
        LOCAL GRAPH • 1-HOP
      </div>
      <h3 className="text-xl font-bold text-[var(--mds-color-text-primary)] mb-4">
        인접 지식 지도
      </h3>
      <div className="text-sm text-[var(--mds-color-text-secondary)] mb-4">
        이 지식과 연결된 인접 문서들의 생태계입니다. 마우스를 올려 요약을
        확인하세요.
      </div>

      {isLoading ? (
        <div
          className="w-full flex items-center justify-center border-2 border-[var(--mds-color-border-default)] rounded-[var(--mds-radius-lg)] bg-[var(--mds-color-bg-surface)] animate-pulse"
          style={{ height: 350 }}
        >
          <span className="text-[var(--mds-color-text-muted)] font-medium text-sm">
            그래프 데이터를 불러오는 중...
          </span>
        </div>
      ) : (
        <WikiGraph data={data!} height={350} isLocal={true} rootSlug={slug} />
      )}
    </div>
  );
}
