import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

/**
 * build/wiki-graph.json (전체 볼트 동결 자산)에서 블로그 지면에 필요한 부분만 뽑아
 * public/blog-graph.json 을 만든다.
 *
 * 규칙은 docs/graph.md 참조.
 * - 범위: 발행 노트 + 1-hop 이웃
 * - 이웃 예산: 노트당 8개 (초과분은 hiddenNeighbors 로 기록)
 * - 전체 노드 예산: 120개
 * - private 노드는 제외
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const NOTES_DIR = path.join(ROOT, 'content/notes');
const GRAPH_FILE = path.join(ROOT, 'public/wiki-graph.json');
const OUT_FILE = path.join(ROOT, 'public/blog-graph.json');

const NEIGHBOR_BUDGET = 8;
const NODE_BUDGET = 120;
const SUMMARY_MAX = 180;
const DUMMY_IDS = new Set(['노트-이름', '노트 이름']);

const endpoint = (value) =>
  typeof value === 'object' && value !== null ? value.id : value;

if (!fs.existsSync(GRAPH_FILE) || !fs.existsSync(NOTES_DIR)) {
  console.log('Graph or notes directory missing. Skipping blog graph.');
  process.exit(0);
}

const graph = JSON.parse(fs.readFileSync(GRAPH_FILE, 'utf8'));
const byId = new Map(graph.nodes.map((node) => [node.id, node]));

const links = graph.links
  .map((link) => ({
    source: endpoint(link.source),
    target: endpoint(link.target),
  }))
  .filter(
    (link) =>
      link.source &&
      link.target &&
      link.source !== link.target &&
      !DUMMY_IDS.has(link.source) &&
      !DUMMY_IDS.has(link.target)
  );

const degree = new Map();
for (const link of links) {
  degree.set(link.source, (degree.get(link.source) || 0) + 1);
  degree.set(link.target, (degree.get(link.target) || 0) + 1);
}

const files = fs
  .readdirSync(NOTES_DIR)
  .filter((fileName) => fileName.endsWith('.md'));

const blogNotes = files
  .map((fileName) => {
    const slug = fileName.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(NOTES_DIR, fileName), 'utf8');
    const { data } = matter(raw);
    return {
      slug,
      title: data.title || slug,
      published: data.published !== false,
    };
  })
  .filter((note) => note.published);

const blogSlugs = new Set(blogNotes.map((note) => note.slug));
const isPublic = (node) => Boolean(node) && node.visibility !== 'private';

const kept = new Map();
const incidentBySlug = new Map(blogNotes.map((note) => [note.slug, []]));

for (const note of blogNotes) {
  const source = byId.get(note.slug);
  kept.set(note.slug, {
    ...(source || { id: note.slug, val: 1 }),
    id: note.slug,
    title: note.title,
    visibility: 'public',
    group: source?.group || 'etc',
    hiddenNeighbors: 0,
  });
}

for (const link of links) {
  if (blogSlugs.has(link.source)) incidentBySlug.get(link.source)?.push(link);
  if (blogSlugs.has(link.target)) incidentBySlug.get(link.target)?.push(link);
}

const keptLinkKeys = new Set();
const finalLinks = [];

for (const note of blogNotes) {
  const incident = incidentBySlug.get(note.slug) || [];
  const candidates = new Map();

  for (const link of incident) {
    const other = link.source === note.slug ? link.target : link.source;
    if (blogSlugs.has(other) || !isPublic(byId.get(other))) continue;
    candidates.set(other, byId.get(other));
  }

  const ranked = [...candidates.keys()].sort(
    (a, b) => (degree.get(b) || 0) - (degree.get(a) || 0)
  );
  const chosen = ranked.slice(0, NEIGHBOR_BUDGET);

  for (const id of chosen) {
    if (!kept.has(id)) {
      const node = byId.get(id);
      kept.set(id, {
        id,
        title: node.title || id,
        visibility: node.visibility || 'public',
        val: node.val || 1,
        group: node.group || 'etc',
        ...(node.summary
          ? { summary: String(node.summary).slice(0, SUMMARY_MAX) }
          : {}),
      });
    }
  }

  kept.get(note.slug).hiddenNeighbors = ranked.length - chosen.length;
}

// 전체 노드 예산 — 블로그 노트는 항상 남기고, 이웃을 차수 순으로 자른다.
if (kept.size > NODE_BUDGET) {
  const removable = [...kept.keys()]
    .filter((id) => !blogSlugs.has(id))
    .sort((a, b) => (degree.get(a) || 0) - (degree.get(b) || 0));

  while (kept.size > NODE_BUDGET && removable.length > 0) {
    kept.delete(removable.shift());
  }
}

for (const link of links) {
  if (!kept.has(link.source) || !kept.has(link.target)) continue;
  if (!blogSlugs.has(link.source) && !blogSlugs.has(link.target)) continue;
  const key = `${link.source}->${link.target}`;
  if (keptLinkKeys.has(key)) continue;
  keptLinkKeys.add(key);
  finalLinks.push({ source: link.source, target: link.target });
}

// 잘려나간 이웃 수를 실제 링크 기준으로 다시 계산한다.
for (const note of blogNotes) {
  const node = kept.get(note.slug);
  if (!node) continue;
  const visibleNeighbors = finalLinks.filter(
    (link) => link.source === note.slug || link.target === note.slug
  ).length;
  const totalNeighbors = new Set(
    (incidentBySlug.get(note.slug) || []).map((link) =>
      link.source === note.slug ? link.target : link.source
    )
  ).size;
  node.hiddenNeighbors = Math.max(0, totalNeighbors - visibleNeighbors);
}

const output = {
  source: 'wiki-graph.json',
  generatedAt: new Date().toISOString(),
  budgets: { nodes: NODE_BUDGET, neighborsPerNote: NEIGHBOR_BUDGET },
  nodes: [...kept.values()],
  links: finalLinks,
};

fs.writeFileSync(OUT_FILE, JSON.stringify(output), 'utf8');
console.log(
  `✅ blog-graph.json: ${output.nodes.length} nodes, ${output.links.length} links ` +
    `(${blogNotes.length} notes, ${Math.round(
      fs.statSync(OUT_FILE).size / 1024
    )}KB)`
);
