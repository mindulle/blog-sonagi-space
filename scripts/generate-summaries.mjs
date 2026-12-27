import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const NOTES_DIR = path.join(ROOT, 'content/notes');
const OUTPUT_FILE = path.join(ROOT, 'public/note-summaries.json');

if (!fs.existsSync(NOTES_DIR)) {
  process.exit(0);
}

const files = fs.readdirSync(NOTES_DIR).filter((f) => f.endsWith('.md'));
const summaries = {};

/** 본문에서 사람이 읽는 첫 문단을 찾을 때 건너뛰는 구조적 마크다운 줄 */
const STRUCTURAL_LINE = /^(#|>|!\[|```|---|\|?\s*:?-{3,}|\[!\w+\]|📚)/;

function extractExcerpt(content, maxLength = 150) {
  const firstParagraph =
    content
      .replace(/^---[\s\S]*?---\n/, '')
      .replace(/```[\s\S]*?```/g, '\n')
      .replace(/#+\s.*\n/g, '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, alias) =>
        (alias || target).replace(/_/g, ' ')
      )
      .replace(/^>\s?/gm, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim()
      .split('\n')
      .map((line) => line.trim())
      .find(
        (line) =>
          line.length > 0 && !STRUCTURAL_LINE.test(line) && !line.includes('|')
      ) ?? '';

  return firstParagraph.length > maxLength
    ? firstParagraph.slice(0, maxLength) + '...'
    : firstParagraph;
}

for (const fileName of files) {
  const slug = fileName.replace(/\.md$/, '');
  const raw = fs.readFileSync(path.join(NOTES_DIR, fileName), 'utf8');
  const { data, content } = matter(raw);

  if (data.published !== true) continue;

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 220));

  summaries[slug] = {
    slug,
    title: data.title || slug,
    tags: data.tags || [],
    created: data.created || '',
    status: data.status || 'seed',
    published: data.published ?? false,
    publishedDate: data.publishedDate || '',
    category: data.category || '',
    coverImage: data.coverImage || '',
    series: data.series || '',
    seriesOrder: data.seriesOrder || null,
    readingMinutes,
    excerpt: data.excerpt || extractExcerpt(content),
  };
}

const outputDir = path.dirname(OUTPUT_FILE);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(summaries, null, 2), 'utf8');
console.log(
  `✅ Summary generation complete: ${Object.keys(summaries).length} notes.`
);
