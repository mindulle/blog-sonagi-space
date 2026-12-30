import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const NOTES_DIR = path.join(ROOT, 'content/notes');
const GRAPH_FILE = path.join(ROOT, 'data/wiki-graph.json');

const WIKILINK_REGEX = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

/**
 * Known test, sync-check, and dummy placeholder node IDs that must never
 * persist in the frozen graph or leak into the public blog graph.
 */
const JUNK_NODE_ID_RE =
  /^(?:sync-test-from-server|\[SYNC_TEST[^\]]*\].*|hello-world|노트[- ]이름)$|pixel_dummy/i;

const isJunkNodeId = (id) => typeof id === 'string' && JUNK_NODE_ID_RE.test(id.trim());

if (!fs.existsSync(NOTES_DIR)) {
  console.log('content/notes/ directory missing.');
  process.exit(0);
}

// 1. Read existing frozen graph and scrub known test/dummy orphan nodes
let graphData = { nodes: [], links: [] };
if (fs.existsSync(GRAPH_FILE)) {
  graphData = JSON.parse(fs.readFileSync(GRAPH_FILE, 'utf8'));
}

const removedJunkNodes = graphData.nodes.filter((n) => isJunkNodeId(n.id)).length;
graphData.nodes = graphData.nodes.filter((n) => !isJunkNodeId(n.id));
graphData.links = graphData.links.filter((l) => {
  const src = typeof l.source === 'object' && l.source !== null ? l.source.id : l.source;
  const tgt = typeof l.target === 'object' && l.target !== null ? l.target.id : l.target;
  return !isJunkNodeId(src) && !isJunkNodeId(tgt);
});

const existingNodeIds = new Set(graphData.nodes.map(n => n.id));
const files = fs.readdirSync(NOTES_DIR).filter((f) => f.endsWith('.md'));

const normalizeKey = (value) =>
  value
    .toLowerCase()
    .replace(/[-_\s]/g, ' ')
    .trim();

const stripCode = (markdown) => {
  const lines = markdown.split('\n');
  let fence = null;
  const kept = [];
  for (const line of lines) {
    const m = line.trimStart().match(/^(`{3,})/);
    if (m) {
      if (!fence) {
        fence = m[1];
      } else if (m[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (!fence) kept.push(line);
  }
  return kept.join('\n').replace(/`[^`\n]+`/g, '');
};

const localSlugs = new Set(files.map((f) => f.replace(/\.md$/, '')));
const localSlugMap = new Map(
  [...localSlugs].map((slug) => [normalizeKey(slug), slug])
);

// Refresh outgoing links originating from local content/notes/* while preserving frozen vault links
graphData.links = graphData.links.filter((l) => {
  const src = typeof l.source === 'object' && l.source !== null ? l.source.id : l.source;
  return !localSlugs.has(src);
});
const existingLinks = new Set(
  graphData.links.map((l) => {
    const src = typeof l.source === 'object' && l.source !== null ? l.source.id : l.source;
    const tgt = typeof l.target === 'object' && l.target !== null ? l.target.id : l.target;
    return `${src}->${tgt}`;
  })
);

let newNodesCount = 0;
let newLinksCount = 0;

for (const fileName of files) {
  const slug = fileName.replace(/\.md$/, '');
  const fullPath = path.join(NOTES_DIR, fileName);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(raw);
  
  const title = data.title || slug;
  
  // Add node if missing
  if (!existingNodeIds.has(slug)) {
    graphData.nodes.push({
      id: slug,
      title: title,
      visibility: data.published ? "public" : "private",
      val: 1,
      group: "etc"
    });
    existingNodeIds.add(slug);
    newNodesCount++;
  } else {
    // Update existing node title/visibility just in case
    const node = graphData.nodes.find(n => n.id === slug);
    if (node) {
      node.title = title;
      node.visibility = data.published ? "public" : "private";
    }
  }

  if (data.published !== true) continue;

  // Extract links outside fenced/inline code blocks
  const prose = stripCode(content);
  WIKILINK_REGEX.lastIndex = 0;
  let match;
  while ((match = WIKILINK_REGEX.exec(prose)) !== null) {
    const targetRaw = match[1].trim();
    const targetSlug =
      localSlugMap.get(normalizeKey(targetRaw)) ||
      targetRaw.toLowerCase().replace(/\s+/g, '-');

    const linkStr = `${slug}->${targetSlug}`;
    
    if (!existingLinks.has(linkStr)) {
      graphData.links.push({
        source: slug,
        target: targetSlug
      });
      existingLinks.add(linkStr);
      newLinksCount++;
      
      // Also add target node as a dummy if it doesn't exist at all
      if (!existingNodeIds.has(targetSlug)) {
        graphData.nodes.push({
          id: targetSlug,
          title: targetRaw,
          visibility: "private",
          val: 1,
          group: "orphan"
        });
        existingNodeIds.add(targetSlug);
      }
    }
  }
}

fs.writeFileSync(GRAPH_FILE, JSON.stringify(graphData, null, 2), 'utf8');
console.log(
  `✅ Graph generation complete: Added ${newNodesCount} nodes, ${newLinksCount} links, removed ${removedJunkNodes} junk nodes from the frozen graph.`
);
