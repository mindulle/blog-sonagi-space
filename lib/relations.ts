import blogGraph from '../public/blog-graph.json';
import noteSummaries from '../public/note-summaries.json';

export interface LocalGraphNeighbor {
  slug: string;
  title: string;
  kind: 'series' | 'wikilink';
}

interface RawGraphNode {
  id: string;
  title?: string;
  visibility?: string;
}

interface RawGraphLink {
  source: string | { id: string };
  target: string | { id: string };
  kind?: string;
}

interface RawSummary {
  slug?: string;
  title?: string;
  published?: boolean;
}

const SUMMARIES = noteSummaries as unknown as Record<string, RawSummary>;
const GRAPH = blogGraph as unknown as {
  nodes: RawGraphNode[];
  links: RawGraphLink[];
};

function endpointId(val: string | { id: string }): string {
  return typeof val === 'object' && val !== null ? val.id : val;
}

/**
 * Returns up to `limit` published 1-hop neighbors for `slug` from
 * `public/blog-graph.json` (combining wikilinks and series-neighbor links).
 * Only published notes present in `public/note-summaries.json` are returned
 * so every node in the RELATIONS mini-graph links to a live 200 OK route.
 */
export function getLocalGraphNeighbors(
  slug: string,
  limit = 5
): LocalGraphNeighbor[] {
  if (!slug) return [];

  const nodeTitleById = new Map<string, string>();
  for (const node of GRAPH.nodes) {
    if (node.id && node.title) {
      nodeTitleById.set(node.id, node.title);
    }
  }

  const seen = new Map<string, LocalGraphNeighbor>();

  for (const link of GRAPH.links) {
    const src = endpointId(link.source);
    const dst = endpointId(link.target);
    if (src !== slug && dst !== slug) continue;
    const neighborId = src === slug ? dst : src;
    if (!neighborId || neighborId === slug) continue;

    const summary = SUMMARIES[neighborId];
    if (!summary || summary.published !== true) continue;

    const kind: 'series' | 'wikilink' =
      link.kind === 'series' ? 'series' : 'wikilink';
    const existing = seen.get(neighborId);
    if (!existing) {
      seen.set(neighborId, {
        slug: neighborId,
        title: summary.title || nodeTitleById.get(neighborId) || neighborId,
        kind,
      });
    } else if (existing.kind === 'series' && kind === 'wikilink') {
      existing.kind = 'wikilink';
    }
  }

  // Prefer series neighbors first for clean monograph continuity, then wikilinks
  return Array.from(seen.values())
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'series' ? -1 : 1;
      return a.title.localeCompare(b.title);
    })
    .slice(0, limit);
}
